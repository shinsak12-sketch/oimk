"use client";
import Link from "next/link";
import { useState } from "react";
import { Art } from "@/components/Art";
import { Icon } from "@/components/Icon";
import { useMe } from "@/components/MeProvider";
import { Avatar, Progress, flash } from "@/components/ui";
import { METHOD, post, type Post } from "@/lib/sample";

type Tab = "take" | "give" | "like";

function Row({ p, state, sub }: { p: Post; state: string; sub: string }) {
  return (
    <Link href={`/p/${p.code}`} className="rw" style={{ gap: 14 }}>
      <span style={{ width: 68, height: 68, flex: "none", display: "block" }}><Art name={p.art} bg={p.bg} /></span>
      <span className="col" style={{ gap: 3 }}>
        <span className="lb" style={{ color: "var(--green)" }}>{state}</span>
        <span style={{ fontSize: 16, fontWeight: 500 }}>{p.title}</span>
        <span className="mu">{sub}</span>
      </span>
    </Link>
  );
}

export default function MinePage() {
  const { me } = useMe();
  const [tab, setTab] = useState<Tab>(() => {
    const saved = sessionStorage.getItem("oimk_mine_tab") as Tab | null;
    sessionStorage.removeItem("oimk_mine_tab");
    return saved ?? "take";
  });
  const [cancelled, setCancelled] = useState(false);
  const [waited, setWaited] = useState(false);
  const pct = me.nextGrade ? Math.round(((me.pointsEarned - 100) / (me.nextGrade.min - 100)) * 100) : 100;

  return (
    <>
      <header className="hd" style={{ padding: "14px 12px 6px 20px" }}>
        <h1>내 나눔</h1>
        <Link href="/profile" aria-label="프로필과 설정" className="ib"><Icon name="menu" /></Link>
      </header>
      <Link href="/profile" className="u col card" style={{ margin: "6px 20px 0", padding: 16, gap: 12, background: "var(--wash)" }}>
        <span className="rw" style={{ gap: 12 }}>
          <Avatar name={me.nickname} frame={me.frame} />
          <span className="col grow" style={{ gap: 2 }}>
            <span style={{ fontSize: 17, fontWeight: 700 }}>{me.nickname} <span className="tgk" style={{ marginLeft: 4 }}>{me.gradeName}</span></span>
            <span className="mu">12월 31위 · {me.points} 포인트 · {me.nextGrade?.name}까지 {me.nextGrade?.left}</span>
          </span>
          <Icon name="chev" size={18} />
        </span>
        <span style={{ height: 4, background: "#fff", display: "block" }}>
          <span className="gr" style={{ display: "block", height: "100%", width: `${pct}%`, background: "var(--green)" }} />
        </span>
      </Link>
      <div role="tablist" aria-label="내 나눔 구분" className="seg" style={{ marginTop: 18 }}>
        {([["take", "받는 나눔 2"], ["give", "주는 나눔 1"], ["like", "관심 4"]] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      <main className="mn" key={tab} style={{ paddingTop: 20, gap: 18 }}>
        {tab === "take" && (
          <>
            <section className="u col" style={{ gap: 14, padding: 16, border: "1.5px solid var(--green)" }}>
              <Row p={post("chair")} state="택배가 출발했습니다" sub="박지호 · 서울 본사 · 편의점 택배" />
              <Progress n={4} />
              <p className="note">GS25 해운대센텀점으로 오는 중입니다. 운송장 5512-0098-771</p>
              <div className="rw" style={{ gap: 8 }}>
                <Link href="/chats/chair" className="btn2 small">채팅</Link>
                <Link href="/p/chair/done" className="btn small" style={{ flex: 1 }}>받았습니다</Link>
              </div>
            </section>
            {!cancelled && (
              <section className="u col" style={{ gap: 14, padding: 16, border: "1px solid var(--line-strong)" }}>
                <Row p={post("lamp")} state="신청 완료" sub="퀴즈 · 내일 12시 발표" />
                <Progress n={1} />
                <div className="rw"><button className="btn2 small" onClick={() => { setCancelled(true); flash("신청을 취소했습니다"); }}>신청 취소</button></div>
              </section>
            )}
          </>
        )}
        {tab === "give" && (
          <>
            <span className="u lb red">확인이 필요합니다</span>
            <section className="u col" style={{ gap: 14, padding: 16, border: "1.5px solid var(--red)" }}>
              <Row p={post("mug")} state={waited ? "하루 더 기다립니다" : "하루째 답이 없습니다"} sub="새벽기차 님이 수락하지 않았습니다" />
              <Progress n={2} />
              <div className="rw" style={{ gap: 8 }}>
                <button className="btn2 small" disabled={waited} onClick={() => { setWaited(true); flash("하루 더 기다리기로 했습니다"); }}>더 기다리기</button>
                <Link href="/p/mug/pick" className="btn small" style={{ flex: 1 }}>다음 분께 넘기기</Link>
              </div>
            </section>
            <Link href="/post" className="u btn2" style={{ gap: 8 }}><Icon name="plus" size={18} />새 나눔 올리기</Link>
          </>
        )}
        {tab === "like" && ["keyboard", "plant", "headphones", "bag"].map((c) => {
          const p = post(c);
          return (
            <section key={c} className="u" style={{ paddingBottom: 16, borderBottom: "1px solid var(--line)" }}>
              <Row p={p} state={METHOD[p.method].name} sub={`${p.place} · ${p.deadline ?? p.left}`} />
            </section>
          );
        })}
      </main>
    </>
  );
}
