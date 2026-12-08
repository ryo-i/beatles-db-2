"use client";

import React from "react";
import { useTrack } from "../hooks/useTrack";
import { TrackStatus } from "./TrackStatus";
import { TrackView } from "./TrackView";

type TrackProps = {
  id: string;
};

const Track = ({ id }: TrackProps) => {
  const { track, total, loading, error } = useTrack(id);

  if (loading) {
    return <TrackStatus tone="loading" />;
  }

  if (error === "error") {
    return <TrackStatus tone="error" />;
  }

  if (error === "missing" || !track) {
    return <TrackStatus tone="missing" />;
  }

  return <TrackView track={track} total={total} />;
};

export default Track;
