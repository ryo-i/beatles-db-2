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

  it("画像を figure で出し、細い境界線を付ける", () => {
    const { container } = render(
      <AboutArticle
        markdown={
          "# このアプリについて\n\n![With the Beatles 風のイラスト](/with-the-beatles.jpg)"
        }
      />,
    );

    const image = screen.getByRole("img", {
      name: "With the Beatles 風のイラスト",
    });
    expect(image).toHaveAttribute("src", "/with-the-beatles.jpg");
    expect(image.closest("figure")).not.toBeNull();
    expect(image).toHaveClass("border", "border-stone-300");
    expect(container.querySelector("p > figure")).toBeNull();
  });
});
