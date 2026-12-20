"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "홈", icon: "home" },
  { href: "/browse", label: "둘러보기", icon: "grid" },
  { href: "/post", label: "나눔하기", icon: "plus" },
  { href: "/chats", label: "채팅", icon: "chat" },
  { href: "/mine", label: "내 나눔", icon: "user" },
];

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="주 메뉴" className="tabs">
      {TABS.map((t) => {
        const on = t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined}>
            <Icon name={t.icon} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
