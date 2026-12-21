"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { useMe } from "@/components/MeProvider";
import { Count } from "@/components/ui";
import { post } from "@/lib/sample";

const REST = [[50, "바다우체국", "부산"], [22, "보리차", "대전"], [61, "종이비행기", "대구"], [77, "초록대문", "서울 본사"]] as const;

export default function ResultPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const { me } = useMe();
  const p = post(code);
  return (
    <div className="dark col grow">
      <header className="hd">
        <button aria-label="닫기" className="ib" onClick={() => router.push("/mine")}><Icon name="x" /></button>
        <span className="lb" style={{ flex: 1, textAlign: "center", marginRight: 44 }}>결과 발표</span>
      </header>
      <main className="col grow" style={{ padding: "18px 24px 28px", gap: 22 }}>
        <div className="col" style={{ gap: 10 }}>
          <span className="mu">{p.title} · 숫자 맞히기 · 7명 참여</span>
          <h1 className="sf" style={{ fontSize: 24, lineHeight: 1.45 }}>{p.giver} 님이<br />숨겨 둔 숫자는</h1>
        </div>
        <div className="sf" style={{ fontSize: 148, lineHeight: 1, letterSpacing: -4 }}>
          <Count to={37} delay={300} duration={1900} />
        </div>
        <span className="line-in" style={{ height: 1, background: "#fff", animationDelay: "2s" }} />
        <div className="col fade" style={{ gap: 14, animationDelay: "2.3s" }}>
          <div className="rw" style={{ gap: 14 }}>
            <span className="sf" style={{ fontSize: 40, width: 64 }}>38</span>
            <span className="col grow" style={{ gap: 2 }}>
              <span style={{ fontSize: 17, fontWeight: 700 }}>{me.nickname} <span className="tgk" style={{ background: "#fff", color: "var(--green)", marginLeft: 6 }}>받는 분</span></span>
              <span className="mu">{me.workplace} · 차이 1</span>
            </span>
          </div>
          {[[41, "귤나무 · 서울 본사 · 다음 순번"], [30, "새벽기차 · 광주 · 그다음 순번"]].map(([n, t]) => (
            <div key={n} className="rw" style={{ gap: 14, opacity: 0.85 }}>
              <span className="sf" style={{ fontSize: 24, width: 64 }}>{n}</span><span style={{ fontSize: 14 }}>{t}</span>
            </div>
          ))}
        </div>
        <p className="mu fade" style={{ animationDelay: "2.9s", lineHeight: 1.8 }}>
          {REST.map(([n, who, place]) => `${n} ${who} · ${place}`).join("　")}
        </p>
      </main>
      <div className="bar fade" style={{ animationDelay: "2.9s" }}>
        <Link href={`/p/${p.code}/accept`} className="btn">제가 받게 되었네요</Link>
      </div>
    </div>
  );
}
