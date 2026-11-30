import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { mapAlbumTrackToPlayerTrack } from "@/lib/albums";
import type { Track } from "@/context/PlayerContext";
import { shuffleArray } from "@/lib/playerShuffle";

const TRACK_SELECT =
  "id, album_id, track_order, title, description, audio_url, duration";

/** 앨범 종료 후 이어 들을 랜덤 앨범 전체 트랙 (수록 순서) */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const excludeAlbumId = searchParams.get("excludeAlbumId") ?? "";

  const supabase = createPublicClient();

  let idQuery = supabase
    .from("albums")
    .select("id")
    .eq("is_published", true)
    .limit(120);
  if (excludeAlbumId) {
    idQuery = idQuery.neq("id", excludeAlbumId);
  }

  const { data: idRows, error: idError } = await idQuery;
  if (idError) {
    return NextResponse.json({ message: idError.message }, { status: 500 });
  }

  const ids = (idRows ?? []).map((r) => r.id as string);
  if (ids.length === 0) {
    return NextResponse.json({ tracks: [] });
  }

  shuffleArray(ids);
  for (const albumId of ids.slice(0, 8)) {
    const { data: album, error } = await supabase
      .from("albums")
      .select(`id, title, artist_name, cover_url, album_tracks(${TRACK_SELECT})`)
      .eq("id", albumId)
      .maybeSingle();

    if (error || !album) continue;

    const sortedTracks = [...(album.album_tracks ?? [])]
      .filter((t: { audio_url?: string | null }) => t.audio_url)
      .sort(
        (a: { track_order: number }, b: { track_order: number }) =>
          a.track_order - b.track_order,
      );

    if (sortedTracks.length === 0) continue;

    const tracks: Track[] = sortedTracks.map((row) =>
      mapAlbumTrackToPlayerTrack(row, {
        id: album.id,
        title: album.title,
        artist_name: album.artist_name,
        cover_url: album.cover_url,
      }),
    );

    return NextResponse.json({ tracks, albumId: album.id });
  }

  return NextResponse.json({ tracks: [] });
}
