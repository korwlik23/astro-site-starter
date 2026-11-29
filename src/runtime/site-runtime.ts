import { PublicAPIClient } from "../api/client";
import { retryOnConnectionError } from "../api/retrying-fetch";
import { SiteServerAPIClient } from "../api/server-client";
import { LocaleRegistryCache } from "../cms/cache/locale-cache";
import { PublicContentLoader } from "../cms/content-loader";
import { loadSiteConfig } from "../config/site";
import { ThemeSource } from "../themes/theme-source";

export interface SiteRuntime {
  api: SiteServerAPIClient;
  publicApi: PublicAPIClient;
  locales: LocaleRegistryCache;
  content: PublicContentLoader;
  theme: ThemeSource;
}

let runtime: SiteRuntime | undefined;

export function getSiteRuntime(): SiteRuntime {
  if (runtime) return runtime;
  const config = loadSiteConfig();
  // API อยู่ใน network ภายใน — ตอน API rolling deploy ตัวใหม่อาจยังไม่รับ connection (ดู retrying-fetch)
  const request = retryOnConnectionError(fetch);
  const api = new SiteServerAPIClient(config.server.apiBaseUrl, request);
  const publicApi = new PublicAPIClient(config.server.apiBaseUrl, request);
  runtime = {
    api,
    publicApi,
    locales: new LocaleRegistryCache(() => api.listLocales(), { ttlMs: 60_000 }),
    content: new PublicContentLoader(publicApi, {
      ttlMs: 60_000,
      staleIfErrorMs: 120_000,
      siteKey: config.public.siteUrl,
    }),
    theme: new ThemeSource(
      async () => (await api.getSiteSettings()).theme,
      config.public.theme,
      { ttlMs: 60_000 },
    ),
  };
  return runtime;
}
