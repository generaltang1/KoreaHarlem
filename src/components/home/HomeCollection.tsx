"use client";

import Image from "next/image";
import Link from "next/link";
import { usePlayer } from "@/context/PlayerContext";
import type { MusicAlbumCard } from "@/lib/musicCatalog";
import { cardTracksToPlayerQueue } from "@/lib/musicPlay";
import { HomeSectionHead } from "@/components/home/HomeSectionHead";

type Props = {
  albums: MusicAlbumCard[];
};

/** A-01 04 MUSIC 셀렉츠 — 선반형. 커버 ▶ → I-06. 청음대 없음. */
export function HomeCollection({ albums }: Props) {
  const shelf = albums.slice(0, 5);

  return (
    <section
      id="selects-section"
      className="border-b border-[rgba(244,241,234,0.08)] px-4 py-14 sm:px-8 sm:py-[96px]"
    >
      <div className="mx-auto max-w-[1280px]">
        <HomeSectionHead
          kicker="04 SELECTS / 코리아할렘 셀렉츠"
          title="코리아할렘 셀렉츠"
          description="코리아할렘이 고른 한국 음반. 레코드 가게 진열장처럼 한 장씩 넘겨 보세요."
          moreHref="/music"
          moreLabel="전체 디스코그래피 →"
          meta={
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6e6b65]">
              SHELF · {shelf.length} RECORDS
            </p>
          }
        />

        {shelf.length === 0 ? (
          <p className="text-sm text-[#6e6b65]">등록된 앨범이 없습니다.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 md:gap-5">
            {shelf.map((album, idx) => (
              <SelectsCard key={album.id} album={album} featured={idx === 0} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function SelectsCard({ album, featured }: { album: MusicAlbumCard; featured?: boolean }) {
  const { playQueue, currentTrack, isPlaying, pause, play } = usePlayer();
  const queue = cardTracksToPlayerQueue(album);
  const isThis =
    currentTrack?.albumId === album.id && queue.some((t) => t.id === currentTrack.id);
  const playing = isThis && isPlaying;

  const onPlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (queue.length === 0) return;
    if (isThis) {
      if (isPlaying) pause();
      else play();
      return;
    }
    playQueue(queue, 0);
  };

  return (
    <article className={`group flex min-w-0 flex-col ${featured ? "md:translate-y-0" : "md:mt-8"}`}>
      <div className="relative aspect-square overflow-hidden bg-[#151515]">
        <Link href={`/music/album/${album.id}`} className="absolute inset-0 block">
          {album.cover_url ? (
            <Image
              src={album.cover_url}
              alt=""
              fill
              sizes="(max-width: 768px) 40vw, 220px"
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#6e6b65]">—</div>
          )}
        </Link>
        <button
          type="button"
          onClick={onPlay}
          disabled={queue.length === 0}
          className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#f4f1ea] text-[#0a0a0a] shadow-[0_2px_10px_rgba(0,0,0,0.45)] transition hover:bg-[#fbc201] disabled:opacity-50"
          aria-label={`${album.title} ${playing ? "일시정지" : "재생"}`}
        >
          {playing ? (
            <span aria-hidden className="flex gap-[3px]">
              <span className="h-3 w-[3px] bg-current" />
              <span className="h-3 w-[3px] bg-current" />
            </span>
          ) : (
            <span
              aria-hidden
              className="ml-0.5 h-0 w-0 border-y-[6px] border-l-[10px] border-y-transparent border-l-current"
            />
          )}
        </button>
      </div>
      <Link
        href={`/music/album/${album.id}`}
        className="mt-2.5 line-clamp-2 text-[14px] font-bold leading-snug text-[#f4f1ea] hover:text-[#fbc201]"
      >
        {album.title}
      </Link>
      <Link
        href={album.artistId ? `/artists/${album.artistId}` : "/artists"}
        className="mt-0.5 truncate text-[12px] text-[#a8a49b] hover:text-[#f4f1ea]"
      >
        {album.artist}
      </Link>
    </article>
  );
}
