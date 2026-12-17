"use client";

import React from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CategoryNav } from "@/components/CategoryNav";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import {
  PageHeading,
  PageLead,
  PageMain,
  PageSubheading,
  PageTertiaryHeading,
  pageLinkClass,
} from "@/components/page";
import { categories } from "@/lib/categories";
import {
  chartsHref,
  chartsPath,
  peopleRoleLabel,
  peopleRoles,
  type ChartsQuery,
} from "../charts-href";
import type { TrackStats } from "../types/stats";

const albumColor = "#A63744";
const singleColor = "#c26772";
const epColor = "#888888";
const barColor = "#A63744";
const otherColor = "#a8a29e";
const selfColor = "#A63744";
const coverColor = "#c26772";
const sectionClass = "border-b border-stone-200 py-6";

type ChartsViewProps = {
  stats: TrackStats;
  filters: ChartsQuery;
};

export const ChartsView = ({ stats, filters }: ChartsViewProps) => {
  const category = filters.category ?? "";
  const role = filters.role ?? "songwriter";
  const categoryLabel =
    categories.find((item) => item.path === category)?.label ?? "All";
  const showCategories = !category;
  const roleLabel = peopleRoleLabel(role);
  const selectedPeople =
    stats.peopleByRole.find((section) => section.role === role)?.people ?? [];
  const coverTotal = stats.covers.self + stats.covers.cover;
  const coverRate =
    coverTotal === 0
      ? 0
      : Math.round((stats.covers.cover / coverTotal) * 1000) / 10;
  const coverData = [
    {
      name: "曲",
      自作: stats.covers.self,
      カバー: stats.covers.cover,
    },
  ];
  const nonDefaultRole = role !== "songwriter";
  const breadcrumb = [
    { label: "Charts", href: chartsPath },
    ...(category
      ? [
          {
            label: categoryLabel,
            href: nonDefaultRole
              ? chartsHref({ category: filters.category })
              : undefined,
          },
        ]
      : []),
    ...(nonDefaultRole ? [{ label: roleLabel }] : []),
  ];

  return (
    <PageMain>
      <CategoryNav
        current={category}
        hrefFor={(path) =>
          chartsHref({ category: path || undefined, role: filters.role })
        }
      />

      <PageBreadcrumb items={breadcrumb} />

      <PageHeading>グラフ</PageHeading>
      <PageLead>
        {categoryLabel === "All"
          ? "リリースとクレジットの件数です。"
          : `${categoryLabel}のリリースとクレジットの件数です。`}
      </PageLead>

      {showCategories ? (
        <ChartBlock title="カテゴリ（リリース件数）">
          {stats.categories.length === 0 ? (
            <EmptyChart />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={stats.categories}
                  margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={120}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" fill={barColor} name="リリース" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartBlock>
      ) : null}

      <ChartBlock title="年と形式（リリース件数）">
        {stats.years.length === 0 ? (
          <EmptyChart />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.years}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                  width={28}
                />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="Album"
                  stackId="format"
                  fill={albumColor}
                  name="アルバム"
                />
                <Bar
                  dataKey="Single"
                  stackId="format"
                  fill={singleColor}
                  name="シングル"
                />
                <Bar dataKey="EP" stackId="format" fill={epColor} name="EP" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartBlock>

      <ChartBlock title="カバー率（曲数）">
        {coverTotal === 0 ? (
          <EmptyChart />
        ) : (
          <>
            <p className="mb-4 text-sm text-stone-600">
              カバー {stats.covers.cover}曲 / 全体 {coverTotal}曲（
              {coverRate}%）
            </p>
            <div className="h-28 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={coverData}
                  margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={28}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="自作"
                    stackId="cover"
                    fill={selfColor}
                    name="自作"
                  />
                  <Bar
                    dataKey="カバー"
                    stackId="cover"
                    fill={coverColor}
                    name="カバー"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </ChartBlock>

      <div className={`${sectionClass} last:border-b-0`}>
        <PageSubheading className="mb-2">人物</PageSubheading>
        <PageLead className="mb-3 mt-0">
          項目のリンクでグラフを切り替えられます。
        </PageLead>
        <nav aria-label="人物の項目" className="mb-6 text-sm">
          <RoleLinkList
            links={peopleRoles.map((item) => ({
              href: chartsHref({
                category: filters.category,
                role: item.value,
              }),
              label: item.label,
              current: item.value === role,
            }))}
          />
        </nav>
        <PeopleChart title={roleLabel} people={selectedPeople} />
      </div>
    </PageMain>
  );
};

function RoleLinkList({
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

function PeopleChart({
  title,
  people,
}: {
  title: string;
  people: Array<{ name: string; count: number }>;
}) {
  const peopleData = people.map((row) => ({
    ...row,
    fill: row.name === "その他" ? otherColor : barColor,
  }));

  return (
    <div>
      <PageTertiaryHeading>{title}</PageTertiaryHeading>
      {peopleData.length === 0 ? (
        <EmptyChart />
      ) : (
        <div
          className="w-full"
          style={{ height: Math.max(240, peopleData.length * 36) }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={peopleData}
              margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={140}
                tick={{ fontSize: 12 }}
              />
              <Tooltip />
              <Bar dataKey="count" name="件数">
                {peopleData.map((row) => (
                  <Cell key={row.name} fill={row.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function ChartBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className={sectionClass}>
      <PageSubheading>{title}</PageSubheading>
      {children}
    </div>
  );
}

function EmptyChart() {
  return <p className="text-sm text-stone-500">表示するデータがありません。</p>;
}
