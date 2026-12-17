import React from "react";
import { render, screen, within } from "@testing-library/react";
import { ReleasesView } from "./ReleasesView";

describe("ReleasesView", () => {
  const releases = [
    {
      catalogCode: "BE-A-01",
      title: "Please Please Me",
      format: "Album" as const,
      releaseDate: "1963-03-22",
      year: 1963,
      label: "Parlophone",
      country: "UK",
      category: "Beatles",
      path: "beatles",
      icon: "BE",
    },
    {
      catalogCode: "BE-CA-01",
      title: "A Collection Of Beatles Oldies",
      format: "Album" as const,
      releaseDate: "1966-12-10",
      year: 1966,
      label: "Parlophone",
      country: "UK",
      category: "Beatles",
      path: "beatles",
      icon: "BE",
    },
    {
      catalogCode: "JY-LA-01",
      title: "Live Peace in Toronto 1969",
      format: "Album" as const,
      releaseDate: "1969-12-12",
      year: 1969,
      label: "Apple",
      country: "UK",
      category: "John & Yoko",
      path: "john-yoko",
      icon: "J&Y",
    },
    {
      catalogCode: "BE-S-01",
      title: "Love Me Do",
      format: "Single" as const,
      releaseDate: "1962-10-05",
      year: 1962,
      label: "Parlophone",
      country: "UK",
      category: "Beatles",
      path: "beatles",
      icon: "BE",
    },
  ];

  it("アルバムはスタジオ・編集盤・ライブに分け、形式リンクで切り替えられる", () => {
    const { rerender } = render(
      <ReleasesView filters={{}} releases={releases} />,
    );

    expect(
      screen.getByRole("heading", { name: "作品一覧" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "アルバム（スタジオ）" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "アルバム（編集盤）" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "アルバム（ライブ）" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "1 Please Please Me" }),
    ).toHaveAttribute("href", "/?catalogCode=BE-A-01");
    expect(
      screen.getByRole("link", {
        name: "1 A Collection Of Beatles Oldies",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "1 Live Peace in Toronto 1969" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Love Me Do/ })).toBeNull();

    const formatNav = screen.getByRole("navigation", { name: "形式" });
    expect(formatNav.querySelector('a[aria-current="page"]')).toHaveTextContent(
      "アルバム",
    );
    expect(screen.getByRole("link", { name: "シングル" })).toHaveAttribute(
      "href",
      "/releases?format=Single",
    );

    expect(screen.queryByRole("navigation", { name: "パンくず" })).toBeNull();

    rerender(
      <ReleasesView filters={{ format: "Single" }} releases={releases} />,
    );

    expect(
      screen.getByRole("heading", { name: "シングル" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Love Me Do/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "アルバム（スタジオ）" }),
    ).toBeNull();
    const crumb = screen.getByRole("navigation", { name: "パンくず" });
    expect(crumb).toHaveTextContent("Releases");
    expect(crumb).toHaveTextContent("シングル");
    expect(
      within(crumb).getByRole("link", { name: "Releases" }),
    ).toHaveAttribute("href", "/releases");

    rerender(
      <ReleasesView
        filters={{ category: "beatles", format: "Single" }}
        releases={releases}
      />,
    );
    const crumbWithCategory = screen.getByRole("navigation", {
      name: "パンくず",
    });
    expect(crumbWithCategory).toHaveTextContent("Beatles");
    expect(
      within(crumbWithCategory).getByRole("link", { name: "Beatles" }),
    ).toHaveAttribute("href", "/releases?category=beatles");
  });
});
