"use client";
import { useState } from "react";
import { Head, Stat, flash } from "@/components/ui";

const REPORTS = [
  { tag: "대가 요구", t: "전기 주전자 · 밤식빵", d: "댓글에서 택배비와 별도로 5,000원을 보내 달라고 했습니다.", who: "신고 2건 · 3시간 전" },
  { tag: "금지 품목", t: "홍삼 스틱 30포 · 파란우산", d: "건강기능식품으로 보입니다.", who: "신고 1건 · 어제" },
  { tag: "사실과 다름", t: "무선 청소기 · 도토리묵", d: "거의 새것이라 했는데 배터리가 10분을 못 갑니다.", who: "신고 1건 · 어제" },
];
const FIRST_ADMINS = [["느린호수", "박지호 · 서울 본사", true], ["귤나무", "이도현 · 서울 본사", false], ["바다우체국", "정하늘 · 부산", false]] as const;

export default function AdminPage() {
  const [done, setDone] = useState<string[]>([]);
  const [admins, setAdmins] = useState<string[]>(FIRST_ADMINS.map((a) => a[0]));
  const [ban, setBan] = useState(false);
  const left = REPORTS.filter((r) => !done.includes(r.t));
  const act = (t: string, msg: string) => { setDone([...done, t]); flash(msg); };
  return (
    <>
      <Head title="운영" />
      <main className="mn" style={{ gap: 26 }}>
        <section className="u rw" style={{ borderTop: "1px solid var(--green)", borderBottom: "1px solid var(--green)" }}>
          <Stat value={left.length} label="처리할 신고" /><Stat value={58} label="진행 중 나눔" /><Stat value={41} label="이번 주 새 글" /><Stat value={ban ? 3 : 2} label="제한 중 회원" />
        </section>
        <section className="u col" style={{ gap: 10 }}>
          <div className="rw" style={{ justifyContent: "space-between" }}><h2 className="lb">신고</h2><span className="mu">오래된 순</span></div>
          {left.map((r) => (
            <div key={r.t} className="col pop" style={{ gap: 8, padding: 14, border: "1px solid var(--line-strong)" }}>
              <span className="rw" style={{ gap: 8 }}><span className="tgk" style={{ background: "var(--red)" }}>{r.tag}</span><b style={{ fontWeight: 500, fontSize: 15 }}>{r.t}</b></span>
              <span className="mu" style={{ fontSize: 12 }}>{r.who}</span>
              <span style={{ fontSize: 14, lineHeight: 1.6 }}>{r.d}</span>
              <span className="rw" style={{ gap: 6 }}>
                <button className="btn2 small" onClick={() => act(r.t, "문제없음으로 닫았습니다")}>문제없음</button>
                <button className="btn2 small" onClick={() => act(r.t, "설명을 요청했습니다 · 3일 안에 답해야 합니다")}>설명 요청</button>
                <button className="btn small" style={{ flex: 1 }} onClick={() => act(r.t, "글을 숨겼습니다")}>글 숨기기</button>
              </span>
            </div>
          ))}
          {!left.length && <p className="note">처리할 신고가 없습니다.</p>}
        </section>
        <section className="u col" style={{ gap: 10, padding: 16, border: "1.5px solid var(--red)" }}>
          <h2 className="lb red">이용 정지 검토</h2>
          <p style={{ fontSize: 14, lineHeight: 1.7 }}><b>회색구름</b> 님이 최근 12개월 동안 약속을 세 번 어겼습니다. 10월 4일, 11월 19일, 12월 15일.</p>
          <span className="rw" style={{ gap: 8 }}>
            <button className="btn2 small" onClick={() => flash("불이행 기록 3건을 확인했습니다")}>기록 보기</button>
            <button className="btn small" style={{ flex: 1, background: ban ? "var(--line-strong)" : "var(--red)" }} disabled={ban} onClick={() => { setBan(true); flash("이용 정지를 확정했습니다"); }}>
              {ban ? "정지됨" : "이용 정지 확정"}
            </button>
          </span>
        </section>
        <section className="u col">
          <div className="rw" style={{ justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--green)" }}>
            <h2 className="lb">운영자</h2>
            <button className="mu link" onClick={() => { if (!admins.includes("보리차")) { setAdmins([...admins, "보리차"]); flash("보리차 님을 운영자로 지정했습니다"); } }}>운영자 추가</button>
          </div>
          {[...FIRST_ADMINS, ["보리차", "한유진 · 대전", false] as const].filter((a) => admins.includes(a[0])).map(([n, d, founder]) => (
            <div key={n} className="rw" style={{ justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid var(--line)", fontSize: 15 }}>
              <span><b style={{ fontWeight: 500 }}>{n}</b> <span className="mu">{d}{founder ? " · 나" : ""}</span></span>
              {founder ? <span className="tg">만든 사람</span>
                : <button className="mu link" onClick={() => { setAdmins(admins.filter((x) => x !== n)); flash(`${n} 님의 운영자 지정을 해제했습니다`); }}>해제</button>}
            </div>
          ))}
        </section>
        <section className="u col">
          <h2 className="lb" style={{ paddingBottom: 10, borderBottom: "1px solid var(--green)" }}>관리</h2>
          {[["분류 관리", "8개"], ["금지 단어", "42개"], ["공지 쓰기", "최근 12월 1일"], ["월간 현황", "12월"]].map(([t, r]) => (
            <button key={t} className="rw" style={{ justifyContent: "space-between", padding: "15px 0", borderBottom: "1px solid var(--line)", fontSize: 15 }} onClick={() => flash(`${t}은(는) 준비하고 있습니다`)}>
              <span>{t}</span><span className="mu">{r}</span>
            </button>
          ))}
        </section>
        <p className="note">물건의 하자, 분실, 운임처럼 두 사람 사이의 일은 운영자가 판단하지 않습니다. 본인이 당사자인 건은 처리할 수 없습니다.</p>
      </main>
    </>
  );
}
