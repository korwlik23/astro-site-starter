import type { PublicAPIClient } from "../api/client";
import { APIRequestError } from "../api/errors";
import type { components } from "../api/generated/public/schema";
import { localePath } from "../i18n/locale-url";

export type SearchHit = components["schemas"]["PublicSearchHit"];

export type SearchPage =
  | { state: "results"; text: string; page: number; items: readonly SearchHit[]; hasMore: boolean }
  /** idle: nothing asked yet. invalid: too short or long. limited: too many searches. */
  | { state: "idle" | "invalid" | "limited" | "unavailable"; text: string; page: number };

export const searchTextLimit = 100;
export const searchPageSize = 10;
/** The API serves offsets up to 500. */
const lastPage = 51;

/** Answers `/{locale}/search/?q=&page=`. Throws a 404 while the search module is off. */
export async function loadSearchPage(
  client: Pick<PublicAPIClient, "search">,
  available: () => Promise<boolean>,
  locale: string,
  query: URLSearchParams,
): Promise<SearchPage> {
  const text = (query.get("q") ?? "").trim();
  const page = pageNumber(query.get("page"));
  if (text === "" || Array.from(text).length > searchTextLimit) {
    if (!(await available())) throw new APIRequestError("Search is not available", 404);
    return { state: text === "" ? "idle" : "invalid", text, page };
  }
  try {
    const found = await client.search(locale, text, searchPageSize, (page - 1) * searchPageSize);
    return { state: "results", text, page, items: found.items, hasMore: found.has_more && page < lastPage };
  } catch (error) {
    if (!(error instanceof APIRequestError) || error.status === 404) throw error;
    if (error.status === 429) return { state: "limited", text, page };
    return { state: error.status < 500 ? "invalid" : "unavailable", text, page };
  }
}

export function searchPath(locale: string, text: string, page: number): string {
  const query = new URLSearchParams({ q: text, ...(page > 1 ? { page: String(page) } : {}) });
  return `${localePath(locale, "search")}?${query.toString()}`;
}

export function searchHitPath(locale: string, hit: Pick<SearchHit, "kind" | "slug" | "path">): string {
  return localePath(locale, hit.kind === "post" ? `blog/${hit.slug}` : hit.path);
}

function pageNumber(raw: string | null): number {
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= lastPage ? value : 1;
}
