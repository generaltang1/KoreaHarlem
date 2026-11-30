import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * 정적·이미지·아이콘·폰트는 제외. 공개 탐색은 middleware 내부에서
     * auth 쿠키 없으면 getUser 왕복도 스킵.
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|mp3|mp4|webm|css|js|map|txt|xml)$).*)",
  ],
};
