import { redirect } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** 레거시 /music/[id] → 앨범 상세. cookies 없이 조회 */
export const revalidate = 60;

export default async function LegacyMusicRedirectPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = createPublicClient();

  const { data: album } = await supabase.from("albums").select("id").eq("id", id).maybeSingle();
  if (album) {
    redirect(`/music/album/${id}`);
  }

  redirect("/artists");
}
