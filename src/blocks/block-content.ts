import { boundedText, isRecord, stringField } from "./types";

type BlockData = Readonly<Record<string, unknown>>;

/**
 * Readers for block data. The API accepts more shapes than the back office
 * writes, and older content uses older names, so everything it lets through
 * must still be shown.
 */
export interface CalloutContent { title: string | undefined; body: string }
export interface StepItem { title?: string; text: string }
export interface StepsContent { title: string | undefined; items: StepItem[] }
export interface ComparisonRow { label: string; values: string[] }
export interface ComparisonContent { title: string | undefined; headings: string[]; rows: ComparisonRow[] }
export interface ImageContent {
  src: string | undefined;
  alt: string;
  width: number | undefined;
  height: number | undefined;
  caption: string | undefined;
}

export function calloutContent(data: BlockData): CalloutContent | undefined {
  const body = shortField(data, "body");
  return body === undefined ? undefined : { title: titleOf(data), body };
}

export function stepsContent(data: BlockData): StepsContent | undefined {
  const source = Array.isArray(data.steps) ? data.steps : data.items;
  const items = Array.isArray(source) ? source.map(stepItem).filter((item) => item !== undefined) : [];
  return items.length === 0 ? undefined : { title: titleOf(data), items };
}

export function comparisonContent(data: BlockData): ComparisonContent | undefined {
  const columns: unknown[] = Array.isArray(data.columns) ? data.columns : [];
  const headings = columns.every((column) => typeof column === "string") ? columns.map(cellText) : [];
  const listed = Array.isArray(data.rows) && data.rows.length > 0 ? data.rows : headings.length > 0 ? [] : columns;
  const rows = listed.map(comparisonRow).filter((row) => row !== undefined);
  const title = titleOf(data);
  if (rows.length === 0) {
    const names = headings.filter((heading) => heading !== "");
    return names.length === 0 ? undefined : { title, headings: [], rows: names.map((label) => ({ label, values: [] })) };
  }
  const cells = Math.max(...rows.map((row) => row.values.length), headings.length - 1);
  // Headings name either every column or only those after the label.
  const named = headings.length > 0 && headings.length <= cells && rows.some((row) => row.values.length >= headings.length)
    ? ["", ...headings]
    : headings;
  const width = Math.max(cells, named.length - 1);
  return {
    title,
    headings: named.length === 0 ? [] : pad(named, width + 1),
    rows: rows.map((row) => ({ label: row.label, values: named.length === 0 ? row.values : pad(row.values, width) })),
  };
}

/** The image has no source when it is not public yet, as in a preview. */
export function imageContent(data: BlockData, translationID: string | undefined): ImageContent | undefined {
  const alt = shortField(data, "alt", 500);
  if (alt === undefined) return undefined;
  return {
    src: imageSource(data, translationID),
    alt,
    width: pixels(data.width),
    height: pixels(data.height),
    caption: shortField(data, "caption", 1_000),
  };
}

const publicID = /^[\w-]{1,64}$/;

/** IDs that are safe as one part of a path. */
export function isPublicID(value: string): boolean {
  return publicID.test(value);
}

function imageSource(data: BlockData, translationID: string | undefined): string | undefined {
  const assetID = stringField(data, "asset_id")?.trim();
  if (assetID !== undefined) {
    return translationID !== undefined && isPublicID(assetID) && isPublicID(translationID)
      ? `/media/${translationID}/${assetID}`
      : undefined;
  }
  const src = stringField(data, "src")?.trim();
  return src !== undefined && /^(?:https?:\/\/|\/(?![/\\]))/i.test(src) ? src : undefined;
}

function stepItem(value: unknown): StepItem | undefined {
  if (isRecord(value)) {
    const title = titleOf(value) ?? shortField(value, "label", 500);
    const rest = Object.entries(value).filter(([key]) => !["title", "heading", "label"].includes(key));
    const text = visibleTexts(rest.map(([, item]) => item)).join(" ");
    if (title !== undefined) return text === "" ? { text: title } : { title, text };
    return text === "" ? undefined : { text };
  }
  const text = visibleTexts(value).join(" ");
  return text === "" ? undefined : { text };
}

function comparisonRow(value: unknown): ComparisonRow | undefined {
  const parts = rowParts(value);
  const [label = "", ...values] = parts;
  return parts.every((part) => part === "") ? undefined : { label, values };
}

function rowParts(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(cellText);
  if (!isRecord(value)) return [cellText(value)];
  const labelKey = ["label", "title", "heading", "name"].find((key) => stringField(value, key) !== undefined);
  const cells = Object.entries(value)
    .filter(([key]) => key !== labelKey)
    .flatMap(([, item]) => Array.isArray(item) ? item.map(cellText) : [cellText(item)]);
  return labelKey === undefined ? cells : [cellText(value[labelKey]), ...cells];
}

function cellText(value: unknown): string {
  return visibleTexts(value).join(" ");
}

function visibleTexts(value: unknown, depth = 0): string[] {
  if (typeof value === "string") return value.trim() === "" ? [] : [boundedText(value.trim())];
  if (typeof value === "number") return [String(value)];
  if (depth >= 8 || typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap((item) => visibleTexts(item, depth + 1));
}

function titleOf(data: BlockData): string | undefined {
  return shortField(data, "heading", 500) ?? shortField(data, "title", 500);
}

function shortField(data: BlockData, key: string, max?: number): string | undefined {
  const value = stringField(data, key);
  return value === undefined ? undefined : boundedText(value, max);
}

function pixels(value: unknown): number | undefined {
  return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : undefined;
}

function pad(values: string[], width: number): string[] {
  return [...values, ...Array.from({ length: Math.max(0, width - values.length) }, () => "")];
}
