"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Art } from "@/components/Art";
import { useMe } from "@/components/MeProvider";
import { Head, flash } from "@/components/ui";
import { post } from "@/lib/sample";

export default function AcceptPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const { me } = useMe();
  const p = post(code);
  const way = p.ways.split(" · ").at(-1)!;
  return (
    <>
      <Head title="" />
      <main className="mn" style={{ gap: 22 }}>
        <section className="u col" style={{ gap: 12 }}>
          <span className="lb" style={{ color: "var(--green)" }}>선정되었습니다</span>
          <h1 className="sf" style={{ fontSize: 28, lineHeight: 1.4 }}>{p.title},<br />{me.nickname} 님을 기다립니다</h1>
          <p className="mu" style={{ fontSize: 14, lineHeight: 1.7 }}>
            받으시겠다고 알려 주시면 {p.giver} 님과 채팅이 열리고, 받는 방법과 날짜를 함께 정합니다.
          </p>
        </section>
        <div className="u pop" style={{ height: 230 }}><Art name={p.art} bg={p.bg} /></div>
        <dl className="u" style={{ margin: 0, borderTop: "1px solid var(--green)", fontSize: 14 }}>
          {[["내가 고른 방법", way], ["택배 운임", "받는 분 부담 · 약속에서 확정"]].map(([k, v]) => (
            <div key={k} className="rw" style={{ padding: "13px 0", borderBottom: "1px solid var(--line)" }}>
              <dt className="mu" style={{ width: 110, flex: "none" }}>{k}</dt><dd style={{ margin: 0 }}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="note">수락하면 두 분에게 서로의 실명이 보입니다. 하루 넘게 답이 없으면 나눔자가 다음 순번에게 넘길 수 있습니다.</p>
      </main>
      <div className="bar">
        <button className="btn2" onClick={() => { flash("사양했습니다. 다음 순번에게 넘어갑니다"); router.push("/mine"); }}>사양하기</button>
        <Link href="/chats/chair" className="btn" onClick={() => flash("채팅이 열렸습니다")}>받겠습니다</Link>
      </div>
    </>
  );
}
