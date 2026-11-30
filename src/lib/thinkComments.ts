import type { SupabaseClient } from "@supabase/supabase-js";
import { formatThinkAuthorDisplay, type ThinkComment } from "@/lib/think";

export const THINK_COMMENT_SELECT =
  "id, post_id, user_id, author_nickname, author_ip, body, parent_id, created_at, is_hidden";

export function mapThinkCommentDisplay<
  T extends {
    user_id: string | null;
    author_nickname: string;
    author_ip: string | null;
  },
>(c: T): T & { author_display: string } {
  return {
    ...c,
    author_display: formatThinkAuthorDisplay({
      user_id: c.user_id,
      author_nickname: c.author_nickname,
      author_ip: c.author_ip ?? "",
    }),
  };
}

/** 상세 페이지·API 공용 — 댓글 목록 (숨김 제외는 호출측에서) */
export async function fetchThinkCommentsForPost(
  admin: SupabaseClient,
  postId: string,
): Promise<ThinkComment[]> {
  const { data, error } = await admin
    .from("think_comments")
    .select(THINK_COMMENT_SELECT)
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[think comments]", error.message);
    return [];
  }

  return (data ?? []).map((row) =>
    mapThinkCommentDisplay({
      id: row.id,
      post_id: row.post_id,
      user_id: row.user_id,
      author_nickname: row.author_nickname,
      author_ip: row.author_ip ?? "",
      body: row.body,
      created_at: row.created_at,
      parent_id: row.parent_id,
    }),
  );
}
