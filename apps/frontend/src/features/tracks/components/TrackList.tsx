"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { useTrackList } from "../hooks/useTrackList";
import { TrackListView } from "./TrackListView";
import { TrackStatus } from "./TrackStatus";

const TrackList = () => {
  const searchParams = useSearchParams();
  const search = searchParams.toString();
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
      filters={{
        category: searchParams.get("category") ?? "",
        year: searchParams.get("year") ?? "",
        format: searchParams.get("format") ?? "",
        q: searchParams.get("q") ?? "",
        person: searchParams.get("person") ?? "",
        role: searchParams.get("role") ?? "",
        page: Number(searchParams.get("page") ?? "1") || 1,
      }}
    />
  );
};

export default TrackList;
