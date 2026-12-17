"use client";

import React from "react";
import Link from "next/link";

/** 楽曲一覧の年・形式と同じチップ（未選択） */
export const filterChipClass =
  "inline-block rounded bg-[#888] px-1 py-0.5 text-[10px] leading-tight text-white no-underline";

/** 楽曲一覧の年・形式と同じチップ（選択中） */
export const filterChipCurrentClass =
  "inline-block rounded bg-[#c26772] px-1 py-0.5 text-[10px] leading-tight text-white no-underline";

export type FilterChipItem = {
  href: string;
  label: string;
  current?: boolean;
};

type FilterChipListProps = {
  items: FilterChipItem[];
  className?: string;
};

/** ページ内の二次フィルタ用チップ列（形式・人物項目・年など） */
export const FilterChipList = ({
  items,
  className = "",
}: FilterChipListProps) => (
  <ul
    className={`flex flex-wrap gap-2 text-sm${className ? ` ${className}` : ""}`}
  >
    {items.map((item) => (
      <li key={`${item.href}-${item.label}`}>
        <Link
          href={item.href}
          scroll={false}
          className={item.current ? filterChipCurrentClass : filterChipClass}
          aria-current={item.current ? "page" : undefined}
        >
          {item.label}
        </Link>
      </li>
    ))}
  </ul>
);
