import { songListHead, songListQuery } from "./song-list-href";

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
    });
    expect(songListHead(undefined, query)).toEqual({
      title:
        "year: 1965, format: Album, search: love, person: John Lennon, role: vocal の楽曲一覧 | ビートルズDB",
      description:
        "year: 1965, format: Album, search: love, person: John Lennon, role: vocal の楽曲一覧です。",
    });
  });

  it("カテゴリと検索条件を両方入れる", () => {
    expect(songListHead("beatles", { year: "1965" })).toEqual({
      title: "Beatles（year: 1965）の楽曲一覧 | ビートルズDB",
      description: "Beatles（year: 1965）の楽曲一覧です。",
    });
  });
});
