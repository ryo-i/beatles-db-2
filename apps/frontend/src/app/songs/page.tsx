import { Suspense } from "react";
import type { Metadata } from "next";
import { TrackList, TrackStatus } from "@/features/tracks";
import { categories } from "@/features/tracks/song-list-href";

type SongsPageProps = {
  searchParams: Promise<{ category?: string }>;
};

export async function generateMetadata({
  searchParams,
}: SongsPageProps): Promise<Metadata> {
  const { category } = await searchParams;
  const label =
    categories.find((item) => item.path === category)?.label ?? "楽曲一覧";
  const title = `${label === "All" ? "楽曲一覧" : label} | ビートルズDB`;
  const description =
    "アーティスト名、アルバム名、人名などで絞り込みができます。";

  return {
    title,
    description,
    openGraph: { title, description },
  };
}

export default function SongsPage() {
  return (
    <Suspense fallback={<TrackStatus tone="loading" />}>
      <TrackList />
    </Suspense>
  );
}
