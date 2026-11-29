import type { PublicAPIClient } from "../api/client";
import { localePath } from "../i18n/locale-url";
import type { PublicMenuItem } from "../views/public-content";

/** The CMS menu location that drives the docs sidebar. */
export const docsMenuLocation = "docs";

export interface DocsLink {
  label: string;
  href: string;
  /** Content path this link opens, so the sidebar can mark the current page. */
  path?: string;
  external: boolean;
  children: DocsLink[];
}

/**
 * Turns menu items into sidebar links. Internal paths resolve under /<locale>/docs/,
 * external links must be https, and content_key targets are skipped because the public
 * API has no key-to-path lookup.
 */
export function buildDocsLinks(items: readonly PublicMenuItem[], locale: string): DocsLink[] {
  return [...items]
    .sort((a, b) => a.position - b.position)
    .flatMap((item): DocsLink[] => {
      const children = buildDocsLinks(item.children ?? [], locale);
      if (item.target_kind === "internal_path") {
        const path = item.target.replace(/^\/+|\/+$/g, "");
        if (path === "" || path.split("/").some((segment) => segment === "." || segment === "..")) return [];
        return [{ label: item.label, href: localePath(locale, `docs/${path}`), path, external: false, children }];
      }
      if (item.target_kind === "external_url" && item.target.startsWith("https://")) {
        return [{ label: item.label, href: item.target, external: true, children }];
      }
      return [];
    });
}

/** A missing or failing menu never breaks a docs page; it only hides the sidebar. */
export async function loadDocsLinks(api: PublicAPIClient, locale: string): Promise<DocsLink[]> {
  try {
    const response = await api.getMenu(locale, docsMenuLocation);
    return response.value === undefined ? [] : buildDocsLinks(response.value.items, locale);
  } catch {
    return [];
  }
}
