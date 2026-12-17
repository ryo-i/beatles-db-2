import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TrackListSort } from "./TrackListSort";

const push = vi.fn();
const searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/category/beatles",
  useSearchParams: () => searchParams,
}));

describe("TrackListSort", () => {
  beforeEach(() => {
    push.mockClear();
    searchParams.delete("sort");
    searchParams.delete("year");
    searchParams.delete("page");
  });

  it("曲名順を選ぶと sort=title を付け、page を外す", async () => {
    searchParams.set("year", "1963");
    searchParams.set("page", "2");
    render(<TrackListSort />);

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "並び替え" }),
      "title",
    );

    expect(push).toHaveBeenCalledWith(
      "/category/beatles?year=1963&sort=title",
    );
  });

  it("新しい順を選ぶと sort=newest を付ける", async () => {
    render(<TrackListSort />);

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "並び替え" }),
      "newest",
    );

    expect(push).toHaveBeenCalledWith("/category/beatles?sort=newest");
  });

  it("古い順に戻すと sort を外す", async () => {
    searchParams.set("sort", "title");
    searchParams.set("format", "Single");
    render(<TrackListSort />);

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "並び替え" }),
      "oldest",
    );

    expect(push).toHaveBeenCalledWith("/category/beatles?format=Single");
  });
});
