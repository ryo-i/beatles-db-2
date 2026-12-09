import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { AboutArticle } from "@/features/about";

const title = "このアプリについて | ビートルズDB";
const description =
  "「ビートルズDB」はビートルズが結成から解散までにリリースした楽曲（1961〜1970年）のデータベースです。同時期にリリースしたバックバンド活動、ソロ活動の作品も掲載しています。";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
};

export default function AboutPage() {
  const markdown = readFileSync(
    join(process.cwd(), "content/about.md"),
    "utf8",
  );

  return <AboutArticle markdown={markdown} />;
}
