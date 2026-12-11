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

const siteName = "ビートルズDB";
const homeDescription =
  "ビートルズが結成から解散までにリリースした楽曲（1961〜1970年）のデータベース";

export function listQueryText(query: {
  year?: string;
  format?: string;
  q?: string;
  person?: string;
  role?: string;
}) {
  return [
    query.year ? `year: ${query.year}` : "",
    query.format ? `format: ${query.format}` : "",
    query.q ? `search: ${query.q}` : "",
    query.person ? `person: ${query.person}` : "",
    query.role ? `role: ${query.role}` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

export function songListQuery(
  params: Record<string, string | string[] | undefined>,
) {
  const one = (key: string) => {
    const value = params[key];
    const text = Array.isArray(value) ? value[0] : value;
    return text || undefined;
  };
  return {
    year: one("year"),
    format: one("format"),
    q: one("q"),
    person: one("person"),
    role: one("role"),
  };
}

export function songListHead(
  category?: string,
  query: {
    year?: string;
    format?: string;
    q?: string;
    person?: string;
    role?: string;
  } = {},
) {
  const categoryName = categories.find((item) => item.path === category)?.label;
  const named = Boolean(categoryName && categoryName !== "All");
  const queryText = listQueryText(query);

  if (!named && !queryText) {
    return { title: siteName, description: homeDescription };
  }
  if (!named && queryText) {
    return {
      title: `${queryText} の楽曲一覧 | ${siteName}`,
      description: `${queryText} の楽曲一覧です。`,
    };
  }
  if (named && !queryText) {
    return {
      title: `${categoryName}の楽曲一覧 | ${siteName}`,
      description: `${categoryName}の楽曲一覧です。`,
    };
  }
  return {
    title: `${categoryName}（${queryText}）の楽曲一覧 | ${siteName}`,
    description: `${categoryName}（${queryText}）の楽曲一覧です。`,
  };
}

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
