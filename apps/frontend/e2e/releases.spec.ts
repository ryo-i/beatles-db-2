import { test, expect } from "@playwright/test";
import { releaseList } from "./api-mocks";

test("作品一覧を表示できる", async ({ page }) => {
  await page.route(
    (url) => url.pathname === "/tracks/releases",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(releaseList),
      });
    },
  );

  await page.goto("/releases");

  await expect(page).toHaveTitle("作品一覧 | ビートルズDB");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "作品一覧 | ビートルズDB",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "ビートルズ関連のアルバム・シングル・EPを発売日順に一覧します。",
  );
  await expect(page.getByRole("heading", { name: "作品一覧" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "アルバム（スタジオ）" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Please Please Me/ }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Love Me Do/ })).toHaveCount(0);

  await page
    .getByRole("navigation", { name: "形式" })
    .getByRole("link", {
      name: "シングル",
    })
    .click();

  await expect(page).toHaveURL(/format=Single/);
  await expect(page.getByRole("heading", { name: "シングル" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Love Me Do/ })).toHaveAttribute(
    "href",
    "/?catalogCode=BE-S-01",
  );
  await expect(page.getByText("レーベル：Parlophone（UK）")).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "パンくず" })
      .getByRole("link", { name: "Releases" }),
  ).toHaveAttribute("href", "/releases");
  await expect(
    page.getByRole("navigation", { name: "カテゴリ" }),
  ).toBeVisible();
});
