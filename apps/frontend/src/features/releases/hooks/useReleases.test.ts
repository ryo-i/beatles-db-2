import { renderHook, waitFor } from "@testing-library/react";
import { useReleases } from "./useReleases";
import { releasesApi } from "../api/releases-api";
import type { ReleaseList } from "../types/release";
import { vi } from "vitest";

vi.mock("../api/releases-api", () => ({
  releasesApi: {
    getReleases: vi.fn(),
  },
}));

const list: ReleaseList = {
  releases: [
    {
      catalogCode: "BE-A-01",
      title: "Please Please Me",
      format: "Album",
      releaseDate: "1963-03-22",
      year: 1963,
      label: "Parlophone",
      country: "UK",
      category: "Beatles",
      path: "beatles",
      icon: "BE",
    },
  ],
};

describe("useReleases", () => {
  beforeEach(() => {
    vi.mocked(releasesApi.getReleases).mockReset();
  });

  it("成功時に作品一覧を設定する", async () => {
    vi.mocked(releasesApi.getReleases).mockResolvedValue(list);

    const { result } = renderHook(() => useReleases("beatles"));

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current).toEqual({ status: "ready", list });
    expect(releasesApi.getReleases).toHaveBeenCalledWith(
      new URLSearchParams("category=beatles"),
    );
  });

  it("失敗時にerrorを設定する", async () => {
    vi.mocked(releasesApi.getReleases).mockRejectedValue(
      new Error("API Error"),
    );

    const { result } = renderHook(() => useReleases());

    await waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    expect(result.current).toEqual({
      status: "error",
      message: "作品一覧を取得できませんでした。",
    });
    expect(releasesApi.getReleases).toHaveBeenCalledWith(new URLSearchParams());
  });
});
