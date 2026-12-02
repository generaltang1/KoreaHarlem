"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SmartImage } from "@/components/ui/SmartImage";
import { magazinePublicPath } from "@/lib/magazine";
import { getProductImages, type ProductWithImages } from "@/lib/products";
import { mp } from "@/lib/mypageTheme";

const RECENT_KEY = "kh-recent-searches";

type TabId = "all" | "artist" | "album" | "article" | "goods";

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "artist", label: "아티스트" },
  { id: "album", label: "음반" },
  { id: "article", label: "기사" },
  { id: "goods", label: "상품" },
];

export type SearchArtist = {
  id: string;
  name: string;
  name_en: string | null;
  image_url: string | null;
  genre: string | null;
};

export type SearchAlbum = {
  id: string;
  title: string;
  artist_name: string | null;
  cover_url: string | null;
};

export type SearchArticle = {
  id: string;
  title: string;
  slug: string | null;
  category: string | null;
  cover_url: string | null;
  excerpt: string | null;
  hashtags: string[] | null;
  published_at: string | null;
};

function readRecent(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter((item): item is string => typeof item === "string").slice(0, 8);
  } catch {
    return [];
  }
}

export function SearchPanels({
  q,
  artists,
  albums,
  articles,
  products,
}: {
  q: string;
  artists: SearchArtist[];
  albums: SearchAlbum[];
  articles: SearchArticle[];
  products: ProductWithImages[];
}) {
  const [tab, setTab] = useState<TabId>("all");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const prev = readRecent();
    if (!q) {
      setRecent(prev);
      return;
    }
    const next = [q, ...prev.filter((item) => item !== q)].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    setRecent(next);
  }, [q]);

  const show = (id: Exclude<TabId, "all">) => tab === "all" || tab === id;
  const total = artists.length + albums.length + articles.length + products.length;

  return (
    <>
      <form action="/search" method="get" className="mt-8 flex gap-2" role="search">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="아티스트 · 음반 · 기사 · 상품"
          maxLength={40}
          className="min-w-0 flex-1 rounded-full border border-[rgba(251,194,1,0.55)] bg-[rgba(244,241,234,0.06)] px-5 py-3.5 text-[15px] text-[#f4f1ea] outline-none placeholder:text-[#6e6b65] focus:border-[#fbc201]"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full bg-[#fbc201] px-5 text-[14px] font-bold text-[#0a0a0a] transition hover:bg-[#f4f1ea] sm:px-7"
        >
          검색
        </button>
      </form>

      {!q ? (
        <div className="mt-8">
          <p className="text-sm text-[#a8a49b]">검색어를 입력해 주세요.</p>
          {recent.length > 0 ? (
            <div className="mt-6">
              <p className="text-[11px] font-medium tracking-wide text-[#FEE500]">최근 검색</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {recent.map((item) => (
                  <Link
                    key={item}
                    href={`/search?q=${encodeURIComponent(item)}`}
                    prefetch={false}
                    className="rounded-full border border-[#3a3a3a] px-3 py-1.5 text-xs text-[#f4f1ea]"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <div className="mt-6 flex gap-2 overflow-x-auto" role="tablist" aria-label="검색 결과 분류">
            {TABS.map((item) => {
              const on = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setTab(item.id)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${
                    on
                      ? "border-[#f4f1ea] bg-[#f4f1ea] font-semibold text-[#0a0a0a]"
                      : "border-[#3a3a3a] text-[#a8a49b]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          {total === 0 ? (
            <p className="mt-10 text-sm text-[#a8a49b]">
              「{q}」에 대한 결과가 없습니다. 다른 검색어로 다시 시도해 보세요.
            </p>
          ) : (
            <>
              {show("artist") ? (
                <Section title="ARTISTS" count={artists.length}>
                  <ul className="flex flex-col">
                    {artists.map((artist) => (
                      <li key={artist.id} className="border-b border-[#262626]">
                        <Link href={`/artists/${artist.id}`} prefetch={false} className="flex items-center gap-3 py-3">
                          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#151515]">
                            {artist.image_url ? (
                              <SmartImage src={artist.image_url} alt="" fill sizes="48px" className="object-cover" />
                            ) : null}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">{artist.name}</span>
                            <span className={`block truncate text-xs ${mp.muted}`}>
                              {artist.genre || artist.name_en || "아티스트"}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Section>
              ) : null}
              {show("album") ? (
                <Section title="MUSIC" count={albums.length}>
                  <MobileRows>
                    {albums.map((album) => (
                      <Row
                        key={album.id}
                        href={`/music/album/${album.id}`}
                        image={album.cover_url}
                        title={album.title}
                        meta={album.artist_name || "음반"}
                      />
                    ))}
                  </MobileRows>
                  <CardGrid>
                    {albums.map((album) => (
                      <Card
                        key={album.id}
                        href={`/music/album/${album.id}`}
                        image={album.cover_url}
                        ratio="aspect-square"
                        kicker="ALBUM"
                        title={album.title}
                        meta={album.artist_name}
                      />
                    ))}
                  </CardGrid>
                </Section>
              ) : null}
              {show("article") ? (
                <Section title="MAGAZINE" count={articles.length}>
                  <MobileRows>
                    {articles.map((post) => (
                      <Row
                        key={post.id}
                        href={magazinePublicPath(post)}
                        image={post.cover_url}
                        title={post.title}
                        meta={(post.category ?? "magazine").toUpperCase()}
                      />
                    ))}
                  </MobileRows>
                  <CardGrid>
                    {articles.map((post) => (
                      <Card
                        key={post.id}
                        href={magazinePublicPath(post)}
                        image={post.cover_url}
                        ratio="aspect-[4/3]"
                        kicker={(post.category ?? "magazine").toUpperCase()}
                        title={post.title}
                      />
                    ))}
                  </CardGrid>
                </Section>
              ) : null}
              {show("goods") ? (
                <Section title="STORE · PARTY" count={products.length}>
                  <MobileRows>
                    {products.map((product) => (
                      <Row
                        key={product.id}
                        href={`/sale/${product.id}`}
                        image={getProductImages(product)[0] ?? null}
                        title={product.title}
                        meta={product.category === "ticket" ? "TICKET" : "GOODS"}
                      />
                    ))}
                  </MobileRows>
                  <CardGrid>
                    {products.map((product) => (
                      <Card
                        key={product.id}
                        href={`/sale/${product.id}`}
                        image={getProductImages(product)[0] ?? null}
                        ratio="aspect-[3/4]"
                        kicker={product.category === "ticket" ? "TICKET" : "GOODS"}
                        title={product.title}
                      />
                    ))}
                  </CardGrid>
                </Section>
              ) : null}
            </>
          )}
        </>
      )}
    </>
  );
}

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  if (count === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-4 flex items-baseline gap-3 text-lg font-black tracking-tight">
        {title}
        <span className="font-mono text-xs font-normal text-[#a8a49b]">{count}</span>
      </h2>
      {children}
    </section>
  );
}

function MobileRows({ children }: { children: React.ReactNode }) {
  return <ul className="md:hidden">{children}</ul>;
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return <ul className="hidden gap-4 sm:grid-cols-2 md:grid lg:grid-cols-4">{children}</ul>;
}

function Row({
  href,
  image,
  title,
  meta,
}: {
  href: string;
  image: string | null;
  title: string;
  meta: string;
}) {
  return (
    <li className="border-b border-[#262626]">
      <Link href={href} prefetch={false} className="flex items-center gap-3 py-3">
        <span className="relative h-14 w-14 shrink-0 overflow-hidden bg-[#151515]">
          {image ? <SmartImage src={image} alt="" fill sizes="56px" className="object-cover" /> : null}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{title}</span>
          <span className={`block truncate text-xs ${mp.muted}`}>{meta}</span>
        </span>
      </Link>
    </li>
  );
}

function Card({
  href,
  image,
  ratio,
  kicker,
  title,
  meta,
}: {
  href: string;
  image: string | null;
  ratio: string;
  kicker: string;
  title: string;
  meta?: string | null;
}) {
  return (
    <li>
      <Link href={href} prefetch={false} className="group block">
        <div className={`relative ${ratio} overflow-hidden rounded-[6px] bg-[#151515]`}>
          {image ? (
            <SmartImage
              src={image}
              alt=""
              fill
              sizes="(max-width:1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : null}
        </div>
        <p className="mt-3 text-[11px] font-bold text-[#fbc201]">{kicker}</p>
        <h3 className="mt-1 text-[15px] font-bold leading-snug">{title}</h3>
        {meta ? <p className={`mt-1 text-xs ${mp.muted}`}>{meta}</p> : null}
      </Link>
    </li>
  );
}
