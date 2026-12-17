"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { useTrackList } from "../hooks/useTrackList";
import { useTrackRelease } from "../hooks/useTrackRelease";
import { songListQuery } from "../song-list-href";
import { TrackListView } from "./TrackListView";
import { TrackStatus } from "./TrackStatus";

const TrackList = ({ category = "" }: { category?: string }) => {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  params.delete("category");
  if (category) {
    params.set("category", category);
  }
  const search = params.toString();
  const filters = songListQuery(params);
  const { list, loading, error } = useTrackList(search);
  const release = useTrackRelease(filters.catalogCode);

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
        ...filters,
        page: Number(params.get("page") ?? "1") || 1,
      }}
    />
  );
};

export default TrackList;
