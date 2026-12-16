import { test, expect } from "@playwright/test";

test("About を表示できる", async ({ page }) => {
  await page.goto("/about");

  await expect(page).toHaveTitle("このアプリについて | ビートルズDB");
  await expect(
    page.getByRole("heading", { name: "このアプリについて" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "作者について" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Charts", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Charts" })).toHaveAttribute(
    "href",
    "/charts",
  );
  await expect(page.getByRole("link", { name: "About" })).toHaveAttribute(
    "href",
    "/about",
  );
  await expect(page.locator("article").getByRole("img")).toHaveCount(0);
});
