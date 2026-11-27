import { loadSiteConfig } from "../../config/site";
import { requireAvailableLocale } from "../../i18n/availability";
import type { CatalogEntries } from "../../i18n/catalog-schema";
import type { LocaleDefinition, LocaleRegistry } from "../../i18n/locale-registry";
import { loadCatalog } from "../../i18n/load-catalog";
import { getSiteRuntime } from "../../runtime/site-runtime";
import type { ThemePresetId } from "../../themes/registry";

export class ThemeGalleryNotFoundError extends Error {
  constructor() {
    super("Theme gallery page not found");
  }
}

export interface GalleryPageData {
  siteUrl: string;
  locale: LocaleDefinition;
  registry: LocaleRegistry;
  common: CatalogEntries;
  navigation: CatalogEntries;
  marketing: CatalogEntries;
  activePreset: ThemePresetId;
}

/** Loads both gallery routes. The gallery 404s (ThemeGalleryNotFoundError) unless SITE_THEME_GALLERY=true. */
export async function loadGalleryPage(localeCode: string): Promise<GalleryPageData> {
  const config = loadSiteConfig();
  if (!config.server.themeGallery) throw new ThemeGalleryNotFoundError();
  const runtime = getSiteRuntime();
  const registry = await runtime.locales.get();
  const locale = requireAvailableLocale(registry, localeCode);
  const [common, navigation, marketing, activePreset] = await Promise.all([
    loadCatalog(runtime.api, locale.code, "common"),
    loadCatalog(runtime.api, locale.code, "navigation"),
    loadCatalog(runtime.api, locale.code, "marketing"),
    runtime.theme.get(),
  ]);
  return { siteUrl: config.public.siteUrl, locale, registry, common, navigation, marketing, activePreset };
}
