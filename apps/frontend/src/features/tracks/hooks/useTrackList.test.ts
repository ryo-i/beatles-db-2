import { renderHook, waitFor } from "@testing-library/react";
import { useTrackList } from "./useTrackList";
import { trackApi } from "../api/track-api";
import type { TrackList } from "../types/track";
import { vi } from "vitest";

vi.mock("../api/track-api", () => ({
  trackApi: {
    getList: vi.fn(),
  },
}));

const list: TrackList = {
  total: 1,
  page: 1,
  pageSize: 50,
  years: [1962],
  formats: ["Single"],
  tracks: [],
};

describe("useTrackList", () => {
  beforeEach(() => {
    vi.mocked(trackApi.getList).mockReset();
  });

  it("成功時に一覧を設定する", async () => {
    vi.mocked(trackApi.getList).mockResolvedValue(list);

    const { result } = renderHook(() => useTrackList("category=beatles"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.list).toEqual(list);
    expect(trackApi.getList).toHaveBeenCalledWith(
      new URLSearchParams("category=beatles"),
    );
  });

  it("失敗時にerrorを設定する", async () => {
    vi.mocked(trackApi.getList).mockRejectedValue(new Error("API Error"));

    const { result } = renderHook(() => useTrackList(""));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.list).toBeNull();
    expect(result.current.error).toBe("error");
  });
});
