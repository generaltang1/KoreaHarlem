import Link from "next/link";
import { notFound } from "next/navigation";
import { ThinkShell } from "@/components/think/ThinkShell";
import { ThinkPostDetailView } from "@/components/think/ThinkPostDetailView";
import { ThinkViewTracker } from "@/components/think/ThinkViewTracker";
import { formatThinkAuthorDisplay, type ThinkPostDetail } from "@/lib/think";
import { getThinkPostDetailCached } from "@/lib/thinkQueries";
import { mp } from "@/lib/mypageTheme";

/** 공개 상세 — 서버 Auth/cookies 금지 (수정·로그인은 클라이언트). 데이터는 Data Cache 60초. */
export const revalidate = 60;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ThinkPostPage({ params }: PageProps) {
  const { id } = await params;
  const payload = await getThinkPostDetailCached(id);
  if (!payload) notFound();

  const { post, attachments, youtube, comments } = payload;

  if (post.is_hidden) {
    return (
      <ThinkShell maxWidthClass="max-w-lg">
        <div className={`${mp.card} p-8 text-center`}>
          <p className={`font-mono text-[11px] tracking-[1.4px] ${mp.yellow}`}>THINK</p>
          <h1 className="mt-2 text-xl font-bold text-[#f4f1ea]">숨겨진 글입니다</h1>
          <p className={`mt-3 text-sm ${mp.muted}`}>
            운영 정책에 따라 이 게시글은 공개되지 않습니다.
          </p>
          <Link href="/think" className={`${mp.creamBtn} mt-8`}>
            목록으로
          </Link>
        </div>
      </ThinkShell>
    );
  }

  const detail: ThinkPostDetail = {
    ...post,
    author_display: formatThinkAuthorDisplay(post),
    attachments,
    youtube_videos: youtube,
  };

  return (
    <ThinkShell maxWidthClass="max-w-3xl">
      <ThinkViewTracker postId={post.id} />
      <ThinkPostDetailView
        initialPost={detail}
        initialComments={comments}
        authorUserId={post.user_id}
      />
    </ThinkShell>
  );
}
