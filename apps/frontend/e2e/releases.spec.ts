import { test, expect } from "@playwright/test";

test("作品一覧を表示できる", async ({ page }) => {
  await page.route(
    (url) => url.pathname === "/tracks/releases",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          releases: [
            {
              catalogCode: "BE-A-01",
              title: "Please Please Me",
              format: "Album",
              releaseDate: "1963-03-22",
              year: 1963,
              label: "Parlophone",
              country: "UK",
              category: "Beatles",
              path: "beatles",
              icon: "BE",
            },
            {
              catalogCode: "BE-S-01",
              title: "Love Me Do",
              format: "Single",
              releaseDate: "1962-10-05",
              year: 1962,
              label: "Parlophone",
              country: "UK",
              category: "Beatles",
              path: "beatles",
              icon: "BE",
            },
          ],
        }),
      });
    },
  );

  await page.goto("/releases");

  await expect(page).toHaveTitle("作品一覧 | ビートルズDB");
  await expect(page.getByRole("heading", { name: "作品一覧" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "アルバム" })).toBeVisible();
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
