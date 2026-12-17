"use client";

import React from "react";
import Link from "next/link";
import { CategoryNav } from "@/components/CategoryNav";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import {
  PageHeading,
  PageMain,
  PageTertiaryHeading,
  pageLinkClass,
} from "@/components/page";
import { categories } from "@/lib/categories";
import {
  albumCatalogSections,
  releaseCatalogKind,
  releaseCatalogNumber,
  releaseFormatLabel,
  releaseFormats,
  releasesHref,
  releasesPath,
  songsByCatalogHref,
  songsByYearHref,
  type ReleasesQuery,
} from "../releases-href";
import type { ReleaseListItem } from "../types/release";

const metaLinkClass = "text-[#666] underline underline-offset-2";

type ReleasesViewProps = {
  releases: ReleaseListItem[];
  filters: ReleasesQuery;
};

export const ReleasesView = ({ releases, filters }: ReleasesViewProps) => {
  const category = filters.category ?? "";
  const format = filters.format ?? "Album";
  const formatLabel = releaseFormatLabel(format);
  const categoryLabel =
    categories.find((item) => item.path === category)?.label ?? category;
  const nonDefaultFormat = format !== "Album";
  const items = releases.filter((release) => release.format === format);
  const albumSections =
    format === "Album"
      ? albumCatalogSections
          .map((section) => ({
            ...section,
            items: items.filter(
              (release) =>
                releaseCatalogKind(release.catalogCode) === section.kind,
            ),
          }))
          .filter((section) => section.items.length > 0)
      : [];
  const breadcrumb = [
    { label: "Releases", href: releasesPath },
    ...(category
      ? [
          {
            label: categoryLabel,
            href: nonDefaultFormat
              ? releasesHref({ category: filters.category })
              : undefined,
          },
        ]
      : []),
    ...(nonDefaultFormat ? [{ label: formatLabel }] : []),
  ];

  return (
    <PageMain>
      <CategoryNav
        current={category}
        hrefFor={(path) =>
          releasesHref({
            category: path || undefined,
            format: filters.format,
          })
        }
      />

      <PageBreadcrumb items={breadcrumb} />

      <PageHeading>作品一覧</PageHeading>

      <nav aria-label="形式" className="mt-6 text-sm">
        <FormatLinkList
          links={releaseFormats.map((item) => ({
            href: releasesHref({
              category: filters.category,
              format: item.value,
            }),
            label: item.label,
            current: item.value === format,
          }))}
        />
      </nav>

      <div className="mt-6">
        {format === "Album" ? (
          items.length === 0 ? (
            <p className="mt-2 text-stone-700">該当する作品はありません。</p>
          ) : (
            albumSections.map((section) => (
              <section key={section.kind} className="mt-8 first:mt-0">
                <PageTertiaryHeading>{section.label}</PageTertiaryHeading>
                <ReleaseList items={section.items} />
              </section>
            ))
          )
        ) : (
          <>
            <PageTertiaryHeading>{formatLabel}</PageTertiaryHeading>
            {items.length === 0 ? (
              <p className="mt-2 text-stone-700">該当する作品はありません。</p>
            ) : (
              <ReleaseList items={items} />
            )}
          </>
        )}
      </div>
    </PageMain>
  );
};

function ReleaseList({ items }: { items: ReleaseListItem[] }) {
  return (
    <ul className="mt-2">
      {items.map((release) => (
        <li
          key={release.catalogCode}
          className="flex items-center gap-4 border-t-2 border-stone-200 py-4"
        >
          <a
            href={`/category/${release.path}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c26772] text-xs font-bold text-white"
          >
            {release.icon}
          </a>
          <div className="min-w-0">
            <a
              href={songsByCatalogHref(release.catalogCode)}
              className="inline-flex items-center gap-2 text-lg text-[#A63744]"
            >
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-stone-300 px-1 text-[10px] text-stone-900">
                {releaseCatalogNumber(release.catalogCode)}
              </span>
              <span className="underline underline-offset-2">
                {release.title}
              </span>
            </a>
            <div className="mt-1 space-y-0.5 text-xs text-stone-700">
              <p>
                発売日：{release.releaseDate}（
                <a
                  className={metaLinkClass}
                  href={songsByYearHref(release.year)}
                >
                  {`${release.year}年`}
                </a>
                ）
              </p>
              <p>レーベル：{`${release.label}（${release.country}）`}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function FormatLinkList({
  links,
}: {
  links: Array<{ href: string; label: string; current?: boolean }>;
}) {
  return (
    <ul className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {links.map((link, index) => (
        <li
          key={`${link.href}-${link.label}`}
          className="flex items-center gap-x-2"
        >
          {index > 0 ? (
            <span aria-hidden="true" className="text-stone-400">
              /
            </span>
          ) : null}
          <Link
            href={link.href}
            scroll={false}
            className={
              link.current
                ? "font-bold text-[#A63744] no-underline"
                : pageLinkClass
            }
            aria-current={link.current ? "page" : undefined}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
