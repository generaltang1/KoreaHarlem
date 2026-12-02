import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function hasSupabaseAuthCookie(request: NextRequest) {
  return request.cookies
    .getAll()
    .some(
      (c) =>
        c.name.includes("auth-token") ||
        (c.name.startsWith("sb-") && c.name.includes("auth")),
    );
}

function isPrefetch(request: NextRequest) {
  return (
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("purpose") === "prefetch" ||
    request.headers.get("x-middleware-prefetch") === "1"
  );
}

/** 세션 불필요 공개 API — 로그인 상태여도 Auth getUser 생략 */
function isPublicApiWithoutSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const method = request.method;

  if (
    (method === "GET" || method === "HEAD") &&
    (path === "/api/think/posts" ||
      /^\/api\/think\/posts\/[^/]+\/comments$/.test(path) ||
      path === "/api/dj-set/tracks" ||
      path === "/api/dj-set/settings" ||
      path === "/api/exchange-rates" ||
      path === "/api/music/random-queue")
  ) {
    return true;
  }

  // 매거진·THINK 조회수 — 익명 POST, Auth 불필요
  if (
    method === "POST" &&
    (/^\/api\/magazine\/[^/]+\/view$/.test(path) || /^\/api\/think\/posts\/[^/]+\/view$/.test(path))
  ) {
    return true;
  }

  return false;
}

/**
 * 공개 브라우징 경로 — 로그인해도 middleware Auth 생략.
 * 세션 갱신은 Header(getSession) · /mypage · /admin · 결제·인증 API에서 처리.
 */
function isPublicBrowsePath(path: string) {
  if (path === "/") return true;
  const prefixes = [
    "/sale",
    "/music",
    "/artists",
    "/magazine",
    "/think",
    "/search",
    "/works",
    "/about",
    "/guide",
    "/contact",
    "/faq",
    "/cart",
  ];
  // think 글쓰기·수정은 인증 필요 경로로 취급
  if (path.startsWith("/think/new") || /\/think\/[^/]+\/edit$/.test(path)) {
    return false;
  }
  return prefixes.some((p) => path === p || path.startsWith(`${p}/`));
}

function needsSessionRefresh(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (isPublicApiWithoutSession(request)) return false;
  if (isPublicBrowsePath(path)) return false;
  return true;
}

export async function updateSession(request: NextRequest) {
  if (!hasSupabaseAuthCookie(request) || isPrefetch(request) || !needsSessionRefresh(request)) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Parameters<SetAllCookies>[0]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  await supabase.auth.getUser();

  return supabaseResponse;
}
