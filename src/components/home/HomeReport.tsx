"use client";

import { HomeSectionHead } from "@/components/home/HomeSectionHead";
import { TipReportForm } from "@/components/tips/TipReportForm";

/** A-01 06 제보하기 — 홈 하단 가로형 폼 (익명 · 별명 필수) */
export function HomeReport() {
  return (
    <section
      id="report-section"
      className="border-b border-[rgba(244,241,234,0.08)] px-4 py-14 sm:px-8 sm:py-[96px]"
    >
      <div className="mx-auto max-w-[1280px]">
        <HomeSectionHead
          kicker="06 REPORT / 제보하기"
          title="제보하기"
          description="보내주신 제보는 검토 후 공식 아카이브 및 매거진에 업로드됩니다 · 로그인 없이 익명"
        />
        <TipReportForm variant="wide" />
      </div>
    </section>
  );
}
