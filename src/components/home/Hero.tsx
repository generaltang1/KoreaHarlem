"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";

const HeroGalaxy = dynamic(
  () => import("@/components/home/HeroGalaxy").then((m) => m.HeroGalaxy),
  { ssr: false },
);

/**
 * A-01 Hero — Figma `136:249`
 * 카피·레이아웃 = 시안 / 배경 = Three.js 은하 + 아나모픽 라이트
 * (사진 픽셀 모션 재구성 전까지 은하 유지 · HeroLegacyGalaxy.tsx 참고)
 */

function SeoulClockBar() {
  const [text, setText] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const d = now.toLocaleString("ko-KR", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setText(`${d.replace(/\. /g, ".").replace(/\.$/, "")} 서울`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative z-[1] flex w-full select-none items-center justify-center border-b border-[rgba(244,241,234,0.1)] bg-[#0a0a0c]/80 px-4 py-1.5 backdrop-blur-sm">
      <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-widest text-[#a8a49b]">
        <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#f4f1ea]" />
        <span>{text || "— 서울"}</span>
      </div>
    </div>
  );
}

/** 히어로 중앙 통합 검색 + 인기 태그 (메인 개선안 핀 4·5) */
function HeroSearch({ tags }: { tags: string[] }) {
  return (
    <div className="mt-8 w-full max-w-[680px]">
      <form
        action="/search"
        method="get"
        role="search"
        className="flex items-center gap-2 rounded-full border-[1.5px] border-[rgba(251,194,1,0.6)] bg-[rgba(255,255,255,0.08)] py-1.5 pl-5 pr-1.5 shadow-[0_0_40px_rgba(251,194,1,0.12)] backdrop-blur-md focus-within:border-[#fbc201]"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden className="shrink-0 text-[#a8a49b]">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M13 13l3 3" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <input
          type="search"
          name="q"
          maxLength={40}
          placeholder="기사 · 파티 · 음반 · 굿즈 검색"
          aria-label="통합 검색"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-[#f4f1ea] outline-none placeholder:text-[#8a867d]"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full bg-[#fbc201] px-6 py-2.5 text-[14px] font-bold text-[#0a0a0a] transition hover:bg-[#f4f1ea]"
        >
          검색
        </button>
      </form>

      {tags.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <small className="mr-1 text-[12px] text-[#6e6b65]">인기 태그</small>
          {tags.map((tag) => (
            <Link
              key={tag}
              href={`/search?q=${encodeURIComponent(tag)}`}
              className="rounded-full border border-[rgba(244,241,234,0.22)] bg-[rgba(0,0,0,0.45)] px-3.5 py-1.5 text-[13px] text-[#f4f1ea] transition hover:border-[#fbc201] hover:bg-[#fbc201] hover:text-[#0a0a0a]"
            >
              #{tag}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Hero({ tags = [] }: { tags?: string[] }) {
  return (
    <>
      <section
        className="relative flex h-[min(720px,92vh)] min-h-[520px] items-end overflow-hidden border-b border-[rgba(244,241,234,0.08)] bg-[#050505] md:h-[720px]"
        data-purpose="hero-a01-figma"
      >
        <HeroGalaxy />

        {/* 시안 아나모픽 렌즈플레어 */}
        <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden>
          <Image
            src="/figma/f-atmosphere/anamorphic-lights.svg"
            alt=""
            fill
            className="object-cover opacity-80"
            unoptimized
            priority
          />
          <Image
            src="/figma/f-atmosphere/pin-prick-stars.svg"
            alt=""
            fill
            className="object-cover opacity-50"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/35 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.15)_45%,rgba(0,0,0,0.65)_100%)]" />
          <div className="absolute left-[8%] top-[28%] h-[2px] w-[42%] rotate-[-2deg] bg-gradient-to-r from-transparent via-[rgba(160,200,255,0.55)] to-transparent blur-[1px]" />
          <div className="absolute right-[5%] top-[36%] h-[2px] w-[38%] rotate-[1.5deg] bg-gradient-to-r from-transparent via-[rgba(251,194,1,0.28)] to-transparent blur-[1px]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 pb-16 pt-24 sm:px-8 sm:pb-20 md:px-10">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[647px]">
              <div className="inline-flex items-center gap-2 border border-[rgba(244,241,234,0.18)] bg-[rgba(10,10,12,0.55)] px-3 py-1.5 backdrop-blur-md">
                <span className="flex items-center gap-1" aria-hidden>
                  <span className="size-2 rounded-[1px] bg-[#fbc201] shadow-[0_0_6px_#fbc201]" />
                  <span className="size-1.5 rounded-[1px] bg-[#a8a49b]" />
                  <span className="size-1.5 rounded-[1px] bg-[#a8a49b]" />
                  <span className="size-1.5 rounded-[1px] bg-[#a8a49b]" />
                  <span className="size-1.5 rounded-[1px] bg-[#a8a49b]" />
                </span>
                <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#f4f1ea]">
                  KOREAN 오락 ARCHIVE
                </span>
                <span className="text-[10px] text-[#6e6b65]">/</span>
                <span className="text-[10px] text-[#a8a49b]">음악 · 파티 · 패션 · 게시판 · 암시장</span>
              </div>
              <h1 className="mt-4 text-[36px] font-black leading-[1.05] tracking-tight text-[#f4f1ea] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-[52px] md:text-[64px]">
                코리아할렘개거지소굴
              </h1>
              <p className="mt-4 max-w-md text-[14px] leading-relaxed text-[#a8a49b] sm:text-[16px]">
                대한민국의 일상 속 가벼운 문화와 현상을 기록합니다.
              </p>
              <HeroSearch tags={tags} />
            </div>
          </div>
        </div>
      </section>
      <SeoulClockBar />
    </>
  );
}
