import type { SupabaseClient } from "@supabase/supabase-js";

export type AlbumSupporterPublic = {
  id: string;
  display_name: string;
  comment: string | null;
};

/** 아바타 한 줄에 이 수를 넘으면 가로 자동 슬라이드 */
export const SUPPORTERS_SLIDE_THRESHOLD = 6;

export async function fetchPublicAlbumSupporters(
  supabase: SupabaseClient,
  albumId: string,
): Promise<AlbumSupporterPublic[]> {
  const { data, error } = await supabase
    .from("album_supporters")
    .select("id, display_name, comment")
    .eq("album_id", albumId)
    .eq("is_public", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    if (/album_supporters|does not exist|schema cache/i.test(error.message)) {
      return [];
    }
    console.error("[album supporters]", error.message);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    display_name: row.display_name,
    comment: row.comment,
  }));
}

/**
 * 디지털 음원 결제 승인 후 Supported by 자동 등록.
 * - digital_album / digital_track → 앨범 단위
 * - 동일 유저·앨범은 1회만 (이미 있으면 skip)
 * - 표시명: 프로필 닉네임 → 주문자명
 */
export async function grantAlbumSupportersForOrder(
  admin: SupabaseClient,
  orderId: string,
): Promise<number> {
  const { data: order } = await admin
    .from("orders")
    .select("id, user_id, customer_name, status")
    .eq("id", orderId)
    .maybeSingle();

  if (!order?.user_id) return 0;
  if (order.status !== "paid") return 0;

  const { data: items } = await admin
    .from("order_items")
    .select("item_kind, album_id, track_id")
    .eq("order_id", orderId);

  const digital = (items ?? []).filter(
    (item) => item.item_kind === "digital_album" || item.item_kind === "digital_track",
  );
  if (digital.length === 0) return 0;

  const albumIds = new Set<string>();
  const trackIdsNeedingAlbum: string[] = [];

  for (const item of digital) {
    if (item.album_id) {
      albumIds.add(item.album_id);
    } else if (item.item_kind === "digital_track" && item.track_id) {
      trackIdsNeedingAlbum.push(item.track_id);
    }
  }

  if (trackIdsNeedingAlbum.length > 0) {
    const { data: tracks } = await admin
      .from("album_tracks")
      .select("id, album_id")
      .in("id", trackIdsNeedingAlbum);
    for (const t of tracks ?? []) {
      if (t.album_id) albumIds.add(t.album_id);
    }
  }

  if (albumIds.size === 0) return 0;

  const { data: profile } = await admin
    .from("profiles")
    .select("nickname")
    .eq("id", order.user_id)
    .maybeSingle();

  const displayName = normalizeSupporterName(
    (profile?.nickname as string | null) || order.customer_name || "서포터",
  );

  let inserted = 0;
  for (const albumId of albumIds) {
    const { data: existing } = await admin
      .from("album_supporters")
      .select("id")
      .eq("album_id", albumId)
      .eq("user_id", order.user_id)
      .maybeSingle();

    if (existing) continue;

    const { error } = await admin.from("album_supporters").insert({
      album_id: albumId,
      user_id: order.user_id,
      display_name: displayName,
      comment: null,
      is_public: true,
      sort_order: 0,
    });

    if (error) {
      if (/duplicate|unique/i.test(error.message)) continue;
      if (/album_supporters|does not exist|schema cache/i.test(error.message)) {
        console.error("[grantAlbumSupporters] table missing — add_music_e_deep.sql");
        return inserted;
      }
      console.error("[grantAlbumSupporters]", error.message);
      continue;
    }
    inserted += 1;
  }

  return inserted;
}

export function normalizeSupporterName(raw: string): string {
  const t = raw.trim().slice(0, 40);
  return t || "서포터";
}

export function supporterInitials(name: string): string {
  const t = name.trim();
  if (!t) return "?";
  const parts = t.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  }
  return t.slice(0, 2).toUpperCase();
}
