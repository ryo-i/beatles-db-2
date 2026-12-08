import React from "react";
import { render, screen } from "@testing-library/react";
import Track from "./Track";
import { TrackView } from "./TrackView";
import { useTrack } from "../hooks/useTrack";
import { beatlesTrack, coverTrack } from "../sample-tracks";
import { vi } from "vitest";

vi.mock("../hooks/useTrack", () => ({
  useTrack: vi.fn(),
}));

const mockedUseTrack = vi.mocked(useTrack);

describe("Track", () => {
  it("読み込み中のメッセージを表示する", () => {
    mockedUseTrack.mockReturnValue({
      track: null,
      loading: true,
      error: null,
    });

    render(<Track id="1" />);

    expect(screen.getByText("曲データを読み込み中です...")).toBeInTheDocument();
  });

  it("取得失敗のメッセージを表示する", () => {
    mockedUseTrack.mockReturnValue({
      track: null,
      loading: false,
      error: "error",
    });

    render(<Track id="1" />);

    expect(
      screen.getByText("曲データの取得に失敗しました。"),
    ).toBeInTheDocument();
  });

  it("曲がないときのメッセージを表示する", () => {
    mockedUseTrack.mockReturnValue({
      track: null,
      loading: false,
      error: "missing",
    });

    render(<Track id="999" />);

    expect(screen.getByText("曲が見つかりません。")).toBeInTheDocument();
  });

  it("曲の見出しを表示する", () => {
    mockedUseTrack.mockReturnValue({
      track: coverTrack,
      loading: false,
      error: null,
    });

    render(<Track id="1" />);

    expect(
      screen.getByRole("heading", { name: "My Bonnie" }),
    ).toBeInTheDocument();
  });
});

describe("TrackView", () => {
  it("カバー曲はオリジナルと備考と出典を出し、空の作者は出さない", () => {
    render(<TrackView track={coverTrack} />);

    expect(screen.getByText("traditional")).toBeInTheDocument();
    expect(screen.getByText("シングルのA面")).toBeInTheDocument();
    expect(screen.getByText("アルバムにも収録")).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "https://en.wikipedia.org/wiki/My_Bonnie",
      }),
    ).toHaveAttribute("href", "https://en.wikipedia.org/wiki/My_Bonnie");
    expect(screen.queryByText("作者：")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /前の曲/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /次の曲/ })).toHaveAttribute(
      "href",
      "/track/2",
    );
    expect(
      screen.getByRole("link", { name: "Tony & Beatles" }),
    ).toHaveAttribute("href", "/songs?category=tony-beatles");
    expect(screen.getByRole("link", { name: "John Lennon" })).toHaveAttribute(
      "href",
      "/songs?person=John+Lennon",
    );
    expect(
      screen.getByText(/rhythm guitar, backing vocals/),
    ).toBeInTheDocument();
  });

  it("アーティストと同じオリジナルは隠す。secondary は括弧にする", () => {
    render(<TrackView track={beatlesTrack} />);

    expect(screen.queryByText("オリジナル：")).not.toBeInTheDocument();
    expect(screen.queryByText("出典：")).not.toBeInTheDocument();
    expect(screen.queryByText("備考：")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Paul McCartney" }),
    ).toHaveAttribute("href", "/songs?person=Paul+McCartney&role=vocal");
    expect(
      screen.getByRole("link", { name: "（John Lennon）" }),
    ).toHaveAttribute("href", "/songs?person=John+Lennon&role=vocal");
    expect(screen.getByText(/vocals, harmonica/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Robert Freeman" }),
    ).toHaveAttribute("href", "/songs?person=Robert+Freeman");
    expect(screen.getByRole("link", { name: /前の曲/ })).toHaveAttribute(
      "href",
      "/track/9",
    );
  });

  it("最後の曲では次の曲を押せない", () => {
    render(<TrackView track={{ ...beatlesTrack, id: 370 }} total={370} />);

    expect(
      screen.queryByRole("link", { name: /次の曲/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/次の曲/)).toBeInTheDocument();
  });
});
