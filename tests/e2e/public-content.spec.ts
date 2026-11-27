import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

import {
  auditVisualPage,
  visualDirectory,
  writeSiteAuditResults,
  type VisualAudit,
} from "./visual-helpers";

const contentPath = "/en/guides/platform/";
const contentAudits: VisualAudit[] = [];

test.afterAll(async () => {
  await writeSiteAuditResults("content", contentAudits);
});

test("CMS pilot renders long text inside the shared localized shell", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const response = await page.goto(contentPath, { waitUntil: "networkidle" });

  expect(response?.status()).toBe(200);
  await expect(page.locator("main#main")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Platform guide" })).toBeVisible();
  await expect(page.locator(".breadcrumbs")).toContainText("Home");
  await expect(page.locator(".text-block")).toContainText("deterministic publishing workflow");
  // At 320px the language switcher lives in the menu panel.
  await page.locator(".mobile-navigation summary").click();
  await expect(page.getByRole("link", { name: "TH", exact: true })).toHaveAttribute(
    "href",
    "/th/guides/platform/",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "http://127.0.0.1:14322/en/guides/platform/",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("public response contract preserves cache, ETag, and exact 304 semantics", async ({ request }) => {
  const first = await request.get(contentPath);
  expect(first.status()).toBe(200);
  expect(first.headers()["cache-control"]).toBe("public, max-age=60, stale-while-revalidate=120");
  expect(first.headers().etag).toBe('"content-v2"');

  const conditional = await request.get(contentPath, {
    headers: { "if-none-match": '"content-v2"' },
  });
  expect(conditional.status()).toBe(304);
  expect(conditional.headers().etag).toBe('"content-v2"');
});

test("captures the CMS visual approval matrix", async ({ page }) => {
  test.setTimeout(180_000);
  const output = await visualDirectory("site");
  const locales = [
    { code: "en", direction: "ltr", title: "Platform guide" },
    { code: "th", direction: "ltr", title: "คู่มือแพลตฟอร์ม" },
    { code: "ar", direction: "rtl", title: "دليل المنصة" },
  ] as const;
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const locale of locales) {
        const path = `/${locale.code}/guides/platform/`;
        const response = await page.goto(path, { waitUntil: "networkidle" });
        expect(response?.status()).toBe(200);
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        await expect(page.locator("html")).toHaveAttribute(
          "lang",
          locale.code,
        );
        await expect(page.locator("html")).toHaveAttribute(
          "dir",
          locale.direction,
        );
        await expect(
          page.getByRole("heading", { name: locale.title }),
        ).toBeVisible();
        const artifactName = `cms-${width}-${theme}-${locale.code}-${locale.direction}.png`;
        const audit = await auditVisualPage(
          page,
          {
            surface: "cms",
            viewport: width,
            theme,
            locale: locale.code,
            direction: locale.direction,
            artifact: `site/${artifactName}`,
          },
          "header nav a, header summary",
        );
        contentAudits.push(audit);
        await page.evaluate(() =>
          (document.activeElement as HTMLElement | null)?.blur(),
        );
        await page.screenshot({
          path: resolve(output, artifactName),
          fullPage: true,
          animations: "disabled",
          caret: "hide",
          scale: "css",
        });
      }
    }
  }

  const failures = contentAudits.flatMap(
    ({ artifact, failures: rowFailures }) =>
      rowFailures.map((failure) => `${artifact}: ${failure}`),
  );
  expect(failures, failures.join("\n")).toEqual([]);
});
