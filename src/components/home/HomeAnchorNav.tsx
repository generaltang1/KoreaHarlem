"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ITEMS = [
  { id: "magazine-section", no: "01", label: "MAGAZINE" },
  { id: "party-section", no: "02", label: "PARTY" },
  { id: "think-section", no: "03", label: "THINK" },
  { id: "selects-section", no: "04", label: "SELECTS" },
  { id: "store-section", no: "05", label: "암시장" },
  { id: "report-section", no: "06", label: "제보하기" },
] as const;

/**
 * 홈 섹션 바로가기 (메인 개선안 핀 6)
 * 히어로 아래 배치 · 스크롤 시 헤더/DJ SET 바 아래 sticky · 현재 섹션 자동 활성
 */
export function HomeAnchorNav() {
  const barRef = useRef<HTMLElement>(null);
  const [top, setTop] = useState(64);
  const [active, setActive] = useState<string | null>(null);

  // 헤더(+DJ SET 바) 높이만큼 아래에 붙인다
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!header) return;
    const update = () => setTop(Math.round(header.getBoundingClientRect().height));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  const offset = useCallback(
    () => top + (barRef.current?.offsetHeight ?? 56),
    [top],
  );

  // 현재 위치 섹션 = 기준선(헤더+앵커 바 아래)을 지난 마지막 섹션
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const line = offset() + 24;
      let current: string | null = null;
      for (const item of ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = item.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [offset]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const y = el.getBoundingClientRect().top + window.scrollY - offset() + 1;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <nav
      ref={barRef}
      aria-label="홈 섹션 바로가기"
      style={{ top }}
      className="sticky z-40 border-y border-[rgba(244,241,234,0.12)] bg-[rgba(18,18,22,0.96)] backdrop-blur-md"
    >
      <ul className="mx-auto flex h-14 max-w-[1280px] items-center gap-1.5 overflow-x-auto px-4 sm:justify-center sm:px-8 [scrollbar-width:none]">
        {ITEMS.map((item) => {
          const on = active === item.id;
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                onClick={(e) => go(e, item.id)}
                aria-current={on ? "true" : undefined}
                className={`inline-flex items-center rounded-full px-4 py-2 text-[13px] font-semibold transition-colors sm:text-[14px] ${
                  on
                    ? "bg-[#f4f1ea] text-[#0a0a0a]"
                    : "text-[#a8a49b] hover:text-[#f4f1ea]"
                }`}
              >
                <span className={`mr-1.5 text-[11px] ${on ? "text-[#6e6b65]" : "text-[#6e6b65]"}`}>
                  {item.no}
                </span>
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
