"use client";

import { useEffect, useState } from "react";
import { chartsApi } from "../api/charts-api";
import type { TrackStats } from "../types/stats";

type StatsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; stats: TrackStats };

export function useTrackStats(category?: string) {
  const [state, setState] = useState<StatsState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    const params = new URLSearchParams();
    if (category) {
      params.set("category", category);
    }
    chartsApi
      .getStats(params)
      .then((stats) => {
        if (!cancelled) {
          setState({ status: "ready", stats });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            status: "error",
            message: "集計を取得できませんでした。",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [category]);

  return state;
}
