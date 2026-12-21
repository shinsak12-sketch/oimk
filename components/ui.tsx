"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Art, type ArtName } from "./Art";
import { Icon } from "./Icon";

/** 뒤로 가기가 있는 화면 머리 */
export function Head({ title, right, close }: { title: string; right?: React.ReactNode; close?: boolean }) {
  const router = useRouter();
  return (
    <header className="hd" style={{ position: "sticky", top: 0, background: "inherit", zIndex: 5 }}>
      <button aria-label={close ? "닫기" : "뒤로"} className="ib" onClick={() => router.back()}>
        <Icon name={close ? "x" : "back"} />
      </button>
      <h1>{title}</h1>
      {right}
    </header>
  );
}

/** 물건 한 줄 요약 */
export function Item({ art, bg, title, sub, third }: { art: ArtName; bg: string; title: string; sub: string; third?: React.ReactNode }) {
  return (
    <section className="u rw" style={{ gap: 14, paddingBottom: 18, borderBottom: "1px solid var(--green)" }}>
      <span style={{ width: 68, height: 68, flex: "none", display: "block" }}><Art name={art} bg={bg} /></span>
      <span className="col" style={{ gap: 3 }}>
        <span style={{ fontSize: 16, fontWeight: 500 }}>{title}</span>
        <span className="mu">{sub}</span>
        {third}
      </span>
    </section>
  );
}

/** 진행 단계 */
export function Progress({ n, labels = ["신청", "선정", "약속", "전달", "완료"] }: { n: number; labels?: string[] }) {
  return (
    <div className="rw" style={{ gap: 4 }}>
      {labels.map((l, i) => (
        <span key={l} className="col grow" style={{ gap: 5, fontSize: 11, fontWeight: i < n ? 700 : 400, color: i < n ? "var(--ink)" : "var(--sub)" }}>
          <span style={{ height: 2, background: "var(--line)", display: "block", position: "relative", overflow: "hidden" }}>
            {i < n && <span className="line-in" style={{ position: "absolute", inset: 0, background: "var(--green)", animationDelay: `${i * 0.12}s` }} />}
          </span>
          {String(i + 1).padStart(2, "0")} {l}
        </span>
      ))}
    </div>
  );
}

/** 숫자가 올라가며 나타남 */
export function Count({ to, delay = 0, duration = 1100 }: { to: number; delay?: number; duration?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setV(to));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      setV(Math.round(to * (1 - Math.pow(1 - t, 4))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, delay, duration]);
  return <span aria-label={String(to)}>{v.toLocaleString()}</span>;
}

export function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="col grow" style={{ gap: 2, padding: "14px 0" }}>
      <span className="sf" style={{ fontSize: 24 }}>{value}</span>
      <span className="mu" style={{ fontSize: 12 }}>{label}</span>
    </div>
  );
}

/** 누르면 켜지고 꺼지는 칸 */
export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className={on ? "on" : "ch"} aria-pressed={on} onClick={onClick}>
      {on && <Icon name="check" size={14} />}
      {children}
    </button>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" className="sw" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />;
}

export function Avatar({ name, size = 44, frame = "basic" }: { name: string; size?: number; frame?: string }) {
  const border =
    frame === "double" ? "4px double var(--green)" : frame === "bold" ? "5px solid var(--green)" : "1.5px solid var(--green)";
  return (
    <span className="sf" style={{
      width: size, height: size, border, display: "flex", alignItems: "center", justifyContent: "center", flex: "none",
      fontSize: size * 0.42, outline: frame === "frame" ? "1.5px solid var(--green)" : undefined, outlineOffset: 3,
    }}>
      {name.slice(0, 1)}
    </span>
  );
}

/** 화면을 옮긴 뒤에도 보이는 알림 띠 */
const KEY = "oimk_flash";
export function flash(message: string) {
  sessionStorage.setItem(KEY, message);
  window.dispatchEvent(new Event("oimk-flash"));
}
export function Toaster() {
  const pathname = usePathname();
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const show = () => {
      const m = sessionStorage.getItem(KEY);
      if (!m) return;
      sessionStorage.removeItem(KEY);
      setMsg(m);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMsg(""), 2600);
    };
    const id = setTimeout(show, 60);
    window.addEventListener("oimk-flash", show);
    return () => { clearTimeout(id); window.removeEventListener("oimk-flash", show); };
  }, [pathname]);
  return msg ? <div role="status" className="toast" key={msg}>{msg}</div> : null;
}

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="mu link">{children}</Link>;
}
