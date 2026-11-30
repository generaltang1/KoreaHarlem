import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

type ProfileFlags = {
  role: string | null;
  is_blocked: boolean | null;
  nickname: string | null;
};

/** 요청당 auth.getUser 1회 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** 요청당 프로필 1회 (role / block / nickname) */
export const getCurrentProfile = cache(async (): Promise<(ProfileFlags & { id: string }) | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, role, is_blocked, nickname")
    .eq("id", user.id)
    .maybeSingle();
  if (!data) return { id: user.id, role: null, is_blocked: null, nickname: null };
  return data as ProfileFlags & { id: string };
});

/** getUser 1회 + role 조회로 admin 여부. 이미 user가 있으면 재호출 생략. */
export async function isCurrentUserAdmin(user?: User | null): Promise<boolean> {
  if (user === null) return false;
  if (user === undefined) {
    const profile = await getCurrentProfile();
    return profile?.role === "admin";
  }
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return profile?.role === "admin";
}

export async function isCurrentUserBlocked(user?: User | null): Promise<boolean> {
  if (user === null) return false;
  if (user === undefined) {
    const profile = await getCurrentProfile();
    return Boolean(profile?.is_blocked);
  }
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_blocked")
    .eq("id", user.id)
    .maybeSingle();
  return Boolean(profile?.is_blocked);
}

/** 페이지에서 자주 쓰는 조합 — auth+프로필 왕복 최소화 (profile이 user를 cache로 재사용) */
export async function getCurrentUserAndAdmin() {
  const profile = await getCurrentProfile();
  if (!profile) {
    return { user: null, isAdmin: false };
  }
  const user = await getCurrentUser();
  return { user, isAdmin: profile.role === "admin" };
}
