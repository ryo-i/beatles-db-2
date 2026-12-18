import React from "react";
import { render, screen } from "@testing-library/react";
import Releases from "./Releases";
import { useReleases } from "../hooks/useReleases";
import { vi } from "vitest";

const searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => searchParams,
}));

vi.mock("../hooks/useReleases", () => ({
  useReleases: vi.fn(),
}));

const mockedUseReleases = vi.mocked(useReleases);

describe("Releases", () => {
  beforeEach(() => {
    searchParams.delete("category");
    mockedUseReleases.mockReset();
  });

  it("読み込み中のメッセージを表示する", () => {
    mockedUseReleases.mockReturnValue({ status: "loading" });

    render(<Releases />);

    expect(screen.getByText("作品一覧を読み込み中です...")).toBeInTheDocument();
  });

  it("失敗したときは作品一覧のエラーを出す", () => {
    mockedUseReleases.mockReturnValue({
      status: "error",
      message: "作品一覧を取得できませんでした。",
    });

    render(<Releases />);

    expect(
      screen.getByText("作品一覧を取得できませんでした。"),
    ).toBeInTheDocument();
  });

  it("クエリのカテゴリを取得に渡す", () => {
    searchParams.set("category", "beatles");
    mockedUseReleases.mockReturnValue({ status: "loading" });

    render(<Releases />);

    expect(mockedUseReleases).toHaveBeenCalledWith("beatles");
  });
});
