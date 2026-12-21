import "server-only";
import { cookies } from "next/headers";
import { one, query, type Db, pool } from "./db";
import { randomToken, sha256 } from "./crypto";
import { DEMO_COOKIE, isDemo } from "./demo";

const COOKIE = "oimk_session";
const DAYS = 30;

export type SessionUser = {
  id: number;
  role: "member" | "admin";
  status: "active" | "banned" | "withdrawn";
  sessionId: number;
};

export async function createSession(userId: number, userAgent: string | null, db: Db = pool) {
  const token = randomToken();
  const expires = new Date(Date.now() + DAYS * 86_400_000);
  await query(
    "INSERT INTO sessions (user_id, token_hash, expires_at, user_agent) VALUES ($1, $2, $3, $4)",
    [userId, sha256(token), expires, userAgent?.slice(0, 300) ?? null],
    db,
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

/** 시험 모드에서 계정 확인 없이 들어감 */
export async function createDemoSession() {
  (await cookies()).set(COOKIE, DEMO_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86_400,
  });
}

export async function readSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  if (isDemo()) {
    return token === DEMO_COOKIE ? { id: 0, role: "admin", status: "active", sessionId: 0 } : null;
  }
  const row = await one<{
    id: string;
    role: SessionUser["role"];
    status: SessionUser["status"];
    session_id: string;
    expires_at: Date;
  }>(
    `SELECT u.id, u.role, u.status, s.id AS session_id, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)],
  );
  if (!row || row.status !== "active") return null;
  // 남은 기간이 절반 아래로 내려가면 연장
  if (row.expires_at.getTime() - Date.now() < (DAYS / 2) * 86_400_000) {
    const expires = new Date(Date.now() + DAYS * 86_400_000);
    await query("UPDATE sessions SET expires_at = $1 WHERE id = $2", [expires, row.session_id]);
    try {
      (await cookies()).set(COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires,
      });
    } catch {
      // 쿠키를 고칠 수 없는 자리에서는 건너뜀
    }
  }
  return { id: Number(row.id), role: row.role, status: row.status, sessionId: Number(row.session_id) };
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token && !isDemo()) await query("DELETE FROM sessions WHERE token_hash = $1", [sha256(token)]);
  jar.delete(COOKIE);
}

export async function destroyAllSessions(userId: number, db: Db = pool) {
  await query("DELETE FROM sessions WHERE user_id = $1", [userId], db);
}
