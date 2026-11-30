"use client";

import Link from "next/link";
import { useAuthFlags } from "@/hooks/useAuthFlags";
import { mag } from "@/lib/magazineTheme";

/** 서버 cookies() 없이 Admin 전용 링크 — ISR/revalidate 유지용 */
export function MagazineAdminActions({ postId }: { postId?: string }) {
  const { isAdmin } = useAuthFlags();

  if (!isAdmin) return null;

  if (!postId) {
    return (
      <Link
        href="/admin/magazine/new"
        prefetch={false}
        className={`inline-flex items-center gap-2 ${mag.yellowBtn} !rounded-[2px] !px-4 !py-2.5 !text-[13px] !font-black`}
      >
        <span className="text-[10px] font-semibold opacity-80">관리자 전용</span>
        글쓰기
      </Link>
    );
  }

  return (
    <>
      <Link
        href={`/admin/magazine/${postId}/edit`}
        prefetch={false}
        className="rounded-[8px] border border-[rgba(244,241,234,0.12)] px-4 py-2 text-xs text-[#a8a49b]"
      >
        수정
      </Link>
      <Link
        href="/admin/magazine/new"
        prefetch={false}
        className={`${mag.yellowBtn} !rounded-[8px] !px-4 !py-2 !text-xs`}
      >
        새 글 쓰기
      </Link>
    </>
  );
}
