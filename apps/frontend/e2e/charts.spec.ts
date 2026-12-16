import { test, expect } from "@playwright/test";

test("Charts を表示できる", async ({ page }) => {
  await page.route(
    (url) => url.pathname === "/tracks/stats",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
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
        }),
      });
    },
  );

  await page.goto("/charts");

  await expect(page).toHaveTitle("Charts | ビートルズDB");
  await expect(page.getByRole("heading", { name: "Charts" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "カテゴリ（リリース件数）" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "年と形式（リリース件数）" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "カバー率（曲数）" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "人物", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "作者" })).toBeVisible();
  await expect(
    page.getByText("項目のリンクでグラフを切り替えられます。"),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Charts" })).toHaveAttribute(
    "href",
    "/charts",
  );
  await expect(page.getByRole("navigation", { name: "カテゴリ" })).toBeVisible();
  const peopleNav = page.getByRole("navigation", { name: "人物の項目" });
  await expect(peopleNav.getByRole("link", { name: "作者" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(
    peopleNav.getByRole("link", { name: "リードボーカル" }),
  ).toHaveAttribute("href", "/charts?role=vocal");
});
