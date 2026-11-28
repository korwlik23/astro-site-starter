import { expect, test } from "@playwright/test";

test("blog index lists published posts inside the site shell", async ({ page }) => {
  const response = await page.goto("/en/blog/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  await expect(page.locator("header").first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Latest articles" })).toBeVisible();
  const titles = page.locator(".post-list__title a");
  await expect(titles).toHaveCount(2);
  await expect(titles.first()).toHaveAttribute("href", "/en/blog/release-notes-0-1/");
  await expect(page.locator(".post-list__date").first()).toHaveText("November 20, 2026");
});

test("blog index speaks Thai", async ({ page }) => {
  await page.goto("/th/blog/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "บทความล่าสุด" })).toBeVisible();
  await expect(page.locator(".post-list__title a")).toHaveCount(1);
});

test("an article links back to the blog through breadcrumbs and its footer", async ({ page }) => {
  const response = await page.goto("/en/blog/release-notes-0-1/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "What shipped in the first release" })).toBeVisible();
  await expect(page.locator(".breadcrumbs a")).toHaveText(["Home", "Blog"]);
  await expect(page.locator(".content-meta time")).toHaveAttribute("datetime", "2026-11-20T09:00:00Z");
  await page.locator(".content-article__footer a").click();
  await expect(page).toHaveURL(/\/en\/blog\/$/);
});

test("docs pages show the CMS docs menu and mark the current page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const response = await page.goto("/en/docs/deploy/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  const sidebar = page.getByRole("navigation", { name: "Docs" });
  // The content_key item has no public path, so only the two path items appear.
  await expect(sidebar.getByRole("link")).toHaveText(["Getting started", "Deploy"]);
  await expect(sidebar.getByRole("link", { name: "Deploy" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".breadcrumbs a").nth(1)).toHaveAttribute("href", "/en/docs/getting-started/");
});

for (const path of ["/en/blog/no-such-post/", "/en/docs/no-such-page/", "/zz/", "/th/nothing-here/"]) {
  test(`unknown ${path} returns a localized 404 page`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(404);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", "noindex, nofollow");
    const thai = path.startsWith("/th/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(thai ? "ไม่พบหน้าที่คุณต้องการ" : "We couldn't find that page");
    await expect(page.getByRole("link", { name: thai ? "กลับหน้าแรก" : "Back to home" })).toHaveAttribute("href", thai ? "/th/" : "/en/");
  });
}

test("an unknown locale gets the status page, not plain text", async ({ request }) => {
  const response = await request.get("/xx/blog/");
  expect(response.status()).toBe(404);
  expect(response.headers()["content-type"]).toContain("text/html");
  await expect(response.text()).resolves.toContain("status-page");
});
