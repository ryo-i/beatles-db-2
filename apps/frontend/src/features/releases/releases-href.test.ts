import { releaseCatalogKind, releaseCatalogNumber } from "./releases-href";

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
