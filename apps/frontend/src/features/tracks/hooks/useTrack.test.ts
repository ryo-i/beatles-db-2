import { renderHook, waitFor } from "@testing-library/react";
import { useTrack } from "./useTrack";
import { TrackNotFoundError, trackApi } from "../api/track-api";
import { coverTrack } from "../sample-tracks";
import { vi } from "vitest";

vi.mock("../api/track-api", async () => {
  const actual =
    await vi.importActual<typeof import("../api/track-api")>(
      "../api/track-api",
    );

  return {
    ...actual,
    trackApi: {
      getById: vi.fn(),
      getCount: vi.fn(),
    },
  };
});

describe("useTrack", () => {
  beforeEach(() => {
    vi.mocked(trackApi.getById).mockReset();
    vi.mocked(trackApi.getCount).mockReset();
    vi.mocked(trackApi.getCount).mockResolvedValue(370);
  });

  it("成功時に曲を設定する", async () => {
    vi.mocked(trackApi.getById).mockResolvedValue(coverTrack);

    const { result } = renderHook(() => useTrack("1"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.track).toEqual(coverTrack);
    expect(result.current.total).toBe(370);
  });

  it("404のときは曲がない状態にする", async () => {
    vi.mocked(trackApi.getById).mockRejectedValue(new TrackNotFoundError());

    const { result } = renderHook(() => useTrack("999"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.track).toBeNull();
    expect(result.current.error).toBe("missing");
  });

  it("失敗時にerrorを設定する", async () => {
    vi.mocked(trackApi.getById).mockRejectedValue(new Error("API Error"));

    const { result } = renderHook(() => useTrack("1"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.track).toBeNull();
    expect(result.current.error).toBe("error");
  });

  it("整数でないidはAPIを呼ばない", async () => {
    const { result } = renderHook(() => useTrack("abc"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(trackApi.getById).not.toHaveBeenCalled();
    expect(result.current.error).toBe("missing");
  });
});
