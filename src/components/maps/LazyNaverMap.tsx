"use client";

import dynamic from "next/dynamic";

const NaverMap = dynamic(
  () => import("@/components/maps/NaverMap").then((m) => m.NaverMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[220px] w-full items-center justify-center rounded bg-[#151515] text-[11px] text-[#6e6b65]">
        지도 불러오는 중…
      </div>
    ),
  },
);

export { NaverMap as LazyNaverMap };
export default NaverMap;
