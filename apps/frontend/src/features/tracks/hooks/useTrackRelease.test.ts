import { renderHook, waitFor } from "@testing-library/react";
import { useTrackRelease } from "./useTrackRelease";
import { trackApi } from "../api/track-api";
import { vi } from "vitest";

vi.mock("../api/track-api", () => ({
  trackApi: {
    getRelease: vi.fn(),
  },
}));

const mockedGetRelease = vi.mocked(trackApi.getRelease);

describe("useTrackRelease", () => {
  it("catalogCode がなければ取得しない", () => {
    const { result } = renderHook(() => useTrackRelease(undefined));
    expect(result.current).toBeUndefined();
    expect(mockedGetRelease).not.toHaveBeenCalled();
  });

  it("catalogCode があれば作品名を取る", async () => {
    mockedGetRelease.mockResolvedValue({
      title: "Please Please Me",
      format: "Album",
    });
    const { result } = renderHook(() => useTrackRelease("BE-A-01"));
    await waitFor(() => {
      expect(result.current).toEqual({
        title: "Please Please Me",
        format: "Album",
      });
    });
    expect(mockedGetRelease).toHaveBeenCalledWith("BE-A-01");
  });
});
