"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type AuthFlags = {
  ready: boolean;
  isLoggedIn: boolean;
  isAdmin: boolean;
  userId: string | null;
};

const initial: AuthFlags = {
  ready: false,
  isLoggedIn: false,
  isAdmin: false,
  userId: null,
};

/**
 * 공개 페이지 ISR을 깨지 않기 위해 서버 cookies() 대신 클라이언트에서 세션·role 확인.
 */
export function useAuthFlags(): AuthFlags {
  const [flags, setFlags] = useState<AuthFlags>(initial);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.user) {
          if (!cancelled) setFlags({ ...initial, ready: true });
          return;
        }
        const { data } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .maybeSingle();
        if (!cancelled) {
          setFlags({
            ready: true,
            isLoggedIn: true,
            isAdmin: data?.role === "admin",
            userId: session.user.id,
          });
        }
      } catch {
        if (!cancelled) setFlags({ ...initial, ready: true });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return flags;
}
