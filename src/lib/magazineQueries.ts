import type { MagazineListItem, MagazinePost } from "@/lib/magazine";
import { createServiceClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { publishDueScheduledMagazineThrottled } from "@/lib/magazinePublish";

export type { MagazineListItem } from "@/lib/magazine";

export const MAGAZINE_LIST_SELECT =
  "id, title, slug, excerpt, cover_url, cover_credit, category, status, show_on_music, is_cover_story, hashtags, credit_text, credit_photo, credit_edit, related_links, view_count, published_at, scheduled_at, author_id, created_at, updated_at";

export const MAGAZINE_DETAIL_SELECT = `${MAGAZINE_LIST_SELECT}, content_html, content_blocks`;

export async function ensureMagazinePublished() {
  await publishDueScheduledMagazineThrottled();
}

export async function fetchPublishedMagazine(limit = 60): Promise<MagazineListItem[]> {
  const supabase = createPublicClient();
  const [result] = await Promise.all([
    supabase
      .from("magazine_posts")
      .select(MAGAZINE_LIST_SELECT)
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit),
    ensureMagazinePublished(),
  ]);
  if (result.error) return [];
  return (result.data ?? []) as MagazineListItem[];
}

export async function fetchMagazineBySlugOrId(
  key: string,
): Promise<MagazinePost | null> {
  const supabase = createPublicClient();
  const decoded = decodeURIComponent(key);
  // 예약 발행 승격은 목록 경로에서 throttled — 상세 TTFB에 묶지 않음

  const uuidLike =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      decoded,
    );

  if (uuidLike) {
    const byId = await supabase
      .from("magazine_posts")
      .select(MAGAZINE_DETAIL_SELECT)
      .eq("id", decoded)
      .eq("status", "published")
      .maybeSingle();
    if (!byId.error && byId.data) return byId.data as MagazinePost;
    return null;
  }

  const bySlug = await supabase
    .from("magazine_posts")
    .select(MAGAZINE_DETAIL_SELECT)
    .eq("slug", decoded)
    .eq("status", "published")
    .maybeSingle();
  if (!bySlug.error && bySlug.data) return bySlug.data as MagazinePost;
  return null;
}

export async function fetchMagazineAdminById(id: string): Promise<MagazinePost | null> {
  const service = createServiceClient();
  if (!service) return null;
  const { data, error } = await service
    .from("magazine_posts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return data as MagazinePost;
}

/** 상세 prev/next/related — 목록 80건 재조회 대신 published_at 기준 소량 쿼리 */
export async function fetchMagazineNeighbors(post: Pick<MagazineListItem, "id" | "published_at">) {
  const supabase = createPublicClient();
  const publishedAt = post.published_at;

  const [older, newer, related] = await Promise.all([
    publishedAt
      ? supabase
          .from("magazine_posts")
          .select(MAGAZINE_LIST_SELECT)
          .eq("status", "published")
          .lt("published_at", publishedAt)
          .order("published_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    publishedAt
      ? supabase
          .from("magazine_posts")
          .select(MAGAZINE_LIST_SELECT)
          .eq("status", "published")
          .gt("published_at", publishedAt)
          .order("published_at", { ascending: true })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("magazine_posts")
      .select(MAGAZINE_LIST_SELECT)
      .eq("status", "published")
      .neq("id", post.id)
      .order("published_at", { ascending: false })
      .limit(4),
  ]);

  return {
    prev: (older.data as MagazineListItem | null) ?? null,
    next: (newer.data as MagazineListItem | null) ?? null,
    related: (related.data ?? []) as MagazineListItem[],
  };
}
