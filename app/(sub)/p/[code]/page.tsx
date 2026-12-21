"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Art } from "@/components/Art";
import { Icon } from "@/components/Icon";
import { useMe } from "@/components/MeProvider";
import { Avatar, flash } from "@/components/ui";
import { COMMENTS, GIVERS, METHOD, POSTS, post } from "@/lib/sample";

const BG = ["", "#EFEBE3", "#E9EEE9"];

export default function DetailPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const { me } = useMe();
  const p = post(code);
  const m = METHOD[p.method];
  const giver = GIVERS[p.giver];
  const [slide, setSlide] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState(COMMENTS.map((c) => ({ ...c, a: c.a as string | null })));
  const [text, setText] = useState("");
  const others = POSTS.filter((x) => x.giver === p.giver && x.code !== p.code).slice(0, 3);

  return (
    <>
      <div className="u" style={{ height: 350, position: "relative" }}>
        <div className="snap" style={{ height: "100%" }} onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {BG.map((bg, i) => (
            <span key={i} style={{ width: "100%", height: "100%", display: "block" }}><Art name={p.art} bg={bg || p.bg} /></span>
          ))}
        </div>
        <button aria-label="뒤로" className="ib" style={{ position: "absolute", left: 12, top: 12, background: "#fff" }} onClick={() => router.back()}><Icon name="back" /></button>
        <span className="rw" style={{ position: "absolute", right: 12, top: 12, gap: 8 }}>
          <button aria-label="공유" className="ib" style={{ background: "#fff" }} onClick={async () => {
            try { await navigator.clipboard.writeText(location.href); flash("주소를 복사했습니다"); } catch { flash("주소를 복사하지 못했습니다"); }
          }}><Icon name="share" size={20} /></button>
          <Link href={`/p/${p.code}/report`} aria-label="신고" className="ib" style={{ background: "#fff" }}><Icon name="flag" size={20} /></Link>
        </span>
        <span style={{ position: "absolute", left: 0, bottom: 0, background: "var(--green)", color: "#fff", fontSize: 12, letterSpacing: 2, padding: "5px 10px" }}>
          {String(slide + 1).padStart(2, "0")} / {String(BG.length).padStart(2, "0")}
        </span>
      </div>
      <main className="mn" style={{ paddingTop: 20, gap: 22 }}>
        <section className="u col" style={{ gap: 10 }}>
          <span className="lb">{p.cat} · {p.ago}</span>
          <h1 className="sf" style={{ fontSize: 25, lineHeight: 1.4, whiteSpace: "pre-line" }}>{p.headline ?? p.title}</h1>
          <p style={{ fontSize: 15, fontWeight: 300, lineHeight: 1.7 }}>{p.desc}</p>
        </section>
        <section className="u col" style={{ gap: 10, padding: 16, background: "var(--wash)" }}>
          <div className="rw" style={{ justifyContent: "space-between" }}>
            <span className="tgk">{m.name}</span>
            <span className="red" style={{ fontSize: 14 }}>{p.deadline ?? p.left}</span>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6 }}>{m.rule}</p>
          {p.mission && <p className="sf" style={{ fontSize: 16 }}>「{p.mission}」</p>}
          <span className="mu">지금까지 {p.applicants}명 신청 · 관심 {p.likes + (liked ? 1 : 0)}</span>
        </section>
        <dl className="u" style={{ margin: 0, borderTop: "1px solid var(--green)", fontSize: 14 }}>
          {[["상태", p.condition], ["크기", p.size]].map(([k, v]) => (
            <div key={k} className="rw" style={{ padding: "13px 0", borderBottom: "1px solid var(--line)" }}>
              <dt className="mu" style={{ width: 96, flex: "none" }}>{k}</dt><dd style={{ margin: 0 }}>{v}</dd>
            </div>
          ))}
        </dl>
        <section className="u col">
          <div className="rw" style={{ justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--green)" }}>
            <h2 className="lb">나눔자가 바라는 조건</h2><span className="mu">약속은 선정 뒤 함께 정합니다</span>
          </div>
          {[["받는 방법", p.ways, true], ["시간", "평일 점심 · 퇴근 후", true], ["장소", `${p.place} 1층 부근`, true], ["택배 운임", "받는 분 부담 · 3,000원 안팎", false]].map(([k, v, nego]) => (
            <div key={k as string} className="rw" style={{ padding: "13px 0", borderBottom: "1px solid var(--line)", fontSize: 14, gap: 8 }}>
              <span className="mu" style={{ width: 88, flex: "none" }}>{k}</span><span className="grow">{v}</span>
              {nego && <span className="tg">협의 가능</span>}
            </div>
          ))}
        </section>
        <section className="u rw" style={{ gap: 12, padding: "14px 0", borderTop: "1px solid var(--green)", borderBottom: "1px solid var(--green)" }}>
          <Avatar name={p.giver} />
          <span className="col grow" style={{ gap: 2 }}>
            <span style={{ fontSize: 15, fontWeight: 500 }}>{p.giver} <span className="tg" style={{ marginLeft: 4 }}>{giver.grade}</span></span>
            <span className="mu">{p.place} · 나눔 {giver.gives}회 · 감사 인사 {giver.thanks}개</span>
          </span>
        </section>
        <section className="u col" style={{ gap: 14 }}>
          <h2 className="lb">문의 댓글 {comments.length}</h2>
          {comments.map((c, i) => (
            <div key={i} className="col pop" style={{ gap: 4, fontSize: 14, lineHeight: 1.6 }}>
              <span><b style={{ fontWeight: 500 }}>{c.who}</b> <span className="mu">{c.place}</span></span>
              <span style={{ fontWeight: 300 }}>{c.q}</span>
              {c.a && <span style={{ paddingLeft: 12, borderLeft: "2px solid var(--green)", marginTop: 4 }}><b style={{ fontWeight: 500 }}>{p.giver}</b> {c.a}</span>}
            </div>
          ))}
          <form className="rw" style={{ gap: 8 }} onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            setComments([...comments, { who: me.nickname, place: me.workplace, q: text.trim(), a: null }]);
            setText("");
          }}>
            <label htmlFor="q" style={{ position: "absolute", left: -9999 }}>문의 입력</label>
            <input id="q" placeholder="궁금한 점을 남겨 주세요. 모두에게 보입니다" style={{ fontSize: 14 }} value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn2 small" disabled={!text.trim()}>남기기</button>
          </form>
        </section>
        {others.length > 0 && (
          <section className="u col" style={{ gap: 12 }}>
            <h2 className="lb">{p.giver} 님의 다른 나눔</h2>
            <div className="rw" style={{ gap: 8, alignItems: "flex-start" }}>
              {others.map((o) => (
                <Link key={o.code} href={`/p/${o.code}`} className="col grow card" style={{ gap: 6, minWidth: 0 }}>
                  <span style={{ height: 104, display: "block" }}><Art name={o.art} bg={o.bg} /></span>
                  <span style={{ fontSize: 13 }}>{o.title}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
        <p className="note">무상 나눔이라 교환·반환 의무가 없습니다. 선정되기 전에는 1:1 대화가 열리지 않습니다.</p>
      </main>
      <div className="bar">
        <button aria-label="관심 등록" aria-pressed={liked} className={`btn2${liked ? " heart-on" : ""}`} style={{ width: 54, padding: 0 }}
          onClick={() => { setLiked(!liked); flash(liked ? "관심에서 뺐습니다" : "관심에 담았습니다"); }}>
          <Icon name="heart" />
        </button>
        <Link href={`/p/${p.code}/apply`} className="btn">{m.cta}</Link>
      </div>
    </>
  );
}
