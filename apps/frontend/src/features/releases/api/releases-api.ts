import { apiClient } from "@/lib/api-client";
import type { ReleaseList } from "../types/release";

export const releasesApi = {
  getReleases: async (params: URLSearchParams): Promise<ReleaseList> => {
    const response = await apiClient.get<ReleaseList>("/tracks/releases", {
      params,
    });
    return response.data;
  },
};
