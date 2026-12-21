"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMe } from "@/components/MeProvider";
import { Head, flash } from "@/components/ui";

const STORES = [["GS25 해운대센텀점", "부산 해운대구 · 집에서 가까운 곳"], ["GS25 센텀파크점", "부산 해운대구 · 회사 근처"]];

export default function ShipPage() {
  const router = useRouter();
  const { me } = useMe();
  const [store, setStore] = useState(0);
  const [name, setName] = useState(me.realName);
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState(false);
  const phoneOk = /^01\d-?\d{3,4}-?\d{4}$/.test(phone);
  return (
    <>
      <Head title="받을 곳 알려 주기" />
      <main className="mn" style={{ gap: 22 }}>
        <section className="u col" style={{ gap: 4, padding: 16, background: "var(--wash)" }}>
          <span className="lb" style={{ color: "var(--green)" }}>약속이 확정되었습니다</span>
          <span style={{ fontSize: 14 }}>편의점 택배 · 12월 22일(화)까지 접수 · 운임 받는 분 부담</span>
        </section>
        <fieldset className="u col" style={{ gap: 10 }}>
          <legend className="lb" style={{ marginBottom: 10 }}>받을 편의점</legend>
          {STORES.map(([t, d], i) => (
            <label key={t} className="opt"><input type="radio" name="s" checked={store === i} onChange={() => setStore(i)} />
              <span className="col grow"><span style={{ fontWeight: 500 }}>{t}</span><span className="mu">{d}</span></span></label>
          ))}
        </fieldset>
        <div className="u field"><label htmlFor="nm" className="lb">받는 분 이름</label>
          <input id="nm" value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} /></div>
        <div className="u field"><label htmlFor="ph" className="lb">휴대전화 번호</label>
          <input id="ph" value={phone} inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" onChange={(e) => setPhone(e.target.value)} />
          <span className={`hint${phone && !phoneOk ? " err" : ""}`}>{phone && !phoneOk ? "번호를 다시 확인해 주세요" : "도착 알림을 받는 번호입니다"}</span></div>
        <label className="u rw" style={{ gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: 1.5 }}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 1 }} />
          이 정보가 박지호 님에게 발송 목적으로 제공되는 데 동의합니다
        </label>
        <p className="note">집 주소는 필요하지 않습니다. 입력한 정보는 채팅에 남지 않고, 수령 확인 7일 뒤 삭제됩니다.</p>
      </main>
      <div className="bar">
        <button className="btn" disabled={!name.trim() || !phoneOk || !agree} onClick={() => { flash("발송 정보를 보냈습니다"); router.push("/mine"); }}>발송 정보 보내기</button>
      </div>
    </>
  );
}
