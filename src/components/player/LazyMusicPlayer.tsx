"use client";

import dynamic from "next/dynamic";

const MusicPlayer = dynamic(
  () => import("@/components/player/MusicPlayer").then((m) => m.MusicPlayer),
  { ssr: false },
);

export function LazyMusicPlayer() {
  return <MusicPlayer />;
}
