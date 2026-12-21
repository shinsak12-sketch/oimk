"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { flash } from "@/components/ui";
import { CHATS } from "@/lib/sample";

type Msg = { mine: boolean; text: string };
const FIRST: Msg[] = [
  { mine: false, text: "안녕하세요, 축하드려요. 부산이시라 택배가 낫겠죠?" },
  { mine: true, text: "네, 편의점 택배면 좋겠습니다. 집 앞에 GS25가 있어요." },
  { mine: false, text: "그럼 화요일까지 접수할게요. 위에 약속 올려 두었으니 확인해 주세요." },
];

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const c = CHATS.find((x) => x.id === id) ?? CHATS[0];
  const [msgs, setMsgs] = useState<Msg[]>(FIRST);
  const [text, setText] = useState("");
  const [edit, setEdit] = useState(false);
  const [day, setDay] = useState("12월 22일(화)까지 접수");
  const [sent, setSent] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs]);

  return (
    <div className="col grow" style={{ height: "100dvh" }}>
      <header className="hd" style={{ borderBottom: "1px solid var(--line)" }}>
        <button aria-label="뒤로" className="ib" onClick={() => router.back()}><Icon name="back" /></button>
        <span className="col grow" style={{ gap: 1 }}>
          <span><b className="sf" style={{ fontSize: 18 }}>{c.real}</b> <span className="mu">{c.nick}</span></span>
          <span className="mu" style={{ fontSize: 12 }}>{c.place} · {c.item}</span>
        </span>
        <Link href={`/p/${c.id}/report`} aria-label="신고" className="ib"><Icon name="flag" size={20} /></Link>
      </header>
      <section className="u col" style={{ margin: "14px 20px 0", border: "1.5px solid var(--green)" }}>
        <div className="rw" style={{ justifyContent: "space-between", padding: "10px 14px", background: "var(--green)", color: "#fff" }}>
          <span className="lb">약속 제안</span>
          <span style={{ fontSize: 12, opacity: 0.9 }}>{sent ? "내가 보냄 · 방금" : `${c.real} 님이 보냄 · 방금`}</span>
        </div>
        <dl style={{ margin: 0, padding: "4px 14px", fontSize: 14 }}>
          {[["받는 방법", "편의점 택배 (GS25)"], ["보내는 날", day], ["운임", "받는 분 부담 · 접수 후 영수증 공유"]].map(([k, v], i) => (
            <div key={k} className="rw" style={{ padding: "10px 0", borderBottom: i < 2 ? "1px solid var(--line)" : 0 }}>
              <dt className="mu" style={{ width: 78, flex: "none" }}>{k}</dt>
              <dd style={{ margin: 0, flex: 1 }}>
                {edit && k === "보내는 날"
                  ? <input aria-label="보내는 날" value={day} onChange={(e) => setDay(e.target.value)} style={{ fontSize: 14, padding: "4px 0" }} />
                  : v}
              </dd>
            </div>
          ))}
        </dl>
        <div className="rw" style={{ gap: 8, padding: "4px 14px 14px" }}>
          {edit ? (
            <button className="btn small grow" style={{ flex: 1 }} onClick={() => { setEdit(false); setSent(true); flash("고친 약속을 다시 제안했습니다"); }}>이 내용으로 다시 제안</button>
          ) : sent ? (
            <span className="mu" style={{ padding: "10px 0" }}>{c.real} 님의 답을 기다리고 있습니다</span>
          ) : (
            <>
              <button className="btn2 small" onClick={() => setEdit(true)}>고쳐서 다시 제안</button>
              <Link href={`/chats/${c.id}/ship`} className="btn small" style={{ flex: 1 }} onClick={() => flash("약속이 확정되었습니다")}>이대로 약속</Link>
            </>
          )}
        </div>
      </section>
      <main className="col grow" style={{ padding: "16px 20px", gap: 10, overflowY: "auto" }}>
        <span className="mu" style={{ alignSelf: "center", fontSize: 12 }}>12월 20일 일요일</span>
        {msgs.map((m, i) => (
          <div key={i} className="u" style={{
            alignSelf: m.mine ? "flex-end" : "flex-start", maxWidth: "76%", fontSize: 15, lineHeight: 1.55, padding: "10px 14px",
            background: m.mine ? "var(--green)" : "#fff", color: m.mine ? "#fff" : "inherit", border: m.mine ? 0 : "1px solid var(--green)",
          }}>{m.text}</div>
        ))}
        <p className="mu" style={{ textAlign: "center", fontSize: 12, lineHeight: 1.6, marginTop: 6 }}>
          양쪽이 동의한 약속만 효력이 있습니다.<br />합의가 어려우면 불이익 없이 그만둘 수 있습니다.
        </p>
        <div ref={end} />
      </main>
      <form className="bar" style={{ alignItems: "center", gap: 8, padding: "10px 12px calc(12px + env(safe-area-inset-bottom))" }} onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setMsgs([...msgs, { mine: true, text: text.trim() }]);
        setText("");
      }}>
        <button type="button" aria-label="사진 보내기" className="ib" onClick={() => flash("사진 보내기는 준비하고 있습니다")}><Icon name="camera" /></button>
        <label htmlFor="cm" style={{ position: "absolute", left: -9999 }}>메시지</label>
        <input id="cm" placeholder="메시지 입력" value={text} onChange={(e) => setText(e.target.value)} style={{ border: 0, boxShadow: "none" }} />
        <button className="btn small" style={{ width: 64 }} disabled={!text.trim()}>보내기</button>
      </form>
    </div>
  );
}
