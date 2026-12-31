import { expect, test, type Page } from "@playwright/test";

/** Collects the page views the browser sends. */
async function watchViews(page: Page): Promise<string[]> {
  const views: string[] = [];
  page.on("request", (request) => { if (request.url().endsWith("/stats/view")) views.push(request.postData() ?? ""); });
  return views;
}

test("counts nothing before consent, and every page after it", async ({ page }) => {
  const views = await watchViews(page);
  await page.goto("/th/", { waitUntil: "networkidle" });
  const banner = page.getByRole("region", { name: "ขอนับจำนวนการเข้าชม" });
  await expect(banner).toBeVisible();
  expect(views).toEqual([]);

  const answer = page.waitForResponse("**/stats/view");
  await banner.getByRole("button", { name: "ยินยอม", exact: true }).click();
  expect((await answer).status()).toBe(204);
  await expect(banner).toBeHidden();
  await page.goto("/th/blog/", { waitUntil: "networkidle" });
  await expect(banner).toBeHidden();
  expect(views.map((view) => JSON.parse(view))).toEqual([{ consent: "granted", path: "/th/" }, { consent: "granted", path: "/th/blog/" }]);
});

test("a no is remembered and can be changed from the footer", async ({ page }) => {
  const views = await watchViews(page);
  await page.goto("/en/", { waitUntil: "networkidle" });
  const banner = page.getByRole("region", { name: "May we count page views?" });
  await banner.getByRole("button", { name: "Decline" }).click();
  await page.reload({ waitUntil: "networkidle" });
  await expect(banner).toBeHidden();
  expect(views).toEqual([]);

  await page.getByRole("button", { name: "Statistics choice" }).click();
  await expect(banner.getByRole("button", { name: "Decline" })).toBeFocused();
  await banner.getByRole("button", { name: "Allow" }).click();
  await expect.poll(() => views.length).toBe(1);
});

test("pages that are not part of the site do not ask", async ({ page }) => {
  await page.goto("/en/themes/", { waitUntil: "networkidle" });
  await expect(page.locator("[data-consent]")).toHaveCount(0);
});

for (const width of [320, 1280])
  test(`the banner fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/th/", { waitUntil: "networkidle" });
    const box = await page.locator("[data-consent]").boundingBox();
    expect(box?.x).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(700);
    if (process.env.REVIEW_DIR) await page.screenshot({ path: `${process.env.REVIEW_DIR}/consent-${width}.png` });
  });
