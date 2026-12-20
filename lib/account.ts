import "server-only";
import { hash, verify } from "@node-rs/argon2";
import { one, query, tx, type Db, pool } from "./db";
import { ApiError, conflict, rule } from "./errors";
import { emailHash, randomToken, sha256, sixDigitCode } from "./crypto";
import { isDevMail, sendMail } from "./mail";
import { FRAMES, GRADES, REQUIRED_CONSENTS, RULES, TITLES } from "./rules";

const minutes = (n: number) => new Date(Date.now() + n * 60_000);

export function allowedDomains() {
  return (process.env.ALLOWED_EMAIL_DOMAINS ?? "")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
}

function assertDomain(email: string) {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain || !allowedDomains().includes(domain)) {
    throw rule("EMAIL_DOMAIN", "회사 메일 주소로만 가입할 수 있습니다");
  }
}

/** 인증 번호 발송 (P1 1단계) */
export async function sendEmailCode(emailRaw: string, purpose: "signup" | "reset") {
  const email = emailRaw.trim().toLowerCase();
  assertDomain(email);

  const existing = await one("SELECT 1 FROM users WHERE email = $1", [email]);
  if (purpose === "signup" && existing) {
    throw conflict("EMAIL_TAKEN", "이미 가입된 메일입니다. 로그인해 주세요");
  }

  const sent = await one<{ n: string }>(
    "SELECT count(*) AS n FROM email_verifications WHERE email = $1 AND created_at > now() - interval '24 hours'",
    [email],
  );
  if (Number(sent?.n ?? 0) >= RULES.codeDailyLimit) {
    throw rule("CODE_DAILY_LIMIT", "인증 번호는 하루 다섯 번까지 받을 수 있습니다");
  }

  const locked = await one<{ locked_until: Date }>(
    "SELECT locked_until FROM email_verifications WHERE email = $1 AND locked_until > now() ORDER BY locked_until DESC LIMIT 1",
    [email],
  );
  if (locked) {
    throw rule("CODE_LOCKED", "여러 번 틀려 잠시 잠겼습니다", { until: locked.locked_until });
  }

  const expiresAt = minutes(RULES.codeMinutes);
  // 재설정 요청은 가입 여부를 드러내지 않도록 같은 응답을 돌려줌
  if (purpose === "reset" && !existing) return { expiresAt };

  const code = sixDigitCode();
  await query(
    "INSERT INTO email_verifications (email, purpose, code_hash, expires_at) VALUES ($1, $2, $3, $4)",
    [email, purpose, sha256(`${email}:${code}`), expiresAt],
  );
  await sendMail({
    to: email,
    subject: "[오이마켓] 인증 번호",
    text: `인증 번호는 ${code} 입니다. ${RULES.codeMinutes}분 안에 입력해 주세요.`,
  });
  return isDevMail() ? { expiresAt, devCode: code } : { expiresAt };
}

