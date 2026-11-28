import { describe, expect, it } from "vitest";

import { estateAgents, estateListings, estimateMonthlyPayment } from "../../src/templates/estate/sample";
import { fill, formatBaht, templateLocale } from "../../src/templates/localized";
import { getTemplate, isTemplateId, listTemplates, resolveTemplateStyle, templateIds } from "../../src/templates/registry";
import * as restaurant from "../../src/templates/restaurant/sample";
import { templateHref } from "../../src/templates/routes";
import * as services from "../../src/templates/services/sample";
import * as shop from "../../src/templates/shop/sample";
import * as estate from "../../src/templates/estate/sample";
import { isThemePresetId } from "../../src/themes/registry";

/** Walks sample data and returns the path of every bilingual text that is missing a language. */
function missingTranslations(value: unknown, path = "$"): string[] {
  if (Array.isArray(value)) return value.flatMap((item, index) => missingTranslations(item, `${path}[${index}]`));
  if (value === null || typeof value !== "object") return [];
  const record = value as Record<string, unknown>;
  if ("en" in record && "th" in record) {
    return ["en", "th"].filter((key) => typeof record[key] !== "string" || (record[key] as string).trim() === "").map((key) => `${path}.${key}`);
  }
  return Object.entries(record).flatMap(([key, item]) => missingTranslations(item, `${path}.${key}`));
}

describe("business templates", () => {
  it("registers four templates whose default styles exist", () => {
    expect(listTemplates().map((template) => template.id)).toEqual([...templateIds]);
    for (const template of listTemplates()) expect(isThemePresetId(template.defaultStyle), template.id).toBe(true);
    expect(isTemplateId("shop")).toBe(true);
    expect(isTemplateId("__proto__")).toBe(false);
  });

  it("only accepts a known ?style= and otherwise keeps the template default", () => {
    const shopTemplate = getTemplate("shop");
    expect(resolveTemplateStyle(shopTemplate, "console")).toBe("console");
    expect(resolveTemplateStyle(shopTemplate, "<script>")).toBe(shopTemplate.defaultStyle);
    expect(resolveTemplateStyle(shopTemplate, null)).toBe(shopTemplate.defaultStyle);
  });

  it("keeps a non-default style and query values in template links", () => {
    expect(templateHref("en", "shop", getTemplate("shop").defaultStyle)).toBe("/en/templates/shop/");
    expect(templateHref("th", "estate", "midnight", undefined, { deal: "rent", type: undefined }))
      .toBe("/th/templates/estate/?style=midnight&deal=rent");
    expect(templateHref("en", "shop", "swiss", "stoneware-mug")).toBe("/en/templates/shop/stoneware-mug/?style=swiss");
  });

  it("ships every sample text in English and Thai", () => {
    expect([
      ...missingTranslations(shop, "shop"),
      ...missingTranslations(estate, "estate"),
      ...missingTranslations(restaurant, "restaurant"),
      ...missingTranslations(services, "services"),
      ...missingTranslations(listTemplates(), "registry"),
    ]).toEqual([]);
  });

  it("uses unique, URL-safe item slugs and valid agent references", () => {
    for (const slugs of [shop.shopProducts.map((item) => item.slug), estateListings.map((item) => item.slug)]) {
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
    for (const listing of estateListings) expect(estateAgents[listing.agent], listing.slug).toBeDefined();
  });

  it("formats prices and fills placeholders", () => {
    expect(templateLocale("th-TH")).toBe("th");
    expect(templateLocale("ar")).toBe("en");
    expect(formatBaht(1890, "en")).toBe("฿1,890");
    expect(fill("{n} homes match", { n: 3 })).toBe("3 homes match");
    expect(fill("{missing}", {})).toBe("{missing}");
  });

  it("estimates a 30-year loan at 6% on 90% of the price", () => {
    // 6% over 30 years costs 5.9955 a month per 1,000 borrowed: 9,000,000 -> 53,959.6.
    expect(estimateMonthlyPayment(10_000_000)).toBe(53_960);
  });
});
