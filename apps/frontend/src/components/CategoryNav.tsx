import React from "react";
import { categories } from "@/lib/categories";

type CategoryNavProps = {
  current: string;
  hrefFor: (path: string) => string;
};

export const CategoryNav = ({ current, hrefFor }: CategoryNavProps) => {
  return (
    <nav aria-label="カテゴリ">
      <ul className="flex gap-1 overflow-x-auto border-b border-stone-300 text-sm">
        {categories.map((category) => {
          const selected = category.path === current;
          return (
            <li key={category.path || "all"} className="shrink-0">
              <a
                href={hrefFor(category.path)}
                className={
                  selected
                    ? "block border-b-2 border-[#A63744] px-3 pb-2 text-[#A63744]"
                    : "block px-3 pb-2 text-stone-600"
                }
                aria-current={selected ? "page" : undefined}
              >
                {category.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
