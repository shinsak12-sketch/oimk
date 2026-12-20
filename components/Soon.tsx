import { Icon } from "./Icon";

/** 아직 만들지 않은 화면 자리 */
export function Soon({ title, body }: { title: string; body: string }) {
  return (
    <>
      <header className="hd" style={{ padding: "14px 20px 6px" }}><h1>{title}</h1></header>
      <main className="mn" style={{ paddingTop: 22 }}>
        <section className="u col" style={{ gap: 14, padding: "36px 20px", background: "var(--wash)", alignItems: "flex-start" }}>
          <Icon name="clock" size={28} />
          <h2 className="sf" style={{ fontSize: 21 }}>준비하고 있습니다</h2>
          <p className="mu" style={{ lineHeight: 1.7 }}>{body}</p>
        </section>
      </main>
    </>
  );
}
