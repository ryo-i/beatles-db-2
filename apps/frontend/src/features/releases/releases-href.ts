import { categories } from "@/lib/categories";

export const releasesPath = "/releases";

export const releaseFormats = [
  { value: "Album", label: "アルバム" },
  { value: "Single", label: "シングル" },
  { value: "EP", label: "EP" },
] as const;

export type ReleaseFormat = (typeof releaseFormats)[number]["value"];

export type ReleasesQuery = {
  category?: string;
  format?: ReleaseFormat;
};

export function releaseFormatLabel(format: string) {
  return releaseFormats.find((item) => item.value === format)?.label ?? format;
}

/** カタログ番号の末尾（BE-S-12 → 12、BE-S-05G → 5G） */
export function releaseCatalogNumber(catalogCode: string) {
  const suffix = catalogCode.split("-").at(-1) ?? catalogCode;
  return suffix.replace(/^0+(?=\d)/, "") || "0";
}

/** カタログ中段（BE-A-01 → A、BE-CA-01 → CA、JY-LA-01 → LA） */
export function releaseCatalogKind(catalogCode: string) {
  const kind = catalogCode.split("-")[1];
  if (
    kind === "A" ||
    kind === "CA" ||
    kind === "LA" ||
    kind === "S" ||
    kind === "E"
  ) {
    return kind;
  }
  return "other";
}

/** アルバム形式内の区分（切り替えはせず節だけ分ける） */
export const albumCatalogSections = [
  { kind: "A", label: "アルバム（スタジオ）" },
  { kind: "CA", label: "アルバム（編集盤）" },
  { kind: "LA", label: "アルバム（ライブ）" },
] as const;

export function songsByCatalogHref(catalogCode: string) {
  return `/?catalogCode=${encodeURIComponent(catalogCode)}`;
}

export function songsByYearHref(year: number) {
  return `/?year=${year}`;
}

export function releasesHref(query: ReleasesQuery = {}) {
  const params = new URLSearchParams();
  if (query.category) {
    params.set("category", query.category);
  }
  if (query.format && query.format !== "Album") {
    params.set("format", query.format);
  }
  const text = params.toString();
  return text ? `${releasesPath}?${text}` : releasesPath;
}

export function releasesQuery(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
): ReleasesQuery {
  const one = (key: string) => {
    const value =
      params instanceof URLSearchParams ? params.get(key) : params[key];
    const text = Array.isArray(value) ? value[0] : value;
    return text || undefined;
  };
  const format = one("format");
  const allowed = releaseFormats.some((item) => item.value === format);
  return {
    category: one("category"),
    format: allowed ? (format as ReleaseFormat) : undefined,
  };
}

export function releasesHead(category?: string) {
  const categoryName = categories.find((item) => item.path === category)?.label;
  const named = Boolean(categoryName && categoryName !== "All");
  if (!named) {
    return {
      title: "作品一覧 | ビートルズDB",
      description:
        "ビートルズ関連のアルバム・シングル・EPを発売日順に一覧します。",
    };
  }
  return {
    title: `${categoryName}の作品一覧 | ビートルズDB`,
    description: `${categoryName}のアルバム・シングル・EPを発売日順に一覧します。`,
  };
}
