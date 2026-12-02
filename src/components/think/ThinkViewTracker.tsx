"use client";

import { useEffect } from "react";

/** THINK 조회수 — 세션당 1회, POST /view (렌더·RSC와 무관) */
export function ThinkViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `think_view_${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      /* ignore */
    }

    const url = `/api/think/posts/${encodeURIComponent(postId)}/view`;
    // sendBeacon은 POST body가 없으면 서버가 거절하는 경우가 있어 fetch로 보낸다.
    // 성공한 뒤에만 세션 표시 — 실패하면 다음 방문에서 다시 집계된다.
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
