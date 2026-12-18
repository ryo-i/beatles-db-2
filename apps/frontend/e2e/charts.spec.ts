import { test, expect } from "@playwright/test";
import { chartStats } from "./api-mocks";

test("Charts を表示できる", async ({ page }) => {
  await page.route(
    (url) => url.pathname === "/tracks/stats",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(chartStats),
      });
    },
  );

  await page.goto("/charts");

  await expect(page).toHaveTitle("グラフ | ビートルズDB");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "グラフ | ビートルズDB",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "ビートルズ関連リリースの年・形式・カテゴリ・カバー率・人物の件数をグラフで見られます。",
  );
  await expect(page.getByRole("heading", { name: "グラフ" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "カテゴリ（リリース件数）" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "年と形式（リリース件数）" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "カバー率（曲数）" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "人物", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "作者" })).toBeVisible();
  await expect(
    page.getByText("項目のリンクでグラフを切り替えられます。"),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Charts" })).toHaveAttribute(
    "href",
    "/charts",
  );
  await expect(
    page.getByRole("navigation", { name: "カテゴリ" }),
  ).toBeVisible();
  const peopleNav = page.getByRole("navigation", { name: "人物の項目" });
  await expect(peopleNav.getByRole("link", { name: "作者" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(
    peopleNav.getByRole("link", { name: "リードボーカル" }),
  ).toHaveAttribute("href", "/charts?role=vocal");
});
