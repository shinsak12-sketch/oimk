"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { api, ApiFailure, type Meta } from "@/lib/client";

const CONSENTS = [
  { kind: "rules", label: "이용 수칙", required: true },
  { kind: "privacy", label: "개인정보 수집·이용", required: true },
  { kind: "disclosure", label: "이웃에게 보이는 정보의 범위", required: true },
  { kind: "news", label: "새 나눔 소식 받기", required: false },
] as const;

const message = (e: unknown) => (e instanceof ApiFailure ? e.message : "잠시 후 다시 시도해 주세요");

function useCountdown(until: number | null) {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!until) return;
    const tick = () => setLeft(Math.max(0, Math.round((until - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [until]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return { left, text: `${mm}:${ss}` };
}

function Join() {
  const router = useRouter();
  const reset = useSearchParams().get("reset") === "1";
  const total = reset ? 2 : 3;
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // 1단계
  const [email, setEmail] = useState("");
  const [sentUntil, setSentUntil] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [shake, setShake] = useState(false);
  const [verifyToken, setVerifyToken] = useState("");
  const codeRefs = useRef<(HTMLInputElement | null)[]>([]);
  const countdown = useCountdown(sentUntil);

  // 2단계
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  // 3단계
  const [meta, setMeta] = useState<Meta | null>(null);
  const [nickname, setNickname] = useState("");
  const [nickState, setNickState] = useState<{ ok: boolean; text: string } | null>(null);
  const [realName, setRealName] = useState("");
  const [workplaceId, setWorkplaceId] = useState(0);
  const [department, setDepartment] = useState("");
  const [agreed, setAgreed] = useState<string[]>([]);

  useEffect(() => {
    api<Meta>("/meta").then(setMeta).catch(() => {});
  }, []);

  // 별명 중복 확인은 입력이 멈춘 뒤에 한 번만
  useEffect(() => {
    const value = nickname.trim();
    if (!value) return;
    const id = setTimeout(async () => {
      try {
        const { available } = await api<{ available: boolean }>(
          `/auth/nickname-check?nickname=${encodeURIComponent(value)}`,
        );
        setNickState(available ? { ok: true, text: "쓸 수 있는 별명입니다" } : { ok: false, text: "이미 쓰는 별명입니다" });
      } catch (e) {
        setNickState({ ok: false, text: message(e) });
      }
    }, 350);
    return () => clearTimeout(id);
  }, [nickname]);

  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  const sendCode = () =>
    run(async () => {
      const res = await api<{ expiresAt: string; devCode?: string }>("/auth/email-code", {
        body: { email, purpose: reset ? "reset" : "signup" },
      });
      setSentUntil(new Date(res.expiresAt).getTime());
      setCode(res.devCode ?? "");
      if (!res.devCode) setTimeout(() => codeRefs.current[0]?.focus(), 50);
    });

  const verify = () =>
    run(async () => {
      try {
        const res = await api<{ verifyToken: string }>("/auth/verify", { body: { email, code } });
        setVerifyToken(res.verifyToken);
        setStep(2);
      } catch (e) {
        setShake(true);
        setTimeout(() => setShake(false), 400);
        setCode("");
        codeRefs.current[0]?.focus();
        throw e;
      }
    });

  const passwordOk = password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);

  const afterPassword = () =>
    run(async () => {
      if (!reset) return setStep(3);
      await api("/auth/reset-password", { body: { verifyToken, password } });
      router.replace("/login");
    });

  const finish = () =>
    run(async () => {
      await api("/auth/signup", {
        body: { verifyToken, password, realName, nickname, workplaceId, department, consents: agreed },
      });
      router.replace("/");
    });

  function typeCode(index: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (!digits) return;
    const next = (code.slice(0, index) + digits + code.slice(index + digits.length)).slice(0, 6);
    setCode(next);
    codeRefs.current[Math.min(next.length, 5)]?.focus();
  }

  const requiredOk = CONSENTS.filter((c) => c.required).every((c) => agreed.includes(c.kind));
  const allOn = agreed.length === CONSENTS.length;
  const toggle = (kind: string) =>
    setAgreed((cur) => (cur.includes(kind) ? cur.filter((k) => k !== kind) : [...cur, kind]));

  const canFinish =
    nickState?.ok && nickname.trim() && realName.trim().length >= 2 && workplaceId > 0 && department.trim() && requiredOk;

  return (
    <>
      <header className="hd">
        {step === 1 ? (
          <Link href="/login" aria-label="뒤로" className="ib"><Icon name="back" /></Link>
        ) : (
          <button aria-label="뒤로" className="ib" onClick={() => { setError(""); setStep(step - 1); }}>
            <Icon name="back" />
          </button>
        )}
        <h1>{reset ? "비밀번호 재설정" : "가입"} {step} / {total}</h1>
      </header>
      <div className="steps" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => <span key={i} className={i < step ? "on" : ""} />)}
      </div>

      {step === 1 && (
        <>
          <main className="mn pane" style={{ paddingTop: 26, gap: 26 }}>
            <h2 className="sf" style={{ fontSize: 27, lineHeight: 1.4 }}>
              회사 메일로<br />{reset ? "본인임을 확인합니다" : "동료임을 확인합니다"}
            </h2>
            <div className="field">
              <label htmlFor="email" className="lb">회사 메일</label>
              <div className="rw" style={{ gap: 10, alignItems: "flex-end" }}>
                <input id="email" type="email" autoComplete="email" inputMode="email" value={email}
                  placeholder={meta?.emailDomains[0] ? `이름@${meta.emailDomains[0]}` : undefined}
                  onChange={(e) => setEmail(e.target.value)} style={{ flex: 1 }} />
                <button className="btn2 small" disabled={busy || !email.includes("@")} onClick={sendCode}>
                  {sentUntil ? "다시 보내기" : "인증 번호 받기"}
                </button>
              </div>
              {sentUntil && <span className="hint ok">인증 번호를 보냈습니다</span>}
            </div>
            {sentUntil && (
              <div className="col pane" style={{ gap: 10 }}>
                <div className="rw" style={{ justifyContent: "space-between" }}>
                  <span className="lb" id="code-label">인증 번호 6자리</span>
                  <span className="red" style={{ fontSize: 13 }}>
                    {countdown.left > 0 ? `${countdown.text} 남음` : "시간이 지났습니다"}
                  </span>
                </div>
                <div className={`code${shake ? " shake" : ""}`} role="group" aria-labelledby="code-label">
                  {Array.from({ length: 6 }, (_, i) => (
                    <input key={i} ref={(el) => { codeRefs.current[i] = el; }} aria-label={`${i + 1}번째 숫자`}
                      inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={6}
                      className={code[i] ? "filled" : ""} value={code[i] ?? ""}
                      onChange={(e) => typeCode(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace") {
                          e.preventDefault();
                          const at = code[i] ? i : Math.max(0, i - 1);
                          setCode(code.slice(0, at));
                          codeRefs.current[at]?.focus();
                        }
                      }} />
                  ))}
                </div>
              </div>
            )}
            <p role="alert" className="red" style={{ fontSize: 13, minHeight: 20 }}>{error}</p>
            <p className="note">
              메일은 본인 확인과 알림에만 씁니다. 다른 이웃에게는 보이지 않습니다. 메일이 오지 않으면 스팸함을 확인해 주세요.
            </p>
          </main>
          <div className="bar">
            <button className="btn" disabled={busy || code.length !== 6} onClick={verify}>
              {busy ? <span className="spin" aria-label="확인하는 중" /> : "다음"}
            </button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <main className="mn pane" style={{ paddingTop: 26, gap: 26 }}>
            <h2 className="sf" style={{ fontSize: 27, lineHeight: 1.4 }}>
              {reset ? "새 비밀번호를" : "비밀번호를"}<br />정해 주세요
            </h2>
            <div className="field">
              <label htmlFor="pw" className="lb">비밀번호</label>
              <input id="pw" type="password" autoComplete="new-password" value={password}
                onChange={(e) => setPassword(e.target.value)} />
              <span className={`hint${password ? (passwordOk ? " ok" : " err") : ""}`}>
                {password && passwordOk ? "쓸 수 있는 비밀번호입니다" : "영문과 숫자를 섞어 8자 이상"}
              </span>
            </div>
            <div className="field">
              <label htmlFor="pw2" className="lb">한 번 더</label>
              <input id="pw2" type="password" autoComplete="new-password" value={password2}
                onChange={(e) => setPassword2(e.target.value)} />
              {password2 && (
                <span className={`hint ${password === password2 ? "ok" : "err"}`}>
                  {password === password2 ? "같습니다" : "서로 다릅니다"}
                </span>
              )}
            </div>
            <p role="alert" className="red" style={{ fontSize: 13, minHeight: 20 }}>{error}</p>
          </main>
          <div className="bar">
            <button className="btn" disabled={busy || !passwordOk || password !== password2} onClick={afterPassword}>
              {busy ? <span className="spin" aria-label="처리하는 중" /> : reset ? "비밀번호 바꾸기" : "다음"}
            </button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <main className="mn pane" style={{ paddingTop: 26 }}>
            <h2 className="sf" style={{ fontSize: 27, lineHeight: 1.4 }}>이웃에게 보일<br />이름을 정해 주세요</h2>
            <div className="field">
              <label htmlFor="nick" className="lb">별명</label>
              <input id="nick" className="sf" style={{ fontSize: 22 }} maxLength={10} value={nickname}
                onChange={(e) => { setNickname(e.target.value); setNickState(null); }} />
              <span className={`hint${nickState ? (nickState.ok ? " ok" : " err") : ""}`}>
                {nickState?.text ?? "한글·영문·숫자 2~10자"}
              </span>
            </div>
            <div className="field">
              <label htmlFor="real" className="lb">실명</label>
              <input id="real" autoComplete="name" value={realName} onChange={(e) => setRealName(e.target.value)} />
              <span className="hint">약속을 잡는 상대와 운영자에게만 보입니다</span>
            </div>
            <div className="rw" style={{ gap: 14, alignItems: "flex-start" }}>
              <div className="field grow">
                <label htmlFor="wp" className="lb">근무지</label>
                <select id="wp" value={workplaceId} onChange={(e) => setWorkplaceId(Number(e.target.value))}>
                  <option value={0}>선택</option>
                  {meta?.workplaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <div className="field grow">
                <label htmlFor="dept" className="lb">부서</label>
                <input id="dept" maxLength={30} value={department} onChange={(e) => setDepartment(e.target.value)} />
              </div>
            </div>
            <fieldset>
              <legend className="lb" style={{ marginBottom: 6 }}>약속</legend>
              <label className="rw" style={{ gap: 10, fontWeight: 700, padding: "12px 0",
                borderTop: "1px solid var(--green)", borderBottom: "1px solid var(--green)" }}>
                <input type="checkbox" checked={allOn}
                  onChange={() => setAgreed(allOn ? [] : CONSENTS.map((c) => c.kind))} />
                모두 동의합니다
              </label>
              {CONSENTS.map((c) => (
                <label key={c.kind} className="rw" style={{ gap: 10, fontSize: 14, padding: "10px 0",
                  borderBottom: "1px solid var(--line)" }}>
                  <input type="checkbox" checked={agreed.includes(c.kind)} onChange={() => toggle(c.kind)} />
                  <span className="grow">{c.label} <span className="mu">{c.required ? "필수" : "선택"}</span></span>
                </label>
              ))}
            </fieldset>
            <p role="alert" className="red" style={{ fontSize: 13, minHeight: 20 }}>{error}</p>
            <p className="note">전화번호와 집 주소는 받지 않습니다. 택배로 받게 될 때 그 건에만 직접 적습니다.</p>
          </main>
          <div className="bar">
            <button className="btn" disabled={busy || !canFinish} onClick={finish}>
              {busy ? <span className="spin" aria-label="가입하는 중" /> : "이웃이 되기"}
            </button>
          </div>
        </>
      )}
    </>
  );
}

export default function JoinPage() {
  return (
    <Suspense>
      <Join />
    </Suspense>
  );
}
