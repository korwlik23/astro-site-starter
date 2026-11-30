import type { PublicAPIClient, PublicResponse } from "../api/client";
import { APIRequestError } from "../api/errors";
import type { components } from "../api/generated/public/schema";

type PublicContent = components["schemas"]["PublicContent"];
type PublicPostList = components["schemas"]["PublicPostListResponse"];

export interface PostCacheOptions {
  ttlMs: number;
  now?: () => number;
}

interface Entry<T> {
  response: PublicResponse<T>;
  expiresAt: number;
}

/**
 * Keeps published posts (the blog list, RSS and sitemap share one list per locale; each article per slug)
 * for a short TTL, so a page view does not cost an API call (the API rate-limits per client).
 * Concurrent pages share one in-flight request. A failed refresh serves the last good copy, except
 * a 404: the post was unpublished, so the copy is dropped and the 404 passes through.
 */
export class PostCache {
  private readonly lists = new Map<string, Entry<PublicPostList>>();
  private readonly posts = new Map<string, Entry<PublicContent>>();
  private readonly refreshes = new Map<
    string,
    Promise<PublicResponse<unknown>>
  >();
  private readonly now: () => number;

  constructor(
    private readonly client: Pick<PublicAPIClient, "listPosts" | "getPost">,
    private readonly options: PostCacheOptions,
  ) {
    if (!Number.isFinite(options.ttlMs) || options.ttlMs <= 0)
      throw new Error("Post cache TTL must be positive");
    this.now = options.now ?? Date.now;
  }

  list(locale: string): Promise<PublicResponse<PublicPostList>> {
    const key = locale.trim().toLowerCase();
    return this.cached(this.lists, `list|${key}`, key, () =>
      this.client.listPosts(locale),
    );
  }

  get(locale: string, slug: string): Promise<PublicResponse<PublicContent>> {
    const key = `${locale.trim().toLowerCase()}|${slug.trim()}`;
    return this.cached(this.posts, `post|${key}`, key, () =>
      this.client.getPost(locale, slug),
    );
  }

  private async cached<T>(
    entries: Map<string, Entry<T>>,
    refreshKey: string,
    key: string,
    load: () => Promise<PublicResponse<T>>,
  ): Promise<PublicResponse<T>> {
    const current = entries.get(key);
    if (current && this.now() < current.expiresAt) return current.response;

    let refresh = this.refreshes.get(refreshKey) as
      Promise<PublicResponse<T>> | undefined;
    if (refresh === undefined) {
      refresh = this.reload(entries, key, load);
      this.refreshes.set(refreshKey, refresh);
    }
    try {
      return await refresh;
    } catch (error) {
      if (error instanceof APIRequestError && error.status === 404) {
        entries.delete(key);
        throw error;
      }
      if (current) return current.response;
      throw error;
    } finally {
      this.refreshes.delete(refreshKey);
    }
  }

  private async reload<T>(
    entries: Map<string, Entry<T>>,
    key: string,
    load: () => Promise<PublicResponse<T>>,
  ): Promise<PublicResponse<T>> {
    const response = await load();
    // A response without a body is not cached; the page decides how to report it.
    if (response.value !== undefined)
      entries.set(key, {
        response,
        expiresAt: this.now() + this.options.ttlMs,
      });
    return response;
  }
}
