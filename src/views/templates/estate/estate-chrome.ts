import { estateBrand, estateCopy } from "../../../templates/estate/sample";
import { pick, templateLocale, type L, type TemplateLocale } from "../../../templates/localized";
import { templateHref } from "../../../templates/routes";
import type { TemplatePageData } from "../load-template-page";

/** Header, footer and link helpers shared by the property search and listing screens. */
export function estateChrome(page: TemplatePageData) {
  const lang: TemplateLocale = templateLocale(page.locale.code);
  const t = (text: L) => pick(text, lang);
  const home = (query: Record<string, string | undefined> = {}, hash = "") =>
    `${templateHref(page.locale.code, "estate", page.style, undefined, query)}${hash}`;
  const listing = (slug: string) => templateHref(page.locale.code, "estate", page.style, slug);
  const footer = estateCopy.footer;
  return {
    lang,
    t,
    home,
    listing,
    layout: {
      siteUrl: page.siteUrl,
      locale: page.locale,
      registry: page.registry,
      common: page.common,
      template: "estate" as const,
      style: page.style,
      header: "bar" as const,
      brand: t(estateBrand),
      navLabel: t(estateCopy.nav.label),
      nav: [
        { label: t(estateCopy.nav.buy), href: home({ deal: "sale" }, "#listings") },
        { label: t(estateCopy.nav.rent), href: home({ deal: "rent" }, "#listings") },
        { label: t(estateCopy.nav.areas), href: home({}, "#areas") },
        { label: t(estateCopy.nav.agents), href: home({}, "#agents") },
      ],
      action: { label: t(estateCopy.action), href: home({}, "#sell") },
      footerNote: t(footer.note),
      footerColumns: [
        { title: t(footer.office), lines: [t(footer.address), t(footer.hours)] },
        { title: t(footer.contact), lines: [t(footer.phone), t(footer.line)] },
      ],
    },
  };
}
