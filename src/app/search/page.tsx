import Link from "next/link";
import type { Metadata } from "next";
import { CommerceAtmosphere } from "@/components/mypage/CommerceAtmosphere";
import { SmartImage } from "@/components/ui/SmartImage";
import { createPublicClient } from "@/lib/supabase/public";
import { magazinePublicPath } from "@/lib/magazine";
import { getProductImages, type ProductWithImages } from "@/lib/products";
import { mp } from "@/lib/mypageTheme";

export const metadata: Metadata = {
  title: "검색 | koreaharlem",
};

type PageProps = {
  searchParams: Promise<{ q?: string }>;
};

/** PostgREST or()/ilike 필터를 깨뜨리는 문자 제거 */
function cleanQuery(raw: string | undefined) {
  return (raw ?? "")
    .replace(/^#+/, "")
    .replace(/[,()%*\\"'{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

type MagazineHit = {
  id: string;
  title: string;
  slug: string | null;
  category: string | null;
  cover_url: string | null;
  excerpt: string | null;
  hashtags: string[] | null;
  published_at: string | null;
};

type AlbumHit = {
  id: string;
  title: string;
  artist_name: string | null;
  cover_url: string | null;
};

async function runSearch(q: string) {
  const supabase = createPublicClient();
  const like = `%${q}%`;

  const [magRes, productRes, albumRes] = await Promise.all([
    supabase
      .from("magazine_posts")
      .select("id, title, slug, category, cover_url, excerpt, hashtags, published_at")
      .eq("status", "published")
      .or(`title.ilike.${like},excerpt.ilike.${like},hashtags.ov.{"${q}","#${q}"}`)
      .order("published_at", { ascending: false })
      .limit(12),
    supabase
      .from("products")
      .select("id, title, price_krw, category, is_sale, stock, sizes, product_images(url, sort_order)")
      .eq("is_published", true)
      .ilike("title", like)
      .order("created_at", { ascending: false })
      .limit(12),
    supabase
      .from("albums")
      .select("id, title, artist_name, cover_url")
      .eq("is_published", true)
      .or(`title.ilike.${like},artist_name.ilike.${like}`)
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  return {
    magazine: (magRes.data ?? []) as MagazineHit[],
    products: (productRes.data ?? []) as unknown as ProductWithImages[],
    albums: (albumRes.data ?? []) as AlbumHit[],
  };
}

function ResultSection({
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
    <section className="mt-12">
      <h2 className="mb-5 flex items-baseline gap-3 text-xl font-black tracking-tight">
        {title}
        <span className="font-mono text-xs font-normal text-[#a8a49b]">{count}</span>
      </h2>
      {children}
    </section>
  );
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q: rawQ } = await searchParams;
  const q = cleanQuery(rawQ);
  const result = q ? await runSearch(q) : null;
  const total = result ? result.magazine.length + result.products.length + result.albums.length : 0;

  return (
    <CommerceAtmosphere>
      <div className="relative mx-auto max-w-[1120px] px-4 py-14 sm:px-8 sm:py-20">
        <p className="text-[11px] font-medium tracking-wide text-[#FEE500]">SEARCH</p>
        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">통합 검색</h1>

        <form action="/search" method="get" className="mt-8 flex gap-2" role="search">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="기사 · 파티 · 음반 · 굿즈 검색"
            maxLength={40}
            className="min-w-0 flex-1 rounded-full border border-[rgba(251,194,1,0.55)] bg-[rgba(244,241,234,0.06)] px-6 py-3.5 text-[15px] text-[#f4f1ea] outline-none placeholder:text-[#6e6b65] focus:border-[#fbc201]"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-[#fbc201] px-7 text-[14px] font-bold text-[#0a0a0a] transition hover:bg-[#f4f1ea]"
          >
            검색
          </button>
        </form>

        {!q ? (
          <p className="mt-10 text-sm text-[#a8a49b]">검색어를 입력해 주세요.</p>
        ) : total === 0 ? (
          <p className="mt-10 text-sm text-[#a8a49b]">
            「{q}」에 대한 결과가 없습니다. 다른 검색어로 다시 시도해 보세요.
          </p>
        ) : (
          <>
            <ResultSection title="MAGAZINE" count={result!.magazine.length}>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {result!.magazine.map((post) => (
                  <li key={post.id}>
                    <Link href={magazinePublicPath(post)} className="group block">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-[#151515]">
                        {post.cover_url ? (
                          <SmartImage
                            src={post.cover_url}
                            alt=""
                            fill
                            sizes="(max-width:768px) 50vw, 25vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : null}
                      </div>
                      <p className="mt-3 text-[11px] font-bold text-[#fbc201]">
                        {(post.category ?? "magazine").toUpperCase()}
                      </p>
                      <h3 className="mt-1 text-[15px] font-bold leading-snug">{post.title}</h3>
                    </Link>
                  </li>
                ))}
              </ul>
            </ResultSection>

            <ResultSection title="STORE · PARTY" count={result!.products.length}>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {result!.products.map((product) => {
                  const image = getProductImages(product)[0];
                  return (
                    <li key={product.id}>
                      <Link href={`/sale/${product.id}`} className="group block">
                        <div className="relative aspect-[3/4] overflow-hidden rounded-[6px] bg-[#151515]">
                          {image ? (
                            <SmartImage
                              src={image}
                              alt=""
                              fill
                              sizes="(max-width:768px) 50vw, 25vw"
                              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : null}
                        </div>
                        <p className="mt-3 text-[11px] font-bold text-[#fbc201]">
                          {product.category === "ticket" ? "TICKET" : "GOODS"}
                        </p>
                        <h3 className="mt-1 text-[15px] font-bold leading-snug">{product.title}</h3>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </ResultSection>

            <ResultSection title="MUSIC" count={result!.albums.length}>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {result!.albums.map((album) => (
                  <li key={album.id}>
                    <Link href={`/music/album/${album.id}`} className="group block">
                      <div className="relative aspect-square overflow-hidden rounded-[6px] bg-[#151515]">
                        {album.cover_url ? (
                          <SmartImage
                            src={album.cover_url}
                            alt=""
                            fill
                            sizes="(max-width:768px) 50vw, 25vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : null}
                      </div>
                      <h3 className="mt-3 text-[15px] font-bold leading-snug">{album.title}</h3>
                      {album.artist_name ? (
                        <p className={`mt-1 text-xs ${mp.muted}`}>{album.artist_name}</p>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </ResultSection>
          </>
        )}
      </div>
    </CommerceAtmosphere>
  );
}
