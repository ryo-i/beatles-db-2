"use client";

import { useEffect, useState } from "react";
import { releasesApi } from "../api/releases-api";
import type { ReleaseList } from "../types/release";

type ReleasesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; list: ReleaseList };

export function useReleases(category?: string) {
  const [state, setState] = useState<ReleasesState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    const params = new URLSearchParams();
    if (category) {
      params.set("category", category);
    }
    releasesApi
      .getReleases(params)
      .then((list) => {
        if (!cancelled) {
          setState({ status: "ready", list });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            status: "error",
            message: "作品一覧を取得できませんでした。",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [category]);

  return state;
}
