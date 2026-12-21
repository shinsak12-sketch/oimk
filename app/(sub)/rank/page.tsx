"use client";
import { useState } from "react";
import { useMe } from "@/components/MeProvider";
import { Avatar, Count, Head } from "@/components/ui";
import { HALL, PLACE_RANK, RANK } from "@/lib/sample";

const TABS = ["이달의 나눔왕", "근무지 대항", "명예의 전당"] as const;

export default function RankPage() {
  const { me } = useMe();
  const [tab, setTab] = useState<(typeof TABS)[number]>("이달의 나눔왕");
  const [first, ...rest] = RANK;
  return (
    <>
      <Head title="나눔 랭킹" />
      <div role="tablist" aria-label="랭킹 구분" className="seg">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <main className="mn" key={tab} style={{ paddingTop: 20, gap: 0, paddingBottom: 96 }}>
        {tab === "이달의 나눔왕" && (
          <>
            <span className="u lb" style={{ marginBottom: 14 }}>2026년 12월 · 열하루 남음</span>
            <section className="u dark col" style={{ padding: 20, gap: 10 }}>
              <span className="rw" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <span className="sf" style={{ fontSize: 64, lineHeight: 0.9 }}>1</span>
                <span className="sf" style={{ fontSize: 34 }}><Count to={first.pt} delay={200} /><span style={{ fontSize: 13, fontFamily: "var(--sans)", fontWeight: 400, marginLeft: 4 }}>포인트</span></span>
              </span>
              <span className="sf" style={{ fontSize: 24 }}>{first.name}</span>
              <span className="mu">{first.place} · {first.grade} · 이번 달 나눔 12회</span>
            </section>
            {rest.map((r, i) => (
              <div key={r.n} className="u rw" style={{ gap: 14, padding: "14px 0", borderBottom: "1px solid var(--line)", animationDelay: `${0.05 * i}s` }}>
                <span className="sf" style={{ fontSize: r.n <= 3 ? 26 : 18, width: 30 }}>{r.n}</span>
                <span className="col grow" style={{ gap: 1 }}>
                  <span style={{ fontSize: 15, fontWeight: 500 }}>{r.name} <span className="tg" style={{ marginLeft: 4 }}>{r.grade}</span></span>
                  <span className="mu">{r.place}</span>
                </span>
                <span className="sf" style={{ fontSize: 18 }}>{r.pt}</span>
              </div>
            ))}
          </>
        )}
        {tab === "근무지 대항" && (
          <section className="col" style={{ gap: 16 }}>
            <div className="u rw" style={{ justifyContent: "space-between" }}><span className="lb">근무지 대항</span><span className="mu">1인당 평균 포인트</span></div>
            {PLACE_RANK.map(([name, v], i) => (
              <div key={name} className="u col" style={{ gap: 6 }}>
                <span className="rw" style={{ justifyContent: "space-between", fontSize: 15 }}>
                  <span><b className="sf" style={{ marginRight: 10 }}>{i + 1}</b>{name}{name === me.workplace && <span className="tgk" style={{ marginLeft: 8 }}>우리 근무지</span>}</span>
                  <span className="sf">{v.toFixed(1)}</span>
                </span>
                <span style={{ height: 8, background: "var(--wash)", display: "block" }}>
                  <span className="gr" style={{ display: "block", height: "100%", width: `${(v / 8.4) * 100}%`, background: "var(--green)", animationDelay: `${0.2 + i * 0.08}s` }} />
                </span>
              </div>
            ))}
            <p className="note">인원이 많은 근무지가 유리하지 않도록 한 사람당 평균으로 겨룹니다.</p>
          </section>
        )}
        {tab === "명예의 전당" && HALL.map((h) => (
          <div key={h.month} className="u rw" style={{ gap: 14, padding: "18px 0", borderBottom: "1px solid var(--line)" }}>
            <span className="lb" style={{ width: 44, color: "var(--green)" }}>{h.month}</span>
            <Avatar name={h.name} frame="double" />
            <span className="col grow"><span style={{ fontSize: 16, fontWeight: 500 }}>{h.name}</span><span className="mu">{h.place}</span></span>
            <span className="sf" style={{ fontSize: 20 }}>{h.pt}</span>
          </div>
        ))}
      </main>
      {tab === "이달의 나눔왕" && (
        <div className="dark rw" style={{ position: "sticky", bottom: 0, gap: 14, padding: "14px 20px calc(16px + env(safe-area-inset-bottom))" }}>
          <span className="sf" style={{ fontSize: 20, width: 34 }}>31</span>
          <span className="col grow" style={{ gap: 1 }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{me.nickname} (나)</span>
            <span className="mu">{me.workplace} · 20위까지 23포인트</span>
          </span>
          <span className="sf" style={{ fontSize: 20 }}>19</span>
        </div>
      )}
    </>
  );
}
