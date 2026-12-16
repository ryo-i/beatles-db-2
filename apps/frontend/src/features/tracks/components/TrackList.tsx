"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { useTrackList } from "../hooks/useTrackList";
import { songListQuery } from "../song-list-href";
import type { TrackReleaseSummary } from "../types/track";
import { TrackListView } from "./TrackListView";
import { TrackStatus } from "./TrackStatus";

const TrackList = ({
  category = "",
  release,
}: {
  category?: string;
  release?: TrackReleaseSummary;
}) => {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  params.delete("category");
  if (category) {
    params.set("category", category);
  }
  const search = params.toString();
  const { list, loading, error } = useTrackList(search);

  if (loading) {
    return <TrackStatus tone="loading" />;
  }

  if (error || !list) {
    return <TrackStatus tone="error" />;
  }

  return (
    <TrackListView
      list={list}
      release={release}
      filters={{
        category,
        ...songListQuery(params),
        page: Number(params.get("page") ?? "1") || 1,
      }}
    />
  );
};

export default TrackList;
