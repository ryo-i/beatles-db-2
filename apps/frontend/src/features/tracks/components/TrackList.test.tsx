import React from "react";
import { render, screen } from "@testing-library/react";
import TrackList from "./TrackList";
import { useTrackList } from "../hooks/useTrackList";
import { vi } from "vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("../hooks/useTrackList", () => ({
  useTrackList: vi.fn(),
}));

vi.mock("../hooks/useTrackRelease", () => ({
  useTrackRelease: () => undefined,
}));

const mockedUseTrackList = vi.mocked(useTrackList);

describe("TrackList", () => {
  it("パスのカテゴリを API の category にする", () => {
    mockedUseTrackList.mockReturnValue({
      list: null,
      loading: true,
      error: null,
    });

    render(<TrackList category="paul" />);

    expect(mockedUseTrackList).toHaveBeenCalledWith("category=paul");
  });

  it("失敗したときは曲データのエラーを出す", () => {
    mockedUseTrackList.mockReturnValue({
      list: null,
      loading: false,
      error: "error",
    });

    render(<TrackList />);

    expect(
      screen.getByText("曲データの取得に失敗しました。"),
    ).toBeInTheDocument();
  });
});
