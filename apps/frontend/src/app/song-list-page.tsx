import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFrame } from "@/components/SiteFrame";
import { TrackList, TrackStatus } from "@/features/tracks";
import { categories } from "@/features/tracks/song-list-href";

const description =
  "アーティスト名、アルバム名、人名などで絞り込みができます。";

export function songListMetadata(category?: string): Metadata {
  const label =
    categories.find((item) => item.path === category)?.label ?? "楽曲一覧";
  const title = `${label === "All" ? "楽曲一覧" : label} | ビートルズDB`;

  return {
    title,
    description,
    openGraph: { title, description },
  };
}

export const SongListPage = ({ category = "" }: { category?: string }) => {
  return (
    <SiteFrame>
      <Suspense fallback={<TrackStatus tone="loading" />}>
        <TrackList category={category} />
      </Suspense>
    </SiteFrame>
  );
};
