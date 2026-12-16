import { Suspense } from "react";
import type { Metadata } from "next";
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
      fallback={
        <p className="mx-auto max-w-3xl px-4 py-8 text-sm text-stone-500 sm:px-6">
          読み込み中…
        </p>
      }
    >
      <Charts />
    </Suspense>
  );
}
