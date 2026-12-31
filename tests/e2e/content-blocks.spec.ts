import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

import { visualDirectory } from "./visual-helpers";

test("a visitor sees every kind of block", async ({ page }) => {
  const response = await page.goto("/en/blocks/");
  expect(response?.status()).toBe(200);

  await expect(page.locator(".callout-block").getByRole("heading", { name: "Before you start" })).toBeVisible();
  await expect(page.locator(".steps-block li")).toHaveCount(2);
  await expect(page.locator(".steps-block li").nth(1)).toContainText("One command starts all three applications.");
  await expect(page.getByRole("columnheader", { name: "Pro" })).toBeVisible();
  await expect(page.getByRole("row", { name: /Users/ }).getByRole("cell")).toHaveText(["1", "Unlimited"]);
  await expect(page.locator(".answer-block")).toContainText("Yes, the starter is free to use.");

  const image = page.getByRole("img", { name: "A chart of visits" });
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(640);
});

test("the site passes on only images and only for clean addresses", async ({ request }) => {
  const image = await request.get("/media/translation-blocks-en/asset-chart");
  expect(image.status()).toBe(200);
  expect(image.headers()["content-security-policy"]).toContain("default-src 'none'");
  expect((await request.get("/media/translation-blocks-en/other")).status()).toBe(404);
  expect((await request.get("/media/a.b/asset-chart")).status()).toBe(404);
});

for (const width of [375, 1440]) {
  for (const theme of ["light", "dark"] as const) {
    test(`blocks fit at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/en/blocks/", { waitUntil: "networkidle" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const image = page.locator(".image-block img");
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete)).toBe(true);
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: resolve(await visualDirectory("site"), `blocks-${width}-${theme}.png`), fullPage: true, animations: "disabled" });
    });
  }
}
