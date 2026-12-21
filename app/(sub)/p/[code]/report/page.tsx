"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Head, Item, flash } from "@/components/ui";
import { METHOD, post } from "@/lib/sample";

const REASONS = [
  ["올릴 수 없는 물건", "의약품, 주류, 개봉한 식품, 회사 자산 등"],
  ["돈이나 대가를 요구함", "운임을 넘는 금액, 수고비, 판매 유도"],
  ["내용이 사실과 다름", "상태나 구성이 설명과 크게 다름"],
  ["부적절한 말과 행동", "욕설, 비방, 불쾌한 표현"],
  ["그 밖의 문제", ""],
];

export default function ReportPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const p = post(code);
  const [r, setR] = useState<number | null>(null);
  const [text, setText] = useState("");
  return (
    <>
      <Head title="신고하기" />
      <main className="mn" style={{ gap: 20 }}>
        <Item art={p.art} bg={p.bg} title={p.title} sub={`${p.giver} · ${p.place} · ${METHOD[p.method].name}`}
          third={<span className="red" style={{ fontSize: 13 }}>이 글을 신고합니다</span>} />
        <fieldset className="u col" style={{ gap: 10 }}>
          <legend className="lb" style={{ marginBottom: 10 }}>어떤 문제인가요</legend>
          {REASONS.map(([t, d], i) => (
            <label key={t} className="opt">
              <input type="radio" name="r" checked={r === i} onChange={() => setR(i)} />
              <span className="col grow"><span style={{ fontWeight: 500 }}>{t}</span>{d && <span className="mu">{d}</span>}</span>
            </label>
          ))}
        </fieldset>
        <section className="u col" style={{ gap: 6 }}>
          <label htmlFor="rt" className="lb">자세한 내용</label>
          <textarea id="rt" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="운영자가 확인할 수 있도록 적어 주세요"
            style={{ resize: "none", fontSize: 15, lineHeight: 1.6 }} />
        </section>
        <p className="note">누가 신고했는지는 상대에게 알리지 않습니다. 물건의 하자나 분실처럼 두 분 사이의 일은 운영자가 판단하지 않습니다.</p>
      </main>
      <div className="bar">
        <button className="btn" disabled={r === null} onClick={() => { flash("신고를 접수했습니다"); router.back(); }}>신고 보내기</button>
      </div>
    </>
  );
}
