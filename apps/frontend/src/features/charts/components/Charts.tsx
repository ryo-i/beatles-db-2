"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { pageMainClass } from "@/components/page";
import { chartsQuery } from "../charts-href";
import { useTrackStats } from "../hooks/useTrackStats";
import { ChartsView } from "./ChartsView";

export default function Charts() {
  const searchParams = useSearchParams();
  const filters = chartsQuery(searchParams);
  const state = useTrackStats(filters.category);

  if (state.status === "loading") {
    return (
      <p className={`${pageMainClass} text-sm text-stone-500`}>読み込み中…</p>
    );
  }
  if (state.status === "error") {
    return (
      <p className={`${pageMainClass} text-sm text-red-700`}>{state.message}</p>
    );
  }
  return <ChartsView stats={state.stats} filters={filters} />;
}
