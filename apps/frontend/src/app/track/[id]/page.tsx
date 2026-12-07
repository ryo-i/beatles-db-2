import type { Metadata } from "next";
import { Track } from "@/features/tracks";
import {
  isTrackId,
  TrackNotFoundError,
  trackApi,
} from "@/features/tracks/api/track-api";

type TrackPageProps = {
  params: Promise<{ id: string }>;
};

const siteName = "ビートルズDB";

export async function generateMetadata({
  params,
}: TrackPageProps): Promise<Metadata> {
  const { id } = await params;

  if (!isTrackId(id)) {
    return { title: `曲が見つかりません | ${siteName}` };
  }

  try {
    const track = await trackApi.getById(id);
    const title = `${track.title} | ${siteName}`;
    const description = `${track.artist}の楽曲「${track.title}」の詳細情報です。`;

    return {
      title,
      description,
      openGraph: { title, description },
    };
  } catch (error) {
    if (error instanceof TrackNotFoundError) {
      return { title: `曲が見つかりません | ${siteName}` };
    }

    return { title: siteName };
  }
}

export default async function TrackPage({ params }: TrackPageProps) {
  const { id } = await params;

  return <Track id={id} />;
}
