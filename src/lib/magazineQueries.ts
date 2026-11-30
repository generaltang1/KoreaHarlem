import { unstable_cache } from "next/cache";
import type { MagazineListItem, MagazinePost } from "@/lib/magazine";
import { createServiceClient } from "@/lib/supabase/service";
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

/**
 * prev/next/related — 최근 N건 1회 조회로 메모리에서 분리 (왕복 3→1)
 */
export async function fetchMagazineNeighbors(post: Pick<MagazineListItem, "id" | "published_at">) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("magazine_posts")
    .select(MAGAZINE_LIST_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(40);

  if (error || !data?.length) {
    return { prev: null, next: null, related: [] as MagazineListItem[] };
  }

  const list = data as MagazineListItem[];
  const idx = list.findIndex((p) => p.id === post.id);
  // order desc: next(더 최신)=idx-1, prev(더 오래)=idx+1
  const next = idx > 0 ? list[idx - 1]! : null;
  const prev = idx >= 0 && idx < list.length - 1 ? list[idx + 1]! : null;
  const related = list.filter((p) => p.id !== post.id).slice(0, 4);

  return { prev, next, related };
}

export type MagazineDetailPayload = {
  post: MagazinePost;
  neighbors: Awaited<ReturnType<typeof fetchMagazineNeighbors>>;
};

/** Data Cache — 동일 슬래그 60초 내 재사용 (RSC 반복 2초 방지) */
export const getMagazineDetailCached = unstable_cache(
  async (key: string): Promise<MagazineDetailPayload | null> => {
    const post = await fetchMagazineBySlugOrId(key);
    if (!post) return null;
    const neighbors = await fetchMagazineNeighbors(post);
    return { post, neighbors };
  },
  ["magazine-detail-v2"],
  { revalidate: 60 },
);
