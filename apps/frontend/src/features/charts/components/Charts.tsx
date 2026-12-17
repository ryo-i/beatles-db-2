"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { PageStatus } from "@/components/page";
import { chartsQuery } from "../charts-href";
import { useTrackStats } from "../hooks/useTrackStats";
import { ChartsView } from "./ChartsView";

export default function Charts() {
  const searchParams = useSearchParams();
  const filters = chartsQuery(searchParams);
  const state = useTrackStats(filters.category);

  if (state.status === "loading") {
    return <PageStatus tone="loading">集計を読み込み中です...</PageStatus>;
  }
  if (state.status === "error") {
    return <PageStatus tone="error">{state.message}</PageStatus>;
  }
  return <ChartsView stats={state.stats} filters={filters} />;
}
