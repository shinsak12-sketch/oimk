"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Art, type ArtName } from "@/components/Art";
import { Icon } from "@/components/Icon";
import { Chip, Head, Switch, flash } from "@/components/ui";
import { METHOD, type Method } from "@/lib/sample";

const TILES: [Method, string][] = [
  ["draw", "마감 시각에 무작위로 한 분"], ["nth", "숨겨 둔 순서로 신청한 분"], ["number", "숨긴 숫자에 가장 가까운 분"],
  ["quiz", "문제를 맞힌 분 가운데 뽑기"], ["mission", "답을 보고 직접 고르기"], ["first", "가장 먼저 신청한 분"],
];
const CATS = ["가구·인테리어", "가전·디지털", "생활·주방", "육아·아동", "도서·취미", "의류·잡화", "식물·반려", "그 밖의 물건"];
const CONDS = ["새것", "거의 새것", "사용감 적음", "사용감 있음"];
const SIZES = ["한 손 가능", "두 손 필요", "차량 필요"];
const PHOTOS: [ArtName, string][] = [["chair", "#E5DED2"], ["chair", "#EFEBE3"], ["plant", "#E7ECE4"], ["book", "#EFEBE2"], ["mug", "#EAE7E0"]];

function toggle<T>(list: T[], v: T) { return list.includes(v) ? list.filter((x) => x !== v) : [...list, v]; }

function Cond({ label, on, onChange, children }: { label: string; on: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <div className="col" style={{ gap: 10, padding: "16px 0", borderBottom: "1px solid var(--line)" }}>
      <div className="rw" style={{ justifyContent: "space-between" }}>
        <span style={{ fontSize: 14, fontWeight: 700 }}>{label}</span>
        <span className="rw mu" style={{ gap: 8, fontSize: 12 }}>협의 가능<Switch on={on} onChange={onChange} label={`${label} 협의 가능`} /></span>
      </div>
      {children}
    </div>
  );
}

