"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const sortOptions = [
  { value: "oldest", label: "発売日（古い順）" },
  { value: "newest", label: "発売日（新しい順）" },
  { value: "title", label: "曲名（A→Z）" },
] as const;

type SortOption = (typeof sortOptions)[number]["value"];

function selectedSort(sort: string | null): SortOption {
  if (sort === "newest" || sort === "title") {
    return sort;
  }
  return "oldest";
}

/** 件数横の並び替え。古い順はクエリ無し。newest / title だけ URL に付ける。 */
export const TrackListSort = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = selectedSort(searchParams.get("sort"));

  return (
    <label className="inline-flex items-center gap-2 text-sm text-stone-700">
      <span>並び</span>
      <select
        aria-label="並び替え"
        value={value}
        className="rounded border border-stone-400 bg-white px-2 py-1 text-sm text-stone-900"
        onChange={(event) => {
          const next = event.target.value as SortOption;
          const params = new URLSearchParams(searchParams.toString());
          params.delete("page");
          params.delete("category");
          if (next === "oldest") {
            params.delete("sort");
          } else {
            params.set("sort", next);
          }
          const qs = params.toString();
          router.push(qs ? `${pathname}?${qs}` : pathname);
        }}
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
};
