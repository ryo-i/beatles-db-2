import { notFound } from "next/navigation";
import { categories, songListQuery } from "@/features/tracks/song-list-href";
import { SongListPage, songListMetadata } from "../../song-list-page";

type CategoryPageProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const knownCategory = (category: string) =>
  categories.some((item) => item.path === category);

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps) {
  const { category } = await params;
  if (!knownCategory(category)) {
    return { title: "見つかりません | ビートルズDB" };
  }
  return songListMetadata(category, songListQuery(await searchParams));
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { category } = await params;
  if (!knownCategory(category)) {
    notFound();
  }
  return <SongListPage category={category} query={songListQuery(await searchParams)} />;
}
