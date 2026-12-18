import { renderHook, waitFor } from "@testing-library/react";
import { useTrackStats } from "./useTrackStats";
import { chartsApi } from "../api/charts-api";
import type { TrackStats } from "../types/stats";
import { vi } from "vitest";

vi.mock("../api/charts-api", () => ({
  chartsApi: {
    getStats: vi.fn(),
  },
}));

const stats: TrackStats = {
  years: [{ year: 1963, Album: 2, Single: 4, EP: 0 }],
  categories: [{ path: "beatles", category: "Beatles", count: 39 }],
  covers: { self: 320, cover: 50 },
  peopleByRole: [
    { role: "songwriter", people: [{ name: "John Lennon", count: 100 }] },
  ],
};

describe("useTrackStats", () => {
  beforeEach(() => {
    vi.mocked(chartsApi.getStats).mockReset();
  });

  it("成功時に集計を設定する", async () => {
    vi.mocked(chartsApi.getStats).mockResolvedValue(stats);

    const { result } = renderHook(() => useTrackStats("beatles"));

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current).toEqual({ status: "ready", stats });
    expect(chartsApi.getStats).toHaveBeenCalledWith(
      new URLSearchParams("category=beatles"),
    );
  });

  it("失敗時にerrorを設定する", async () => {
    vi.mocked(chartsApi.getStats).mockRejectedValue(new Error("API Error"));

    const { result } = renderHook(() => useTrackStats());

    await waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    expect(result.current).toEqual({
      status: "error",
      message: "集計を取得できませんでした。",
    });
    expect(chartsApi.getStats).toHaveBeenCalledWith(new URLSearchParams());
  });
});
