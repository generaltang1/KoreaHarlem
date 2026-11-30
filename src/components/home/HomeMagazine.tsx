"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { MagazineListItem } from "@/lib/magazine";
import { magazinePublicPath } from "@/lib/magazine";
import { normalizeHashtags } from "@/lib/magazineBlocks";
import { HomeSectionHead } from "@/components/home/HomeSectionHead";

type Props = {
  posts: MagazineListItem[];
};

const FILTERS = [
  { key: "all", label: "전체" },
  { key: "음악", label: "음악" },
  { key: "미술", label: "미술" },
  { key: "영상", label: "영상" },
] as const;

function postMatches(post: MagazineListItem, key: string) {
  if (key === "all") return true;
  const tags = normalizeHashtags(post.hashtags ?? []).map((t) => t.replace(/^#/, ""));
  if (tags.some((t) => t.includes(key))) return true;
  if (post.category && String(post.category).includes(key)) return true;
  return false;
}

export function HomeMagazine({ posts }: Props) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const visible = useMemo(
    () => posts.filter((p) => postMatches(p, filter)).slice(0, 5),
    [posts, filter],
  );

  return (
    <section id="magazine-section" className="border-b border-[rgba(244,241,234,0.08)] px-4 py-14 sm:px-8 sm:py-[96px]">
      <div className="mx-auto max-w-[1280px]">
        <HomeSectionHead
          kicker="01 MAGAZINE / CULTURE"
          title="Kulture · 떠돌이말"
          description="음악 패션 미술 타투 — 대한민국 언더그라운드 문화를 심층 아카이브 합니다."
          moreHref="/magazine"
          moreLabel="매거진 전체 →"
          meta={
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`px-3 py-1.5 text-[12px] transition ${
                    filter === f.key
                      ? "bg-[#f4f1ea] text-[#0a0a0a]"
                      : "border border-[rgba(244,241,234,0.14)] text-[#a8a49b] hover:text-[#f4f1ea]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          }
        />

        {visible.length === 0 ? (
          <p className="py-10 text-sm text-[#6e6b65]">공개된 기사가 없습니다.</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-5 md:overflow-visible md:pb-0">
            {visible.map((post) => {
              const tags = normalizeHashtags(post.hashtags ?? []).slice(0, 1);
              const href = magazinePublicPath(post);
              return (
                <article
                  key={post.id}
                  className="w-[220px] shrink-0 md:w-auto"
                >
                  <Link href={href} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#151515]">
                      {post.cover_url ? (
                        <Image
                          src={post.cover_url}
                          alt=""
                          fill
                          className="object-cover transition duration-500 group-hover:scale-[1.03]"
                          sizes="220px"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#6e6b65]">—</div>
                      )}
                      {tags[0] ? (
                        <span className="absolute left-2 top-2 bg-[#f4f1ea] px-2 py-1 text-[11px] font-medium text-[#0a0a0a]">
                          {tags[0].replace(/^#/, "")}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 line-clamp-3 text-[14px] font-bold leading-snug text-[#f4f1ea] transition group-hover:text-[#fbc201]">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-[11px] text-[#6e6b65]">자세히 알아보기 →</p>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
