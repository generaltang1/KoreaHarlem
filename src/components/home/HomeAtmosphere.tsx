import Image from "next/image";
import { mpAtmosphereStyle } from "@/lib/mypageTheme";

/** A-01 홈 공통 — F/G와 동일 우주·아나모픽 라이트 레이어 */
export function HomeAtmosphere() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#050506]" />
      <div className="absolute inset-0" style={mpAtmosphereStyle} />
      <Image
        src="/figma/f-atmosphere/pin-prick-stars.svg"
        alt=""
        fill
        className="object-cover opacity-70"
        unoptimized
        priority={false}
      />
      <Image
        src="/figma/f-atmosphere/anamorphic-lights.svg"
        alt=""
        fill
        className="object-cover opacity-55"
        unoptimized
      />
      {/* 섹션 구분용 수평 플레어 (시안 디바이더) */}
      <div className="absolute left-[-10%] top-[22%] h-[2px] w-[70%] rotate-[-1deg] bg-gradient-to-r from-transparent via-[rgba(120,180,255,0.35)] to-transparent blur-[1px]" />
      <div className="absolute right-[-5%] top-[48%] h-[2px] w-[55%] rotate-[1deg] bg-gradient-to-r from-transparent via-[rgba(251,194,1,0.22)] to-transparent blur-[1px]" />
      <div className="absolute left-[10%] top-[72%] h-[2px] w-[65%] rotate-[-0.5deg] bg-gradient-to-r from-transparent via-[rgba(180,120,255,0.28)] to-transparent blur-[1px]" />
      <div className="absolute left-[20%] top-[12%] h-[1.5px] w-[200px] rotate-[-18deg] bg-gradient-to-r from-transparent via-white/25 to-white/80 shadow-[0_0_8px_rgba(199,214,245,0.55)]" />
      <div className="absolute left-[58%] top-[38%] h-[1.5px] w-[150px] rotate-[-22deg] bg-gradient-to-r from-transparent via-white/20 to-white/70 shadow-[0_0_6px_rgba(199,214,245,0.5)]" />
    </div>
  );
}

/** 섹션 사이 수평 렌즈플레어 */
export function HomeFlareDivider({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`relative mx-auto h-10 w-full max-w-[1280px] overflow-hidden ${className}`}
    >
      <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[rgba(140,170,255,0.45)] to-transparent blur-[2px]" />
      <div className="absolute left-[18%] right-[18%] top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[rgba(255,255,255,0.55)] to-transparent" />
      <div className="absolute left-[35%] top-[30%] h-8 w-40 -translate-x-1/2 rounded-full bg-[rgba(120,160,255,0.12)] blur-2xl" />
      <div className="absolute left-[55%] top-[40%] h-6 w-24 -translate-x-1/2 rounded-full bg-[rgba(251,194,1,0.1)] blur-xl" />
    </div>
  );
}
