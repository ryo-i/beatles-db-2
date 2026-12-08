import { useEffect, useState } from "react";
import { trackApi } from "../api/track-api";
import type { TrackList } from "../types/track";

export const useTrackList = (search: string) => {
  const [list, setList] = useState<TrackList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"error" | null>(null);

  useEffect(() => {
    let active = true;

    const fetchList = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await trackApi.getList(new URLSearchParams(search));
        if (!active) {
          return;
        }
        setList(data);
      } catch {
        if (!active) {
          return;
        }
        setList(null);
        setError("error");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchList();

    return () => {
      active = false;
    };
  }, [search]);

  return { list, loading, error };
};
