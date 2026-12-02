import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

type RouteContext = { params: Promise<{ id: string }> };

/** THINK 조회수 +1 — 익명 POST, Auth 없음. 숨김 글은 집계하지 않음. */
export async function POST(_request: Request, context: RouteContext) {
  try {
    const admin = createServiceClient();
    if (!admin) return NextResponse.json({ ok: false }, { status: 503 });

    const { id } = await context.params;

    const { data: post } = await admin
      .from("think_posts")
      .select("id, view_count")
      .eq("id", id)
      .eq("is_hidden", false)
      .maybeSingle();

    if (!post) return NextResponse.json({ ok: false }, { status: 404 });

    // updated_at 갱신 생략 — 조회수만
    await admin
      .from("think_posts")
      .update({ view_count: (post.view_count ?? 0) + 1 })
      .eq("id", post.id);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[think view]", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
