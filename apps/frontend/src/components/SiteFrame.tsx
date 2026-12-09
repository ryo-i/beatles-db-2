import React from "react";

const songListPath = "/songs";
const linkClass = "text-[#A63744] underline-offset-2 hover:underline";

export const SiteFrame = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-stone-100 text-stone-800">
      <header className="border-t-4 border-[#A63744] bg-stone-200">
        <div className="mx-auto max-w-3xl px-4 py-8 text-center sm:px-6">
          <p className="text-2xl font-bold text-stone-900">ビートルズDB</p>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            ビートルズが結成から解散までにリリースした楽曲（1961〜1970年）のデータベース
          </p>
          <nav
            aria-label="サイト"
            className="mt-3 flex justify-center gap-3 text-sm"
          >
            <a className={linkClass} href={songListPath}>
              Home
            </a>
            <a className={linkClass} href="/about">
              About
            </a>
          </nav>
          <form action={songListPath} className="mt-4 flex justify-center">
            <input
              name="q"
              type="search"
              aria-label="フリーワード"
              className="w-52 rounded-l-md border border-stone-400 bg-white px-2 py-1 text-sm text-stone-900"
            />
            <button
              type="submit"
              className="rounded-r-md border border-stone-500 bg-stone-600 px-3 py-1 text-sm text-white"
            >
              検索
            </button>
          </form>
        </div>
      </header>
      <main>{children}</main>
      <footer className="px-4 py-8 text-center text-sm text-stone-500">
        <p>©️ イイダリョウ</p>
      </footer>
    </div>
  );
};
