import { PublicAPIClient } from "../api/client";
import { retryOnConnectionError } from "../api/retrying-fetch";
import { forwardVisitorAddress } from "../api/visitor-forwarding";
import { SiteServerAPIClient } from "../api/server-client";
import { CatalogCache } from "../i18n/catalog-cache";
import { loadCatalog } from "../i18n/load-catalog";
import { LocaleRegistryCache } from "../cms/cache/locale-cache";
import { PublicContentLoader } from "../cms/content-loader";
import { PostCache } from "../cms/post-cache";
import { ModuleAvailability } from "../cms/module-availability";
import { loadSiteConfig } from "../config/site";
import { FlagSource } from "../flags/flag-source";
import { ThemeSource } from "../themes/theme-source";

export interface SiteRuntime {
  api: SiteServerAPIClient;
  publicApi: PublicAPIClient;
  locales: LocaleRegistryCache;
  catalogs: CatalogCache;
  content: PublicContentLoader;
  posts: PostCache;
  search: ModuleAvailability;
  analytics: ModuleAvailability;
  /** Public feature flags: `await getSiteRuntime().flags.isOn("new-home")`. */
  flags: FlagSource;
  theme: ThemeSource;
}

let runtime: SiteRuntime | undefined;

export function getSiteRuntime(): SiteRuntime {
  if (runtime) return runtime;
  const config = loadSiteConfig();
  // API อยู่ใน network ภายใน — ตอน API rolling deploy ตัวใหม่อาจยังไม่รับ connection (ดู retrying-fetch)
  const request = retryOnConnectionError(forwardVisitorAddress(fetch));
  const api = new SiteServerAPIClient(config.server.apiBaseUrl, request);
  const publicApi = new PublicAPIClient(config.server.apiBaseUrl, request);
  runtime = {
    api,
    publicApi,
    locales: new LocaleRegistryCache(() => api.listLocales(), { ttlMs: 60_000 }),
    catalogs: new CatalogCache((locale, category) => loadCatalog(api, locale, category), { ttlMs: 60_000 }),
    content: new PublicContentLoader(publicApi, {
      ttlMs: 60_000,
      staleIfErrorMs: 120_000,
      siteKey: config.public.siteUrl,
    }),
    posts: new PostCache(publicApi, { ttlMs: 60_000 }),
    search: new ModuleAvailability((locale) => publicApi.searchAvailable(locale), { ttlMs: 60_000 }),
    analytics: new ModuleAvailability(() => publicApi.analyticsAvailable(), { ttlMs: 60_000 }),
    flags: new FlagSource(() => publicApi.listFlags(), { ttlMs: 60_000 }),
    theme: new ThemeSource(
      async () => (await api.getSiteSettings()).theme,
      config.public.theme,
      { ttlMs: 60_000 },
    ),
  };
  return runtime;
}
