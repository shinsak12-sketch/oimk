"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useMe } from "@/components/MeProvider";
import { Avatar, Chip, Head, Stat, Switch, flash } from "@/components/ui";
import { api } from "@/lib/client";

const LEVELS: [string, string][] = [["씨앗", "0"], ["새싹", "20"], ["덩굴", "100"], ["꽃", "250"], ["오이", "500"], ["오이밭", "1,000"]];
const BADGES: [string, string, boolean][] = [
  ["첫 나눔", "2026년 9월 3일", true], ["열 번의 나눔", "2026년 11월 20일", true], ["번개 나눔", "하루 안에 완료", true],
  ["약속 지킴이", "20건 연속 이행", true], ["전국 일주", "근무지 5곳 중 3곳", false], ["고마운 이웃", "감사 인사 20개 중 11개", false],
];

function SetRow({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <div className="rw" style={{ justifyContent: "space-between", padding: "15px 0", borderBottom: "1px solid var(--line)", fontSize: 15, minHeight: 56 }}>
      <span>{label}</span>{children}
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { me } = useMe();
  const [frame, setFrame] = useState(me.frame);
  const [title, setTitle] = useState(me.titleCode);
  const [rank, setRank] = useState(!me.rankHidden);
  const [push, setPush] = useState(me.notifyPush);
  const [mail, setMail] = useState(me.notifyMail);
  const pct = me.nextGrade ? ((me.pointsEarned - 100) / (me.nextGrade.min - 100)) * 100 : 100;

  return (
    <>
      <Head title="프로필" />
      <main className="mn" style={{ gap: 26 }}>
        <section className="u rw" style={{ gap: 16 }}>
          <Avatar name={me.nickname} size={72} frame={frame} />
          <span className="col" style={{ gap: 4 }}>
            <span className="sf" style={{ fontSize: 24 }}>{me.nickname}</span>
            <span className="mu">{me.workplace} · {me.department}</span>
            <span className="rw" style={{ gap: 6 }}>
              <span className="tgk">{me.gradeName}</span>
              {title && <span className="tg">{me.titles.find((t) => t.code === title)?.name}</span>}
            </span>
          </span>
        </section>
        <section className="u rw" style={{ borderTop: "1px solid var(--green)", borderBottom: "1px solid var(--green)" }}>
          <Stat value={me.counts.give} label="나눔" /><Stat value={me.counts.receive} label="받음" />
          <Stat value={me.counts.thanks} label="감사 인사" /><Stat value={`${me.counts.keptRate ?? 100}%`} label="약속 이행" />
        </section>
        <section className="u col" style={{ gap: 12 }}>
          <div className="rw" style={{ justifyContent: "space-between" }}>
            <h2 className="lb">등급</h2><span className="mu">{me.points} 포인트 · {me.nextGrade?.name}까지 {me.nextGrade?.left}</span>
          </div>
          <span style={{ height: 6, background: "var(--wash)", display: "block" }}>
            <span className="gr" style={{ display: "block", height: "100%", width: `${pct}%`, background: "var(--green)" }} />
          </span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 4 }}>
            {LEVELS.map(([n, p], i) => {
              const st = i < me.grade ? "done" : i === me.grade ? "now" : "no";
              return (
                <span key={n} className="col" style={{
                  alignItems: "center", padding: "8px 0", gap: 2, fontSize: 12,
                  background: st === "done" ? "var(--green)" : "#fff", color: st === "done" ? "#fff" : st === "no" ? "var(--sub)" : "inherit",
                  border: st === "now" ? "2px solid var(--green)" : st === "no" ? "1px solid var(--line-strong)" : "1.5px solid var(--green)",
                  fontWeight: st === "now" ? 700 : 400,
                }}>
                  {n}<span style={{ fontSize: 10, opacity: 0.8 }}>{p}</span>
                </span>
              );
            })}
          </div>
        </section>
        <section className="u col" style={{ gap: 12 }}>
          <h2 className="lb">프로필 테두리</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
            {me.frames.slice(0, 4).map((f) => (
              <button key={f.code} aria-pressed={frame === f.code} disabled={f.locked} className="col"
                onClick={() => { setFrame(f.code); flash(`테두리를 ${f.name}(으)로 바꿨습니다`); }}
                style={{ alignItems: "center", gap: 10, padding: "14px 0 10px", fontSize: 12, border: frame === f.code ? "1.5px solid var(--green)" : "1px solid var(--line)", opacity: f.locked ? 0.55 : 1 }}>
                <Avatar name={me.nickname} size={40} frame={f.code} />
                {f.locked ? `${f.lockedUntil}부터` : f.name}
              </button>
            ))}
          </div>
        </section>
        <section className="u col" style={{ gap: 12 }}>
          <h2 className="lb">칭호</h2>
          <div className="rw" style={{ gap: 8, flexWrap: "wrap" }}>
            {me.titles.map((t) => t.locked
              ? <span key={t.code} className="ch" style={{ opacity: 0.55 }}>{t.name} · {t.lockedUntil}부터</span>
              : <Chip key={t.code} on={title === t.code} onClick={() => setTitle(title === t.code ? null : t.code)}>{t.name}</Chip>)}
          </div>
        </section>
        <section className="u col" style={{ gap: 12 }}>
          <div className="rw" style={{ justifyContent: "space-between" }}><h2 className="lb">배지</h2><span className="mu">4 / 6</span></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {BADGES.map(([t, d, on]) => (
              <div key={t} className="col" style={{ gap: 2, padding: 12, border: on ? "1.5px solid var(--green)" : "1px dashed var(--line-strong)", color: on ? "inherit" : "var(--sub)" }}>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{t}</span><span style={{ fontSize: 12 }}>{d}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="u col">
          <h2 className="lb" style={{ paddingBottom: 10, borderBottom: "1px solid var(--green)" }}>설정</h2>
          <SetRow label="랭킹에 내 별명 보이기"><Switch on={rank} onChange={setRank} label="랭킹에 내 별명 보이기" /></SetRow>
          <SetRow label="앱 알림 받기"><Switch on={push} onChange={setPush} label="앱 알림 받기" /></SetRow>
          <SetRow label="메일 알림 받기"><Switch on={mail} onChange={setMail} label="메일 알림 받기" /></SetRow>
          <SetRow label="이용 수칙과 금지 품목"><button className="mu link" onClick={() => flash("이용 수칙은 준비하고 있습니다")}>보기</button></SetRow>
          {me.isAdmin && <SetRow label="운영"><Link href="/admin" className="rw mu" style={{ gap: 4 }}>들어가기<Icon name="chev" size={16} /></Link></SetRow>}
          <SetRow label="로그아웃">
            <button className="mu link" onClick={async () => { await api("/auth/logout", { method: "POST" }).catch(() => {}); router.replace("/login"); }}>나가기</button>
          </SetRow>
        </section>
        <button className="mu link" style={{ alignSelf: "flex-start", fontSize: 12 }} onClick={() => flash("탈퇴는 진행 중인 나눔이 없을 때 할 수 있습니다")}>탈퇴하기</button>
      </main>
    </>
  );
}
