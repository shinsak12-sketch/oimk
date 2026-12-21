"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Art } from "@/components/Art";
import { api, ApiFailure, type Meta } from "@/lib/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    api<Meta>("/meta").then((m) => setDemo(Boolean(m.demo))).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/auth/login", { body: { email, password } });
      router.replace("/");
    } catch (err) {
      setError(err instanceof ApiFailure ? err.message : "잠시 후 다시 시도해 주세요");
      setBusy(false);
    }
  }

  return (
    <>
      <main className="col grow" style={{ padding: "64px 24px 0", gap: 26 }}>
        <div className="u col" style={{ gap: 12 }}>
          <span className="lb" style={{ color: "var(--green)" }}>DB손사 &lsquo;오늘의 이웃&rsquo;</span>
          <h1 className="sf" style={{ fontSize: 60, lineHeight: 1.12 }}>
            오이
            <br />
            마켓
          </h1>
        </div>
        <div className="u rw" style={{ gap: 8 }} aria-hidden="true">
          <span style={{ flex: 1, height: 96 }}><Art name="chair" bg="#E5DED2" /></span>
          <span style={{ flex: 1, height: 96 }}><Art name="plant" bg="#E7ECE4" /></span>
          <span style={{ flex: 1, height: 96 }}><Art name="book" bg="#EFEBE2" /></span>
        </div>
        <form className="u col" style={{ gap: 14 }} onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="email" className="lb">회사 메일</label>
            <input id="email" type="email" autoComplete="email" inputMode="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password" className="lb">비밀번호</label>
            <input id="password" type="password" autoComplete="current-password" required value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </div>
          <p role="alert" className="red" style={{ fontSize: 13, minHeight: 20 }}>{error}</p>
          {demo && (
            <p className="note" style={{ fontSize: 13 }}>시험 기간입니다. 입력 없이 들어가기를 누르면 됩니다.</p>
          )}
          <button className="btn" style={{ flex: "none" }} disabled={busy || (!demo && (!email || !password))}>
            {busy ? <span className="spin" aria-label="확인하는 중" /> : "들어가기"}
          </button>
          <div className="rw" style={{ justifyContent: "space-between", fontSize: 14 }}>
            <Link href="/join" className="link" style={{ fontWeight: 500 }}>처음이신가요? 가입하기</Link>
            <Link href="/join?reset=1" className="mu">비밀번호 찾기</Link>
          </div>
        </form>
      </main>
      <p className="mu" style={{ padding: "28px 24px 22px", fontSize: 12, lineHeight: 1.6 }}>
        회사가 운영하는 서비스가 아닙니다. 직원들이 스스로 꾸리는 나눔 공간입니다.
      </p>
    </>
  );
}
