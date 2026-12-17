import { useEffect, useState } from "react";
import { trackApi } from "../api/track-api";
import type { TrackReleaseSummary } from "../types/track";

/** 一覧のパンくず用。catalogCode があるときだけ GET /tracks/release する。 */
export const useTrackRelease = (catalogCode?: string) => {
  const [release, setRelease] = useState<TrackReleaseSummary | undefined>();

  useEffect(() => {
    if (!catalogCode) {
      setRelease(undefined);
      return;
    }

    let active = true;
    trackApi
      .getRelease(catalogCode)
      .then((summary) => {
        if (active) {
          setRelease(summary ?? undefined);
        }
      })
      .catch(() => {
        if (active) {
          setRelease(undefined);
        }
      });

    return () => {
      active = false;
    };
  }, [catalogCode]);

  return release;
};
