import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
};

export async function GET() {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("dj_set_tracks")
      .select("id, title, artist, audio_url, cover_url, sort_order, is_published, created_at")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json(
        { message: error.message, tracks: [] },
        { status: 500, headers: CACHE_HEADERS },
      );
    }

    return NextResponse.json({ tracks: data ?? [] }, { headers: CACHE_HEADERS });
  } catch (err: unknown) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "서버 오류", tracks: [] },
      { status: 500, headers: CACHE_HEADERS },
    );
  }
}
