import type { Metadata } from "next";
import { CommerceAtmosphere } from "@/components/mypage/CommerceAtmosphere";
import { SearchPanels, type SearchAlbum, type SearchArticle, type SearchArtist } from "@/components/search/SearchPanels";
import { createPublicClient } from "@/lib/supabase/public";
import { type ProductWithImages } from "@/lib/products";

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


async function runSearch(q: string) {
  const supabase = createPublicClient();
  const like = `%${q}%`;

  const [magRes, productRes, albumRes, artistRes] = await Promise.all([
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
    supabase
      .from("artists")
      .select("id, name, name_en, image_url, genre")
      .or(`name.ilike.${like},name_en.ilike.${like}`)
      .order("name", { ascending: true })
      .limit(12),
  ]);

  return {
    magazine: (magRes.data ?? []) as SearchArticle[],
    products: (productRes.data ?? []) as unknown as ProductWithImages[],
    albums: (albumRes.data ?? []) as SearchAlbum[],
    artists: (artistRes.data ?? []) as SearchArtist[],
  };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q: rawQ } = await searchParams;
  const q = cleanQuery(rawQ);
  const result = q ? await runSearch(q) : null;

  return (
    <CommerceAtmosphere>
      <div className="relative mx-auto max-w-[1120px] px-4 py-10 sm:px-8 sm:py-20">
        <p className="text-[11px] font-medium tracking-wide text-[#FEE500]">SEARCH</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:mt-4 sm:text-4xl">통합 검색</h1>
        <SearchPanels
          q={q}
          artists={result?.artists ?? []}
          albums={result?.albums ?? []}
          articles={result?.magazine ?? []}
          products={result?.products ?? []}
        />
      </div>
    </CommerceAtmosphere>
  );
}
