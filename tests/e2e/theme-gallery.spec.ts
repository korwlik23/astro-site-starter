import { expect, test } from "@playwright/test";

const presets = [
  "aurora",
  "editorial",
  "swiss",
  "brutal",
  "corporate",
  "midnight",
  "mosaic",
  "duo",
  "atlas",
  "console",
] as const;

test("theme gallery lists every preset and stays out of search indexes", async ({ page }) => {
  const response = await page.goto("/en/themes/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  await expect(page.locator(".theme-card")).toHaveCount(presets.length);
  for (const preset of presets) {
    await expect(page.locator(`.theme-card__sample[data-theme-preset="${preset}"]`)).toHaveCount(1);
  }
});

test("unknown theme preview returns 404", async ({ request }) => {
  expect((await request.get("/en/themes/neon/")).status()).toBe(404);
});

for (const preset of presets) {
  test(`${preset} preview applies the preset and keeps a visible focus ring on every action`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/en/themes/${preset}/`, { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme-preset", preset);
    // Navigation and calls to action link to these anchors, whatever the skeleton.
    for (const anchor of ["#features", "#architecture", "#faq"]) {
      await expect(page.locator(anchor), `${preset} ${anchor}`).toHaveCount(1);
    }
    await expect(page.locator("h1"), `${preset} has one h1`).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${preset} overflow`).toBeLessThanOrEqual(1440);

    const actions = page.locator("main .action");
    const count = await actions.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      const action = actions.nth(index);
      await action.focus();
      // Re-enter by keyboard so the browser applies :focus-visible.
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const state = await action.evaluate((element) => ({
        focusVisible: element.matches(":focus-visible"),
        boxShadow: getComputedStyle(element).boxShadow,
      }));
      expect(state.focusVisible, `${preset} action ${index}`).toBe(true);
      // Read immediately: the ring must not animate in from transparent or be replaced by a variant shadow.
      expect(state.boxShadow, `${preset} action ${index}`).toMatch(/ 0px 0px 0px 3px/);
    }
  });
}
