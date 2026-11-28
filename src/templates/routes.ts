import { localePath } from "../i18n/locale-url";
import type { ThemePresetId } from "../themes/registry";
import { getTemplate, type TemplateId } from "./registry";

/** Path of a template page relative to the locale root, as language switchers expect it. */
export function templatePath(id: TemplateId, slug?: string): string {
  return slug === undefined ? `templates/${id}` : `templates/${id}/${slug}`;
}

/** Link inside a template preview; keeps a non-default style so browsing does not reset it. */
export function templateHref(
  locale: string,
  id: TemplateId,
  style: ThemePresetId,
  slug?: string,
  query: Record<string, string | undefined> = {},
): string {
  const params = new URLSearchParams();
  if (style !== getTemplate(id).defaultStyle) params.set("style", style);
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== "") params.set(key, value);
  const search = params.toString();
  return `${localePath(locale, templatePath(id, slug))}${search === "" ? "" : `?${search}`}`;
}
