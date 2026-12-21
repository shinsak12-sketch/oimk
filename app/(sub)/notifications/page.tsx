"use client";
import Link from "next/link";
import { useState } from "react";
import { Head } from "@/components/ui";
import { NOTI } from "@/lib/sample";

export default function NotificationsPage() {
  const [read, setRead] = useState(false);
  const days = [...new Set(NOTI.map((n) => n.day))];
  return (
    <>
      <Head title="알림" right={<button className="mu link" style={{ padding: "0 12px" }} onClick={() => setRead(true)}>모두 읽음</button>} />
      <main className="mn" style={{ gap: 6 }}>
        {days.map((d) => (
          <section key={d} className="u col">
            <h2 className="lb" style={{ padding: "14px 0 8px", borderBottom: "1px solid var(--green)" }}>{d}</h2>
            {NOTI.filter((n) => n.day === d).map((n) => (
              <Link key={n.t} href={n.href} className="rw card" style={{ gap: 12, padding: "14px 0", borderBottom: "1px solid var(--line)", alignItems: "flex-start" }}>
                <span style={{ width: 6, height: 6, marginTop: 8, flex: "none", background: n.isNew && !read ? (n.red ? "var(--red)" : "var(--green)") : "transparent", transition: "background .3s" }} />
                <span className="col grow" style={{ gap: 3 }}>
                  <span style={{ fontSize: 15, fontWeight: n.isNew && !read ? 700 : 400, color: n.red ? "var(--red)" : undefined }}>{n.t}</span>
                  <span className="mu">{n.s}</span>
                </span>
                <span className="mu" style={{ fontSize: 12, flex: "none" }}>{n.tm}</span>
              </Link>
            ))}
          </section>
        ))}
      </main>
    </>
  );
}
