import { AlbumsArchiveClient } from "@/components/music/AlbumsArchiveClient";
import { createPublicClient } from "@/lib/supabase/public";
import { publishDueAlbumsThrottled } from "@/lib/albumPublish";
import { mapAlbumRow, type MusicAlbumCard } from "@/lib/musicCatalog";

export const revalidate = 60;

const TRACK_SELECT =
  "album_tracks(id, album_id, track_order, title, audio_url, duration, is_title_track, digital_price_krw)";

const SELECT = `id, title, artist_id, artist_name, description, cover_url, digital_price_krw, created_at, is_published, artists(name), ${TRACK_SELECT}`;

export default async function MusicAlbumsPage() {
  const supabase = createPublicClient();

  const [published] = await Promise.all([
    supabase
      .from("albums")
      .select(SELECT)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(80),
    publishDueAlbumsThrottled(),
  ]);

  const rows = published.error
    ? (
        await supabase
          .from("albums")
          .select(
            `id, title, artist_id, artist_name, description, cover_url, created_at, artists(name), ${TRACK_SELECT}`,
          )
          .eq("is_published", true)
          .order("created_at", { ascending: false })
          .limit(80)
      ).data
    : published.data;

  const albums: MusicAlbumCard[] = (rows ?? []).map((row) =>
    mapAlbumRow(row as Parameters<typeof mapAlbumRow>[0]),
  );

  return <AlbumsArchiveClient albums={albums} />;
}
