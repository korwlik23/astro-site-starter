import { describe, expect, it, vi } from "vitest";

import type { PublicResponse } from "../../src/api/client";
import { APIRequestError } from "../../src/api/errors";
import type { components } from "../../src/api/generated/public/schema";
import { PostCache } from "../../src/cms/post-cache";

type PublicContent = components["schemas"]["PublicContent"];
type PublicPostList = components["schemas"]["PublicPostListResponse"];

const list = (title: string): PublicResponse<PublicPostList> => ({
  status: 200,
  etag: `"${title}"`,
  value: {
    items: [
      {
        content_id: "c1",
        locale_id: "l1",
        path: "blog/hello",
        slug: "hello",
        title,
        translation_id: "t1",
        updated_at: "2026-11-30T00:00:00Z",
      },
    ],
  },
});

const post = (title: string): PublicResponse<PublicContent> => ({
  status: 200,
  value: { title, slug: "hello" } as PublicContent,
});

function client(
  overrides: Partial<{
    listPosts: (locale: string) => Promise<PublicResponse<PublicPostList>>;
    getPost: (
      locale: string,
      slug: string,
    ) => Promise<PublicResponse<PublicContent>>;
  }> = {},
) {
  return {
    listPosts: vi.fn(overrides.listPosts ?? (async () => list("v1"))),
    getPost: vi.fn(overrides.getPost ?? (async () => post("v1"))),
  };
}

describe("PostCache", () => {
  it("serves the blog list, RSS and sitemap from one API call per locale for the TTL", async () => {
    let now = 0;
    const api = client();
    const cache = new PostCache(api, { ttlMs: 60_000, now: () => now });

    await cache.list("th");
    now = 59_999;
    await expect(cache.list("TH")).resolves.toEqual(list("v1"));
    expect(api.listPosts).toHaveBeenCalledTimes(1);

    now = 60_000;
    await cache.list("th");
    expect(api.listPosts).toHaveBeenCalledTimes(2);
  });

  it("caches each article by locale and slug", async () => {
    const api = client({
      getPost: async (locale, slug) => post(`${locale}/${slug}`),
    });
    const cache = new PostCache(api, { ttlMs: 60_000 });

    await expect(cache.get("th", "a")).resolves.toEqual(post("th/a"));
    await expect(cache.get("en", "a")).resolves.toEqual(post("en/a"));
    await expect(cache.get("th", "a")).resolves.toEqual(post("th/a"));
    expect(api.getPost).toHaveBeenCalledTimes(2);
  });

  it("shares one in-flight request between concurrent pages", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const api = client({
      listPosts: async () => {
        await gate;
        return list("v1");
      },
    });
    const cache = new PostCache(api, { ttlMs: 60_000 });

    const pages = [cache.list("th"), cache.list("th"), cache.list("th")];
    release();
    await Promise.all(pages);
    expect(api.listPosts).toHaveBeenCalledTimes(1);
  });

  it("serves the last good copy when a refresh fails", async () => {
    let now = 0;
    let fail = false;
    const api = client({
      listPosts: async () => {
        if (fail) throw new APIRequestError("down", 503);
        return list("v1");
      },
    });
    const cache = new PostCache(api, { ttlMs: 1_000, now: () => now });

    await cache.list("th");
    fail = true;
    now = 5_000;
    await expect(cache.list("th")).resolves.toEqual(list("v1"));
  });

  it("drops an unpublished article instead of serving the old copy", async () => {
    let now = 0;
    let gone = false;
    const api = client({
      getPost: async () => {
        if (gone) throw new APIRequestError("not found", 404);
        return post("v1");
      },
    });
    const cache = new PostCache(api, { ttlMs: 1_000, now: () => now });

    await cache.get("th", "hello");
    gone = true;
    now = 5_000;
    await expect(cache.get("th", "hello")).rejects.toMatchObject({
      status: 404,
    });
    gone = false;
    await expect(cache.get("th", "hello")).resolves.toEqual(post("v1"));
    expect(api.getPost).toHaveBeenCalledTimes(3);
  });

  it("does not cache a response without a body", async () => {
    const api = client({ listPosts: async () => ({ status: 200 }) });
    const cache = new PostCache(api, { ttlMs: 60_000 });

    await cache.list("th");
    await cache.list("th");
    expect(api.listPosts).toHaveBeenCalledTimes(2);
  });

  it("rejects a non-positive TTL", () => {
    expect(() => new PostCache(client(), { ttlMs: 0 })).toThrow();
  });
});
