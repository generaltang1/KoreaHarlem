"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type TabId = "home" | "store" | "music" | "magazine" | "my";

const TABS: { id: TabId; href: string; label: string }[] = [
  { id: "home", href: "/", label: "HOME" },
  { id: "store", href: "/sale", label: "STORE" },
  { id: "music", href: "/music", label: "MUSIC" },
  { id: "magazine", href: "/magazine", label: "MAGAZINE" },
  { id: "my", href: "/mypage", label: "MY" },
];

/** 탭 높이 54 + 홈 인디케이터. 재생바·본문 여백이 이 변수를 읽는다. */
const TAB_VAR = "--kh-mobile-tab";
const TAB_HEIGHT = "calc(54px + env(safe-area-inset-bottom))";

function activeTab(path: string): TabId | null {
  if (path.startsWith("/sale") || path.startsWith("/cart") || path.startsWith("/checkout")) return "store";
  if (path.startsWith("/music") || path.startsWith("/artists")) return "music";
  if (path.startsWith("/magazine") || path.startsWith("/think")) return "magazine";
  if (
    path.startsWith("/mypage") ||
    path.startsWith("/login") ||
    path.startsWith("/signup") ||
    path.startsWith("/order-inquiry")
  ) {
    return "my";
  }
  if (path === "/" || path.startsWith("/search")) return "home";
  return null;
}

function TabIcon({ id }: { id: TabId }) {
  const common = { width: 22, height: 22, viewBox: "0 0 22 22", fill: "none", "aria-hidden": true as const };
  if (id === "home") {
    return (
      <svg {...common}>
        <path d="M3.5 9.5 11 3.5l7.5 6V18a1 1 0 0 1-1 1h-4.2v-5.2H8.7V19H4.5a1 1 0 0 1-1-1V9.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === "store") {
    return (
      <svg {...common}>
        <path d="M4 8.5h14l-1 9.2a1 1 0 0 1-1 .8H6a1 1 0 0 1-1-.8L4 8.5Z" stroke="currentColor" strokeWidth="1.4" />
        <path d="M8 8.4V6.8A3 3 0 0 1 11 3.8a3 3 0 0 1 3 3v1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "music") {
    return (
      <svg {...common}>
        <path d="M8.2 16.2V6.4l8.3-1.8v9.2" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="6.4" cy="16.2" r="1.8" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="14.7" cy="13.8" r="1.8" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (id === "magazine") {
    return (
      <svg {...common}>
        <path d="M5 4.2h9.2A2.8 2.8 0 0 1 17 7v10.8H7.2A2.2 2.2 0 0 0 5 20V4.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M8 8h6M8 11.2h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="11" cy="8" r="2.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.2 17.6c.8-2.6 2.9-3.8 5.8-3.8s5 1.2 5.8 3.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** M Black 하단 탭. md 이상·관리자에서는 쓰지 않는다. */
export function MobileTabBar() {
  const pathname = usePathname() || "/";
  const current = activeTab(pathname);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty(TAB_VAR, TAB_HEIGHT);
    return () => {
      root.style.removeProperty(TAB_VAR);
    };
  }, []);

  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#262626] bg-[#0a0a0a] pb-[env(safe-area-inset-bottom)] text-[#8a8680] md:hidden"
    >
      <ul className="flex h-[54px]">
        {TABS.map((tab) => {
          const on = tab.id === current;
          return (
            <li key={tab.id} className="min-w-0 flex-1">
              <Link
                href={tab.href}
                prefetch={false}
                aria-current={on ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 ${on ? "text-[#FBC201]" : "text-[#8a8680]"}`}
              >
                <TabIcon id={tab.id} />
                <span className="text-[10px] font-medium leading-none tracking-[0.04em]">{tab.label}</span>
                <span className={`h-0.5 w-4 rounded-full ${on ? "bg-[#FBC201]" : "bg-transparent"}`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
