import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFrame } from "@/components/SiteFrame";
import { TrackList, TrackStatus } from "@/features/tracks";
import { songListHead } from "@/features/tracks/song-list-href";

export function songListMetadata(
  category?: string,
  query?: {
    year?: string;
    format?: string;
    q?: string;
    person?: string;
    role?: string;
  },
): Metadata {
  const { title, description } = songListHead(category, query);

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
