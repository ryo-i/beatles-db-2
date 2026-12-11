import { test, expect } from "@playwright/test";

test("トップページは曲一覧へ移る", async ({ page }) => {
  await page.route(
    (url) => url.pathname === "/tracks",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          total: 0,
          page: 1,
          pageSize: 50,
          years: [],
          formats: [],
          tracks: [],
        }),
      });
    },
  );

  await page.goto("/");

  await expect(page).toHaveURL(/\/$/);
  await expect(page).toHaveTitle("ビートルズDB");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "ビートルズDB",
  );
  await expect(page.getByRole("heading", { name: "楽曲一覧" })).toBeVisible();
  await expect(page.getByText("該当する曲はありません。")).toBeVisible();
});
