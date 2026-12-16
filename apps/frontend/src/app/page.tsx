import { redirect } from "next/navigation";
import { songListQuery } from "@/features/tracks/song-list-href";
import { SongListPage, songListMetadata } from "./song-list-page";

type HomePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  return songListMetadata(category, songListQuery(params));
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  if (category) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key === "category" || value === undefined) {
        continue;
      }
      if (Array.isArray(value)) {
        value.forEach((item) => query.append(key, item));
      } else {
        query.set(key, value);
      }
    }
    const text = query.toString();
    redirect(
      text
        ? `/category/${encodeURIComponent(category)}?${text}`
        : `/category/${encodeURIComponent(category)}`,
    );
  }

  return <SongListPage query={songListQuery(params)} />;
}
