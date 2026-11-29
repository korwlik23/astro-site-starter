import type { CatalogCategory, CatalogEntries } from "./catalog-schema";

export interface CatalogCacheOptions {
  ttlMs: number;
  now?: () => number;
}

type FetchCatalog = (
  locale: string,
  category: CatalogCategory,
) => Promise<CatalogEntries>;

/**
 * Keeps merged translation catalogs per locale/category for a short TTL, so a page view does not
 * cost one API call per catalog (the API rate-limits per client). Concurrent pages share one
 * in-flight refresh, and a failed refresh serves the last good catalog.
 */
export class CatalogCache {
  private readonly entries = new Map<
    string,
    { catalog: CatalogEntries; expiresAt: number }
  >();
  private readonly refreshes = new Map<string, Promise<CatalogEntries>>();
  private readonly now: () => number;

  constructor(
    private readonly fetchCatalog: FetchCatalog,
    private readonly options: CatalogCacheOptions,
  ) {
    if (!Number.isFinite(options.ttlMs) || options.ttlMs <= 0) {
      throw new Error("Catalog TTL must be positive");
    }
    this.now = options.now ?? Date.now;
  }

  async get(
    locale: string,
    category: CatalogCategory,
  ): Promise<CatalogEntries> {
    const key = `${locale.toLowerCase()}|${category}`;
    const cached = this.entries.get(key);
    if (cached && this.now() < cached.expiresAt) return cached.catalog;

    let refresh = this.refreshes.get(key);
    if (refresh === undefined) {
      refresh = this.reload(key, locale, category);
      this.refreshes.set(key, refresh);
    }
    try {
      return await refresh;
    } catch (error) {
      if (cached) return cached.catalog;
      throw error;
    } finally {
      this.refreshes.delete(key);
    }
  }

  private async reload(
    key: string,
    locale: string,
    category: CatalogCategory,
  ): Promise<CatalogEntries> {
    const catalog = await this.fetchCatalog(locale, category);
    this.entries.set(key, {
      catalog,
      expiresAt: this.now() + this.options.ttlMs,
    });
    return catalog;
  }
}
