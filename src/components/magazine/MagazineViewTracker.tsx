"use client";

import { useEffect } from "react";

/** 조회수 — idle 후 fire-and-forget (렌더·RSC와 무관) */
export function MagazineViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `mag_view_${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }

    const url = `/api/magazine/${encodeURIComponent(postId)}/view`;
    const send = () => {
      try {
        if (typeof navigator !== "undefined" && navigator.sendBeacon) {
          navigator.sendBeacon(url);
          return;
        }
      } catch {
        /* fall through */
      }
      void fetch(url, { method: "POST", keepalive: true });
    };

    const w = window as Window &
      typeof globalThis & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(send, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = globalThis.setTimeout(send, 800);
    return () => globalThis.clearTimeout(t);
  }, [postId]);

  return null;
}
