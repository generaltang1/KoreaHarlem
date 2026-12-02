"use client";

import { Suspense } from "react";
import { PageSizeSelect } from "@/components/ui/PageSizeSelect";
import { SearchBox } from "@/components/ui/SearchBox";

interface ListToolbarProps {
  searchPlaceholder?: string;
  preserveParams?: string[];
  /** end: 페이지당 개수 셀렉트를 검색창 오른쪽(타이틀 아래)으로 */
  pageSizePosition?: "start" | "end";
}

function ListToolbarInner({
  searchPlaceholder,
  preserveParams = ["size", "category", "sub"],
  pageSizePosition = "start",
}: ListToolbarProps) {
  const sizePreserve = preserveParams.filter((p) => p !== "size");
  const searchPreserve = preserveParams.filter((p) => p !== "q");

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {pageSizePosition === "start" ? <PageSizeSelect preserveParams={sizePreserve} /> : null}
      <SearchBox placeholder={searchPlaceholder} preserveParams={searchPreserve} />
      {pageSizePosition === "end" ? <PageSizeSelect preserveParams={sizePreserve} /> : null}
    </div>
  );
}

export function ListToolbar(props: ListToolbarProps) {
  return (
    <Suspense fallback={<div className="mb-6 h-10" />}>
      <ListToolbarInner {...props} />
    </Suspense>
  );
}
