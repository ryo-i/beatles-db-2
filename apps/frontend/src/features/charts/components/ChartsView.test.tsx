import React from "react";
import { render, screen } from "@testing-library/react";
import { ChartsView } from "./ChartsView";
import type { TrackStats } from "../types/stats";

const stats: TrackStats = {
  years: [
    { year: 1963, Album: 2, Single: 4, EP: 0 },
    { year: 1969, Album: 7, Single: 5, EP: 0 },
  ],
  categories: [
    { path: "beatles", category: "Beatles", count: 39 },
    { path: "john-yoko", category: "John & Yoko", count: 10 },
  ],
  covers: { self: 320, cover: 50 },
  peopleByRole: [
    {
      role: "songwriter",
      people: [
        { name: "John Lennon", count: 100 },
        { name: "その他", count: 20 },
      ],
    },
    {
      role: "vocal",
      people: [{ name: "Paul McCartney", count: 80 }],
    },
    { role: "performance", people: [] },
    { role: "producer", people: [] },
    { role: "engineer", people: [] },
    { role: "artwork", people: [] },
    { role: "film director", people: [] },
    { role: "mv director", people: [] },
  ],
};

const emptyStats: TrackStats = {
  years: [],
  categories: [],
  covers: { self: 0, cover: 0 },
  peopleByRole: [
    { role: "songwriter", people: [] },
    { role: "vocal", people: [] },
    { role: "performance", people: [] },
    { role: "producer", people: [] },
    { role: "engineer", people: [] },
    { role: "artwork", people: [] },
    { role: "film director", people: [] },
    { role: "mv director", people: [] },
  ],
};

describe("ChartsView", () => {
  it("All ではカテゴリ図とカバー率と人物の項目を出す", () => {
    render(<ChartsView stats={stats} filters={{}} />);

    expect(screen.getByRole("heading", { name: "グラフ" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "カテゴリ（リリース件数）" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "年と形式（リリース件数）" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("カバー 50曲 / 全体 370曲（13.5%）"),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "作者" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "リードボーカル" }),
    ).toHaveAttribute("href", "/charts?role=vocal");
    expect(screen.queryByRole("navigation", { name: "パンくず" })).toBeNull();
  });

  it("カテゴリ指定ではカテゴリ図を出さず、パンくずにカテゴリを残す", () => {
    render(<ChartsView stats={stats} filters={{ category: "beatles" }} />);

    expect(
      screen.queryByRole("heading", { name: "カテゴリ（リリース件数）" }),
    ).toBeNull();
    expect(
      screen.getByText("Beatlesのリリースとクレジットの件数です。"),
    ).toBeInTheDocument();
    const crumb = screen.getByRole("navigation", { name: "パンくず" });
    expect(crumb).toHaveTextContent("Charts");
    expect(crumb).toHaveTextContent("Beatles");
    expect(
      screen.getByRole("link", { name: "リードボーカル" }),
    ).toHaveAttribute("href", "/charts?category=beatles&role=vocal");
  });

  it("人物の項目を切り替えると見出しとパンくずが変わる", () => {
    render(<ChartsView stats={stats} filters={{ role: "vocal" }} />);

    expect(
      screen.getByRole("heading", { name: "リードボーカル" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "作者" })).toBeNull();
    const crumb = screen.getByRole("navigation", { name: "パンくず" });
    expect(crumb).toHaveTextContent("リードボーカル");
    expect(
      screen.getByRole("link", { name: "リードボーカル", current: "page" }),
    ).toBeInTheDocument();
  });

  it("データがないときは空のメッセージを出す", () => {
    render(<ChartsView stats={emptyStats} filters={{ category: "ringo" }} />);

    expect(screen.getAllByText("表示するデータがありません。")).toHaveLength(3);
  });
});
