import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
};

const FALLBACK = {
  live_platform: "youtube",
  live_url: null,
  live_enabled: false,
};

export async function GET() {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("dj_set_settings")
      .select("live_platform, live_url, live_enabled")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { settings: FALLBACK, message: error.message },
        { status: 200, headers: CACHE_HEADERS },
      );
    }

    return NextResponse.json(
      { settings: data ?? FALLBACK },
      { headers: CACHE_HEADERS },
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        settings: FALLBACK,
        message: err instanceof Error ? err.message : "서버 오류",
      },
      { status: 200, headers: CACHE_HEADERS },
    );
  }
}
