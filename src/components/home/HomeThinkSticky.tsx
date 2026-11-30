import Link from "next/link";
import type { ThinkPostListItem } from "@/lib/think";
import { formatThinkDate } from "@/lib/think";
import { HomeSectionHead } from "@/components/home/HomeSectionHead";

type Props = {
  posts: ThinkPostListItem[];
  totalCount: number;
};

export function HomeThinkSticky({ posts, totalCount }: Props) {
  const rows = posts.slice(0, 8);

  return (
    <section
      id="think-section"
      className="border-b border-[rgba(244,241,234,0.08)] px-4 py-14 sm:px-8 sm:py-[96px]"
    >
      <div className="mx-auto max-w-[1280px]">
        <HomeSectionHead
          kicker="03 THINK / 커뮤니티"
          title="THINK"
          description="익명이지만 책임은 있습니다. 거리의 담론을 레딧형 피드로."
          moreHref="/think"
          moreLabel="THINK 전체 →"
          meta={
            <div className="flex items-center gap-3">
              <div className="border border-[rgba(244,241,234,0.12)] bg-[#151515] px-4 py-2 font-mono text-[11px]">
                <span className="text-[#6e6b65]">TOTAL </span>
                <span className="font-bold text-[#f4f1ea]">{totalCount}</span>
              </div>
              <Link
                href="/think/new"
                className="bg-[#fbc201] px-4 py-2.5 text-[12px] font-bold text-[#0a0a0a] transition hover:bg-[#fee500]"
              >
                글쓰기
              </Link>
            </div>
          }
        />

        {rows.length === 0 ? (
          <p className="py-10 text-sm text-[#6e6b65]">아직 게시글이 없습니다.</p>
        ) : (
          <ul className="divide-y divide-[rgba(244,241,234,0.08)] border-y border-[rgba(244,241,234,0.08)]">
            {rows.map((post, i) => (
              <li key={post.id}>
                <Link
                  href={`/think/${post.id}`}
                  className="flex items-start gap-3 px-1 py-3.5 transition hover:bg-[rgba(244,241,234,0.04)] sm:gap-4 sm:px-2"
                >
                  <span className="w-7 shrink-0 pt-0.5 font-mono text-[12px] text-[#6e6b65]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {post.flair ? (
                        <span className="border border-[rgba(244,241,234,0.16)] px-1.5 py-0.5 text-[10px] text-[#a8a49b]">
                          {post.flair}
                        </span>
                      ) : null}
                      <h3 className="truncate text-[14px] font-semibold text-[#f4f1ea] sm:text-[15px]">
                        {post.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-[11px] text-[#6e6b65]">
                      {post.author_display} · {formatThinkDate(post.created_at)} · 추천{" "}
                      {post.recommend_count} · 댓글 {post.comment_count ?? 0}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
