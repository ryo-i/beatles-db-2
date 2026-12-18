import React from "react";
import { render, screen } from "@testing-library/react";
import Charts from "./Charts";
import { useTrackStats } from "../hooks/useTrackStats";
import { vi } from "vitest";

const searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => searchParams,
}));

vi.mock("../hooks/useTrackStats", () => ({
  useTrackStats: vi.fn(),
}));

const mockedUseTrackStats = vi.mocked(useTrackStats);

describe("Charts", () => {
  beforeEach(() => {
    searchParams.delete("category");
    mockedUseTrackStats.mockReset();
  });

  it("読み込み中のメッセージを表示する", () => {
    mockedUseTrackStats.mockReturnValue({ status: "loading" });

    render(<Charts />);

    expect(screen.getByText("集計を読み込み中です...")).toBeInTheDocument();
  });

  it("失敗したときは集計のエラーを出す", () => {
    mockedUseTrackStats.mockReturnValue({
      status: "error",
      message: "集計を取得できませんでした。",
    });

    render(<Charts />);

    expect(
      screen.getByText("集計を取得できませんでした。"),
    ).toBeInTheDocument();
  });

  it("クエリのカテゴリを取得に渡す", () => {
    searchParams.set("category", "beatles");
    mockedUseTrackStats.mockReturnValue({ status: "loading" });

    render(<Charts />);

    expect(mockedUseTrackStats).toHaveBeenCalledWith("beatles");
  });
});
