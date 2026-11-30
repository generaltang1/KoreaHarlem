function pad2(n: number) {
  return String(n).padStart(2, "0");
}

/**
 * Asia/Seoul 기준 고정 포맷.
 * toLocaleString("ko-KR")은 Node/브라우저 ICU에 따라 AM vs 오전으로
 * hydration mismatch가 날 수 있어 formatToParts + 24시간제로 통일.
 */
export function formatSeoulDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}. ${get("month")}. ${get("day")}. ${pad2(Number(get("hour")))}:${pad2(Number(get("minute")))}`;
}

export function formatSeoulDateTimeRange(
  start?: string | null,
  end?: string | null,
  separator = " — ",
) {
  if (!start && !end) return null;
  if (start && end) return `${formatSeoulDateTime(start)}${separator}${formatSeoulDateTime(end)}`;
  return formatSeoulDateTime((start || end)!);
}
