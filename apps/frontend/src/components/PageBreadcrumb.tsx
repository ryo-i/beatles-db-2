import React from "react";
import { pageLinkClass } from "@/components/page";

export type PageBreadcrumbItem = {
  label: string;
  href?: string;
};

type PageBreadcrumbProps = {
  items: PageBreadcrumbItem[];
};

/** 一覧系のパンくず（Songs / Releases / Charts） */
export const PageBreadcrumb = ({ items }: PageBreadcrumbProps) => {
  if (items.length <= 1) {
    return null;
  }

  return (
    <nav aria-label="パンくず" className="mt-4 text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => (
          <React.Fragment key={`${item.label}-${index}`}>
            {index > 0 ? (
              <li aria-hidden="true" className="text-stone-400">
                &gt;
              </li>
            ) : null}
            <li>
              {item.href ? (
                <a className={pageLinkClass} href={item.href}>
                  {item.label}
                </a>
              ) : (
                <span className="text-stone-800">{item.label}</span>
              )}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
};
