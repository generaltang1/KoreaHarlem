import { MusicHomeClient } from "@/components/music/MusicHomeClient";
import { createPublicClient } from "@/lib/supabase/public";
import { publishDueAlbumsThrottled } from "@/lib/albumPublish";
import { mapAlbumRow, shuffleInPlace, type MusicAlbumCard } from "@/lib/musicCatalog";
import { searchSaleProductsPaged } from "@/lib/productSearch";
import type { DbArtist } from "@/lib/artists";

/** 공개 목록은 짧게 캐시. publishDueAlbums는 요청 시 1회만. */
export const revalidate = 60;

export type MusicMagazineCard = {
  id: string;
  title: string;
  excerpt: string | null;
  cover_url: string | null;
  slug: string | null;
  category: string | null;
};

const TRACK_LIST_SELECT =
  "album_tracks(id, album_id, track_order, title, audio_url, duration, is_title_track, digital_price_krw)";

const ALBUM_LIST_SELECT = `id, title, artist_id, artist_name, description, cover_url, digital_price_krw, created_at, is_published, artists(name), ${TRACK_LIST_SELECT}`;

export default async function MusicPage() {
  const supabase = createPublicClient();

  const [albumRes, artistRes, merch, magRes] = await Promise.all([
    supabase
      .from("albums")
      .select(ALBUM_LIST_SELECT)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(48),
    supabase
      .from("artists")
      .select("id, name, name_en, image_url, genre, activity_type, is_public, is_draft, created_at")
      .eq("is_public", true)
      .eq("is_draft", false)
      .order("created_at", { ascending: false })
      .limit(24),
    searchSaleProductsPaged(supabase, { category: "cd", from: 0, to: 7 }),
    supabase
      .from("magazine_posts")
      .select("id, title, excerpt, cover_url, slug, category, status, show_on_music, published_at")
      .eq("show_on_music", true)
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(6),
    publishDueAlbumsThrottled(),
  ]);

  let albumRows = albumRes.data as unknown[] | null;
  if (albumRes.error) {
    const fallback = await supabase
      .from("albums")
      .select(
        `id, title, artist_id, artist_name, description, cover_url, created_at, artists(name), ${TRACK_LIST_SELECT}`,
      )
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(48);
    albumRows = fallback.data;
  }

  const albums: MusicAlbumCard[] = (albumRows ?? []).map((row) =>
    mapAlbumRow(row as Parameters<typeof mapAlbumRow>[0]),
  );

  const newReleases = albums.slice(0, 4);
  const collection = albums.slice(0, 48);
  const artists = shuffleInPlace([...(artistRes.data ?? [])]) as DbArtist[];
  const featuredArtists = artists.slice(0, 5);

  let magazine: MusicMagazineCard[] = [];
  if (!magRes.error && magRes.data) {
    magazine = magRes.data.map((row) => ({
      id: row.id,
      title: row.title,
      excerpt: row.excerpt,
      cover_url: row.cover_url,
      slug: row.slug,
      category: row.category,
    }));
  }

  return (
    <main className="bg-[#050505]">
      <MusicHomeClient
        newReleases={newReleases}
        collection={collection}
        artists={featuredArtists}
        merch={merch.data}
        magazine={magazine}
      />
    </main>
  );
}
