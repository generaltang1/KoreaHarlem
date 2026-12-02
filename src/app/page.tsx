import { Hero } from "@/components/home/Hero";
import { HomeAnchorNav } from "@/components/home/HomeAnchorNav";
import { HomeAtmosphere, HomeFlareDivider } from "@/components/home/HomeAtmosphere";
import { HomeMagazine } from "@/components/home/HomeMagazine";
import { HomeParty } from "@/components/home/HomeParty";
import { HomeThinkSticky } from "@/components/home/HomeThinkSticky";
import { HomeCollection } from "@/components/home/HomeCollection";
import { HomeStore } from "@/components/home/HomeStore";
import { HomeReport } from "@/components/home/HomeReport";
import { createPublicClient } from "@/lib/supabase/public";
import { createServiceClient } from "@/lib/supabase/service";
import { formatThinkAuthorDisplay, type ThinkPostListItem } from "@/lib/think";
import type { ProductWithImages } from "@/lib/products";
import { isSoldOut } from "@/lib/products";
import { fetchSizeStockMaps } from "@/lib/productSizeStock";
import { searchSaleProductsPaged } from "@/lib/productSearch";
import { fetchPublishedMagazine } from "@/lib/magazineQueries";
import { publishDueAlbumsThrottled } from "@/lib/albumPublish";
import { mapAlbumRow, type MusicAlbumCard } from "@/lib/musicCatalog";

const HOME_PRODUCT_SELECT =
  "id, title, description, price_krw, stock, sizes, is_sale, is_published, created_at, category, subcategory, show_stock, event_starts_at, event_ends_at, venue, venue_address, venue_lat, venue_lng, minors_allowed, lineup, ticket_packages, featured_on_home, product_images(url, sort_order)";

const HOME_TRACK_SELECT =
  "album_tracks(id, album_id, track_order, title, audio_url, duration, is_title_track, digital_price_krw)";

const HOME_THINK_SELECT =
  "id, title, user_id, author_nickname, author_ip, is_notice, recommend_count, view_count, created_at, comment_count, is_hidden, flair";

async function getFeaturedTicket(): Promise<ProductWithImages | null> {
  try {
    const supabase = createPublicClient();
    const base = () =>
      supabase
        .from("products")
        .select(HOME_PRODUCT_SELECT)
        .eq("category", "ticket")
        .eq("is_published", true)
        .eq("is_sale", true);

    const [featuredRes, latestRes] = await Promise.all([
      base()
        .eq("featured_on_home", true)
        .order("created_at", { ascending: false })
        .limit(5),
      base().order("created_at", { ascending: false }).limit(10),
    ]);
    const featured = featuredRes.data;
    const latest = latestRes.data;

    const candidates = [
      ...((featured as ProductWithImages[]) ?? []),
      ...((latest as ProductWithImages[]) ?? []),
    ];
    const seen = new Set<string>();
    const unique = candidates.filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

    if (unique.length === 0) return null;

    const stockMaps = await fetchSizeStockMaps(
      supabase,
      unique.map((p) => p.id),
    );

    for (const product of unique) {
      const sizeStocks = stockMaps.get(product.id);
      const withStock =
        sizeStocks && Object.keys(sizeStocks).length > 0
          ? { ...product, sizeStocks }
          : product;
      if (!isSoldOut(withStock)) return withStock;
    }

    return null;
  } catch {
    return null;
  }
}

async function getHomeThinkPosts(): Promise<{ posts: ThinkPostListItem[]; total: number }> {
  try {
    const admin = createServiceClient() ?? createPublicClient();
    const { data, count } = await admin
      .from("think_posts")
      .select(HOME_THINK_SELECT, { count: "exact" })
      .eq("is_notice", false)
      .or("is_hidden.is.null,is_hidden.eq.false")
      .order("created_at", { ascending: false })
      .limit(8);

    const posts = (data ?? []).map((p) => ({
      ...p,
      author_display: formatThinkAuthorDisplay(p),
      comment_count: p.comment_count ?? 0,
    })) as ThinkPostListItem[];
    return { posts, total: count ?? posts.length };
  } catch {
    return { posts: [], total: 0 };
  }
}

async function getHomeAlbums(): Promise<MusicAlbumCard[]> {
  try {
    const supabase = createPublicClient();
    const fullSelect = `id, title, artist_id, artist_name, description, cover_url, digital_price_krw, created_at, is_published, artists(name), ${HOME_TRACK_SELECT}`;
    const [{ data, error }] = await Promise.all([
      supabase
        .from("albums")
        .select(fullSelect)
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(12),
      publishDueAlbumsThrottled(),
    ]);
    if (error || !data) return [];
    return data.map((row) => mapAlbumRow(row as Parameters<typeof mapAlbumRow>[0]));
  } catch {
    return [];
  }
}

async function getHomeStoreProducts(): Promise<ProductWithImages[]> {
  try {
    const supabase = createPublicClient();
    const all = await searchSaleProductsPaged(supabase, { from: 0, to: 23 });
    const sorted = [...all.data].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    return sorted;
  } catch {
    return [];
  }
}

/** 매거진 해시태그 빈도순 상위 N (히어로 인기 태그 — 매거진 태그 체계와 동일 집합) */
function topMagazineTags(posts: { hashtags?: string[] | null }[], limit = 8): string[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const raw of post.hashtags ?? []) {
      const tag = raw.replace(/^#+/, "").trim();
      if (!tag) continue;
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"))
    .slice(0, limit)
    .map(([tag]) => tag);
}

export const revalidate = 60;

export default async function Home() {
  const [ticket, think, albums, products, magazine] = await Promise.all([
    getFeaturedTicket(),
    getHomeThinkPosts(),
    getHomeAlbums(),
    getHomeStoreProducts(),
    fetchPublishedMagazine(20),
  ]);

  return (
    <>
      <main
        id="home-main"
        className="relative overflow-clip bg-[#0a0a0a] text-[#f4f1ea] [font-family:var(--font-f-sans),var(--font-geist-sans),sans-serif]"
      >
        <HomeAtmosphere />
        <div className="relative z-[1]">
          <Hero tags={topMagazineTags(magazine)} />
          <HomeAnchorNav />
          {/* A-01 PC: Magazine→Party→THINK→Selects→Store / A-02 모바일: Party(티켓)를 Magazine 앞으로 */}
          <div className="flex flex-col">
            <div className="order-2 md:order-1">
              <HomeMagazine posts={magazine} />
              <HomeFlareDivider />
            </div>
            <div className="order-1 md:order-2">
              <HomeParty ticket={ticket} />
              <HomeFlareDivider />
            </div>
            <div className="order-3">
              <HomeThinkSticky posts={think.posts} totalCount={think.total} />
              <HomeFlareDivider />
            </div>
            <div className="order-4">
              <HomeCollection albums={albums} />
              <HomeFlareDivider />
            </div>
            <div className="order-5">
              <HomeStore products={products} />
            </div>
            <div className="order-6">
              <HomeReport />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
