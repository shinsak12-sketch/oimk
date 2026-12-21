"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Art } from "@/components/Art";
import { Icon } from "@/components/Icon";
import { Count, MoreLink } from "@/components/ui";
import { METHOD, POSTS, STORIES, post, type Post } from "@/lib/sample";

const HERO = ["chair", "lamp", "mug", "plant", "book", "suitcase"].map(post);
const HOT = ["monitor", "kettle", "suitcase"].map(post);
const NEW = ["mug", "lamp", "keyboard", "plant", "headphones", "blocks"].map(post);
const TABS = ["추천", "새 나눔", "마감 임박", "나눔 이야기"] as const;

function Card({ p }: { p: Post }) {
  return (
    <Link href={`/p/${p.code}`} className="col card" style={{ gap: 6 }}>
      <span style={{ height: 150, display: "block", position: "relative" }}>
        <Art name={p.art} bg={p.bg} />
        <span className="tgk" style={{ position: "absolute", left: 0, bottom: 0 }}>
          {METHOD[p.method].name}{p.left ? ` · ${p.left}` : ""}
        </span>
      </span>
      <span style={{ fontSize: 15, fontWeight: 500 }}>{p.title}</span>
      <span className="mu">{p.place} · {p.ago}</span>
    </Link>
  );
}

export default function HomePage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("추천");
  const [slide, setSlide] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const all = tab === "추천";

  return (
    <>
      <header className="rw" style={{ justifyContent: "space-between", padding: "14px 20px 4px" }}>
        <h1 style={{ fontSize: 17, fontWeight: 700, letterSpacing: 5 }}>오이마켓</h1>
        <span className="rw">
          <Link href="/browse" aria-label="검색" className="ib"><Icon name="search" /></Link>
          <Link href="/notifications" aria-label="알림 3건" className="ib" style={{ position: "relative" }}>
            <Icon name="bell" />
            <span className="pop" style={{ position: "absolute", top: 6, right: 4, minWidth: 16, height: 16, background: "var(--red)", color: "#fff", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>3</span>
          </Link>
        </span>
      </header>
      <div role="tablist" aria-label="홈 분류" className="seg">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <main className="col grow" key={tab}>
        {all && (
          <>
            <div style={{ position: "relative" }} className="u">
              <div ref={rail} className="snap" onScroll={(e) => {
                const el = e.currentTarget;
                setSlide(Math.round(el.scrollLeft / el.clientWidth));
              }}>
                {HERO.map((p, i) => (
                  <Link key={p.code} href={`/p/${p.code}`} style={{ width: "100%", height: 330, position: "relative", color: "#fff", display: "block" }}>
                    <span style={{ position: "absolute", inset: 0 }}><Art name={p.art} bg={p.bg} /></span>
                    <span style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(6,40,24,0) 22%,rgba(6,40,24,.62) 58%,rgba(6,40,24,.88))" }} />
                    <span className="tgk" style={{ position: "absolute", left: 20, top: 16, background: "#fff", color: "var(--green)" }}>{METHOD[p.method].name}</span>
                    <span className="col" style={{ position: "absolute", left: 20, right: 20, bottom: 26, gap: 6 }}>
                      <span style={{ fontSize: 12, letterSpacing: 2 }}>오늘의 나눔 · {String(i + 1).padStart(2, "0")} / {String(HERO.length).padStart(2, "0")}</span>
                      <span className="sf" style={{ fontSize: 27, lineHeight: 1.35, whiteSpace: "pre-line" }}>{p.headline ?? p.title}</span>
                      <span style={{ fontSize: 13, opacity: 0.9 }}>{p.title} · {p.place} · {p.deadline ?? p.left}</span>
                    </span>
                  </Link>
                ))}
              </div>
              <div className="rw" style={{ position: "absolute", left: 20, right: 20, bottom: 12, gap: 4 }} aria-hidden="true">
                {HERO.map((p, i) => (
                  <span key={p.code} style={{ flex: 1, height: 2, background: i === slide ? "#fff" : "rgba(255,255,255,.35)", transition: "background .3s" }} />
                ))}
              </div>
            </div>
            <section className="u rw" style={{ padding: "0 20px", borderBottom: "1px solid var(--green)" }}>
              {[[326, "지금까지 나눈 물건"], [214, "함께한 이웃"], [48, "이번 달 나눔"]].map(([n, l], i) => (
                <div key={l} className="col grow" style={{ gap: 2, padding: "16px 0" }}>
                  <span className="sf" style={{ fontSize: 26 }}><Count to={n as number} delay={200 + i * 120} /></span>
                  <span className="mu" style={{ fontSize: 12 }}>{l}</span>
                </div>
              ))}
            </section>
            <Link href="/rank" className="u rw" style={{ gap: 12, padding: "14px 20px", borderBottom: "1px solid var(--line)" }}>
              <span className="lb" style={{ flex: "none", color: "var(--green)" }}>12월의 나눔왕</span>
              <span style={{ flex: 1, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                <b className="sf">1</b> 느린호수 <span className="mu">142</span>
                <b className="sf" style={{ marginLeft: 14 }}>2</b> 귤나무 <span className="mu">118</span>
              </span>
              <span className="link" style={{ fontSize: 13, flex: "none" }}>순위 보기</span>
            </Link>
          </>
        )}
        {(all || tab === "마감 임박") && (
          <section className="u" style={{ padding: "22px 0 0" }}>
            <div className="rw" style={{ justifyContent: "space-between", margin: "0 20px 12px" }}>
              <h2 className="sf" style={{ fontSize: 19 }}>곧 마감됩니다</h2>
              <MoreLink href="/browse">모두 보기</MoreLink>
            </div>
            <div className="snap" style={{ gap: 12, padding: "0 20px", scrollPaddingLeft: 20 }}>
              {HOT.map((p) => (
                <Link key={p.code} href={`/p/${p.code}`} className="col card" style={{ width: 168, gap: 6 }}>
                  <span style={{ height: 168, display: "block", position: "relative" }}>
                    <Art name={p.art} bg={p.bg} />
                    <span className="tgk" style={{ position: "absolute", left: 0, top: 0, background: "var(--red)" }}>{p.deadline ?? p.left}</span>
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 500 }}>{p.title}</span>
                  <span className="mu">{METHOD[p.method].name} · {p.applicants ? `신청 ${p.applicants}명` : p.place}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
        {(all || tab === "새 나눔") && (
          <section className="u" style={{ padding: "26px 20px 0" }}>
            <div className="rw" style={{ justifyContent: "space-between", marginBottom: 12 }}>
              <h2 className="sf" style={{ fontSize: 19 }}>새로 온 물건</h2>
              <MoreLink href="/browse">모두 보기</MoreLink>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px 12px" }}>
              {(all ? NEW : POSTS).map((p) => <Card key={p.code} p={p} />)}
            </div>
          </section>
        )}
        {(all || tab === "나눔 이야기") && (
          <section className="u col" style={{ padding: "28px 20px 0", gap: 12 }}>
            <h2 className="sf" style={{ fontSize: 19 }}>나눔 이야기</h2>
            {STORIES.map((s) => (
              <figure key={s.q} className="col" style={{ margin: 0, gap: 8, padding: 18, background: "var(--wash)" }}>
                <blockquote className="sf" style={{ margin: 0, fontSize: 16, lineHeight: 1.65 }}>“{s.q}”</blockquote>
                <figcaption className="mu">{s.who} · {s.what}</figcaption>
              </figure>
            ))}
          </section>
        )}
        <div style={{ height: 32 }} />
      </main>
    </>
  );
}
