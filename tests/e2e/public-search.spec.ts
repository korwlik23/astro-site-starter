import { expect, test } from "@playwright/test";

test("a visitor finds a Thai article from the menu", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/th/", { waitUntil: "networkidle" });
  await page.locator(".desktop-navigation").getByRole("link", { name: "ค้นหา" }).click();
  await page.getByRole("searchbox").fill("รุ่นแรก");
  await page.getByRole("searchbox").press("Enter");
  await expect(page).toHaveURL(/\/th\/search\/\?q=/);
  await expect(page.getByRole("searchbox")).toHaveValue("รุ่นแรก");
  await page.getByRole("link", { name: "มีอะไรใหม่ในรุ่นแรก" }).click();
  await expect(page).toHaveURL(/\/th\/blog\/release-notes-0-1\/$/);
});

test("results stay out of search engines and never render a query as markup", async ({ page }) => {
  const response = await page.goto(`/en/search/?q=${encodeURIComponent('"><img src=x onerror=alert(1)>')}`);
  expect(response?.status()).toBe(200);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator("main img")).toHaveCount(0);
  await expect(page.locator(".empty-state")).toContainText("<img src=x");
});

test("moves between result pages", async ({ page }) => {
  await page.goto("/en/search/?q=many");
  await expect(page.locator(".post-list__item")).toHaveCount(10);
  await expect(page.getByRole("link", { name: "Previous" })).toHaveCount(0);
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.locator(".post-list__item")).toHaveCount(2);
  await expect(page.getByRole("link", { name: "Next" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Previous" })).toHaveAttribute("href", "/en/search/?q=many");
});

for (const [text, status, title] of [["a", 400, "Try a different search"], ["limited", 429, "Too many searches"], ["broken", 503, "Search is briefly unavailable"]] as const)
  test(`explains a search that answers ${status} and is not cached`, async ({ page }) => {
    const response = await page.goto(`/en/search/?q=${text}`);
    expect(response?.status()).toBe(status);
    expect(response?.headers()["cache-control"]).toBe("no-store");
    await expect(page.getByRole("alert")).toContainText(title);
    await expect(page.getByRole("searchbox")).toHaveValue(text);
  });

for (const width of [320, 1024])
  test(`fits every site style at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const preset of ["aurora", "editorial", "swiss", "brutal", "corporate", "midnight", "mosaic", "duo", "atlas", "console"]) {
      await page.goto(`/th/themes/${preset}/`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), preset).toBeLessThanOrEqual(width);
      if (width === 1024) await expect(page.locator(".desktop-navigation a").last(), preset).toBeInViewport({ ratio: 1 });
    }
    await page.goto("/th/search/?q=รุ่นแรก");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
