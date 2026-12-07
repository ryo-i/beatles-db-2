import { useEffect, useState } from "react";
import { isTrackId, TrackNotFoundError, trackApi } from "../api/track-api";
import type { TrackDetail } from "../types/track";

export const useTrack = (id: string) => {
  const [track, setTrack] = useState<TrackDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"missing" | "error" | null>(null);

  useEffect(() => {
    let active = true;

    if (!isTrackId(id)) {
      setTrack(null);
      setError("missing");
      setLoading(false);
      return;
    }

    const fetchTrack = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await trackApi.getById(id);
        if (!active) {
          return;
        }
        setTrack(data);
      } catch (fetchError) {
        if (!active) {
          return;
        }
        setTrack(null);
        setError(
          fetchError instanceof TrackNotFoundError ? "missing" : "error",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchTrack();

    return () => {
      active = false;
    };
  }, [id]);

  return { track, loading, error };
};
