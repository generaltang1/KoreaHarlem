"use client";

import { useEffect } from "react";

/** 매거진 조회수 — 세션당 1회, POST /view (렌더·RSC와 무관) */
export function MagazineViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `mag_view_${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      /* ignore */
    }

    const url = `/api/magazine/${encodeURIComponent(postId)}/view`;
    void fetch(url, { method: "POST", keepalive: true })
      .then((res) => {
        if (!res.ok) return;
        try {
          sessionStorage.setItem(key, "1");
        } catch {
          /* ignore */
        }
      })
      .catch(() => {});
  }, [postId]);

  return null;
}
