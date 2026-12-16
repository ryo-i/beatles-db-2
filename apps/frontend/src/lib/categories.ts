export const categories = [
  { path: "", label: "All" },
  { path: "beatles", label: "Beatles" },
  { path: "john-yoko", label: "John & Yoko" },
  { path: "paul", label: "Paul McCartney" },
  { path: "george", label: "George Harrison" },
  { path: "ringo", label: "Ringo Starr" },
  { path: "tony-beatles", label: "Tony & Beatles" },
] as const;

export type CategoryPath = (typeof categories)[number]["path"];
