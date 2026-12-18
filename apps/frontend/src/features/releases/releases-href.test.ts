import {
  releaseCatalogKind,
  releaseCatalogNumber,
  releasesHead,
  releasesQuery,
} from "./releases-href";

describe("releaseCatalogNumber", () => {
  it("カタログ末尾の番号を取り、先頭ゼロを外す", () => {
    expect(releaseCatalogNumber("BE-S-12")).toBe("12");
    expect(releaseCatalogNumber("BE-S-01")).toBe("1");
    expect(releaseCatalogNumber("BE-S-05G")).toBe("5G");
    expect(releaseCatalogNumber("TB-S-01")).toBe("1");
  });
});

describe("releaseCatalogKind", () => {
  it("カタログ中段の区分を返す", () => {
    expect(releaseCatalogKind("BE-A-01")).toBe("A");
    expect(releaseCatalogKind("BE-CA-01")).toBe("CA");
    expect(releaseCatalogKind("JY-LA-01")).toBe("LA");
    expect(releaseCatalogKind("BE-S-05G")).toBe("S");
  });
});

describe("releasesHead", () => {
  it("カテゴリがないときは作品一覧の題にする", () => {
    expect(releasesHead()).toEqual({
      title: "作品一覧 | ビートルズDB",
      description:
        "ビートルズ関連のアルバム・シングル・EPを発売日順に一覧します。",
    });
  });

  it("カテゴリがあるときはカテゴリ名を入れる", () => {
    expect(releasesHead("beatles")).toEqual({
      title: "Beatlesの作品一覧 | ビートルズDB",
      description: "Beatlesのアルバム・シングル・EPを発売日順に一覧します。",
    });
  });
});

describe("releasesQuery", () => {
  it("知らない形式は落とす", () => {
    expect(releasesQuery({ category: "beatles", format: "Cassette" })).toEqual({
      category: "beatles",
      format: undefined,
    });
  });
});
