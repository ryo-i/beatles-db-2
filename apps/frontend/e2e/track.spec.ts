import { test, expect } from "@playwright/test";

test("曲詳細を表示し、演奏クレジットから曲一覧へ絞り込む", async ({ page }) => {
  await page.route("**/tracks/count", (route) =>
    route.fulfill({ json: { total: 1 } }),
  );
  await page.route(
    (url) => url.pathname === "/tracks",
    (route) =>
      route.fulfill({
        json: {
          total: 0,
          page: 1,
          pageSize: 50,
          years: [],
          formats: [],
          tracks: [],
        },
      }),
  );
  await page.route("**/tracks/1", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 1,
        title: "テストの曲",
        artist: "The Beatles",
        originals: [{ name: "traditional" }],
        songwriters: [],
        vocals: [],
        performers: [
          {
            person: { id: 3, name: "John Lennon" },
            roles: ["rhythm guitar"],
          },
        ],
        producers: [],
        engineers: [],
        artwork: [],
        filmDirectors: [],
        mvDirectors: [],
        release: {
          catalogCode: "TB-S-01",
          title: "My Bonnie",
          format: "Single",
          releaseDate: "1961-10-23",
          year: 1961,
          label: "Polydor",
          country: "GER",
          category: "Tony & Beatles",
          icon: "T&B",
          path: "tony-beatles",
        },
        disc: 1,
        side: "A",
        number: 1,
        remarks: "一行目 / 二行目",
        source: null,
      }),
    });
  });

  await page.goto("/track/1");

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
