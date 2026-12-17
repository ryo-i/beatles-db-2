import { Suspense } from "react";
import type { Metadata } from "next";
import { PageStatus } from "@/components/page";
import { Releases } from "@/features/releases";
import { releasesHead, releasesQuery } from "@/features/releases/releases-href";

type ReleasesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: ReleasesPageProps): Promise<Metadata> {
  const params = await searchParams;
  const { category } = releasesQuery(params);
  const head = releasesHead(category);
  return {
    title: head.title,
    description: head.description,
    openGraph: {
      title: head.title,
      description: head.description,
    },
  };
}

export default function ReleasesPage() {
  return (
    <Suspense
      fallback={
        <PageStatus tone="loading">作品一覧を読み込み中です...</PageStatus>
      }
    >
      <Releases />
    </Suspense>
  );
}
