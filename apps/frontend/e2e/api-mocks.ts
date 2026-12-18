import type { components } from "../src/lib/openapi";
import trackDetailJson from "./track-detail.json";

export const emptyTrackList: components["schemas"]["TrackList"] = {
  total: 0,
  page: 1,
  pageSize: 50,
  years: [],
  formats: [],
  tracks: [],
};

export const beatlesLoveMeDoList: components["schemas"]["TrackList"] = {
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
      release: {
        title: "Love Me Do",
        format: "Single",
        year: 1962,
        catalogCode: "BE-S-01",
        icon: "BE",
        path: "beatles",
        category: "Beatles",
      },
    },
  ],
};

export const emptyAlbumList: components["schemas"]["TrackList"] = {
  total: 0,
  page: 1,
  pageSize: 50,
  years: [1963],
  formats: ["Album"],
  tracks: [],
};

export const loveMeDoRelease: components["schemas"]["TrackReleaseSummary"] = {
  title: "Love Me Do",
  format: "Single",
};

export const pleasePleaseMeAlbum: components["schemas"]["TrackReleaseSummary"] =
  {
    title: "Please Please Me",
    format: "Album",
  };

export const trackCount: components["schemas"]["TrackCount"] = { total: 1 };

export const trackDetail: components["schemas"]["TrackDetail"] =
  trackDetailJson as components["schemas"]["TrackDetail"];

export const chartStats: components["schemas"]["TrackStatsResponseDto"] = {
  years: [
    { year: 1963, Album: 2, Single: 4, EP: 0 },
    { year: 1969, Album: 7, Single: 5, EP: 0 },
  ],
  categories: [
    { path: "beatles", category: "Beatles", count: 39 },
    { path: "john-yoko", category: "John & Yoko", count: 10 },
  ],
  covers: { self: 320, cover: 50 },
  peopleByRole: [
    {
      role: "songwriter",
      people: [
        { name: "John Lennon", count: 100 },
        { name: "その他", count: 20 },
      ],
    },
    {
      role: "vocal",
      people: [{ name: "Paul McCartney", count: 80 }],
    },
    { role: "performance", people: [] },
    { role: "producer", people: [] },
    { role: "engineer", people: [] },
    { role: "artwork", people: [] },
    { role: "film director", people: [] },
    { role: "mv director", people: [] },
  ],
};

export const releaseList: components["schemas"]["ReleaseList"] = {
  releases: [
    {
      catalogCode: "BE-A-01",
      title: "Please Please Me",
      format: "Album",
      releaseDate: "1963-03-22",
      year: 1963,
      label: "Parlophone",
      country: "UK",
      category: "Beatles",
      path: "beatles",
      icon: "BE",
    },
    {
      catalogCode: "BE-S-01",
      title: "Love Me Do",
      format: "Single",
      releaseDate: "1962-10-05",
      year: 1962,
      label: "Parlophone",
      country: "UK",
      category: "Beatles",
      path: "beatles",
      icon: "BE",
    },
  ],
};

export const releaseSummaries: Record<
  string,
  components["schemas"]["TrackReleaseSummary"]
> = {
  "BE-S-01": loveMeDoRelease,
  "BE-A-01": pleasePleaseMeAlbum,
  "BE-S-02": { title: "Please Please Me", format: "Single" },
};