/** 인증 번호 확인 (P1 2단계). 맞으면 가입 완료에 쓸 일회용 값을 돌려줌 */
export async function verifyEmailCode(emailRaw: string, code: string) {
  const email = emailRaw.trim().toLowerCase();
  return tx(async (db) => {
    const row = await one<{
      id: string;
      code_hash: string;
      expires_at: Date;
      attempts: number;
      locked_until: Date | null;
    }>(
      `SELECT id, code_hash, expires_at, attempts, locked_until
         FROM email_verifications
        WHERE email = $1 AND consumed_at IS NULL
        ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
      [email],
      db,
    );
    if (!row) throw rule("CODE_EXPIRED", "인증 번호를 다시 받아 주세요");
    if (row.locked_until && row.locked_until > new Date()) {
      throw rule("CODE_LOCKED", "여러 번 틀려 잠시 잠겼습니다", { until: row.locked_until });
    }
    if (row.expires_at < new Date()) throw rule("CODE_EXPIRED", "인증 번호가 만료되었습니다. 다시 받아 주세요");

    if (row.code_hash !== sha256(`${email}:${code}`)) {
      const attempts = row.attempts + 1;
      const lock = attempts >= RULES.codeMaxAttempts ? minutes(RULES.codeLockMinutes) : null;
      await query(
        "UPDATE email_verifications SET attempts = $1, locked_until = $2 WHERE id = $3",
        [attempts, lock, row.id],
        db,
      );
      // 틀린 횟수는 되돌리지 않도록 오류를 값으로 넘김
      return { error: lock
        ? rule("CODE_LOCKED", "다섯 번 틀려 30분 동안 잠겼습니다", { until: lock })
        : rule("CODE_WRONG", "인증 번호가 맞지 않습니다", { left: RULES.codeMaxAttempts - attempts }) };
    }

    const token = randomToken();
    await query(
      "UPDATE email_verifications SET consumed_at = now(), token_hash = $1, token_expires_at = $2 WHERE id = $3",
      [sha256(token), minutes(RULES.verifyTokenMinutes), row.id],
      db,
    );
    return { verifyToken: token };
  }).then((r) => {
    if ("error" in r) throw r.error;
    return r;
  });
}

async function useVerifyToken(token: string, purpose: "signup" | "reset", db: Db) {
  const row = await one<{ id: string; email: string }>(
    `UPDATE email_verifications SET token_used_at = now()
      WHERE token_hash = $1 AND purpose = $2 AND token_used_at IS NULL AND token_expires_at > now()
      RETURNING id, email`,
    [sha256(token), purpose],
    db,
  );
  if (!row) throw rule("CODE_EXPIRED", "인증이 만료되었습니다. 처음부터 다시 진행해 주세요");
  return row.email;
}

export function assertPassword(password: string) {
  if (password.length < RULES.passwordMin || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new ApiError(400, "VALIDATION", "비밀번호는 영문과 숫자를 섞어 8자 이상으로 정해 주세요", {
      fields: { password: "영문과 숫자를 섞어 8자 이상" },
    });
  }
}

export function normalizeNickname(raw: string) {
  const nickname = raw.trim();
  if (
    nickname.length < RULES.nicknameMin ||
    nickname.length > RULES.nicknameMax ||
    !/^[가-힣A-Za-z0-9]+$/.test(nickname) ||
    nickname.startsWith("탈퇴한")
  ) {
    throw new ApiError(400, "VALIDATION", "별명은 한글·영문·숫자 2~10자로 정해 주세요", {
      fields: { nickname: "한글·영문·숫자 2~10자" },
    });
  }
  return nickname;
}

export async function nicknameAvailable(raw: string, exceptUserId?: number) {
  const nickname = normalizeNickname(raw);
  const row = await one("SELECT 1 FROM users WHERE nickname = $1 AND id <> $2", [
    nickname,
    exceptUserId ?? 0,
  ]);
  return !row;
}

export type SignupInput = {
  verifyToken: string;
  password: string;
  realName: string;
  nickname: string;
  workplaceId: number;
  department: string;
  consents: string[];
};

/** 가입 완료 (P1 3~6단계) */
export async function signup(input: SignupInput) {
  assertPassword(input.password);
  const nickname = normalizeNickname(input.nickname);
  for (const kind of REQUIRED_CONSENTS) {
    if (!input.consents.includes(kind)) {
      throw rule("CONSENT_REQUIRED", "필수 항목에 동의해 주세요");
    }
  }
  const passwordHash = await hash(input.password);

  return tx(async (db) => {
    const email = await useVerifyToken(input.verifyToken, "signup", db);
    if (await one("SELECT 1 FROM users WHERE email = $1", [email], db)) {
      throw conflict("EMAIL_TAKEN", "이미 가입된 메일입니다. 로그인해 주세요");
    }
    if (await one("SELECT 1 FROM users WHERE nickname = $1", [nickname], db)) {
      throw conflict("NICKNAME_TAKEN", "이미 쓰는 별명입니다");
    }
    const workplace = await one("SELECT 1 FROM workplaces WHERE id = $1 AND active", [input.workplaceId], db);
    if (!workplace) throw new ApiError(400, "VALIDATION", "근무지를 골라 주세요");

    const founder = !!process.env.FOUNDER_EMAIL && process.env.FOUNDER_EMAIL.toLowerCase() === email;
    const hashValue = emailHash(email);
    const user = await one<{ id: string }>(
      `INSERT INTO users (email, email_hash, password_hash, real_name, nickname, workplace_id, department,
                          role, is_founder, verified_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now()) RETURNING id`,
      [email, hashValue, passwordHash, input.realName.trim(), nickname, input.workplaceId,
       input.department.trim(), founder ? "admin" : "member", founder],
      db,
    );
    const userId = Number(user!.id);

    const version = (await one<{ value: string }>("SELECT value FROM settings WHERE key = 'consent_version'", [], db))
      ?.value ?? "1";
    for (const kind of new Set(input.consents)) {
      await query("INSERT INTO consents (user_id, kind, version) VALUES ($1, $2, $3)", [userId, kind, version], db);
    }
    // 탈퇴 전에 남은 불이행 기록이 있으면 새 계정에 다시 연결 (X7)
    await query("UPDATE strikes SET user_id = $1 WHERE user_id IS NULL AND email_hash = $2", [userId, hashValue], db);
    return userId;
  });
}

export async function login(emailRaw: string, password: string) {
  const failed = rule("LOGIN_FAILED", "메일 또는 비밀번호가 맞지 않습니다");
  const row = await one<{ id: string; password_hash: string | null; status: string }>(
    "SELECT id, password_hash, status FROM users WHERE email = $1",
    [emailRaw.trim().toLowerCase()],
  );
  if (!row?.password_hash || !(await verify(row.password_hash, password))) throw failed;
  if (row.status === "banned") throw new ApiError(403, "ACCOUNT_BANNED", "이용이 정지된 계정입니다");
  if (row.status !== "active") throw failed;
  return Number(row.id);
}

export async function resetPassword(verifyToken: string, password: string) {
  assertPassword(password);
  const passwordHash = await hash(password);
  await tx(async (db) => {
    const email = await useVerifyToken(verifyToken, "reset", db);
    const user = await one<{ id: string }>(
      "UPDATE users SET password_hash = $1, updated_at = now() WHERE email = $2 RETURNING id",
      [passwordHash, email],
      db,
    );
    if (user) await query("DELETE FROM sessions WHERE user_id = $1", [user.id], db);
  });
}

/** 내 정보 (GET /me) */
export async function getMe(userId: number, db: Db = pool) {
  const u = await one<{
    id: string; email: string; real_name: string; nickname: string; workplace_id: string;
    workplace: string; department: string; avatar_path: string | null; role: string; is_founder: boolean;
    points_net: number; points_earned: number; grade: number; give_count: number; receive_count: number;
    thanks_count: number; kept_count: number; agreed_count: number; frame_code: string;
    title_code: string | null; rank_hidden: boolean; notify_push: boolean; notify_mail: boolean;
  }>(
    `SELECT u.*, w.name AS workplace FROM users u LEFT JOIN workplaces w ON w.id = u.workplace_id WHERE u.id = $1`,
    [userId],
    db,
  );
  if (!u) return null;
  const next = GRADES.find((g) => g.min > u.points_earned);
  const restrictions = await query<{ kind: string; ends_at: Date | null }>(
    `SELECT kind, ends_at FROM restrictions
      WHERE user_id = $1 AND status = 'active' AND starts_at <= now() AND (ends_at IS NULL OR ends_at > now())`,
    [userId],
    db,
  );
  return {
    id: Number(u.id),
    email: u.email,
    realName: u.real_name,
    nickname: u.nickname,
    workplaceId: Number(u.workplace_id),
    workplace: u.workplace,
    department: u.department,
    avatar: u.avatar_path,
    isAdmin: u.role === "admin",
    isFounder: u.is_founder,
    points: u.points_net,
    pointsEarned: u.points_earned,
    grade: u.grade,
    gradeName: GRADES[u.grade].name,
    nextGrade: next ? { name: next.name, left: next.min - u.points_earned, min: next.min } : null,
    counts: {
      give: u.give_count,
      receive: u.receive_count,
      thanks: u.thanks_count,
      keptRate: u.agreed_count ? Math.round((u.kept_count / u.agreed_count) * 100) : null,
    },
    frame: u.frame_code,
    title: TITLES.find((t) => t.code === u.title_code)?.name ?? null,
    titleCode: u.title_code,
    frames: FRAMES.map((f) => ({ ...f, locked: u.grade < f.minGrade, lockedUntil: GRADES[f.minGrade].name })),
    titles: TITLES.map((t) => ({ ...t, locked: u.grade < t.minGrade, lockedUntil: GRADES[t.minGrade].name })),
    rankHidden: u.rank_hidden,
    notifyPush: u.notify_push,
    notifyMail: u.notify_mail,
    restrictions: restrictions.map((r) => ({ kind: r.kind, until: r.ends_at })),
  };
}

export type MePatch = Partial<{
  nickname: string; workplaceId: number; department: string; frame: string; title: string | null;
  rankHidden: boolean; notifyPush: boolean; notifyMail: boolean;
}>;

export async function updateMe(userId: number, patch: MePatch) {
  const me = await getMe(userId);
  if (!me) throw new ApiError(404, "NOT_FOUND", "찾을 수 없습니다");
  const sets: string[] = [];
  const values: unknown[] = [];
  const set = (column: string, value: unknown) => {
    values.push(value);
    sets.push(`${column} = $${values.length}`);
  };

  if (patch.nickname !== undefined) {
    const nickname = normalizeNickname(patch.nickname);
    if (!(await nicknameAvailable(nickname, userId))) throw conflict("NICKNAME_TAKEN", "이미 쓰는 별명입니다");
    set("nickname", nickname);
  }
  if (patch.workplaceId !== undefined) set("workplace_id", patch.workplaceId);
  if (patch.department !== undefined) set("department", patch.department.trim());
  if (patch.frame !== undefined) {
    const frame = FRAMES.find((f) => f.code === patch.frame);
    if (!frame) throw new ApiError(400, "VALIDATION", "없는 테두리입니다");
    if (me.grade < frame.minGrade) throw rule("COSMETIC_LOCKED", `${GRADES[frame.minGrade].name} 등급부터 쓸 수 있습니다`);
    set("frame_code", frame.code);
  }
  if (patch.title !== undefined) {
    if (patch.title === null) set("title_code", null);
    else {
      const title = TITLES.find((t) => t.code === patch.title);
      if (!title) throw new ApiError(400, "VALIDATION", "없는 칭호입니다");
      if (me.grade < title.minGrade) throw rule("COSMETIC_LOCKED", `${GRADES[title.minGrade].name} 등급부터 쓸 수 있습니다`);
      set("title_code", title.code);
    }
  }
  if (patch.rankHidden !== undefined) set("rank_hidden", patch.rankHidden);
  if (patch.notifyPush !== undefined) set("notify_push", patch.notifyPush);
  if (patch.notifyMail !== undefined) set("notify_mail", patch.notifyMail);

  if (sets.length) {
    values.push(userId);
    await query(`UPDATE users SET ${sets.join(", ")}, updated_at = now() WHERE id = $${values.length}`, values);
  }
  return getMe(userId);
}

export async function changePassword(userId: number, current: string, next: string) {
  assertPassword(next);
  const row = await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [userId]);
  if (!row || !(await verify(row.password_hash, current))) {
    throw rule("LOGIN_FAILED", "지금 쓰는 비밀번호가 맞지 않습니다");
  }
  await query("UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2", [await hash(next), userId]);
}

export async function getMeta() {
  const [workplaces, categories, version] = await Promise.all([
    query<{ id: string; name: string }>("SELECT id, name FROM workplaces WHERE active ORDER BY sort, id"),
    query<{ id: string; name: string; caution: string | null }>(
      "SELECT id, name, caution FROM categories WHERE active ORDER BY sort, id",
    ),
    one<{ value: string }>("SELECT value FROM settings WHERE key = 'consent_version'"),
  ]);
  return {
    workplaces: workplaces.map((w) => ({ id: Number(w.id), name: w.name })),
    categories: categories.map((c) => ({ id: Number(c.id), name: c.name, caution: c.caution })),
    emailDomains: allowedDomains(),
    consentVersion: version?.value ?? "1",
  };
}
