import { APIRequestError } from "../api/errors";
import type { PublicAPIClient } from "../api/client";

const maximumBody = 4_096;

/**
 * Passes a page view on to the API, so browsers never need to reach it. The browser name goes along
 * because the API ignores crawlers by it; the API does not store it.
 */
export async function pageViewResponse(api: Pick<PublicAPIClient, "recordPageView">, request: Request): Promise<Response> {
  const origin = request.headers.get("sec-fetch-site");
  if (origin !== null && origin !== "same-origin") return empty(403);
  const view = parseView(await readBody(request));
  if (view === undefined) return empty(400);
  try {
    await api.recordPageView(view, request.headers.get("user-agent") ?? "");
    return empty(204);
  } catch (error) {
    if (!(error instanceof APIRequestError)) throw error;
    return empty([400, 404, 429].includes(error.status) ? error.status : 503);
  }
}

async function readBody(request: Request): Promise<string> {
  if (Number(request.headers.get("content-length") ?? maximumBody + 1) > maximumBody) return "";
  return request.text();
}

function parseView(body: string): { locale: string; path: string } | undefined {
  try {
    const value = JSON.parse(body) as { consent?: unknown; path?: unknown } | null;
    if (value?.consent !== "granted" || typeof value.path !== "string") return undefined;
    const [, locale, rest] = /^\/([A-Za-z0-9-]{2,35})(\/[^?#]*)?$/.exec(value.path) ?? [];
    return locale === undefined ? undefined : { locale, path: decodeURIComponent(rest ?? "/") };
  } catch {
    return undefined;
  }
}

function empty(status: number): Response {
  return new Response(null, { status, headers: { "cache-control": "no-store" } });
}
