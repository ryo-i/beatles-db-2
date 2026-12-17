import React from "react";
import { render, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import { TrackListView } from "./TrackListView";

const searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/category/beatles",
  useSearchParams: () => searchParams,
}));

const filters = {
  category: "beatles",
  year: "",
  format: "",
  q: "",
  person: "",
  role: "",
  page: 1,
};

const release = {
  title: "Love Me Do",
  format: "Single" as const,
  year: 1962,
  catalogCode: "BE-S-01",
  icon: "BE",
  path: "beatles",
  category: "Beatles",
};

describe("TrackListView", () => {
  it("曲名から詳細へ進み、作品名とアーティスト名で項目別に絞る", () => {
    render(
      <TrackListView
        filters={filters}
        list={{
          total: 1,
          page: 1,
          pageSize: 50,
          years: [1962],
          formats: ["Single"],
          tracks: [
            {
              id: 3,
              title: "Love Me Do",
              artist: "The Beatles",
              number: 1,
              release,
            },
          ],
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Beatles" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "1 Love Me Do" })).toHaveAttribute(
      "href",
      "/track/3",
    );
    expect(screen.getByRole("link", { name: "Love Me Do" })).toHaveAttribute(
      "href",
      "/category/beatles?catalogCode=BE-S-01",
    );
    expect(screen.getByRole("link", { name: "The Beatles" })).toHaveAttribute(
      "href",
      "/category/beatles?artist=The+Beatles",
    );
    expect(screen.getByRole("combobox", { name: "並び替え" })).toHaveValue(
      "oldest",
    );
  });

  it("曲名順のときは並びの選択が title になる", () => {
    searchParams.set("sort", "title");
    render(
      <TrackListView
        filters={{ ...filters, sort: "title" }}
        list={{
          total: 1,
          page: 1,
          pageSize: 50,
          years: [1962],
          formats: ["Single"],
          tracks: [],
        }}
      />,
    );

    expect(screen.getByRole("combobox", { name: "並び替え" })).toHaveValue(
      "title",
    );
    searchParams.delete("sort");
  });

  it("該当がないときは空のメッセージを出す", () => {
    render(
      <TrackListView
        filters={{ ...filters, q: "zzz" }}
        list={{
          total: 0,
          page: 1,
          pageSize: 50,
          years: [1962],
          formats: ["Single"],
          tracks: [],
        }}
      />,
    );

    expect(screen.getByText("該当する曲はありません。")).toBeInTheDocument();
  });

  it("パンくずの Songs とカテゴリで年と format を外せる", () => {
    render(
      <TrackListView
        filters={{ ...filters, year: "1963", format: "Single", q: "love" }}
        list={{
          total: 2,
          page: 1,
          pageSize: 50,
          years: [1962, 1963],
          formats: ["Single", "Album"],
          tracks: [],
        }}
      />,
    );

    const crumb = screen.getByRole("navigation", { name: "パンくず" });
    expect(within(crumb).getByRole("link", { name: "Songs" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(
      within(crumb).getByRole("link", { name: "Beatles" }),
    ).toHaveAttribute("href", "/category/beatles");
    const condition =
      "発売年：1963年、収録形式：シングル、フリーワード：「love」";
    expect(within(crumb).getByText(condition)).toBeInTheDocument();
    expect(screen.getByText(/^2曲中/)).toHaveTextContent("2曲中 1–2件");
    expect(screen.getByRole("link", { name: "1963" })).toHaveAttribute(
      "href",
      "/category/beatles?format=Single&q=love",
    );
    expect(screen.getByRole("link", { name: "シングル" })).toHaveAttribute(
      "href",
      "/category/beatles?year=1963&q=love",
    );
  });

  it("2ページ以上あるときは番号を出し、1ページ目は page を付けない", () => {
    render(
      <TrackListView
        filters={{ ...filters, page: 2 }}
        list={{
          total: 120,
          page: 2,
          pageSize: 50,
          years: [1962],
          formats: ["Single"],
          tracks: [],
        }}
      />,
    );

    expect(screen.getAllByRole("link", { name: "1" })[0]).toHaveAttribute(
      "href",
      "/category/beatles",
    );
    expect(screen.getAllByRole("link", { name: "2" })[0]).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getAllByRole("link", { name: "3" })[0]).toHaveAttribute(
      "href",
      "/category/beatles?page=3",
    );
  });

  it("作品名は表示し、厳しく絞って0件でもパンくずの条件は残す", () => {
    render(
      <TrackListView
        release={{ title: "Please Please Me", format: "Album" }}
        filters={{
          ...filters,
          catalogCode: "BE-A-01",
          person: "Nobody",
        }}
        list={{
          total: 0,
          page: 1,
          pageSize: 50,
          years: [1963],
          formats: ["Album"],
          tracks: [],
        }}
      />,
    );

    const condition = "収録作品：Please Please Me（アルバム）、人物：Nobody";
    expect(
      within(screen.getByRole("navigation", { name: "パンくず" })).getByText(
        condition,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/^0曲中/)).toHaveTextContent("0曲中 0–0件");
    expect(screen.queryByText(/BE-A-01/)).not.toBeInTheDocument();
    expect(screen.getByText("該当する曲はありません。")).toBeInTheDocument();
  });

  it("項目とクレジットの絞り込みを表示し、年・format・ページのリンクで保持する", () => {
    render(
      <TrackListView
        release={{ title: "Please Please Me", format: "Album" }}
        filters={{
          ...filters,
          catalogCode: "BE-A-01",
          artist: "The Beatles",
          original: "Carl Perkins",
          person: "John Lennon",
          roleGroup: "performance",
          page: 2,
        }}
        list={{
          total: 60,
          page: 2,
          pageSize: 50,
          years: [1962],
          formats: ["Single"],
          tracks: [],
        }}
      />,
    );

    const crumb = screen.getByRole("navigation", { name: "パンくず" });
    const condition =
      "収録作品：Please Please Me（アルバム）、アーティスト：The Beatles、オリジナル：Carl Perkins、人物：John Lennon、役割：演奏";
    expect(within(crumb).getByText(condition)).toBeInTheDocument();
    expect(screen.getByText(/^60曲中/)).toHaveTextContent("60曲中 51–60件");
    const itemQuery =
      "catalogCode=BE-A-01&artist=The+Beatles&original=Carl+Perkins&roleGroup=performance";
    expect(screen.getByRole("link", { name: "1962" })).toHaveAttribute(
      "href",
      `/category/beatles?year=1962&person=John+Lennon&${itemQuery}`,
    );
    expect(screen.getByRole("link", { name: "シングル" })).toHaveAttribute(
      "href",
      `/category/beatles?format=Single&person=John+Lennon&${itemQuery}`,
    );
    expect(screen.getAllByRole("link", { name: "1" })[0]).toHaveAttribute(
      "href",
      `/category/beatles?person=John+Lennon&${itemQuery}`,
    );
  });
});
