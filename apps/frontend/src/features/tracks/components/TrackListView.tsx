import React from "react";
import { categories, songListHref, songListPath } from "../song-list-href";
import type { TrackList } from "../types/track";

type TrackListFilters = {
  category: string;
  year: string;
  format: string;
  q: string;
  person: string;
  role: string;
  page: number;
};

type TrackListViewProps = {
  list: TrackList;
  filters: TrackListFilters;
};

const songLinkClass = "text-[#A63744] underline";
const textLinkClass = "text-[#666] underline underline-offset-2";
const tagClass =
  "inline-block rounded bg-[#888] px-1 py-0.5 text-[10px] leading-tight text-white no-underline";
const currentTagClass =
  "inline-block rounded bg-[#c26772] px-1 py-0.5 text-[10px] leading-tight text-white no-underline";

const kept = (filters: TrackListFilters) => ({
  category: filters.category || undefined,
  year: filters.year || undefined,
  format: filters.format || undefined,
  q: filters.q || undefined,
  person: filters.person || undefined,
  role: filters.role || undefined,
});

export const TrackListView = ({ list, filters }: TrackListViewProps) => {
  const categoryLabel =
    categories.find((category) => category.path === filters.category)?.label ??
    "楽曲一覧";
  const heading =
    !filters.category || categoryLabel === "All" ? "楽曲一覧" : categoryLabel;
  const from = list.total === 0 ? 0 : (list.page - 1) * list.pageSize + 1;
  const to = Math.min(list.page * list.pageSize, list.total);
  const pageCount = Math.ceil(list.total / list.pageSize);
  const queryText = [
    filters.year ? `year: ${filters.year}` : "",
    filters.format ? `format: ${filters.format}` : "",
    filters.q ? `search: ${filters.q}` : "",
    filters.person ? `person: ${filters.person}` : "",
    filters.role ? `role: ${filters.role}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <nav aria-label="カテゴリ">
        <ul className="flex gap-1 overflow-x-auto border-b border-stone-300 text-sm">
          {categories.map((category) => {
            const current = category.path === filters.category;
            return (
              <li key={category.path || "all"} className="shrink-0">
                <a
                  href={songListHref({ category: category.path || undefined })}
                  className={
                    current
                      ? "block border-b-2 border-[#A63744] px-3 pb-2 text-[#A63744]"
                      : "block px-3 pb-2 text-stone-600"
                  }
                  aria-current={current ? "page" : undefined}
                >
                  {category.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {filters.category || queryText ? (
        <nav aria-label="パンくず" className="mt-4 text-sm">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li>
              <a className={songLinkClass} href={songListPath}>
                Home
              </a>
            </li>
            {filters.category ? (
              <>
                <li aria-hidden="true" className="text-stone-400">
                  &gt;
                </li>
                <li>
                  {queryText ? (
                    <a
                      className={songLinkClass}
                      href={songListHref({ category: filters.category })}
                    >
                      {categoryLabel}
                    </a>
                  ) : (
                    <span className="text-stone-800">{categoryLabel}</span>
                  )}
                </li>
              </>
            ) : null}
            {queryText ? (
              <>
                <li aria-hidden="true" className="text-stone-400">
                  &gt;
                </li>
                <li className="text-stone-800">{queryText}</li>
              </>
            ) : null}
          </ol>
        </nav>
      ) : null}

      <h1 className="mt-6 text-3xl font-bold tracking-tight text-stone-900">
        {heading}
      </h1>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {list.years.map((year) => (
          <a
            key={year}
            href={songListHref({
              ...kept(filters),
              year: String(year) === filters.year ? undefined : year,
              page: undefined,
            })}
            className={
              String(year) === filters.year ? currentTagClass : tagClass
            }
          >
            {year}
          </a>
        ))}
        {list.formats.map((format) => (
          <a
            key={format}
            href={songListHref({
              ...kept(filters),
              format: format === filters.format ? undefined : format,
              page: undefined,
            })}
            className={format === filters.format ? currentTagClass : tagClass}
          >
            {format}
          </a>
        ))}
      </div>

      <div className="mt-6">
        <p className="text-sm text-stone-600">
          {list.total}曲中 {from}–{to}件{filters.q ? ` 「${filters.q}」` : ""}
          {filters.person ? ` 人物: ${filters.person}` : ""}
          {filters.role ? ` 役割: ${filters.role}` : ""}
        </p>
        <PageNumbers
          pageCount={pageCount}
          current={list.page}
          filters={filters}
          className="mt-2"
        />
      </div>

      {list.tracks.length === 0 ? (
        <p className="mt-8 text-stone-700">該当する曲はありません。</p>
      ) : (
        <ul className="mt-6">
          {list.tracks.map((track) => (
            <li
              key={track.id}
              className="flex items-center gap-4 border-t-2 border-stone-200 py-4"
            >
              <a
                href={songListHref({ category: track.release.path })}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c26772] text-xs font-bold text-white"
              >
                {track.release.icon}
              </a>
              <div className="min-w-0">
                <a
                  href={`/track/${track.id}`}
                  className={`flex items-center gap-2 text-lg ${songLinkClass}`}
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-stone-300 text-[10px] text-stone-900 no-underline">
                    {track.number}
                  </span>
                  {track.title}
                </a>
                <p className="mt-1 flex flex-wrap items-center gap-1 text-xs">
                  <a
                    className={tagClass}
                    href={songListHref({
                      category: filters.category || undefined,
                      year: track.release.year,
                    })}
                  >
                    {track.release.year}
                  </a>
                  <a
                    className={tagClass}
                    href={songListHref({
                      category: filters.category || undefined,
                      format: track.release.format,
                    })}
                  >
                    {track.release.format}
                  </a>
                  <a
                    className={textLinkClass}
                    href={songListHref({
                      category: filters.category || undefined,
                      q: track.release.title,
                    })}
                  >
                    {track.release.title}
                  </a>
                </p>
                <p className="text-xs">
                  <a
                    className={textLinkClass}
                    href={songListHref({
                      category: filters.category || undefined,
                      q: track.artist,
                    })}
                  >
                    {track.artist}
                  </a>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <PageNumbers
        pageCount={pageCount}
        current={list.page}
        filters={filters}
      />
    </section>
  );
};

const PageNumbers = ({
  pageCount,
  current,
  filters,
  className = "mt-6",
}: {
  pageCount: number;
  current: number;
  filters: TrackListFilters;
  className?: string;
}) => {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav aria-label="ページ" className={className}>
      <ol className="flex flex-wrap gap-2">
        {Array.from({ length: pageCount }, (_, index) => {
          const page = index + 1;
          const selected = page === current;
          return (
            <li key={page}>
              <a
                href={songListHref({
                  ...kept(filters),
                  page: page === 1 ? undefined : page,
                })}
                aria-current={selected ? "page" : undefined}
                className={
                  selected
                    ? "flex h-5 w-5 items-center justify-center rounded-sm bg-[#c26772] text-xs text-white no-underline"
                    : "flex h-5 w-5 items-center justify-center rounded-sm bg-stone-200 text-xs text-stone-900 no-underline"
                }
              >
                {page}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
