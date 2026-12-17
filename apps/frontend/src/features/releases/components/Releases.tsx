"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { PageStatus } from "@/components/page";
import { releasesQuery } from "../releases-href";
import { useReleases } from "../hooks/useReleases";
import { ReleasesView } from "./ReleasesView";

export default function Releases() {
  const searchParams = useSearchParams();
  const filters = releasesQuery(searchParams);
  const state = useReleases(filters.category);

  if (state.status === "loading") {
    return <PageStatus tone="loading">作品一覧を読み込み中です...</PageStatus>;
  }
  if (state.status === "error") {
    return <PageStatus tone="error">{state.message}</PageStatus>;
  }
  return <ReleasesView releases={state.list.releases} filters={filters} />;
}
