"use client";
import Image from "next/image";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { navLinks } from "@/data/navigation";
import { DesktopNavMenu, MobileNavMenu } from "@/components/layout/NavMenu";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { useCart } from "@/context/CartContext";
import { MyMenu } from "@/components/layout/MyMenu";
import { DjSetBar } from "@/components/player/DjSetBar";
import { useLoginModal } from "@/context/LoginModalContext";
import { AVATAR_UPDATED_EVENT } from "@/components/ui/UserAvatar";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();
  const { openCart, itemCount } = useCart();
  const { openLoginModal } = useLoginModal();

  useEffect(() => {
    const auth = supabase.auth;
    let lastProfileUserId: string | null = null;

    const loadProfile = async (userId: string) => {
      if (lastProfileUserId === userId) return;
      lastProfileUserId = userId;
      const withAvatar = await supabase
        .from("profiles")
        .select("role, avatar_url")
        .eq("id", userId)
        .maybeSingle();
      if (withAvatar.error) {
        const fallback = await supabase
          .from("profiles")
          .select("role")
          .eq("id", userId)
          .maybeSingle();
        setIsAdmin(fallback.data?.role === "admin");
        setAvatarUrl(null);
        return;
      }
      setIsAdmin(withAvatar.data?.role === "admin");
      setAvatarUrl(withAvatar.data?.avatar_url ?? null);
    };

    const loadUser = async () => {
      // 로컬 세션 우선 (네트워크 왕복 생략)
      const { data: sessionData } = await auth.getSession();
      const sessionUser = sessionData.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        await loadProfile(sessionUser.id);
      } else {
        setIsAdmin(false);
        setAvatarUrl(null);
      }
    };

    void loadUser();

    const {
      data: { subscription },
    } = auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        lastProfileUserId = null;
        setIsAdmin(false);
        setAvatarUrl(null);
        return;
      }
      // 토큰 갱신만이면 프로필 재조회 생략
      if (event === "TOKEN_REFRESHED" && lastProfileUserId === session.user.id) {
        return;
      }
      if (event === "INITIAL_SESSION" && lastProfileUserId === session.user.id) {
        return;
      }
      await loadProfile(session.user.id);
    });

    const onAvatar = (e: Event) => {
      const detail = (e as CustomEvent<{ url: string | null }>).detail;
      setAvatarUrl(detail?.url ?? null);
    };
    window.addEventListener(AVATAR_UPDATED_EVENT, onAvatar);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener(AVATAR_UPDATED_EVENT, onAvatar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const iconBtn =
    "flex h-9 w-9 items-center justify-center text-neutral-300 transition-colors hover:text-white";

  return (
    <div className="sticky top-0 z-50" data-site-header>
      <header className="relative z-30 select-none border-b border-neutral-800 bg-black/95 text-neutral-100 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1720px] items-center justify-between gap-4 px-4 sm:px-8 md:h-16">
          <div className="flex min-w-0 items-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className={`${iconBtn} md:hidden`}
              aria-label="메뉴"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>

            <Link
              href="/"
              className="group flex shrink-0 items-center"
              aria-label="koreaharlem 홈"
            >
              <Image src="/logo-wordmark.png" alt="koreaharlem" width={180} height={40} priority className="h-7 w-auto object-contain transition-opacity group-hover:opacity-90 sm:h-8 md:h-9" />
            </Link>

            <nav className="hidden items-center gap-5 md:flex lg:gap-7">
              <DesktopNavMenu items={navLinks} variant="dark" />
              {isAdmin && (
                <div className="group relative">
                  <button className="font-mono text-xs uppercase tracking-wider text-rose-400 transition-colors hover:text-rose-300">
                    Admin
                  </button>
                  <div className="invisible absolute left-0 top-full z-[100] min-w-[160px] border border-neutral-800 bg-black/95 py-2 opacity-0 backdrop-blur-md transition-all group-hover:visible group-hover:opacity-100">
                    <Link
                      href="/admin/dashboard"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      대시보드
                    </Link>
                    <Link
                      href="/admin/artists"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      아티스트 관리
                    </Link>
                    <Link
                      href="/admin/music"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      음악 관리
                    </Link>
                    <Link
                      href="/admin/music/supporters"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      Supported by
                    </Link>
                    <Link
                      href="/admin/dj-set"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      DJ SET 관리
                    </Link>
                    <Link
                      href="/admin/products"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      상품 관리
                    </Link>
                    <Link
                      href="/admin/orders"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      주문 관리
                    </Link>
                    <Link
                      href="/admin/tips"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      제보하기 관리
                    </Link>
                    <Link
                      href="/admin/think"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      THINK 관리
                    </Link>
                    <Link
                      href="/admin/magazine"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      매거진 관리
                    </Link>
                    <Link
                      href="/admin/magazine/new"
                      className="block px-4 py-2 font-mono text-xs text-neutral-300 hover:bg-neutral-800/50 hover:text-white"
                    >
                      매거진 글쓰기
                    </Link>
                  </div>
                </div>
              )}
            </nav>
          </div>

          <div className="flex items-center text-neutral-300">
            <MyMenu
              loggedIn={Boolean(user)}
              avatarUrl={avatarUrl}
              cartCount={itemCount}
              onOpenCart={openCart}
              onLogin={openLoginModal}
              onLogout={handleLogout}
            />
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-neutral-800 px-4 py-4 md:hidden">
            <MobileNavMenu items={navLinks} onNavigate={() => setMenuOpen(false)} variant="dark" />
            <div className="mt-4 border-t border-neutral-800 pt-4">
              {isAdmin && (
                <Link
                  href="/admin/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="block py-3 text-sm uppercase tracking-widest text-rose-400"
                >
                  Admin
                </Link>
              )}
              {user ? (
                <>
                  <Link
                    href="/mypage"
                    onClick={() => setMenuOpen(false)}
                    className="block py-3 text-sm uppercase tracking-widest text-neutral-200"
                  >
                    My Page
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMenuOpen(false);
                    }}
                    className="block w-full py-3 text-left text-sm uppercase tracking-widest text-neutral-500"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openLoginModal();
                  }}
                  className="block w-full py-3 text-left text-sm uppercase tracking-widest text-[#FEE500]"
                >
                  Sign In
                </button>
              )}
            </div>
          </nav>
        )}
      </header>
      <DjSetBar />
    </div>
  );
}
