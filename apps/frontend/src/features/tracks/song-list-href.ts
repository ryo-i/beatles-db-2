export const songListPath = "/";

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
  let category = "";
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || String(value) === "") {
      continue;
    }
    if (key === "category") {
      category = String(value);
      continue;
    }
    params.set(key, String(value));
  }
  const path = category
    ? `/category/${encodeURIComponent(category)}`
    : songListPath;
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}
