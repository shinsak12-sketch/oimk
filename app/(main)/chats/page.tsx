"use client";
import Link from "next/link";
import { Avatar } from "@/components/ui";
import { CHATS } from "@/lib/sample";

export default function ChatsPage() {
  return (
    <>
      <header className="hd" style={{ padding: "14px 20px 6px" }}><h1>채팅</h1></header>
      <main className="mn" style={{ gap: 0, paddingTop: 12 }}>
        <p className="note u" style={{ marginBottom: 6 }}>채팅은 선정되어 수락한 건에서만 열립니다. 완료 30일 뒤 지워집니다.</p>
        {CHATS.map((c) => (
          <Link key={c.id} href={`/chats/${c.id}`} className="u rw card" style={{ gap: 14, padding: "18px 0", borderBottom: "1px solid var(--line)" }}>
            <Avatar name={c.nick} size={50} />
            <span className="col grow" style={{ gap: 3, minWidth: 0 }}>
              <span className="rw" style={{ gap: 8 }}>
                <b style={{ fontSize: 16, fontWeight: 500 }}>{c.real}</b><span className="mu">{c.nick} · {c.item}</span>
              </span>
              <span className="mu" style={{ fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.last}</span>
            </span>
            <span className="col" style={{ alignItems: "flex-end", gap: 6, flex: "none" }}>
              <span className="mu" style={{ fontSize: 12 }}>{c.tm}</span>
              {c.unread > 0 && <span style={{ minWidth: 18, height: 18, background: "var(--green)", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{c.unread}</span>}
            </span>
          </Link>
        ))}
      </main>
    </>
  );
}
