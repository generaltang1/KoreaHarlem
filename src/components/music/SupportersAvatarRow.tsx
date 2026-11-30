"use client";

import {
  SUPPORTERS_SLIDE_THRESHOLD,
  supporterInitials,
  type AlbumSupporterPublic,
} from "@/lib/musicSupporters";

type Props = {
  supporters: AlbumSupporterPublic[];
  /** 이 수를 넘으면 가로 마키 슬라이드 */
  threshold?: number;
};

function Avatar({ name }: { name: string }) {
  return (
    <div
      title={name}
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#3d3d3d] bg-[#151515] font-mono text-[11px] font-bold text-[#FBC201]"
    >
      {supporterInitials(name)}
    </div>
  );
}

export function SupportersAvatarRow({
  supporters,
  threshold = SUPPORTERS_SLIDE_THRESHOLD,
}: Props) {
  if (supporters.length === 0) {
    return (
      <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
        {Array.from({ length: threshold }).map((_, i) => (
          <div
            key={i}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#262626] bg-[#151515] text-[10px] text-[#6e6b65]"
          >
            —
          </div>
        ))}
      </div>
    );
  }

  const slide = supporters.length > threshold;
  const durationSec = Math.max(18, supporters.length * 2.4);

  if (!slide) {
    return (
      <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
        {supporters.map((s) => (
          <Avatar key={s.id} name={s.display_name} />
        ))}
      </div>
    );
  }

  const loop = [...supporters, ...supporters];

  return (
    <div className="bandcamp-ticker-wrap mt-4 overflow-hidden pb-2">
      <div
        className="bandcamp-ticker-track gap-3"
        style={{ animationDuration: `${durationSec}s` }}
        aria-label="Supported by 서포터 목록"
      >
        {loop.map((s, i) => (
          <Avatar key={`${s.id}-${i}`} name={s.display_name} />
        ))}
      </div>
    </div>
  );
}
