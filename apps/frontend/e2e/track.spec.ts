import { test, expect } from "@playwright/test";
import { emptyTrackList, trackCount, trackDetail } from "./api-mocks";

test("曲詳細を表示し、演奏クレジットから曲一覧へ絞り込む", async ({ page }) => {
  await page.route("**/tracks/count", (route) =>
    route.fulfill({ json: trackCount }),
  );
  await page.route(
    (url) => url.pathname === "/tracks",
    (route) => route.fulfill({ json: emptyTrackList }),
  );
  await page.route("**/tracks/1", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(trackDetail),
    });
  });

  await page.goto("/track/1");

  await expect(page).toHaveTitle("テストの曲 | ビートルズDB");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "テストの曲 | ビートルズDB",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "The Beatlesの楽曲「テストの曲」の詳細情報です。",
  );
  await expect(page.getByRole("heading", { name: "テストの曲" })).toBeVisible();
  await expect(page.getByText("traditional")).toBeVisible();
  await expect(page.getByText("John Lennon: rhythm guitar")).toBeVisible();
  await expect(page.getByText("一行目")).toBeVisible();
  await expect(page.getByRole("link", { name: "Songs" }).first()).toBeVisible();

  const listRequest = page.waitForRequest(
    (request) => new URL(request.url()).pathname === "/tracks",
  );
  await page.getByRole("link", { name: "John Lennon" }).click();
  const query = new URL((await listRequest).url()).searchParams;
  expect(query.get("person")).toBe("John Lennon");
  expect(query.get("roleGroup")).toBe("performance");
  expect(query.has("role")).toBe(false);
  await expect(
    page
      .getByRole("navigation", { name: "パンくず" })
      .getByText("人物：John Lennon、役割：演奏"),
  ).toBeVisible();
});
