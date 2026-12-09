import { notFound } from "next/navigation";
import { categories } from "@/features/tracks/song-list-href";
import { SongListPage, songListMetadata } from "../../song-list-page";

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

const knownCategory = (category: string) =>
  categories.some((item) => item.path === category);

export async function generateMetadata({ params }: CategoryPageProps) {
  const { category } = await params;
  if (!knownCategory(category)) {
    return { title: "見つかりません | ビートルズDB" };
  }
  return songListMetadata(category);
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  if (!knownCategory(category)) {
    notFound();
  }
  return <SongListPage category={category} />;
}
