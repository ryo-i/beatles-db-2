import { test, expect } from "@playwright/test";

test("曲一覧をカテゴリで絞り込んで曲詳細へ進める", async ({ page }) => {
  await page.route("**/tracks?**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        total: 1,
        page: 1,
        pageSize: 50,
        years: [1962],
        formats: ["Single"],
        tracks: [
          {
            id: 3,
            title: "Love Me Do",
            artist: "The Beatles",
            number: 1,
            release: {
              title: "Love Me Do",
              format: "Single",
              year: 1962,
              catalogCode: "BE-S-01",
              icon: "BE",
              path: "beatles",
              category: "Beatles",
            },
          },
        ],
      }),
    });
  });

  await page.goto("/category/beatles");

  await expect(page).toHaveURL(/\/category\/beatles$/);
  await expect(page).toHaveTitle("Beatlesの楽曲一覧 | ビートルズDB");
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    "content",
    "Beatlesの楽曲一覧です。",
  );
  await expect(page.getByRole("heading", { name: "Beatles" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "1 Love Me Do" }),
  ).toHaveAttribute("href", "/track/3");
});

test("カテゴリのクエリはパスへ移る", async ({ page }) => {
  await page.route("**/tracks?**", async (route) => {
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
  });

  await page.goto("/?category=beatles&year=1962");

  await expect(page).toHaveURL(/\/category\/beatles\?year=1962$/);
  await expect(page).toHaveTitle(
    "Beatles（year: 1962）の楽曲一覧 | ビートルズDB",
  );
  await expect(page.getByRole("heading", { name: "Beatles" })).toBeVisible();
});

test("知らないカテゴリと /songs は見つからない", async ({ page }) => {
  const unknown = await page.goto("/category/nope");
  expect(unknown?.status()).toBe(404);

  const songs = await page.goto("/songs");
  expect(songs?.status()).toBe(404);
});
