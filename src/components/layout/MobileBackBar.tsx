"use client";

import { usePathname, useRouter } from "next/navigation";

/** 허브(탭 착지)가 아닌 화면의 모바일 뒤로 막대. md 이상에서는 숨긴다. */
function titleFor(path: string): string | null {
  if (
    path === "/" ||
    path === "/sale" ||
    path === "/music" ||
    path === "/magazine" ||
    path === "/think" ||
    path === "/mypage" ||
    path === "/artists" ||
    path.startsWith("/search")
  ) {
    return null;
  }
  if (path.startsWith("/sale/")) return "상품";
  if (path === "/cart") return "장바구니";
  if (path.startsWith("/checkout/success")) return "주문 완료";
  if (path.startsWith("/checkout/fail")) return "결제 실패";
  if (path.startsWith("/checkout")) return "주문 · 결제";
  if (path.startsWith("/music/dj-set")) return "DJ SET";
  if (path.startsWith("/music/album/") || path.startsWith("/music/albums")) return "앨범";
  if (path.startsWith("/artists/")) return "아티스트";
  if (path.startsWith("/magazine/")) return "떠돌이말";
  if (path === "/think/new") return "글쓰기";
  if (path.startsWith("/think/")) return "THINK";
  if (path.startsWith("/mypage/orders")) return "주문";
  if (path.startsWith("/mypage/music")) return "My Music";
  if (path.startsWith("/mypage/wishlist")) return "위시리스트";
  if (path.startsWith("/mypage/profile")) return "내 정보";
  if (path.startsWith("/mypage/think")) return "내 THINK";
  if (path.startsWith("/login")) return "로그인";
  if (path.startsWith("/signup/complete")) return "가입 완료";
  if (path.startsWith("/signup")) return "회원가입";
  if (path.startsWith("/forgot-password") || path.startsWith("/auth/reset-password")) return "비밀번호";
  if (path.startsWith("/find-id")) return "아이디 찾기";
  if (path.startsWith("/order-inquiry")) return "주문 조회";
  if (path.startsWith("/contact") || path.startsWith("/faq")) return "고객센터";
  if (path.startsWith("/guide")) return "이용안내";
  if (path.startsWith("/about")) return "ABOUT";
  return "뒤로";
}

export function MobileBackBar() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const title = titleFor(pathname);
  if (!title) return null;

  return (
    <div className="sticky top-14 z-30 flex h-11 items-center gap-1 border-b border-[#262626] bg-[#0a0a0a]/95 px-2 backdrop-blur md:hidden">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="뒤로"
        className="flex h-8 w-8 shrink-0 items-center justify-center text-[#f4f1ea]"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          <path d="M11 4 6 9l5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <p className="truncate text-sm font-semibold text-[#f4f1ea]">{title}</p>
    </div>
  );
}
