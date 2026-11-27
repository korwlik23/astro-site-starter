import { describe, expect, it } from "vitest";

import { bundledCatalog } from "../../src/i18n/load-catalog";
import { catalogCategories } from "../../src/i18n/catalog-schema";
import { buildHomeContent } from "../../src/views/home/home-content";

import enCommon from "../../src/locales/en/common.json";
import enForms from "../../src/locales/en/forms.json";
import enMarketing from "../../src/locales/en/marketing.json";
import enNavigation from "../../src/locales/en/navigation.json";

const english = { common: enCommon, forms: enForms, marketing: enMarketing, navigation: enNavigation };

describe("bundled catalogs", () => {
  it.each(["th"])("translate every English key for %s", async (locale) => {
    for (const category of catalogCategories) {
      const own = (await import(`../../src/locales/${locale}/${category}.json`)).default as Record<string, string>;
      const missing = Object.keys(english[category]).filter((key) => !(key in own));
      expect(missing, `${locale}/${category}`).toEqual([]);
    }
  });

  it.each(["en", "th"])("builds the full home content model for %s", (locale) => {
    const content = buildHomeContent(bundledCatalog(locale, "marketing"));
    expect(content.features.items).toHaveLength(6);
    expect(content.profiles.items.filter((item) => item.featured)).toHaveLength(1);
    expect(content.faq.items.map((item) => item.id)).toEqual(["language", "database", "theme"]);
  });
});
