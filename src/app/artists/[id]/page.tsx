import { notFound } from "next/navigation";
import {
  ArtistDetailClient,
  type ArtistAlbumWithTracks,
  type ArtistMagazineCard,
  type ArtistMerchCard,
  type ArtistPublic,
} from "@/components/music/ArtistDetailClient";
import { CommerceAtmosphere } from "@/components/mypage/CommerceAtmosphere";
import { publishDueAlbumsThrottled } from "@/lib/albumPublish";
import { searchSaleProductsPaged } from "@/lib/productSearch";
import { getProductImages, isSoldOut } from "@/lib/products";
import { toIlikePattern } from "@/lib/search";
import { createPublicClient } from "@/lib/supabase/public";

export const revalidate = 60;

const ARTIST_SELECT =
  "id, name, name_en, agency, activity_type, debut_date, bio, image_url, genre, instagram_url, youtube_url, website_url";

const TRACK_SELECT =
  "album_tracks(id, album_id, track_order, title, audio_url, duration, is_title_track, digital_price_krw, description)";

const ALBUM_SELECT = `id, title, cover_url, created_at, album_type, release_date, is_published, artist_name, ${TRACK_SELECT}`;

interface ArtistDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ArtistDetailPage({ params }: ArtistDetailPageProps) {
  const { id } = await params;
  const supabase = createPublicClient();

  const [{ data: artistRow }] = await Promise.all([
    supabase.from("artists").select(ARTIST_SELECT).eq("id", id).maybeSingle(),
    publishDueAlbumsThrottled(),
  ]);
  if (!artistRow) notFound();

  const artist: ArtistPublic = {
    id: artistRow.id,
    name: artistRow.name,
    name_en: artistRow.name_en ?? null,
    agency: artistRow.agency ?? null,
    activity_type: artistRow.activity_type ?? null,
    debut_date: artistRow.debut_date ?? null,
    bio: artistRow.bio,
    image_url: artistRow.image_url,
    genre: artistRow.genre ?? null,
    instagram_url: artistRow.instagram_url ?? null,
    youtube_url: artistRow.youtube_url ?? null,
    website_url: artistRow.website_url ?? null,
  };

  type AlbumRow = {
    id: string;
    title: string;
    cover_url: string | null;
    created_at: string;
    album_type?: string | null;
    release_date?: string | null;
    album_tracks?: ArtistAlbumWithTracks["album_tracks"];
  };

  const albumsPromise = (async () => {
    const published = await supabase
      .from("albums")
      .select(ALBUM_SELECT)
      .eq("artist_id", id)
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    let albumRows = (published.data ?? []) as AlbumRow[];
    if (published.error) {
      const fallback = await supabase
        .from("albums")
        .select(ALBUM_SELECT)
        .eq("artist_id", id)
        .order("created_at", { ascending: false });
      albumRows = (fallback.data ?? []) as AlbumRow[];
    }

    if (albumRows.length === 0 && artist.name) {
      const byName = await supabase
        .from("albums")
        .select(ALBUM_SELECT)
        .eq("artist_name", artist.name)
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      albumRows = (byName.data ?? []) as AlbumRow[];
    }

    return albumRows.map((row) => ({
      id: row.id,
      title: row.title,
      cover_url: row.cover_url,
      created_at: row.created_at,
      album_type: row.album_type ?? null,
      release_date: row.release_date ?? null,
      album_tracks: [...(row.album_tracks ?? [])].sort(
        (a, b) => a.track_order - b.track_order,
      ),
    })) as ArtistAlbumWithTracks[];
  })();

  const magazinePromise = (async (): Promise<ArtistMagazineCard[]> => {
    if (!artist.name) return [];
    const pattern = toIlikePattern(artist.name);
    const mag = await supabase
      .from("magazine_posts")
      .select("id, title, cover_url, published_at, category, slug")
      .eq("status", "published")
      .or(`title.ilike."${pattern}",excerpt.ilike."${pattern}"`)
      .order("published_at", { ascending: false })
      .limit(2);
    if (mag.error || !mag.data) return [];
    return mag.data as ArtistMagazineCard[];
  })();

  const merchPromise = (async (): Promise<ArtistMerchCard[]> => {
    if (!artist.name) return [];
    const res = await searchSaleProductsPaged(supabase, {
      q: artist.name,
      from: 0,
      to: 1,
    });
    return res.data.slice(0, 2).map((p) => ({
      id: p.id,
      title: p.title,
      price_krw: p.price_krw,
      image: getProductImages(p)[0] ?? null,
      soldOut: isSoldOut(p),
    }));
  })();

  const [albums, magazine, merch] = await Promise.all([
    albumsPromise,
    magazinePromise,
    merchPromise,
  ]);

  return (
    <CommerceAtmosphere>
      <ArtistDetailClient
        artist={artist}
        albums={albums}
        magazine={magazine}
        merch={merch}
      />
    </CommerceAtmosphere>
  );
}
