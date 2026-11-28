import { loadSiteConfig } from "../../config/site";
import { requireAvailableLocale } from "../../i18n/availability";
import type { CatalogEntries } from "../../i18n/catalog-schema";
import type { LocaleDefinition, LocaleRegistry } from "../../i18n/locale-registry";
import { loadCatalog } from "../../i18n/load-catalog";
import { getSiteRuntime } from "../../runtime/site-runtime";
import { getTemplate, isTemplateId, resolveTemplateStyle, type TemplateDefinition } from "../../templates/registry";
import type { ThemePresetId } from "../../themes/registry";
import { ThemeGalleryNotFoundError } from "../themes/load-gallery-page";

export interface TemplatePageData {
  siteUrl: string;
  locale: LocaleDefinition;
  registry: LocaleRegistry;
  common: CatalogEntries;
  template: TemplateDefinition;
  style: ThemePresetId;
  query: URLSearchParams;
}

/**
 * Loads a business template preview. Previews share the theme gallery switch: they 404
 * (ThemeGalleryNotFoundError) unless SITE_THEME_GALLERY=true, and are never indexed.
 */
export async function loadTemplatePage(localeCode: string, templateId: string, url: URL): Promise<TemplatePageData> {
  const config = loadSiteConfig();
  if (!config.server.themeGallery || !isTemplateId(templateId)) throw new ThemeGalleryNotFoundError();
  const runtime = getSiteRuntime();
  const registry = await runtime.locales.get();
  const locale = requireAvailableLocale(registry, localeCode);
  const common = await loadCatalog(runtime.api, locale.code, "common");
  const template = getTemplate(templateId);
  return {
    siteUrl: config.public.siteUrl,
    locale,
    registry,
    common,
    template,
    style: resolveTemplateStyle(template, url.searchParams.get("style")),
    query: url.searchParams,
  };
}
