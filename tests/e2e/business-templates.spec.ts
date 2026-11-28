import { expect, test } from "@playwright/test";

const templates = ["shop", "estate", "restaurant", "services"] as const;

test("template index lists every business template and is not indexed", async ({ page }) => {
  const response = await page.goto("/en/templates/");
  expect(response?.status()).toBe(200);
  expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  await expect(page.locator(".template-card")).toHaveCount(templates.length);
});

for (const id of templates) {
  for (const locale of ["en", "th"] as const) {
    test(`${id} template renders in ${locale} without overflow`, async ({ page }) => {
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(`/${locale}/templates/${id}/`);
        expect(response?.status()).toBe(200);
        expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.locator("h1")).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${id} ${locale} ${width}`).toBeLessThanOrEqual(width);
      }
    });
  }
}

test("templates open in their own look, a known style replaces it and an unknown one is ignored", async ({ page }) => {
  await page.goto("/en/templates/shop/");
  await expect(page.locator("html")).toHaveAttribute("data-template-brand", "shop");
  await page.goto("/en/templates/shop/?style=console");
  await expect(page.locator("html")).toHaveAttribute("data-theme-preset", "console");
  await expect(page.locator("html")).not.toHaveAttribute("data-template-brand", /.*/);
  // Links inside the preview keep the chosen style.
  await expect(page.locator(".product-tile__link").first()).toHaveAttribute("href", /\?style=console$/);
  await page.goto("/en/templates/shop/?style=%3Cscript%3E");
  await expect(page.locator("html")).toHaveAttribute("data-template-brand", "shop");
});

test("sample photos load", async ({ page }) => {
  await page.goto("/en/templates/estate/");
  const hero = page.locator(".estate-hero__photo");
  await expect(hero).toBeVisible();
  expect(await hero.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
});

test("property search filters listings on the server", async ({ page }) => {
  await page.goto("/en/templates/estate/");
  const all = await page.locator(".listing").count();
  await page.getByRole("search").getByText("Rent", { exact: true }).click();
  await page.getByRole("search").getByRole("button").click();
  await expect(page).toHaveURL(/deal=rent/);
  const rentals = page.locator(".listing");
  expect(await rentals.count()).toBeGreaterThan(0);
  expect(await rentals.count()).toBeLessThan(all);
  const deals = await rentals.locator(".listing__deal").allTextContents();
  expect(new Set(deals)).toEqual(new Set(["For rent"]));
});

test("item pages render, and unknown items or templates 404", async ({ page, request }) => {
  expect((await page.goto("/en/templates/shop/stoneware-mug/"))?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("Stoneware mug");
  expect((await page.goto("/th/templates/estate/hua-hin-pool-villa/"))?.status()).toBe(200);
  expect((await request.get("/en/templates/shop/no-such-product/")).status()).toBe(404);
  expect((await request.get("/en/templates/restaurant/anything/")).status()).toBe(404);
  expect((await request.get("/en/templates/bakery/")).status()).toBe(404);
});

test("preview forms collect nothing and stay on the page", async ({ page }) => {
  await page.goto("/en/templates/restaurant/");
  const form = page.locator("form#reserve");
  // No field has a name, so even a script-free submit could not put personal data in a URL.
  expect(await form.locator("[name]").count()).toBe(0);
  await form.locator("input[type=date]").fill("2030-01-15");
  await form.locator("input[autocomplete=name]").fill("Test Guest");
  await form.locator("input[type=tel]").fill("0800000000");
  const before = page.url();
  await form.getByRole("button").click();
  await expect(form.locator(".form-note")).toHaveClass(/form-note--shown/);
  expect(page.url()).toBe(before);
});
