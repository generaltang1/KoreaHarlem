import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

type RouteContext = { params: Promise<{ slug: string }> };

/** 조회수 +1 — 페이지 렌더와 무관, Auth 없음 */
export async function POST(_request: Request, context: RouteContext) {
  try {
    const admin = createServiceClient();
    if (!admin) return NextResponse.json({ ok: false }, { status: 503 });

    const { slug } = await context.params;
    const key = decodeURIComponent(slug);
    const uuidLike =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        key,
      );

    // id면 1회 조회, slug면 slug 1회 — 이전엔 slug 실패 후 id 재조회로 2~3왕복
    const { data: post } = uuidLike
      ? await admin
          .from("magazine_posts")
          .select("id, view_count")
          .eq("id", key)
          .eq("status", "published")
          .maybeSingle()
      : await admin
          .from("magazine_posts")
          .select("id, view_count")
          .eq("slug", key)
          .eq("status", "published")
          .maybeSingle();

    if (!post) return NextResponse.json({ ok: false }, { status: 404 });

    // updated_at 갱신 생략 — 조회수만
    await admin
      .from("magazine_posts")
      .update({ view_count: (post.view_count ?? 0) + 1 })
      .eq("id", post.id);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[magazine view]", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
