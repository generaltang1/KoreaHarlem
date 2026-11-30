import Link from "next/link";
import { MagazineAdminActions } from "@/components/magazine/MagazineAdminActions";
import { MagazineCard } from "@/components/magazine/MagazineCard";
import { MagazineShell } from "@/components/magazine/MagazineShell";
import {
  magazineCategoryLabel,
  type MagazineCategory,
  type MagazineListItem,
} from "@/lib/magazine";
import { fetchPublishedMagazine } from "@/lib/magazineQueries";
import { mag } from "@/lib/magazineTheme";

export async function MagazineListPage({ category }: { category: MagazineCategory }) {
  const all = await fetchPublishedMagazine(80);
  const list = all.filter((p) => p.category === category) as MagazineListItem[];
  const label = magazineCategoryLabel(category);

  return (
    <>
      <MagazineShell>
        <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-10 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={"text-[12px] " + mag.muted}>떠돌이말 / {label}</p>
              <h1 className="mt-2 text-[32px] font-black tracking-tight text-[#f4f1ea] sm:text-[40px]">
                {label}{" "}
                <span className={"text-[18px] font-medium " + mag.muted}>
                  기사 {list.length}개
                </span>
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/magazine"
                className="rounded-[8px] border border-[rgba(244,241,234,0.12)] px-4 py-2.5 text-xs text-[#a8a49b]"
              >
                메인
              </Link>
              <Link
                href="/magazine/all"
                className="rounded-[8px] border border-[rgba(244,241,234,0.12)] px-4 py-2.5 text-xs text-[#a8a49b]"
              >
                전체 기사
              </Link>
              <MagazineAdminActions />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/magazine/culture"
              className={
                category === "culture" ? mag.pillActive : mag.pill
              }
            >
              Culture
            </Link>
            <Link
              href="/magazine/news"
              className={category === "news" ? mag.pillActive : mag.pill}
            >
              News
            </Link>
          </div>

          {list.length === 0 ? (
            <p className={"mt-20 text-center text-sm " + mag.muted}>
              아직 발행된 {label} 글이 없습니다.
            </p>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((post) => (
                <MagazineCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </MagazineShell>
    </>
  );
}
