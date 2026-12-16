import { apiClient } from "@/lib/api-client";
import type { TrackStats } from "../types/stats";

export const chartsApi = {
  getStats: async (params: URLSearchParams): Promise<TrackStats> => {
    const response = await apiClient.get<TrackStats>("/tracks/stats", {
      params,
    });
    return response.data;
  },
};
