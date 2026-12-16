import { categories } from "@/lib/categories";

export const chartsPath = "/charts";

export const peopleRoles = [
  { value: "songwriter", label: "作者" },
  { value: "vocal", label: "リードボーカル" },
  { value: "performance", label: "演奏" },
  { value: "producer", label: "プロデューサー" },
  { value: "engineer", label: "エンジニア" },
  { value: "artwork", label: "アートワーク" },
  { value: "film director", label: "ディレクター（映画）" },
  { value: "mv director", label: "ディレクター（MV）" },
] as const;

export type ChartsQuery = {
  category?: string;
  role?: string;
};

export function chartsHref(query: ChartsQuery = {}) {
  const params = new URLSearchParams();
  if (query.category) {
    params.set("category", query.category);
  }
  if (query.role && query.role !== "songwriter") {
    params.set("role", query.role);
  }
  const text = params.toString();
  return text ? `${chartsPath}?${text}` : chartsPath;
}

export function chartsQuery(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
): ChartsQuery {
  const one = (key: string) => {
    const value =
      params instanceof URLSearchParams ? params.get(key) : params[key];
    const text = Array.isArray(value) ? value[0] : value;
    return text || undefined;
  };
  const role = one("role");
  const allowed = peopleRoles.some((item) => item.value === role);
  return {
    category: one("category"),
    role: allowed ? role : undefined,
  };
}

export function chartsHead(category?: string) {
  const categoryName = categories.find((item) => item.path === category)?.label;
  const named = Boolean(categoryName && categoryName !== "All");
  if (!named) {
    return {
      title: "Charts | ビートルズDB",
      description:
        "ビートルズ関連リリースの年・形式・カテゴリ・カバー率・人物の件数をグラフで見られます。",
    };
  }
  return {
    title: `${categoryName}の Charts | ビートルズDB`,
    description: `${categoryName}のリリースとクレジット件数をグラフで見られます。`,
  };
}

export function peopleRoleLabel(role: string) {
  return peopleRoles.find((item) => item.value === role)?.label ?? role;
}
