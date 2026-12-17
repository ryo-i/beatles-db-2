"use client";

import React from "react";
import { usePathname } from "next/navigation";

const songListPath = "/";

const menuItemClass = (current: boolean) =>
  current
    ? "block rounded-md border border-[#A63744] bg-[#A63744] px-4 py-1 text-sm font-bold text-white"
    : "block rounded-md border border-stone-300 bg-white px-4 py-1 text-sm text-stone-700 hover:text-stone-900";

export const SiteFrame = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const aboutCurrent = pathname === "/about" || pathname.startsWith("/about/");
  const chartsCurrent =
    pathname === "/charts" || pathname.startsWith("/charts/");
  const releasesCurrent =
    pathname === "/releases" || pathname.startsWith("/releases/");
  const songsCurrent = !aboutCurrent && !chartsCurrent && !releasesCurrent;

  return (
    <div className="min-h-screen bg-stone-100 text-stone-800">
      <header className="border-t-4 border-[#A63744] bg-stone-200">
        <div className="mx-auto max-w-3xl px-4 pb-4 pt-8 sm:px-6">
          <a
            href={songListPath}
            className="text-3xl font-bold text-[#A63744] hover:underline"
          >
            ビートルズDB
          </a>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            ビートルズが結成から解散までにリリースした楽曲（1961〜1970年）のデータベース
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <form
              action={songListPath}
              className="flex w-full sm:w-auto sm:shrink-0"
            >
              <input
                name="q"
                type="search"
                aria-label="フリーワード"
                className="min-w-0 flex-1 rounded-l-md border border-stone-400 bg-white px-2 py-1 text-sm text-stone-900 sm:w-52 sm:flex-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-r-md border border-stone-500 bg-stone-600 px-3 py-1 text-sm text-white"
              >
                検索
              </button>
            </form>
            <nav aria-label="サイト" className="w-full sm:w-auto">
              <ul className="flex flex-wrap items-center gap-1">
                <li>
                  <a
                    href={songListPath}
                    aria-current={songsCurrent ? "page" : undefined}
                    className={menuItemClass(songsCurrent)}
                  >
                    Songs
                  </a>
                </li>
                <li>
                  <a
                    href="/releases"
                    aria-current={releasesCurrent ? "page" : undefined}
                    className={menuItemClass(releasesCurrent)}
                  >
                    Releases
                  </a>
                </li>
                <li>
                  <a
                    href="/charts"
                    aria-current={chartsCurrent ? "page" : undefined}
                    className={menuItemClass(chartsCurrent)}
                  >
                    Charts
                  </a>
                </li>
                <li>
                  <a
                    href="/about"
                    aria-current={aboutCurrent ? "page" : undefined}
                    className={menuItemClass(aboutCurrent)}
                  >
                    About
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="bg-stone-200 px-4 py-8 text-center text-sm text-stone-500">
        <p>©️ イイダリョウ</p>
      </footer>
    </div>
  );
};
