"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { parseTicketLineup, type TicketLineupItem } from "@/lib/ticketMeta";

type Props = {
  lineup: unknown;
  eventStartsAt?: string | null;
};

type Status = "done" | "now" | "next" | "none";

type Slot = {
  row: TicketLineupItem;
  /** 절대 시각(ms) — 시간 라벨을 파싱하지 못하면 null */
  startMs: number | null;
  endMs: number | null;
};

const SEOUL_OFFSET_H = 9;
const TIME_RANGE = /(\d{1,2})\s*:\s*(\d{2})\s*(?:[-–~∼]\s*(\d{1,2})\s*:\s*(\d{2}))?/;

/** 행사 시작일(서울) 기준으로 time_label을 절대 시각으로 풀어낸다 (자정 넘김 처리) */
function buildSlots(rows: TicketLineupItem[], eventStartsAt?: string | null): Slot[] {
  let baseUtcMidnight: number | null = null;
  if (eventStartsAt) {
    const t = new Date(eventStartsAt).getTime();
    if (Number.isFinite(t)) {
      const seoul = new Date(t + SEOUL_OFFSET_H * 3600_000);
      baseUtcMidnight = Date.UTC(
        seoul.getUTCFullYear(),
        seoul.getUTCMonth(),
        seoul.getUTCDate(),
      );
    }
  }

  let dayOffset = 0;
  let prevStartMin = -1;

  return rows.map((row) => {
    const m = TIME_RANGE.exec(row.time_label);
    if (!m || baseUtcMidnight === null) return { row, startMs: null, endMs: null };

    const startMin = Number(m[1]) * 60 + Number(m[2]);
    if (prevStartMin >= 0 && startMin < prevStartMin) dayOffset += 1;
    prevStartMin = startMin;

    const abs = (day: number, minutes: number) =>
      baseUtcMidnight! + day * 86_400_000 + minutes * 60_000 - SEOUL_OFFSET_H * 3600_000;

    const startMs = abs(dayOffset, startMin);
    let endMs: number | null = null;
    if (m[3] !== undefined && m[4] !== undefined) {
      const endMin = Number(m[3]) * 60 + Number(m[4]);
      endMs = abs(endMin <= startMin ? dayOffset + 1 : dayOffset, endMin);
    }
    return { row, startMs, endMs };
  });
}

function statusOf(slot: Slot, next: Slot | undefined, now: number): Status {
  if (slot.startMs === null) return "none";
  const end = slot.endMs ?? next?.startMs ?? slot.startMs + 3600_000;
  if (now >= end) return "done";
  if (now >= slot.startMs) return "now";
  return "next";
}

function seoulClock(now: number) {
  return new Date(now).toLocaleTimeString("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * PARTY 라인업 타임테이블 (메인 개선안 핀 7)
 * 고정 높이 박스 안 세로 스크롤 · 현재 공연 NOW 하이라이트 + 자동 포커스 · 종료/예정 표시
 */
export function TicketTimetable({ lineup, eventStartsAt }: Props) {
  const rows = useMemo(() => parseTicketLineup(lineup), [lineup]);
  const slots = useMemo(() => buildSlots(rows, eventStartsAt), [rows, eventStartsAt]);
  const [now, setNow] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const nowRowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const statuses: Status[] = useMemo(
    () => slots.map((s, i) => (now === null ? "none" : statusOf(s, slots[i + 1], now))),
    [slots, now],
  );
  const nowIndex = statuses.indexOf("now");
  const live = nowIndex >= 0;

  // 현재 공연으로 자동 포커스 (박스 내부 스크롤만 — 페이지 스크롤은 건드리지 않음)
  useEffect(() => {
    const body = bodyRef.current;
    const row = nowRowRef.current;
    if (!body || !row || nowIndex < 0) return;
    body.scrollTo({
      top: Math.max(0, row.offsetTop - body.clientHeight / 2 + row.clientHeight / 2),
      behavior: "smooth",
    });
  }, [nowIndex]);

  if (rows.length === 0) return null;

  return (
    <div className="mt-5 flex flex-col overflow-hidden rounded-[10px] border border-[rgba(244,241,234,0.14)]">
      <div className="flex items-center justify-between bg-[rgba(244,241,234,0.06)] px-4 py-3 text-[13px] font-bold text-[#f4f1ea]">
        <span>LINE-UP &amp; TIMETABLE</span>
        {live && now !== null ? (
          <span className="text-[12px] font-semibold text-[#fbc201]">● {seoulClock(now)} 현재</span>
        ) : (
          <span className="font-mono text-[11px] font-normal text-[#6e6b65]">{rows.length} SETS</span>
        )}
      </div>

      <div
        ref={bodyRef}
        className="relative h-[300px] overflow-y-auto overscroll-contain [scrollbar-color:#555_transparent] [scrollbar-width:thin]"
      >
        {slots.map((slot, i) => {
          const status = statuses[i];
          const isNow = status === "now";
          const name = slot.row.artist_name || slot.row.role || "—";
          return (
            <div
              key={`${slot.row.time_label}-${slot.row.artist_name}-${i}`}
              ref={isNow ? nowRowRef : undefined}
              className={`grid h-[60px] grid-cols-[110px_1fr_64px] items-center gap-2 border-b border-[rgba(244,241,234,0.08)] px-4 text-[14px] sm:grid-cols-[130px_1fr_72px] ${
                isNow
                  ? "border-l-[3px] border-l-[#ff4d5e] bg-gradient-to-r from-[rgba(255,77,94,0.18)] to-transparent"
                  : status === "done"
                    ? "text-[#6e6b65]"
                    : "text-[#f4f1ea]"
              }`}
            >
              <span className="font-mono text-[12px] text-[#a8a49b] sm:text-[13px]">
                {slot.row.time_label || "—"}
              </span>
              <span className="min-w-0">
                <b className="block truncate font-bold">{name}</b>
                {slot.row.role && slot.row.artist_name ? (
                  <small className="text-[12px] text-[#6e6b65]">{slot.row.role}</small>
                ) : null}
              </span>
              <span
                className={`text-right text-[11px] ${
                  isNow ? "font-extrabold text-[#ff4d5e]" : "text-[#6e6b65]"
                }`}
              >
                {status === "now" ? "● NOW" : status === "done" ? "종료" : status === "next" ? "예정" : ""}
              </span>
            </div>
          );
        })}
      </div>

      <p className="bg-[rgba(244,241,234,0.06)] px-3 py-2 text-center text-[12px] text-[#a8a49b]">
        ▲▼ 스크롤로 전체 시간대 확인{live ? " · 현재 공연 자동 포커스" : ""}
      </p>
    </div>
  );
}
