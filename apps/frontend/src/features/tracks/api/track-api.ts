import axios from "axios";
import { apiClient } from "@/lib/api-client";
import type { TrackCount, TrackDetail, TrackList } from "../types/track";

export class TrackNotFoundError extends Error {
  constructor() {
    super("曲が見つかりません。");
    this.name = "TrackNotFoundError";
  }
}

export const isTrackId = (id: string) => /^[1-9]\d*$/.test(id);

export const trackApi = {
  getById: async (id: string): Promise<TrackDetail> => {
    try {
      const response = await apiClient.get<TrackDetail>(`/tracks/${id}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new TrackNotFoundError();
      }
      throw error;
    }
  },

  getList: async (params: URLSearchParams): Promise<TrackList> => {
    const response = await apiClient.get<TrackList>("/tracks", { params });
    return response.data;
  },

  getCount: async (): Promise<number> => {
    const response = await apiClient.get<TrackCount>("/tracks/count");
    return response.data.total;
  },
};
