"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Art } from "@/components/Art";
import { Icon } from "@/components/Icon";
import { useMe } from "@/components/MeProvider";
import { METHOD, POSTS } from "@/lib/sample";

const FILTERS = ["전체", "택배 가능", "우리 근무지", "마감 임박", "육아·아동", "가전·디지털", "생활·주방"] as const;

export default function BrowsePage() {
  const { me } = useMe();
  const [q, setQ] = useState("");
  const [f, setF] = useState<(typeof FILTERS)[number]>("전체");
  const [sort, setSort] = useState<"최신순" | "관심순">("최신순");

  const list = useMemo(() => {
    let r = POSTS.filter((p) => !q.trim() || p.title.includes(q.trim()));
    if (f === "택배 가능") r = r.filter((p) => p.ways.includes("택배"));
    else if (f === "우리 근무지") r = r.filter((p) => p.place === me.workplace);
    else if (f === "마감 임박") r = r.filter((p) => /오늘|남음/.test(`${p.deadline ?? ""}${p.left ?? ""}`));
    else if (f !== "전체") r = r.filter((p) => p.cat === f);
    if (sort === "관심순") r = [...r].sort((a, b) => b.likes - a.likes);
    return r;
  }, [q, f, sort, me.workplace]);

  return (
    <>
      <header className="hd" style={{ padding: "14px 20px 6px" }}><h1>둘러보기</h1></header>
      <div className="rw" style={{ gap: 10, margin: "6px 20px 0", borderBottom: "1px solid var(--green)" }}>
        <Icon name="search" size={20} />
        <label htmlFor="sq" style={{ position: "absolute", left: -9999 }}>검색</label>
        <input id="sq" placeholder="물건 이름으로 찾기" value={q} onChange={(e) => setQ(e.target.value)}
          style={{ border: 0, boxShadow: "none" }} />
        {q && <button aria-label="지우기" className="ib" style={{ width: 32, height: 32 }} onClick={() => setQ("")}><Icon name="x" size={16} /></button>}
      </div>
      <div className="snap" style={{ gap: 8, padding: "14px 20px 0" }}>
        {FILTERS.map((x) => (
          <button key={x} className={f === x ? "on" : "ch"} aria-pressed={f === x} onClick={() => setF(x)} style={{ whiteSpace: "nowrap" }}>
            {x}
          </button>
        ))}
      </div>
      <main className="mn" style={{ gap: 0, paddingTop: 16 }}>
        <div className="rw" style={{ justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--green)" }}>
          <span className="lb">나눔 중 {list.length}건</span>
          <button className="rw mu" style={{ gap: 6 }} onClick={() => setSort(sort === "최신순" ? "관심순" : "최신순")}>
            <Icon name="filter" size={16} />{sort}
          </button>
        </div>
        <div key={`${f}${sort}${q}`} className="col">
          {list.map((p) => (
            <Link key={p.code} href={`/p/${p.code}`} className="u rw card" style={{ gap: 14, padding: "16px 0", borderBottom: "1px solid var(--line)", alignItems: "flex-start" }}>
              <span style={{ width: 96, height: 96, flex: "none", display: "block" }}><Art name={p.art} bg={p.bg} /></span>
              <span className="col grow" style={{ gap: 4, minWidth: 0 }}>
                <span style={{ fontSize: 16, fontWeight: 500 }}>{p.title}</span>
                <span className="mu">{p.place} · {p.ways}</span>
                <span className="rw" style={{ gap: 8, marginTop: 2 }}>
                  <span className="tg">{METHOD[p.method].name}</span>
                  {(p.deadline || p.left) && <span className="red" style={{ fontSize: 12 }}>{p.deadline ?? p.left}</span>}
                </span>
                <span className="mu" style={{ fontSize: 12 }}>
                  {p.applicants ? `신청 ${p.applicants}명 · ` : ""}관심 {p.likes} · {p.ago}
                </span>
              </span>
            </Link>
          ))}
          {!list.length && (
            <div className="u col" style={{ gap: 10, padding: "48px 0", alignItems: "center", textAlign: "center" }}>
              <Icon name="search" size={28} />
              <p className="sf" style={{ fontSize: 18 }}>찾는 물건이 아직 없습니다</p>
              <p className="mu">다른 이름으로 찾거나 조건을 바꿔 보세요.</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
