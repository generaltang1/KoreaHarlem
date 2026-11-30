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

export function Hero() {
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
            </div>
            <Link
              href="#magazine-section"
              className="inline-flex shrink-0 items-center gap-2 border border-[rgba(244,241,234,0.55)] bg-[rgba(10,10,12,0.35)] px-7 py-3.5 text-[14px] font-bold text-[#f4f1ea] backdrop-blur-md transition hover:border-[#fbc201] hover:bg-[#f4f1ea] hover:text-[#0a0a0a]"
            >
              자세히 보러가기
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>
      <SeoulClockBar />
    </>
  );
}
