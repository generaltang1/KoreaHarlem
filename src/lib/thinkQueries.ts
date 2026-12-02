import { unstable_cache } from "next/cache";
import { createServiceClient } from "@/lib/supabase/service";
import { fetchThinkCommentsForPost } from "@/lib/thinkComments";
import type { ThinkAttachment, ThinkComment, ThinkPost, ThinkYoutube } from "@/lib/think";

/** 상세 캐시 무효화 태그 — 글 수정·숨김·삭제 시 revalidateTag */
export const THINK_POST_DETAIL_TAG = "think-post-detail";

export const THINK_POST_DETAIL_SELECT =
  "id, title, content_html, user_id, author_nickname, author_ip, is_notice, recommend_count, view_count, created_at, updated_at, comment_count, is_hidden, hidden_at, hidden_reason, flair";

export type ThinkPostDetailPayload = {
  post: ThinkPost;
  attachments: ThinkAttachment[];
  youtube: ThinkYoutube[];
  comments: ThinkComment[];
};

async function loadThinkPostDetail(id: string): Promise<ThinkPostDetailPayload | null> {
  const admin = createServiceClient();
  if (!admin) return null;

  const [{ data: post }, attachmentsRes, youtubeRes, comments] = await Promise.all([
    admin.from("think_posts").select(THINK_POST_DETAIL_SELECT).eq("id", id).maybeSingle(),
    admin
      .from("think_post_attachments")
      .select("id, post_id, file_url, file_name, mime_type, kind, sort_order, created_at")
      .eq("post_id", id)
      .order("sort_order"),
    admin
      .from("think_post_youtube")
      .select("id, post_id, video_id, title, channel_title, thumbnail_url, sort_order, created_at")
      .eq("post_id", id)
      .order("sort_order"),
    fetchThinkCommentsForPost(admin, id),
  ]);

  if (!post) return null;

  return {
    post: post as unknown as ThinkPost,
    attachments: (attachmentsRes.data ?? []) as ThinkAttachment[],
    youtube: (youtubeRes.data ?? []) as ThinkYoutube[],
    comments,
  };
}

/**
 * THINK 상세 Data Cache (60초).
 * - 조회수 증가는 여기서 하지 않는다 → 클라 ThinkViewTracker가 POST /view 호출
 * - 쿠키·Auth 없음 (공개 페이지 규칙)
 * - 글 수정·숨김·삭제 시 revalidateTag(THINK_POST_DETAIL_TAG)
 */
export const getThinkPostDetailCached = unstable_cache(
  loadThinkPostDetail,
  ["think-post-detail-v1"],
  { revalidate: 60, tags: [THINK_POST_DETAIL_TAG] },
);
