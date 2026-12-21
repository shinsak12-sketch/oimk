"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Head, Item, flash } from "@/components/ui";
import { APPLICANTS, post } from "@/lib/sample";

export default function PickPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const p = post(code);
  const [sel, setSel] = useState(0);
  const [spare, setSpare] = useState<number | null>(null);
  return (
    <>
      <Head title="받을 분 고르기" />
      <main className="mn" style={{ gap: 20 }}>
        <Item art={p.art} bg={p.bg} title={p.title} sub={`조건 미션 · 신청 ${APPLICANTS.length}명`}
          third={<span className="grn" style={{ fontSize: 13 }}>신청 마감됨</span>} />
        <p className="u sf" style={{ fontSize: 17, lineHeight: 1.6 }}>내가 건 조건 — 「머그컵」으로 삼행시를 지어 주세요</p>
        <fieldset className="u col" style={{ gap: 10 }}>
          <legend className="lb" style={{ marginBottom: 10 }}>신청자</legend>
          {APPLICANTS.map((a, i) => (
            <label key={a.name} className="opt" style={{ alignItems: "flex-start" }}>
              <input type="radio" name="a" checked={sel === i} onChange={() => { setSel(i); if (spare === i) setSpare(null); }} style={{ marginTop: 2 }} />
              <span className="col grow" style={{ gap: 6 }}>
                <span className="rw" style={{ gap: 8 }}>
                  <b style={{ fontWeight: 500 }}>{a.name}</b><span className="mu">{a.place}</span>
                  <span className="tg" style={{ marginLeft: "auto", borderColor: a.match ? "var(--green)" : "var(--red)", color: a.match ? "var(--green)" : "var(--red)" }}>
                    {a.match ? "조건 일치" : "다른 제안"}
                  </span>
                </span>
                <span style={{ fontSize: 14, fontWeight: 300, lineHeight: 1.6 }}>{a.answer}</span>
                <span className="mu" style={{ fontSize: 12 }}>{a.sub}{spare === i ? " · 예비 1순위" : ""}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <p className="note">고른 분이 하루 넘게 답하지 않으면 예비로 정한 분에게 넘길 수 있습니다.</p>
      </main>
      <div className="bar">
        <button className="btn2" onClick={() => {
          const next = APPLICANTS.findIndex((_, i) => i !== sel && i !== spare);
          setSpare(next);
          flash(`${APPLICANTS[next].name} 님을 예비로 정했습니다`);
        }}>예비 지정</button>
        <button className="btn" onClick={() => { flash(`${APPLICANTS[sel].name} 님께 알렸습니다`); router.push("/mine"); }}>
          {APPLICANTS[sel].name} 님께 드리기
        </button>
      </div>
    </>
  );
}
