import Link from "next/link";
import { notFound } from "next/navigation";
import { ThinkShell } from "@/components/think/ThinkShell";
import { ThinkPostDetailView } from "@/components/think/ThinkPostDetailView";
import { createServiceClient } from "@/lib/supabase/admin";
import { getCurrentUserAndAdmin } from "@/lib/auth/session";
import { formatThinkAuthorDisplay, type ThinkPostDetail } from "@/lib/think";
import { mp } from "@/lib/mypageTheme";

interface PageProps {
  params: Promise<{ id: string }>;
}

const POST_SELECT =
  "id, title, content_html, user_id, author_nickname, author_ip, is_notice, recommend_count, view_count, created_at, updated_at, comment_count, is_hidden, hidden_at, hidden_reason, flair";

export default async function ThinkPostPage({ params }: PageProps) {
  const { id } = await params;
  const admin = createServiceClient();
  if (!admin) notFound();

  const [{ data: post }, { user, isAdmin }, attachmentsRes, youtubeRes] = await Promise.all([
    admin.from("think_posts").select(POST_SELECT).eq("id", id).maybeSingle(),
    getCurrentUserAndAdmin(),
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
  ]);
  if (!post) notFound();

  if (post.is_hidden && !isAdmin) {
    return (
      <ThinkShell maxWidthClass="max-w-lg">
        <div className={`${mp.card} p-8 text-center`}>
          <p className={`font-mono text-[11px] tracking-[1.4px] ${mp.yellow}`}>THINK</p>
          <h1 className="mt-2 text-xl font-bold text-[#f4f1ea]">숨겨진 글입니다</h1>
          <p className={`mt-3 text-sm ${mp.muted}`}>
            운영 정책에 따라 이 게시글은 공개되지 않습니다.
            {post.hidden_reason ? ` (${post.hidden_reason})` : ""}
          </p>
          <Link href="/think" className={`${mp.creamBtn} mt-8`}>
            목록으로
          </Link>
        </div>
      </ThinkShell>
    );
  }

  const viewCount = (post.view_count ?? 0) + 1;
  // 조회수 갱신은 응답을 막지 않음
  void admin
    .from("think_posts")
    .update({ view_count: viewCount })
    .eq("id", id);

  const attachments = attachmentsRes.data;
  const youtubeVideos = youtubeRes.data;

  const detail: ThinkPostDetail = {
    ...post,
    view_count: viewCount,
    author_display: formatThinkAuthorDisplay(post),
    attachments: attachments ?? [],
    youtube_videos: youtubeVideos ?? [],
  };

  const canEdit = Boolean(user && (isAdmin || post.user_id === user.id));

  return (
    <ThinkShell maxWidthClass="max-w-3xl">
      {post.is_hidden && isAdmin ? (
        <p className="mb-4 rounded-[8px] border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          관리자 보기 · 이 글은 숨김 상태입니다
          {post.hidden_reason ? ` — ${post.hidden_reason}` : ""}
        </p>
      ) : null}
      <ThinkPostDetailView initialPost={detail} isLoggedIn={!!user} canEdit={canEdit} />
    </ThinkShell>
  );
}
