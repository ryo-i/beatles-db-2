import React from "react";
import { render, screen } from "@testing-library/react";
import { AboutArticle } from "./AboutArticle";

describe("AboutArticle", () => {
  it("見出しと外部リンクを出す", () => {
    render(
      <AboutArticle
        markdown={
          "# このアプリについて\n\n[リポジトリ](https://github.com/ryo-i/beatles-db)"
        }
      />,
    );

    expect(
      screen.getByRole("heading", { name: "このアプリについて" }),
    ).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "リポジトリ" });
    expect(link).toHaveAttribute("href", "https://github.com/ryo-i/beatles-db");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
