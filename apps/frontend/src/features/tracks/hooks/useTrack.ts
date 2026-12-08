import { useEffect, useState } from "react";
import { isTrackId, TrackNotFoundError, trackApi } from "../api/track-api";
import type { TrackDetail } from "../types/track";

export const useTrack = (id: string) => {
  const [track, setTrack] = useState<TrackDetail | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"missing" | "error" | null>(null);

  useEffect(() => {
    let active = true;

    if (!isTrackId(id)) {
      setTrack(null);
      setTotal(null);
      setError("missing");
      setLoading(false);
      return;
    }

    const fetchTrack = async () => {
      setLoading(true);
      setError(null);
      try {
        const [data, count] = await Promise.all([
          trackApi.getById(id),
          trackApi.getCount().catch(() => null),
        ]);
        if (!active) {
          return;
        }
        setTrack(data);
        setTotal(count);
      } catch (fetchError) {
        if (!active) {
          return;
        }
        setTrack(null);
        setTotal(null);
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

  return { track, total, loading, error };
};
