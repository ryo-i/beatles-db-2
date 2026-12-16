import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/SiteFrame";
import { TrackList, TrackStatus } from "@/features/tracks";
import { trackApi } from "@/features/tracks/api/track-api";
import {
  songListHead,
  type SongListQuery,
} from "@/features/tracks/song-list-href";
import type { TrackReleaseSummary } from "@/features/tracks/types/track";

// The page and its metadata resolve the same release within one request.
const fetchRelease = cache((catalogCode: string) =>
  trackApi.getRelease(catalogCode).catch(() => undefined),
);

async function songListRelease(query?: SongListQuery) {
  if (!query?.catalogCode) {
    return undefined;
  }
  const release = await fetchRelease(query.catalogCode);
  if (release === null) {
    notFound();
  }
  return release;
}

export async function songListMetadata(
  category?: string,
  query?: SongListQuery,
): Promise<Metadata> {
  const release = await songListRelease(query);
  const { title, description } = songListHead(category, query, release);

  return {
    title,
    description,
    openGraph: { title, description },
  };
}

export async function SongListPage({
  category = "",
  query,
}: {
  category?: string;
  query: SongListQuery;
}) {
  const release: TrackReleaseSummary | undefined = await songListRelease(query);
  return (
    <SiteFrame>
      <Suspense fallback={<TrackStatus tone="loading" />}>
        <TrackList category={category} release={release} />
      </Suspense>
    </SiteFrame>
  );
}
