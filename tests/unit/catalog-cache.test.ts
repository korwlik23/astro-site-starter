import { describe, expect, it, vi } from "vitest";

import type { CatalogEntries } from "../../src/i18n/catalog-schema";
import { CatalogCache } from "../../src/i18n/catalog-cache";

const entries = (headline: string): CatalogEntries => ({ headline });

describe("CatalogCache", () => {
  it("reuses a catalog for the TTL instead of calling the API on every page", async () => {
    let now = 0;
    const fetcher = vi.fn(async () => entries("v1"));
    const cache = new CatalogCache(fetcher, { ttlMs: 60_000, now: () => now });

    await cache.get("th", "marketing");
    now = 59_999;
    await expect(cache.get("th", "marketing")).resolves.toEqual(entries("v1"));
    expect(fetcher).toHaveBeenCalledTimes(1);

    now = 60_000;
    await cache.get("th", "marketing");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("caches each locale and category separately", async () => {
    const fetcher = vi.fn(async (locale: string, category: string) =>
      entries(`${locale}/${category}`),
    );
    const cache = new CatalogCache(fetcher, { ttlMs: 60_000 });

    await expect(cache.get("th", "common")).resolves.toEqual(
      entries("th/common"),
    );
    await expect(cache.get("en", "common")).resolves.toEqual(
      entries("en/common"),
    );
    await expect(cache.get("th", "navigation")).resolves.toEqual(
      entries("th/navigation"),
    );
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("shares one in-flight request between concurrent pages", async () => {
    const fetcher = vi.fn(async () => entries("v1"));
    const cache = new CatalogCache(fetcher, { ttlMs: 60_000 });

    await Promise.all([
      cache.get("th", "common"),
      cache.get("th", "common"),
      cache.get("th", "common"),
    ]);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("serves the last good catalog when a refresh fails", async () => {
    let now = 0;
    const fetcher = vi
      .fn<(locale: string, category: string) => Promise<CatalogEntries>>()
      .mockResolvedValueOnce(entries("v1"))
      .mockRejectedValueOnce(new Error("API down"));
    const cache = new CatalogCache(fetcher, { ttlMs: 1_000, now: () => now });

    await cache.get("th", "common");
    now = 5_000;
    await expect(cache.get("th", "common")).resolves.toEqual(entries("v1"));
  });

  it("fails when there is no catalog to fall back to", async () => {
    const cache = new CatalogCache(
      async () => Promise.reject(new Error("API down")),
      { ttlMs: 1_000 },
    );
    await expect(cache.get("th", "common")).rejects.toThrow("API down");
  });
});
