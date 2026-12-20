"use client";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useMe } from "@/components/MeProvider";

export default function HomePage() {
  const { me } = useMe();
  return (
    <>
      <header className="rw" style={{ justifyContent: "space-between", padding: "14px 20px 4px" }}>
        <h1 style={{ fontSize: 17, fontWeight: 700, letterSpacing: 5 }}>오이마켓</h1>
        <span className="rw">
          <Link href="/browse" aria-label="검색" className="ib"><Icon name="search" /></Link>
          <Link href="/notifications" aria-label="알림" className="ib"><Icon name="bell" /></Link>
        </span>
      </header>
      <main className="mn" style={{ paddingTop: 22, gap: 28 }}>
        <section className="u col" style={{ gap: 10 }}>
          <span className="lb">{me.workplace} · {me.department}</span>
          <h2 className="sf" style={{ fontSize: 30, lineHeight: 1.35 }}>
            {me.nickname} 님,<br />어서 오세요
          </h2>
        </section>
        <section className="u rw" style={{ borderTop: "1px solid var(--green)", borderBottom: "1px solid var(--green)" }}>
          {[
            [me.counts.give, "나눔"],
            [me.counts.receive, "받음"],
            [me.points, "포인트"],
            [me.gradeName, "등급"],
          ].map(([value, label]) => (
            <div key={label} className="col grow" style={{ gap: 2, padding: "14px 0" }}>
              <span className="sf" style={{ fontSize: 26 }}>{value}</span>
              <span className="mu" style={{ fontSize: 12 }}>{label}</span>
            </div>
          ))}
        </section>
        <section className="u col" style={{ gap: 14, padding: "36px 20px", background: "var(--wash)", alignItems: "flex-start" }}>
          <Icon name="leaf" size={28} />
          <h3 className="sf" style={{ fontSize: 21, lineHeight: 1.45 }}>아직 올라온 나눔이 없습니다</h3>
          <p className="mu" style={{ lineHeight: 1.7 }}>
            서랍 속에 잠든 물건이 있다면 첫 나눔의 주인공이 되어 보세요.
          </p>
          <Link href="/post" className="btn" style={{ flex: "none", padding: "0 26px", marginTop: 6 }}>나눔 올리기</Link>
        </section>
      </main>
    </>
  );
}
