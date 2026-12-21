"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useMe } from "@/components/MeProvider";
import { Chip, Count, flash } from "@/components/ui";
import { GIVERS, post } from "@/lib/sample";

const TAGS = ["물건 상태가 좋아요", "약속을 잘 지켜요", "설명이 정확해요", "포장이 꼼꼼해요"];

export default function DonePage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const { me } = useMe();
  const p = post(code);
  const real = GIVERS[p.giver].real;
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState("");
  const bonus = tags.length || text.trim() ? 2 : 0;
  return (
    <>
      <header className="hd"><button aria-label="닫기" className="ib" onClick={() => router.push("/mine")}><Icon name="x" /></button></header>
      <main className="mn" style={{ gap: 24 }}>
        <section className="u col" style={{ gap: 10 }}>
          <span className="lb" style={{ color: "var(--green)" }}>나눔 완료</span>
          <h1 className="sf" style={{ fontSize: 28, lineHeight: 1.4 }}>{p.title},<br />새 자리에 잘 도착했습니다</h1>
        </section>
        <section className="u rw" style={{ gap: 18, padding: "20px 0", borderTop: "1px solid var(--green)", borderBottom: "1px solid var(--green)" }}>
          <span className="sf" style={{ fontSize: 72, lineHeight: 1, color: "var(--green)" }}>+<Count to={1 + bonus} delay={400} duration={900} /></span>
          <span className="col" style={{ gap: 4, fontSize: 14, lineHeight: 1.6 }}>
            <span>받음 +1 · 감사 인사를 쓰면 +2</span>
            <span className="mu">지금 {me.points + 1 + bonus} 포인트 · {me.nextGrade?.name}까지 {(me.nextGrade?.left ?? 0) - 1 - bonus}</span>
          </span>
        </section>
        <section className="u col" style={{ gap: 12 }}>
          <span className="lb">{real} 님께 감사 인사</span>
          <div className="rw" style={{ gap: 8, flexWrap: "wrap" }}>
            {TAGS.map((t) => (
              <Chip key={t} on={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}>{t}</Chip>
            ))}
          </div>
        </section>
        <section className="u col" style={{ gap: 6 }}>
          <label htmlFor="th" className="lb">한 줄 인사</label>
          <textarea id="th" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="받은 물건이 어떻게 쓰이고 있는지 들려주세요"
            style={{ resize: "none", fontSize: 15, fontWeight: 300, lineHeight: 1.6 }} />
          <span className="mu" style={{ fontSize: 12 }}>나눔 이야기에 별명으로 실립니다</span>
        </section>
      </main>
      <div className="bar">
        <button className="btn2" onClick={() => router.push("/mine")}>다음에</button>
        <button className="btn" disabled={!bonus} onClick={() => { flash("감사 인사를 전했습니다 · +2 포인트"); router.push("/rank"); }}>인사 남기기</button>
      </div>
    </>
  );
}
