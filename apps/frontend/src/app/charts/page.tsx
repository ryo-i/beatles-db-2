import { Suspense } from "react";
import type { Metadata } from "next";
import { PageStatus } from "@/components/page";
import { Charts } from "@/features/charts";
import { chartsHead, chartsQuery } from "@/features/charts/charts-href";

type ChartsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: ChartsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const { category } = chartsQuery(params);
  const head = chartsHead(category);
  return {
    title: head.title,
    description: head.description,
    openGraph: {
      title: head.title,
      description: head.description,
    },
  };
}

export default function ChartsPage() {
  return (
    <Suspense
      fallback={<PageStatus tone="loading">集計を読み込み中です...</PageStatus>}
    >
      <Charts />
    </Suspense>
  );
}
