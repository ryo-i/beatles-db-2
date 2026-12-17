import { listQueryText, songListHead, songListQuery } from "./song-list-href";

const homeDescription =
  "ビートルズが結成から解散までにリリースした楽曲（1961〜1970年）のデータベース";

describe("songListHead", () => {
  it("絞り込みがない Home はサイト名だけにする", () => {
    expect(songListHead()).toEqual({
      title: "ビートルズDB",
      description: homeDescription,
    });
  });

  it("カテゴリだけならカテゴリ名を入れる", () => {
    expect(songListHead("beatles")).toEqual({
      title: "Beatlesの楽曲一覧 | ビートルズDB",
      description: "Beatlesの楽曲一覧です。",
    });
  });

  it("検索条件はパンくずと同じ並びにし、ページ番号は入れない", () => {
    const query = songListQuery({
      year: "1965",
      format: "Album",
      q: "love",
      person: "John Lennon",
      role: "vocal",
      page: "2",
    });

    expect(query).toEqual({
      year: "1965",
      format: "Album",
      q: "love",
      person: "John Lennon",
      role: "vocal",
      roleGroup: undefined,
      sort: undefined,
    });
    expect(songListHead(undefined, query)).toEqual({
      title:
        "発売年：1965年、収録形式：アルバム、フリーワード：「love」、人物：John Lennon、役割：リードボーカルの楽曲一覧 | ビートルズDB",
      description:
        "発売年：1965年、収録形式：アルバム、フリーワード：「love」、人物：John Lennon、役割：リードボーカルの楽曲一覧です。",
    });
  });

  it("URL のクレジット区分もメタデータでは役割として表示する", () => {
    const query = songListQuery({
      person: "Robert Freeman",
      roleGroup: "artwork",
    });

    expect(songListHead(undefined, query)).toEqual({
      title:
        "人物：Robert Freeman、役割：アートワークの楽曲一覧 | ビートルズDB",
      description: "人物：Robert Freeman、役割：アートワークの楽曲一覧です。",
    });
  });

  it("作品・アーティスト・オリジナルの絞り込みをメタデータに入れる", () => {
    const query = songListQuery(
      new URLSearchParams(
        "catalogCode=BE-A-01&artist=The+Beatles&original=Carl+Perkins",
      ),
    );
    const release = { title: "Please Please Me", format: "Album" as const };
    const condition =
      "収録作品：Please Please Me（アルバム）、アーティスト：The Beatles、オリジナル：Carl Perkins";
    expect(songListHead("beatles", query, release)).toEqual({
      title: `Beatles（${condition}）の楽曲一覧 | ビートルズDB`,
      description: `Beatles（${condition}）の楽曲一覧です。`,
    });
  });

  it("作品名が取得できなくても識別用の番号を表示しない", () => {
    expect(listQueryText({ catalogCode: "BE-A-01" })).toBe("収録作品で絞り込み");
  });

  it("sort はクエリに残すが title / パンくず文には入れない", () => {
    const query = songListQuery({ sort: "title", year: "1965", page: "2" });
    expect(query).toEqual({
      year: "1965",
      format: undefined,
      catalogCode: undefined,
      artist: undefined,
      original: undefined,
      q: undefined,
      person: undefined,
      role: undefined,
      roleGroup: undefined,
      sort: "title",
    });
    expect(listQueryText(query)).toBe("発売年：1965年");
    expect(songListHead("beatles", query).title).toBe(
      "Beatles（発売年：1965年）の楽曲一覧 | ビートルズDB",
    );
  });

  it("カテゴリと検索条件を両方入れる", () => {
    expect(songListHead("beatles", { year: "1965" })).toEqual({
      title: "Beatles（発売年：1965年）の楽曲一覧 | ビートルズDB",
      description: "Beatles（発売年：1965年）の楽曲一覧です。",
    });
  });

  it("区分と個別の役割が両方ある場合は、元の表記を括弧に入れる", () => {
    expect(
      listQueryText({ role: "rhythm guitar", roleGroup: "performance" }),
    ).toBe("役割：演奏（rhythm guitar）");
  });
});
