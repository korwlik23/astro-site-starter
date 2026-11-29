import type { APIContext, MiddlewareNext } from "astro";
import { defineMiddleware } from "astro:middleware";

import { LocaleRegistryUnavailableError } from "./api/errors";
import { forwardedChain, runWithVisitor } from "./api/visitor-forwarding";
import { requireAvailableLocale, LocaleNotAvailableError } from "./i18n/availability";
import { getSiteRuntime } from "./runtime/site-runtime";

const unlocalizedPaths = new Set([
  "",
  "404",
  "503",
  "healthz",
  "robots.txt",
  "rss",
  "sitemap",
  "sitemap-index.xml",
]);

// Unknown locales and an unreachable locale registry render the shared status pages
// (src/pages/404.astro, 503.astro) instead of a bare text response.
// API calls made while rendering carry the visitor's address (rate limits apply per visitor)
export const onRequest = defineMiddleware((context, next) =>
  runWithVisitor(
    forwardedChain(context.request.headers.get("x-forwarded-for"), peerAddress(context)),
    () => routeLocale(context, next),
  ),
);

function peerAddress(context: APIContext): string | undefined {
  try {
    return context.clientAddress;
  } catch {
    return undefined; // prerendered / no socket
  }
}

async function routeLocale({ url }: APIContext, next: MiddlewareNext): Promise<Response> {
  const firstSegment = url.pathname.split("/").filter(Boolean)[0] ?? "";
  if (unlocalizedPaths.has(firstSegment) || firstSegment.startsWith("_")) {
    return next();
  }

  try {
    const registry = await getSiteRuntime().locales.get();
    requireAvailableLocale(registry, firstSegment);
    return next();
  } catch (error) {
    if (error instanceof LocaleNotAvailableError) {
      return next("/404");
    }
    if (error instanceof LocaleRegistryUnavailableError) {
      const response = await next("/503");
      response.headers.set("cache-control", "no-store");
      return response;
    }
    throw error;
  }
}
