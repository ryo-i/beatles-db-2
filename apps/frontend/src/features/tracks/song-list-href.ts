export const songListPath = "/songs";

export const categories = [
  { path: "", label: "All" },
  { path: "beatles", label: "Beatles" },
  { path: "john-yoko", label: "John & Yoko" },
  { path: "paul", label: "Paul McCartney" },
  { path: "george", label: "George Harrison" },
  { path: "ringo", label: "Ringo Starr" },
  { path: "tony-beatles", label: "Tony & Beatles" },
] as const;

export function songListHref(
  query: Record<string, string | number | undefined>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && String(value) !== "") {
      params.set(key, String(value));
    }
  }
  const text = params.toString();
  return text ? `${songListPath}?${text}` : songListPath;
}
