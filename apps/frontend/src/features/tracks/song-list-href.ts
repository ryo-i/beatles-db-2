import type { TrackReleaseSummary } from "./types/track";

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

export type SongListQuery = {
  year?: string;
  format?: string;
  catalogCode?: string;
  artist?: string;
  original?: string;
  q?: string;
  person?: string;
  role?: string;
  roleGroup?: string;
};

const roleGroupLabels = {
  performance: "演奏",
  artwork: "アートワーク",
};

export type RoleGroup = keyof typeof roleGroupLabels;

const roleLabels = new Map([
  ["songwriter", "作者"],
  ["vocal", "リードボーカル"],
  ["producer", "プロデューサー"],
  ["engineer", "エンジニア"],
  ["film director", "ディレクター（映画）"],
  ["mv director", "ディレクター（MV）"],
]);

export function formatLabel(format: string) {
  if (format === "Album") return "アルバム";
  if (format === "Single") return "シングル";
  return format;
}

function roleGroupLabel(group: string) {
  return group === "performance" || group === "artwork"
    ? roleGroupLabels[group]
    : group;
}

export function listQueryText(
  query: SongListQuery,
  release?: TrackReleaseSummary,
) {
  const role = query.role ? (roleLabels.get(query.role) ?? query.role) : "";
  const group = query.roleGroup ? roleGroupLabel(query.roleGroup) : "";
  const credit = group && role ? `${group}（${role}）` : group || role;

  return [
    query.year ? `発売年：${query.year}年` : "",
    query.format ? `収録形式：${formatLabel(query.format)}` : "",
    query.catalogCode
      ? release
        ? `収録作品：${release.title}（${formatLabel(release.format)}）`
        : "収録作品で絞り込み"
      : "",
    query.artist ? `アーティスト：${query.artist}` : "",
    query.original ? `オリジナル：${query.original}` : "",
    query.q ? `フリーワード：「${query.q}」` : "",
    query.person ? `人物：${query.person}` : "",
    credit ? `役割：${credit}` : "",
  ]
    .filter(Boolean)
    .join("、");
}

export function songListQuery(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
): SongListQuery {
  const one = (key: string) => {
    const value =
      params instanceof URLSearchParams ? params.get(key) : params[key];
    const text = Array.isArray(value) ? value[0] : value;
    return text || undefined;
  };
  return {
    year: one("year"),
    format: one("format"),
    catalogCode: one("catalogCode")?.trim() || undefined,
    artist: one("artist"),
    original: one("original"),
    q: one("q"),
    person: one("person"),
    role: one("role"),
    roleGroup: one("roleGroup"),
  };
}

export function songListHead(
  category?: string,
  query: SongListQuery = {},
  release?: TrackReleaseSummary,
) {
  const categoryName = categories.find((item) => item.path === category)?.label;
  const named = Boolean(categoryName && categoryName !== "All");
  const queryText = listQueryText(query, release);

  if (!named && !queryText) {
    return { title: siteName, description: homeDescription };
  }
  if (!named && queryText) {
    return {
      title: `${queryText}の楽曲一覧 | ${siteName}`,
      description: `${queryText}の楽曲一覧です。`,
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
