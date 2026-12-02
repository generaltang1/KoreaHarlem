"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBackBar } from "@/components/layout/MobileBackBar";
import { MobileTabBar } from "@/components/layout/MobileTabBar";

/**
 * 공개면 공통 크롬. layout에 두어 라우트 이동 시 Header/Footer가 remount되지 않게 함.
 * /admin 은 자체 셸을 쓰므로 제외.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <div className="max-md:pb-[calc(var(--kh-mobile-tab,0px)+var(--kh-mobile-player,0px))]">
        <Header />
        <MobileBackBar />
        {children}
        <Footer />
      </div>
      <MobileTabBar />
    </>
  );
}
