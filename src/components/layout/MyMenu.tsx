"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { myMenuLinks } from "@/data/navigation";

interface MyMenuProps {
  loggedIn: boolean;
  avatarUrl: string | null;
  cartCount: number;
  onOpenCart: () => void;
  onLogin: () => void;
  onLogout: () => void;
}

const itemCls =
  "flex w-full items-center justify-between gap-3 px-4 py-2 text-left font-mono text-xs text-neutral-300 transition-colors hover:bg-neutral-800/50 hover:text-white";

/** 헤더 우측 MY — 장바구니·주문조회·MY MUSIC 통합 (메인 개선안 핀 2) */
export function MyMenu({
  loggedIn,
  avatarUrl,
  cartCount,
  onOpenCart,
  onLogin,
  onLogout,
}: MyMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={close}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="MY 메뉴"
        className="inline-flex h-9 items-center gap-2 rounded-full px-1.5 pr-3 font-mono text-xs font-bold uppercase tracking-wider text-neutral-100 ring-1 ring-[rgba(244,241,234,0.25)] transition hover:ring-[rgba(244,241,234,0.5)]"
      >
        <UserAvatar src={loggedIn ? avatarUrl : null} size={26} alt="" />
        MY
        {cartCount > 0 ? (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FEE500] px-1 text-[10px] font-bold text-black">
            {cartCount}
          </span>
        ) : null}
      </button>

      <div
        role="menu"
        className={`absolute right-0 top-full z-[100] w-52 border border-neutral-800 bg-[#0a0a0c]/95 py-2 backdrop-blur-md transition-all ${
          open ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
        }`}
      >
        {loggedIn ? (
          <Link href="/mypage" onClick={close} className={itemCls}>
            마이페이지
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              close();
              onLogin();
            }}
            className={`${itemCls} text-[#FEE500]`}
          >
            로그인
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            close();
            onOpenCart();
          }}
          className={itemCls}
        >
          <span>장바구니</span>
          {cartCount > 0 ? <span className="text-[#FEE500]">{cartCount}</span> : null}
        </button>
        {myMenuLinks.map((link) =>
          link.href === "/mypage/music" && !loggedIn ? (
            <button
              key={link.href}
              type="button"
              onClick={() => {
                close();
                onLogin();
              }}
              className={itemCls}
            >
              {link.label}
            </button>
          ) : (
            <Link key={link.href} href={link.href} onClick={close} className={itemCls}>
              {link.label}
            </Link>
          ),
        )}
        {loggedIn ? (
          <button
            type="button"
            onClick={() => {
              close();
              onLogout();
            }}
            className={`${itemCls} mt-1 border-t border-neutral-800 pt-3 text-neutral-500`}
          >
            Logout
          </button>
        ) : null}
      </div>
    </div>
  );
}
