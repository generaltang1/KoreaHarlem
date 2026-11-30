/**
 * 보존용 — A 홈 Hero의 쓰이던 Three.js 은하 + 열화상 오버레이.
 * 삭제하지 말 것. 나중에 사진 콜리주/픽셀 모션으로 재구성할 때 참고.
 *
 * 활성 Hero는 `Hero.tsx` (시안 카피·레이아웃).
 * 은하 렌더러: `HeroGalaxy.tsx` (그대로 유지).
 *
 * 복구 방법:
 * 1) 이 파일의 `HeroLegacyGalaxy` export를 살린다 (아래 블록 주석 해제)
 * 2) `app/page.tsx`에서 Hero 대신 HeroLegacyGalaxy를 쓰거나 Hero 안에 배경으로 넣는다
 */

"use client";

// --- 아래는 의도적 비활성(주석). 필요 시 주석 해제 ---
/*
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HeroGalaxy } from "@/components/home/HeroGalaxy";

function ThermalOverlay({ targetRef }: { targetRef: React.RefObject<HTMLElement | null> }) {
  const glowRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hero = targetRef.current;
    const glow = glowRef.current;
    const core = coreRef.current;
    if (!hero || !glow || !core) return;
    let mouseX = 0, mouseY = 0, curX = 0, curY = 0, hovered = false, frame = 0;
    const onEnter = (e: MouseEvent) => {
      hovered = true;
      glow.style.opacity = "1";
      core.style.opacity = "0.75";
      const rect = hero.getBoundingClientRect();
      curX = mouseX = e.clientX - rect.left;
      curY = mouseY = e.clientY - rect.top;
    };
    const onMove = (e: MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    const onLeave = () => {
      hovered = false;
      glow.style.opacity = "0";
      core.style.opacity = "0";
    };
    hero.addEventListener("mouseenter", onEnter);
    hero.addEventListener("mousemove", onMove);
    hero.addEventListener("mouseleave", onLeave);
    const render = () => {
      if (hovered) {
        curX += (mouseX - curX) * 0.12;
        curY += (mouseY - curY) * 0.12;
        glow.style.left = `${curX}px`;
        glow.style.top = `${curY}px`;
        core.style.left = `${curX}px`;
        core.style.top = `${curY}px`;
      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("mouseenter", onEnter);
      hero.removeEventListener("mousemove", onMove);
      hero.removeEventListener("mouseleave", onLeave);
    };
  }, [targetRef]);
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
      <div ref={glowRef} className="pointer-events-none absolute rounded-full opacity-0 transition-opacity duration-300" style={{ width: 380, height: 380, transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgba(255, 31, 61, 0.85) 0%, rgba(255, 102, 0, 0.7) 22%, rgba(255, 223, 0, 0.55) 44%, rgba(43, 230, 89, 0.35) 62%, rgba(0, 210, 255, 0.2) 80%, rgba(26, 31, 113, 0.08) 92%, transparent 100%)", filter: "blur(34px)", mixBlendMode: "screen" }} />
      <div ref={coreRef} className="pointer-events-none absolute rounded-full opacity-0 transition-opacity duration-200" style={{ width: 140, height: 140, transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgb(255, 255, 255) 0%, rgb(255, 31, 61) 45%, rgb(255, 102, 0) 80%, transparent 100%)", filter: "blur(18px)", mixBlendMode: "color-dodge" }} />
    </div>
  );
}

export function HeroLegacyGalaxy() {
  const sectionRef = useRef<HTMLElement>(null);
  return (
    <section ref={sectionRef} className="relative flex min-h-[580px] items-end overflow-hidden border-b border-neutral-800 bg-black lg:min-h-[720px]" data-purpose="hero-legacy-galaxy">
      <HeroGalaxy />
      <ThermalOverlay targetRef={sectionRef} />
      ...
    </section>
  );
}
*/

export {};
