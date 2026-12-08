import React from "react";
import { render, screen, within } from "@testing-library/react";
import { TrackListView } from "./TrackListView";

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
  it("曲名から曲詳細へ進む", () => {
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

  it("パンくずの Home とカテゴリで年と format を外せる", () => {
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
    expect(within(crumb).getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/songs",
    );
    expect(
      within(crumb).getByRole("link", { name: "Beatles" }),
    ).toHaveAttribute("href", "/songs?category=beatles");
    expect(
      within(crumb).getByText("year: 1963, format: Single, search: love"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "1963" })).toHaveAttribute(
      "href",
      "/songs?category=beatles&format=Single&q=love",
    );
    expect(screen.getByRole("link", { name: "Single" })).toHaveAttribute(
      "href",
      "/songs?category=beatles&year=1963&q=love",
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
      "/songs?category=beatles",
    );
    expect(screen.getAllByRole("link", { name: "2" })[0]).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getAllByRole("link", { name: "3" })[0]).toHaveAttribute(
      "href",
      "/songs?category=beatles&page=3",
    );
  });
});
