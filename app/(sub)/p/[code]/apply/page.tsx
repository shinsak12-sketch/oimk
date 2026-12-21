"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Head, Item, flash } from "@/components/ui";
import { METHOD, post } from "@/lib/sample";

export default function ApplyPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const p = post(code);
  const m = METHOD[p.method];
  const ways = p.ways.split(" · ");
  const [num, setNum] = useState("38");
  const [quiz, setQuiz] = useState<number | null>(null);
  const [answer, setAnswer] = useState("");
  const [qty, setQty] = useState(1);
  const [way, setWay] = useState(0);
  const [offer, setOffer] = useState("");
  const [msg, setMsg] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);

  const n = Number(num);
  const numberOk = Number.isInteger(n) && n >= 1 && n <= 100;
  const ready =
    agree &&
    (p.method !== "number" || numberOk) &&
    (p.method !== "quiz" || quiz !== null) &&
    (p.method !== "mission" || answer.trim().length > 0) &&
    (way < ways.length || offer.trim().length > 0);
  const label =
    p.method === "number" ? `${numberOk ? n : "숫자"}로 신청 보내기`
    : p.method === "nth" ? `${p.applicants + 1}번째로 신청하기`
    : m.cta;

  function submit() {
    if (!ready || busy) return;
    setBusy(true);
    setTimeout(() => {
      if (p.code === "chair") router.push(`/p/${p.code}/result`);
      else if (p.method === "first" && way < ways.length) { flash("받는 분으로 정해졌습니다"); router.push(`/p/${p.code}/accept`); }
      else { flash("신청을 보냈습니다"); router.push("/mine"); }
    }, 600);
  }

  return (
    <>
      <Head title="나눔 신청" />
      <main className="mn">
        <Item art={p.art} bg={p.bg} title={p.title} sub={`${p.giver} · ${p.place} · ${m.name}`}
          third={<span className="red" style={{ fontSize: 13 }}>{p.deadline ?? p.left}</span>} />

        {p.method === "number" && (
          <section className="u col" style={{ gap: 10 }}>
            <label htmlFor="num" className="lb">내가 고른 숫자</label>
            <div className="rw" style={{ gap: 14, alignItems: "flex-end" }}>
              <input id="num" inputMode="numeric" maxLength={3} value={num} onChange={(e) => setNum(e.target.value.replace(/\D/g, ""))}
                className="sf" style={{ fontSize: 54, width: 120, padding: "0 0 4px", textAlign: "center", borderBottom: "2px solid var(--green)" }} />
              <span className={numberOk || !num ? "mu" : "red"} style={{ paddingBottom: 12, fontSize: 13 }}>
                1부터 100 사이. 같은 숫자면 먼저 신청한 분이 받습니다
              </span>
            </div>
          </section>
        )}
        {p.method === "draw" && (
          <section className="u col" style={{ gap: 8, padding: 18, background: "var(--wash)" }}>
            <span className="rw" style={{ gap: 8, alignItems: "baseline" }}>
              <span className="sf" style={{ fontSize: 48, lineHeight: 1 }}>{p.applicants}</span>
              <span style={{ fontSize: 15, fontWeight: 500 }}>명이 뽑기를 기다립니다</span>
            </span>
            <p className="mu" style={{ lineHeight: 1.6 }}>{m.rule}</p>
          </section>
        )}
        {p.method === "nth" && (
          <section className="u col" style={{ gap: 8, padding: 18, background: "var(--wash)" }}>
            <span className="rw" style={{ gap: 8, alignItems: "baseline" }}>
              <span className="sf" style={{ fontSize: 48, lineHeight: 1 }}>{p.applicants + 1}</span>
              <span style={{ fontSize: 15, fontWeight: 500 }}>번째로 신청하게 됩니다</span>
            </span>
            <p className="mu" style={{ lineHeight: 1.6 }}>{m.rule} 숫자는 마감 뒤에 공개됩니다.</p>
          </section>
        )}
        {p.method === "quiz" && p.quiz && (
          <fieldset className="u col" style={{ gap: 10 }}>
            <legend className="lb" style={{ marginBottom: 8 }}>나눔자가 낸 문제</legend>
            <p className="sf" style={{ fontSize: 20, lineHeight: 1.5, marginBottom: 4 }}>{p.quiz.q}</p>
            {p.quiz.options.map((o, i) => (
              <label key={o} className="opt"><input type="radio" name="quiz" checked={quiz === i} onChange={() => setQuiz(i)} />{o}</label>
            ))}
            <p className="mu">{m.rule}</p>
          </fieldset>
        )}
        {p.method === "mission" && (
          <section className="u col" style={{ gap: 8 }}>
            <span className="lb">나눔자가 건 조건</span>
            <p className="sf" style={{ fontSize: 20, lineHeight: 1.5 }}>「{p.mission}」</p>
            <label htmlFor="ans" style={{ position: "absolute", left: -9999 }}>내 답</label>
            <textarea id="ans" rows={3} placeholder="답을 적어 주세요" value={answer} maxLength={200} onChange={(e) => setAnswer(e.target.value)}
              style={{ resize: "none", fontSize: 15, lineHeight: 1.6 }} />
            <span className="mu" style={{ fontSize: 12 }}>나눔자와 다른 신청자에게 보입니다 · {answer.length} / 200</span>
          </section>
        )}
        {p.method === "first" && (
          <section className="u col" style={{ gap: 12, padding: 18, background: "var(--wash)" }}>
            <span className="sf" style={{ fontSize: 20 }}>지금 신청하면 바로 정해집니다</span>
            <p className="mu" style={{ lineHeight: 1.6 }}>나눔자가 올린 조건 그대로 신청하면 바로 받는 분이 됩니다. 다른 방법을 제안하면 나눔자가 확인한 뒤 정해집니다.</p>
            <div className="rw" style={{ justifyContent: "space-between" }}>
              <span className="col"><span style={{ fontSize: 14, fontWeight: 700 }}>받을 개수</span><span className="mu" style={{ fontSize: 12 }}>한 분당 1개까지</span></span>
              <span className="rw" style={{ gap: 14 }}>
                <button aria-label="줄이기" className="ib" style={{ border: "1px solid var(--line-strong)", background: "#fff" }} disabled={qty <= 1} onClick={() => setQty(1)}><Icon name="minus" size={16} /></button>
                <span className="sf" style={{ fontSize: 22 }}>{qty}</span>
                <button aria-label="늘리기" className="ib" style={{ border: "1px solid var(--line-strong)", background: "#fff" }} onClick={() => flash("한 분당 1개까지 받을 수 있습니다")}><Icon name="plus" size={16} /></button>
              </span>
            </div>
          </section>
        )}

        <fieldset className="u col" style={{ gap: 10 }}>
          <legend className="lb" style={{ marginBottom: 10 }}>받는 방법</legend>
          {ways.map((w, i) => (
            <label key={w} className="opt">
              <input type="radio" name="way" checked={way === i} onChange={() => setWay(i)} />
              <span className="col grow">
                <span style={{ fontWeight: 500 }}>{w.includes("택배") ? `${w.replace(/ \(.*\)/, "")}로 받기` : w === "직접 전달" ? "직접 만나서 받기" : "두고 간 자리에서 받기"}</span>
                <span className="mu">{w.includes("택배") ? (w.includes("나눔자 부담") ? "운임은 나눔자가 부담합니다" : "운임은 받는 분 부담 · 3,000원 안팎") : `${p.place} 1층 부근`}</span>
              </span>
            </label>
          ))}
          <label className="opt">
            <input type="radio" name="way" checked={way === ways.length} onChange={() => setWay(ways.length)} />
            <span className="col grow"><span style={{ fontWeight: 500 }}>다른 방법 제안하기</span><span className="mu">나눔자가 협의 가능으로 열어 두었습니다</span></span>
          </label>
          {way === ways.length && (
            <input className="pane" aria-label="제안할 방법" placeholder="예: 금요일 퇴근길에 대전역에서" value={offer} onChange={(e) => setOffer(e.target.value)} style={{ fontSize: 15 }} />
          )}
        </fieldset>
        <section className="u col" style={{ gap: 6 }}>
          <label htmlFor="msg" className="lb">나눔자에게 한마디 <span className="mu" style={{ letterSpacing: 0, fontWeight: 400 }}>선택</span></label>
          <textarea id="msg" rows={2} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="어떻게 쓰실지 적어 주시면 나눔자가 반가워합니다"
            style={{ resize: "none", fontSize: 15, fontWeight: 300, lineHeight: 1.6 }} />
        </section>
        <label className="u rw" style={{ gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: 1.5 }}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 1 }} />
          선정되어 약속이 확정되면 꼭 지키겠습니다
        </label>
        <p className="note">연락처와 주소는 지금 묻지 않습니다. 선정되어 수락하면 나눔자와 채팅이 열리고, 그때 서로 실명이 보입니다.</p>
      </main>
      <div className="bar">
        <button className="btn" disabled={!ready || busy} onClick={submit}>
          {busy ? <span className="spin" aria-label="보내는 중" /> : label}
        </button>
      </div>
    </>
  );
}
