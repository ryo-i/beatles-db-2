import React from "react";

/** 一覧・詳細・About・グラフで共有する本文幅 */
export const pageMainClass = "mx-auto w-full max-w-3xl px-4 py-8 sm:px-6";

/** ページ内のテキストリンク（サイトの赤） */
export const pageLinkClass = "text-[#A63744] underline underline-offset-2";

type PageMainProps = {
  children: React.ReactNode;
  as?: "section" | "article";
  className?: string;
};

export const PageMain = ({
  children,
  as: Tag = "section",
  className = "",
}: PageMainProps) => (
  <Tag className={`${pageMainClass}${className ? ` ${className}` : ""}`}>
    {children}
  </Tag>
);

type PageHeadingProps = {
  children: React.ReactNode;
  /** page: 一覧・グラフ。detail: 曲詳細。article: About など冒頭 */
  variant?: "page" | "detail" | "article";
  className?: string;
};

export const PageHeading = ({
  children,
  variant = "page",
  className = "",
}: PageHeadingProps) => {
  const base =
    variant === "detail"
      ? "mt-1 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl"
      : variant === "article"
        ? "mb-6 text-3xl font-bold tracking-tight text-stone-900"
        : "mt-6 text-3xl font-bold tracking-tight text-stone-900";
  return (
    <h1 className={`${base}${className ? ` ${className}` : ""}`}>{children}</h1>
  );
};

type HeadingProps = {
  children: React.ReactNode;
  className?: string;
};

/** セクション見出し（グラフの図タイトルなど） */
export const PageSubheading = ({
  children,
  className = "mb-4",
}: HeadingProps) => (
  <h2 className={`text-lg font-bold text-stone-900 ${className}`}>
    {children}
  </h2>
);

/** セクション内の小見出し */
export const PageTertiaryHeading = ({
  children,
  className = "mb-4",
}: HeadingProps) => (
  <h3 className={`text-base font-bold text-stone-900 ${className}`}>
    {children}
  </h3>
);

/** 見出し直下の短い説明 */
export const PageLead = ({
  children,
  className = "mt-2",
}: {
  children: React.ReactNode;
  className?: string;
}) => <p className={`text-sm text-stone-600 ${className}`}>{children}</p>;

type PageStatusProps = {
  tone: "loading" | "error" | "missing";
  children: React.ReactNode;
};

/** 読み込み中・取得失敗・見つからないときの共通表示 */
export const PageStatus = ({ tone, children }: PageStatusProps) => {
  const isError = tone === "error" || tone === "missing";

  return (
    <PageMain>
      <div
        className={`rounded-2xl border p-6 shadow-sm ${
          isError ? "border-rose-200 bg-rose-50" : "border-stone-200 bg-white"
        }`}
      >
        <p
          className={isError ? "font-semibold text-rose-700" : "text-stone-700"}
        >
          {children}
        </p>
      </div>
    </PageMain>
  );
};
