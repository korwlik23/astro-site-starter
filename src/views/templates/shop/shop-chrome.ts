import { pick, templateLocale, type TemplateLocale } from "../../../templates/localized";
import { templateHref } from "../../../templates/routes";
import { shopBrand, shopCopy } from "../../../templates/shop/sample";
import type { TemplatePageData } from "../load-template-page";

/** Header, footer and link helpers shared by the shop home and product screens. */
export function shopChrome(page: TemplatePageData) {
  const lang: TemplateLocale = templateLocale(page.locale.code);
  const home = (query: Record<string, string | undefined> = {}, hash = "") =>
    `${templateHref(page.locale.code, "shop", page.style, undefined, query)}${hash}`;
  const product = (slug: string) => templateHref(page.locale.code, "shop", page.style, slug);
  const t = (text: { en: string; th: string }) => pick(text, lang);
  const footer = shopCopy.footer;
  return {
    lang,
    t,
    home,
    product,
    layout: {
      siteUrl: page.siteUrl,
      locale: page.locale,
      registry: page.registry,
      common: page.common,
      template: "shop" as const,
      style: page.style,
      header: "centered" as const,
      brand: t(shopBrand),
      navLabel: t(shopCopy.nav.label),
      nav: [
        { label: t(shopCopy.nav.products), href: home({}, "#products") },
        { label: t(shopCopy.nav.categories), href: home({}, "#products") },
        { label: t(shopCopy.nav.reviews), href: home({}, "#reviews") },
        { label: t(shopCopy.nav.help), href: home({}, "#delivery") },
      ],
      action: { label: `${t(shopCopy.cart)} (0)`, href: home({}, "#products") },
      footerNote: t(footer.note),
      footerColumns: [
        { title: t(footer.visit), lines: [t(footer.address), t(footer.hours)] },
        { title: t(footer.help), lines: [t(footer.contact), t(shopCopy.perks[0].title), t(shopCopy.perks[1].title)] },
      ],
      announcement: t(shopCopy.announcement),
    },
  };
}
