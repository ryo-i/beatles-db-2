import { test, expect } from "@playwright/test";

test("カテゴリ一覧から作品を絞り込み、検索窓からは横断検索できる", async ({
  page,
}) => {
  await page.route(
    (url) => url.pathname === "/tracks/release",
    async (route) => {
      await route.fulfill({
        json: { title: "Love Me Do", format: "Single" },
      });
    },
  );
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

  const releaseRequest = page.waitForRequest(
    (request) => new URL(request.url()).pathname === "/tracks",
  );
  await page.getByRole("link", { name: "Love Me Do", exact: true }).click();
  const releaseQuery = new URL((await releaseRequest).url()).searchParams;
  expect(releaseQuery.get("category")).toBe("beatles");
  expect(releaseQuery.get("catalogCode")).toBe("BE-S-01");
  expect(releaseQuery.has("q")).toBe(false);
  await expect(
    page
      .getByRole("navigation", { name: "パンくず" })
      .getByText("収録作品：Love Me Do（シングル）"),
  ).toBeVisible();
  await expect(page).toHaveTitle(
    "Beatles（収録作品：Love Me Do（シングル））の楽曲一覧 | ビートルズDB",
  );
  await expect(page.getByText(/BE-S-01/)).toHaveCount(0);

  await page
    .getByRole("searchbox", { name: "フリーワード" })
    .fill("Love Me Do");
  const keywordRequest = page.waitForRequest(
    (request) => new URL(request.url()).pathname === "/tracks",
  );
  await page.getByRole("button", { name: "検索" }).click();
  const keywordQuery = new URL((await keywordRequest).url()).searchParams;
  expect(keywordQuery.get("q")).toBe("Love Me Do");
  expect(keywordQuery.has("catalogCode")).toBe(false);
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
    "Beatles（発売年：1962年）の楽曲一覧 | ビートルズDB",
  );
  await expect(page.getByRole("heading", { name: "Beatles" })).toBeVisible();
});

test("知らないカタログ番号は見つからない。ある作品を厳しく絞るとパンくずだけ残る", async ({
  page,
}) => {
  const unknown = await page.goto("/?catalogCode=NOT-A-RELEASE");
  expect(unknown?.status()).toBe(404);

  await page.route(
    (url) => url.pathname === "/tracks/release",
    async (route) => {
      await route.fulfill({
        json: { title: "Please Please Me", format: "Album" },
      });
    },
  );
  await page.route("**/tracks?**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        total: 0,
        page: 1,
        pageSize: 50,
        years: [1963],
        formats: ["Album"],
        tracks: [],
      }),
    });
  });

  await page.goto("/?catalogCode=BE-A-01&person=Nobody");
  await expect(page).toHaveTitle(
    "収録作品：Please Please Me（アルバム）、人物：Nobodyの楽曲一覧 | ビートルズDB",
  );
  await expect(
    page
      .getByRole("navigation", { name: "パンくず" })
      .getByText("収録作品：Please Please Me（アルバム）、人物：Nobody"),
  ).toBeVisible();
  await expect(page.getByText("該当する曲はありません。")).toBeVisible();
});

test("知らないカテゴリと /songs は見つからない", async ({ page }) => {
  const unknown = await page.goto("/category/nope");
  expect(unknown?.status()).toBe(404);

  const songs = await page.goto("/songs");
  expect(songs?.status()).toBe(404);
});
