import { bundledCatalog } from "./load-catalog";

/** Bundled locales an error page can speak without asking the API. */
const statusLocales = ["en", "th"] as const;
export type StatusLocale = (typeof statusLocales)[number];

/** Picks the error page language from the first path segment; anything unknown is English. */
export function statusLocale(pathname: string): StatusLocale {
  const first = pathname.split("/").find((segment) => segment !== "")?.toLowerCase();
  return statusLocales.find((code) => code === first) ?? "en";
}

export function statusCatalog(pathname: string) {
  const locale = statusLocale(pathname);
  return { locale, common: bundledCatalog(locale, "common") };
}
