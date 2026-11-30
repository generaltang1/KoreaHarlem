import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * 쿠키/세션 없는 anon 클라이언트.
 * 공개 읽기·ISR·unstable_cache 경로에서 cookies() 동적 API를 피합니다.
 */
export function createPublicClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL / ANON_KEY 필요");
  }
  return createSupabaseClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
