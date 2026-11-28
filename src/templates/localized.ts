/** Sample-business copy ships in both bundled languages; any other locale reads the English text. */
export interface L {
  en: string;
  th: string;
}

export type TemplateLocale = keyof L;

export function templateLocale(code: string): TemplateLocale {
  return code === "th" || code.startsWith("th-") ? "th" : "en";
}

export function pick(text: L, locale: TemplateLocale): string {
  return text[locale];
}

const intlLocale: Record<TemplateLocale, string> = { en: "en-US", th: "th-TH" };

export function formatBaht(amount: number, locale: TemplateLocale): string {
  return new Intl.NumberFormat(intlLocale[locale], {
    style: "currency",
    currency: "THB",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value: number, locale: TemplateLocale): string {
  return new Intl.NumberFormat(intlLocale[locale]).format(value);
}

/** Replaces {name} placeholders; sample copy uses this for counts and amounts. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
