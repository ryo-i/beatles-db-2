"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { chartsQuery } from "../charts-href";
import { useTrackStats } from "../hooks/useTrackStats";
import { ChartsView } from "./ChartsView";

export default function Charts() {
  const searchParams = useSearchParams();
  const filters = chartsQuery(searchParams);
  const state = useTrackStats(filters.category);

  if (state.status === "loading") {
    return (
      <p className="mx-auto max-w-3xl px-4 py-8 text-sm text-stone-500 sm:px-6">
        読み込み中…
      </p>
    );
  }
  if (state.status === "error") {
    return (
      <p className="mx-auto max-w-3xl px-4 py-8 text-sm text-red-700 sm:px-6">
        {state.message}
      </p>
    );
  }
  return <ChartsView stats={state.stats} filters={filters} />;
}
