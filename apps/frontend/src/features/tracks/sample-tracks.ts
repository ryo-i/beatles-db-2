import type { TrackDetail } from "./types/track";

export const coverTrack: TrackDetail = {
  id: 1,
  title: "My Bonnie",
  artist: "Tony Sheridan and The Beat Brothers",
  originals: [{ name: "traditional" }],
  songwriters: [],
  vocals: [],
  performers: [
    {
      person: { id: 954, name: "John Lennon" },
      roles: ["rhythm guitar", "backing vocals"],
    },
    {
      person: { id: 1038, name: "Paul McCartney" },
      roles: ["bass", "backing vocals"],
    },
  ],
  producers: [
    { person: { id: 807, name: "Bert Kaempfert" }, billing: "primary" },
  ],
  engineers: [{ person: { id: 973, name: "Karl Hinze" }, billing: "primary" }],
  artwork: [],
  filmDirectors: [],
  mvDirectors: [],
  release: {
    catalogCode: "TB-S-01",
    title: "My Bonnie",
    format: "Single",
    releaseDate: "1961-10-23",
    year: 1961,
    label: "Polydor",
    country: "GER",
    category: "Tony & Beatles",
    icon: "T&B",
    path: "tony-beatles",
  },
  disc: 1,
  side: "A",
  number: 1,
  remarks: "シングルのA面 / アルバムにも収録 / ",
  source: "https://en.wikipedia.org/wiki/My_Bonnie",
};

export const beatlesTrack: TrackDetail = {
  id: 10,
  title: "Love Me Do",
  artist: "The Beatles",
  originals: [{ name: "The Beatles" }],
  songwriters: [
    { person: { id: 1, name: "Lennon-McCartney" }, billing: "primary" },
  ],
  vocals: [
    { person: { id: 2, name: "Paul McCartney" }, billing: "primary" },
    { person: { id: 3, name: "John Lennon" }, billing: "secondary" },
  ],
  performers: [
    {
      person: { id: 3, name: "John Lennon" },
      roles: ["vocals", "harmonica"],
    },
  ],
  producers: [{ person: { id: 4, name: "George Martin" }, billing: "primary" }],
  engineers: [],
  artwork: [
    { person: { id: 5, name: "Robert Freeman" }, roles: ["photography"] },
  ],
  filmDirectors: [],
  mvDirectors: [],
  release: {
    catalogCode: "BE-S-01",
    title: "Love Me Do",
    format: "Single",
    releaseDate: "1962-10-05",
    year: 1962,
    label: "Parlophone",
    country: "UK",
    category: "Beatles",
    icon: "BE",
    path: "beatles",
  },
  disc: 1,
  side: "A",
  number: 1,
  remarks: "",
  source: null,
};
