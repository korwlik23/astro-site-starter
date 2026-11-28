/** Formats an API timestamp for the reader's locale; invalid input yields undefined. */
export function formatContentDate(value: string | undefined, locale: string): string | undefined {
  if (value === undefined) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date);
}
