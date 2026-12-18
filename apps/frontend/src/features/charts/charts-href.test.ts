import { chartsHead, chartsQuery } from "./charts-href";

describe("chartsHead", () => {
  it("カテゴリがないときはサイト全体のグラフにする", () => {
    expect(chartsHead()).toEqual({
      title: "グラフ | ビートルズDB",
      description:
        "ビートルズ関連リリースの年・形式・カテゴリ・カバー率・人物の件数をグラフで見られます。",
    });
  });

  it("カテゴリがあるときはカテゴリ名を入れる", () => {
    expect(chartsHead("beatles")).toEqual({
      title: "Beatlesのグラフ | ビートルズDB",
      description: "Beatlesのリリースとクレジット件数をグラフで見られます。",
    });
  });
});

describe("chartsQuery", () => {
  it("知らない人物項目は落とす", () => {
    expect(chartsQuery({ category: "beatles", role: "unknown" })).toEqual({
      category: "beatles",
      role: undefined,
    });
  });
});
