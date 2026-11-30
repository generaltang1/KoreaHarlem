import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import { AlbumDetailClient } from "@/components/music/AlbumDetailClient";
import type { AlbumWithTracks } from "@/lib/albums";
import { getAlbumArtistName } from "@/lib/albums";
import { fetchPublicAlbumSupporters } from "@/lib/musicSupporters";
import { searchSaleProductsPaged } from "@/lib/productSearch";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const revalidate = 60;

const PUBLIC_TRACK_SELECT =
  "id, album_id, track_order, title, description, audio_url, duration, is_title_track, digital_price_krw";

export default async function AlbumDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = createPublicClient();

  const albumPromise = supabase
    .from("albums")
    .select(
      `id, title, artist_id, artist_name, description, cover_url, digital_price_krw, created_at, is_published, album_tracks(${PUBLIC_TRACK_SELECT})`,
    )
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();

  const relatedPromise = supabase
    .from("albums")
    .select("id, title, artist_name, cover_url, is_published")
    .neq("id", id)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(4);

  const merchPromise = searchSaleProductsPaged(supabase, { category: "cd", from: 0, to: 3 });
  const supportersPromise = fetchPublicAlbumSupporters(supabase, id);

  const [{ data: album }, relatedQuery, merch, supporters] = await Promise.all([
    albumPromise,
    relatedPromise,
    merchPromise,
    supportersPromise,
  ]);

  if (!album || !album.album_tracks?.length) notFound();

  const albumData: AlbumWithTracks = {
    id: album.id,
    title: album.title,
    artist_id: album.artist_id,
    artist_name: album.artist_name,
    description: album.description,
    cover_url: album.cover_url,
    digital_price_krw: album.digital_price_krw ?? null,
    created_at: album.created_at,
    album_tracks: album.album_tracks,
  };

  let relatedRows: { id: string; title: string; artist_name: string | null; cover_url: string | null }[] =
    relatedQuery.data ?? [];
  if (relatedQuery.error) {
    const fallback = await supabase
      .from("albums")
      .select("id, title, artist_name, cover_url")
      .neq("id", id)
      .order("created_at", { ascending: false })
      .limit(4);
    relatedRows = fallback.data ?? [];
  }

  const relatedAlbums = (relatedRows ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    artist: getAlbumArtistName({ artist_name: row.artist_name }),
    cover_url: row.cover_url,
  }));

  return (
    <main className="bg-[#050505]">
      <AlbumDetailClient
        album={albumData}
        relatedAlbums={relatedAlbums}
        relatedMerch={merch.data}
        supporters={supporters}
      />
    </main>
  );
}