export default function PostPage() {
  const router = useRouter();
  const [photos, setPhotos] = useState(2);
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState("");
  const [cond, setCond] = useState("");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState<Method>("number");
  const [secret, setSecret] = useState("37");
  const [quizQ, setQuizQ] = useState("");
  const [quizOpts, setQuizOpts] = useState(["", "", "", ""]);
  const [quizA, setQuizA] = useState(0);
  const [mission, setMission] = useState("");
  const [due, setDue] = useState("24시간 뒤");
  const [ways, setWays] = useState(["직접 전달", "편의점 택배"]);
  const [times, setTimes] = useState(["평일 점심", "퇴근 후"]);
  const [place, setPlace] = useState("");
  const [nego, setNego] = useState({ way: true, time: true, place: true });
  const [fee, setFee] = useState(0);
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);

  const s = Number(secret);
  const methodOk =
    method === "number" ? s >= 1 && s <= 100
    : method === "nth" ? s >= 1 && s <= 200
    : method === "quiz" ? quizQ.trim() && quizOpts.every((o) => o.trim())
    : method === "mission" ? mission.trim()
    : true;
  const ready = photos > 0 && title.trim() && cat && cond && size && methodOk && ways.length > 0 && desc.trim();

  return (
    <>
      <Head title="나눔 올리기" close right={<button className="mu" style={{ padding: "0 12px" }} onClick={() => flash("임시로 저장했습니다")}>임시 저장</button>} />
      <main className="mn" style={{ gap: 26 }}>
        <section className="u col" style={{ gap: 10 }}>
          <span className="lb">사진 <span className="mu" style={{ letterSpacing: 0, fontWeight: 400 }}>{photos} / 5</span></span>
          <div className="snap" style={{ gap: 8 }}>
            <button className="col" disabled={photos >= 5} onClick={() => setPhotos(photos + 1)}
              style={{ width: 78, height: 78, border: "1px dashed var(--green)", alignItems: "center", justifyContent: "center", gap: 2, fontSize: 12, opacity: photos >= 5 ? 0.4 : 1 }}>
              <Icon name="camera" />추가
            </button>
            {PHOTOS.slice(0, photos).map(([a, bg], i) => (
              <span key={i} className="pop" style={{ width: 78, height: 78, display: "block", position: "relative" }}>
                <Art name={a} bg={bg} />
                {i === 0 && <span className="tgk" style={{ position: "absolute", left: 0, bottom: 0, fontSize: 10 }}>대표</span>}
                <button aria-label={`${i + 1}번째 사진 빼기`} onClick={() => setPhotos(photos - 1)}
                  style={{ position: "absolute", right: 0, top: 0, width: 22, height: 22, background: "var(--ink)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="x" size={12} />
                </button>
              </span>
            ))}
          </div>
          <span className="mu" style={{ fontSize: 12 }}>택배 송장, 가족 얼굴, 업무 문서가 찍히지 않았는지 확인해 주세요</span>
        </section>
        <section className="u field">
          <label htmlFor="t" className="lb">제목</label>
          <input id="t" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} placeholder="예: 아이가 자라서, 의자가 남았습니다" />
        </section>
        <section className="u col" style={{ gap: 14 }}>
          {([["분류", CATS, cat, setCat], ["상태", CONDS, cond, setCond], ["크기", SIZES, size, setSize]] as const).map(([l, list, v, set]) => (
            <div key={l} className="col" style={{ gap: 8 }}>
              <span className="lb">{l}</span>
              <div className="rw" style={{ gap: 8, flexWrap: "wrap" }}>
                {list.map((x) => <Chip key={x} on={v === x} onClick={() => set(x)}>{x}</Chip>)}
              </div>
            </div>
          ))}
          <div className="rw" style={{ justifyContent: "space-between" }}>
            <span className="lb">수량</span>
            <span className="rw" style={{ gap: 14 }}>
              <button aria-label="줄이기" className="ib" style={{ border: "1px solid var(--line-strong)" }} disabled={qty <= 1} onClick={() => setQty(qty - 1)}><Icon name="minus" size={16} /></button>
              <span className="sf" style={{ fontSize: 22, minWidth: 24, textAlign: "center" }}>{qty}</span>
              <button aria-label="늘리기" className="ib" style={{ border: "1px solid var(--line-strong)" }} onClick={() => setQty(Math.min(20, qty + 1))}><Icon name="plus" size={16} /></button>
            </span>
          </div>
        </section>

        <section className="u col" style={{ gap: 12 }}>
          <div className="col" style={{ gap: 4 }}>
            <h2 className="sf" style={{ fontSize: 21 }}>누구에게 갈지 정하는 방법</h2>
            <span className="mu">고른 방법은 글에 표시되어 신청하는 분이 미리 압니다</span>
          </div>
          <div role="radiogroup" aria-label="선정 방법" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {TILES.map(([k, d], i) => {
              const on = method === k;
              return (
                <button key={k} role="radio" aria-checked={on} onClick={() => setMethod(k)} className="col"
                  style={{ padding: 12, gap: 4, textAlign: "left", border: on ? "1.5px solid var(--green)" : "1px solid var(--line-strong)", background: on ? "var(--green)" : "#fff", color: on ? "#fff" : "inherit", transition: "background .2s, color .2s" }}>
                  <span className="sf" style={{ fontSize: 18 }}>{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>{METHOD[k].name}</span>
                  <span style={{ fontSize: 12, lineHeight: 1.45, opacity: on ? 0.88 : 1, color: on ? "#fff" : "var(--sub)" }}>{d}</span>
                </button>
              );
            })}
          </div>
          <div key={method} className="col pane" style={{ gap: 14, padding: 16, background: "var(--wash)" }}>
            {(method === "number" || method === "nth") && (
              <div className="rw" style={{ gap: 14, alignItems: "flex-end" }}>
                <label className="col" style={{ gap: 2, flex: "none" }}>
                  <span className="lb">{method === "number" ? "숨길 숫자" : "숨길 순서"}</span>
                  <input inputMode="numeric" maxLength={3} value={secret} onChange={(e) => setSecret(e.target.value.replace(/\D/g, ""))} className="sf"
                    style={{ fontSize: 40, width: 84, textAlign: "center", padding: "0 0 2px", borderBottom: "2px solid var(--green)" }} />
                </label>
                <span className="mu" style={{ paddingBottom: 8 }}>
                  {method === "number" ? "1부터 100 사이." : "몇 번째 신청자에게 드릴지 적어 주세요."} 마감 뒤에 공개되며 그 전에는 바꿀 수 없습니다
                </span>
              </div>
            )}
            {method === "quiz" && (
              <div className="col" style={{ gap: 10 }}>
                <label className="field"><span className="lb">문제</span>
                  <input value={quizQ} onChange={(e) => setQuizQ(e.target.value)} placeholder="예: 이 스탠드가 놓여 있던 곳은?" /></label>
                {quizOpts.map((o, i) => (
                  <label key={i} className="rw" style={{ gap: 10 }}>
                    <input type="radio" name="qa" aria-label={`${i + 1}번을 정답으로`} checked={quizA === i} onChange={() => setQuizA(i)} />
                    <input value={o} placeholder={`보기 ${i + 1}`} onChange={(e) => setQuizOpts(quizOpts.map((x, k) => (k === i ? e.target.value : x)))} style={{ fontSize: 15 }} />
                  </label>
                ))}
                <span className="mu" style={{ fontSize: 12 }}>동그라미를 누른 보기가 정답입니다. 정답은 발표 때 공개됩니다</span>
              </div>
            )}
            {method === "mission" && (
              <label className="field"><span className="lb">내가 거는 조건</span>
                <input value={mission} onChange={(e) => setMission(e.target.value)} placeholder="예: 「머그컵」으로 삼행시를 지어 주세요" />
                <span className="hint">답은 신청자끼리도 보입니다. 마감 뒤 직접 한 분을 고릅니다</span></label>
            )}
            {method === "draw" && <p className="mu" style={{ lineHeight: 1.6 }}>마감 시각에 한 분을 무작위로 뽑고, 다음 순번 두 분도 함께 정합니다.</p>}
            {method === "first" && <p className="mu" style={{ lineHeight: 1.6 }}>조건 그대로 신청한 분이 바로 받는 분이 됩니다. 수량이 다 나가면 글이 닫힙니다.</p>}
            {method !== "first" && (
              <div className="col" style={{ gap: 8 }}>
                <span className="lb">신청 마감</span>
                <div className="rw" style={{ gap: 8, flexWrap: "wrap" }}>
                  {["12시간 뒤", "24시간 뒤", "3일 뒤", "7일 뒤"].map((d) => <Chip key={d} on={due === d} onClick={() => setDue(d)}>{d}</Chip>)}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="u col">
          <div className="col" style={{ gap: 4, paddingBottom: 12, borderBottom: "1px solid var(--green)" }}>
            <h2 className="sf" style={{ fontSize: 21 }}>바라는 조건</h2>
            <span className="mu">여기 적는 것은 희망입니다. 실제 약속은 선정된 분과 함께 정합니다</span>
          </div>
          <Cond label="받는 방법" on={nego.way} onChange={(v) => setNego({ ...nego, way: v })}>
            <div className="rw" style={{ gap: 8, flexWrap: "wrap" }}>
              {["직접 전달", "두고 가기", "편의점 택배", "일반 택배"].map((w) => <Chip key={w} on={ways.includes(w)} onClick={() => setWays(toggle(ways, w))}>{w}</Chip>)}
            </div>
          </Cond>
          <Cond label="시간" on={nego.time} onChange={(v) => setNego({ ...nego, time: v })}>
            <div className="rw" style={{ gap: 8, flexWrap: "wrap" }}>
              {["출근 전", "평일 점심", "퇴근 후", "주말"].map((w) => <Chip key={w} on={times.includes(w)} onClick={() => setTimes(toggle(times, w))}>{w}</Chip>)}
            </div>
          </Cond>
          <Cond label="장소" on={nego.place} onChange={(v) => setNego({ ...nego, place: v })}>
            <input aria-label="대략의 장소" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="예: 서울 본사 1층 부근" style={{ fontSize: 15 }} />
            <span className="mu" style={{ fontSize: 12 }}>건물과 층 정도만 적어 주세요. 정확한 자리는 약속에서 정합니다</span>
          </Cond>
          {ways.some((w) => w.includes("택배")) && (
            <fieldset className="col pane" style={{ padding: "16px 0", gap: 10, borderBottom: "1px solid var(--line)" }}>
              <legend style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>택배 운임</legend>
              <label className="opt"><input type="radio" name="fee" checked={fee === 0} onChange={() => setFee(0)} />
                <span className="col grow"><span style={{ fontWeight: 500 }}>받는 분이 부담</span><span className="mu">편의점 택배 기준 3,000원 안팎</span></span></label>
              <label className="opt"><input type="radio" name="fee" checked={fee === 1} onChange={() => setFee(1)} /><span style={{ fontWeight: 500 }}>제가 부담합니다</span></label>
            </fieldset>
          )}
        </section>
        <section className="u col" style={{ gap: 6 }}>
          <label htmlFor="d" className="lb">설명</label>
          <textarea id="d" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="쓰던 기간, 흠집, 구성품을 적어 주세요"
            style={{ resize: "none", fontSize: 15, fontWeight: 300, lineHeight: 1.6 }} />
        </section>
        <p className="note">의약품, 주류, 개봉한 식품, 회사 자산은 올릴 수 없습니다. 무상 나눔이라 교환·반환 의무는 없으며, 확정한 약속을 어기면 등록이 제한됩니다.</p>
      </main>
      <div className="bar">
        <button className="btn" disabled={!ready || busy} onClick={() => {
          setBusy(true);
          setTimeout(() => { flash("나눔을 올렸습니다"); sessionStorage.setItem("oimk_mine_tab", "give"); router.push("/mine"); }, 700);
        }}>
          {busy ? <span className="spin" aria-label="올리는 중" /> : ready ? "나눔 올리기" : "빈 곳을 채워 주세요"}
        </button>
      </div>
    </>
  );
}
