import axios from "axios";
import { apiClient } from "@/lib/api-client";
import type { TrackDetail } from "../types/track";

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
};
