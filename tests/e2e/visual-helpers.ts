import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import type { Page } from "@playwright/test";

const reviewRoot = resolve(process.cwd(), "..", "tmp", "ui-review");

export interface VisualAudit {
  surface: string;
  viewport: number;
  theme: "light" | "dark";
  locale: string;
  direction: "ltr" | "rtl";
  artifact: string;
  textContrast: number;
  actionContrast: number;
  actionTextContrast: number;
  focusContrast: number;
  focusRingColor: string;
  focusRingBackground: string;
  focusVisible: boolean;
  horizontalOverflowPx: number;
  minTouchTarget: number;
  touchTargetDetails: string[];
  rootFontSize?: string;
  touchTargetToken?: string;
  failures: string[];
}

type VisualIdentity = Pick<
  VisualAudit,
  "surface" | "viewport" | "theme" | "locale" | "direction" | "artifact"
>;

export async function visualDirectory(scope: string): Promise<string> {
  const directory = resolve(reviewRoot, scope);
  await mkdir(directory, { recursive: true });
  return directory;
}

export async function auditVisualPage(
  page: Page,
  identity: VisualIdentity,
  touchTargetSelector: string,
): Promise<VisualAudit> {
  await page.keyboard.press("Tab");
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  // The ring fades in, so its color is only right once the transition is over.
  await page.waitForFunction(() =>
    (document.activeElement?.getAnimations() ?? []).every(
      (animation) => animation.playState === "finished",
    ),
  );
  const visualState = await page.evaluate((selector) => {
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const focus = document.querySelector(
      ":focus-visible",
    ) as HTMLElement | null;
    const focusStyle = focus ? getComputedStyle(focus) : null;
    const shadowColor =
      focusStyle?.boxShadow.match(
        /color\(\s*srgb[^)]*\)|rgba?\([^)]*\)|#[0-9a-f]{3,8}/i,
      )?.[0] ?? "transparent";
    const outlineIsVisible =
      focusStyle !== null &&
      focusStyle.outlineStyle !== "none" &&
      Number.parseFloat(focusStyle.outlineWidth) > 0 &&
      focusStyle.outlineColor !== "rgba(0, 0, 0, 0)";
    const indicatorColor = outlineIsVisible
      ? focusStyle.outlineColor
      : shadowColor;
    let backgroundElement: HTMLElement | null =
      focus?.parentElement ?? document.body;
    let focusBackground = "";
    while (backgroundElement !== null) {
      const background = getComputedStyle(backgroundElement).backgroundColor;
      if (background !== "rgba(0, 0, 0, 0)") {
        focusBackground = background;
        break;
      }
      backgroundElement = backgroundElement.parentElement;
    }
    if (focusBackground === "") focusBackground = bodyStyle.backgroundColor;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(selector),
    ).filter((element) => {
      const style = getComputedStyle(element);
      return (
        element.getClientRects().length > 0 &&
        style.visibility !== "hidden" &&
        style.display !== "none"
      );
    });
    const sizes = targets.map((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        width: rect.width,
        height: rect.height,
        description: `${element.tagName.toLowerCase()}.${String(element.className).trim().replace(/\s+/g, ".")}: ${element.textContent?.trim().replace(/\s+/g, " ").slice(0, 40) ?? ""}`,
        minHeight: style.minHeight,
        fontSize: style.fontSize,
      };
    });
    const undersizedTargets = sizes
      .filter(({ width, height }) => width < 44 || height < 44)
      .map(
        ({ description, width, height, minHeight, fontSize }) =>
          `${description} ${width.toFixed(2)}×${height.toFixed(2)}px (min-height ${minHeight}; font-size ${fontSize})`,
      );
    const shadowVisible =
      focusStyle !== null &&
      focusStyle.boxShadow !== "none" &&
      shadowColor !== "transparent";

    return {
      textForeground: bodyStyle.color,
      textBackground: bodyStyle.backgroundColor,
      actionForeground: rootStyle.getPropertyValue("--color-action").trim(),
      actionBackground: rootStyle.getPropertyValue("--color-canvas").trim(),
      actionText: rootStyle.getPropertyValue("--color-text-inverse").trim(),
      focusForeground: indicatorColor,
      focusBackground,
      focusVisible: outlineIsVisible || shadowVisible,
      rootFontSize: rootStyle.fontSize,
      touchTargetToken: rootStyle.getPropertyValue("--touch-target").trim(),
      horizontalOverflowPx: Math.max(
        0,
        document.documentElement.scrollWidth - window.innerWidth,
        document.body.scrollWidth - window.innerWidth,
      ),
      minTouchTarget:
        sizes.length === 0
          ? 0
          : Math.min(...sizes.flatMap(({ width, height }) => [width, height])),
      undersizedTargets,
    };
  }, touchTargetSelector);

  const textContrast = round(
    contrastRatio(visualState.textForeground, visualState.textBackground),
  );
  const actionContrast = round(
    contrastRatio(visualState.actionForeground, visualState.actionBackground),
  );
  const actionTextContrast = round(
    contrastRatio(visualState.actionText, visualState.actionForeground),
  );
  const focusContrast = round(
    compositedContrastRatio(
      visualState.focusForeground,
      visualState.focusBackground,
    ),
  );
  const failures: string[] = [];
  if (textContrast < 4.5)
    failures.push(`primary text/background ${textContrast}:1 < 4.5:1`);
  if (actionContrast < 3)
    failures.push(`action/background ${actionContrast}:1 < 3:1`);
  if (actionTextContrast < 4.5)
    failures.push(`action label/background ${actionTextContrast}:1 < 4.5:1`);
  if (focusContrast < 3)
    failures.push(`focus ring/background ${focusContrast}:1 < 3:1`);
  if (!visualState.focusVisible)
    failures.push("keyboard focus indicator is not visible");
  if (visualState.horizontalOverflowPx > 0)
    failures.push(`horizontal overflow ${visualState.horizontalOverflowPx}px`);
  if (visualState.minTouchTarget < 44)
    failures.push(
      `smallest visible touch target ${round(visualState.minTouchTarget)}px < 44px`,
    );
  if (visualState.undersizedTargets.length > 0)
    failures.push(
      `targets below 44px: ${visualState.undersizedTargets.join("; ")}`,
    );
  if (visualState.undersizedTargets.length > 0)
    failures.push(
      `root font-size ${visualState.rootFontSize}; --touch-target ${visualState.touchTargetToken}`,
    );

  return {
    ...identity,
    textContrast,
    actionContrast,
    actionTextContrast,
    focusContrast,
    focusRingColor: visualState.focusForeground,
    focusRingBackground: visualState.focusBackground,
    focusVisible: visualState.focusVisible,
    horizontalOverflowPx: visualState.horizontalOverflowPx,
    minTouchTarget: round(visualState.minTouchTarget),
    touchTargetDetails: visualState.undersizedTargets,
    rootFontSize: visualState.rootFontSize,
    touchTargetToken: visualState.touchTargetToken,
    failures,
  };
}

export async function writeSiteAuditResults(
  scope: "shell" | "content",
  audits: VisualAudit[],
): Promise<void> {
  const output = await visualDirectory("site");
  await writeFile(
    resolve(output, `${scope}-metrics.json`),
    `${JSON.stringify(audits, null, 2)}\n`,
    "utf8",
  );
  await writeCombinedIndex();
}

async function writeCombinedIndex(): Promise<void> {
  await mkdir(reviewRoot, { recursive: true });
  const lock = resolve(reviewRoot, ".index-lock");
  let acquired = false;
  for (let attempt = 0; attempt < 200; attempt += 1) {
    try {
      await mkdir(lock);
      acquired = true;
      break;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      await delay(25);
    }
  }
  if (!acquired)
    throw new Error("Timed out waiting to update the visual review index");

  try {
    const audits = [
      ...(await readAuditFile(resolve(reviewRoot, "admin", "metrics.json"))),
      ...(await readAuditFile(
        resolve(reviewRoot, "site", "shell-metrics.json"),
      )),
      ...(await readAuditFile(
        resolve(reviewRoot, "site", "content-metrics.json"),
      )),
    ].sort((left, right) => left.artifact.localeCompare(right.artifact));
    const indexedArtifacts = new Set(audits.map((audit) => audit.artifact));
    const legacy = await readLegacyScreenshots(audits, indexedArtifacts);
    const summary = renderCoverageSummary(audits);
    const failures = audits.flatMap((audit) =>
      audit.failures.map((failure) => `${audit.artifact}: ${failure}`),
    );
    const report = [
      "# UI Review Artifact Index",
      "",
      "Generated by the Admin and Site Task 26 Playwright runs. Contrast values use computed CSS colors: primary text and action labels require at least 4.5:1; action/background and focus/background UI pairs require at least 3:1.",
      "",
      "## Matrix coverage",
      "",
      "| Surface | Screenshots | Coverage | Notes |",
      "|---|---:|---|---|",
      ...summary,
      "",
      "## Current artifacts and measured checks",
      "",
      "| Artifact | Viewport | Theme | Locale | Text/background | Action/background | Action label/action | Focus/background | Focus visible | Overflow | Min target | Failures |",
      "|---|---:|---|---|---:|---:|---:|---:|---|---:|---:|---|",
      ...audits.map((audit) => renderAuditRow(audit)),
      "",
      "## Recorded failures",
      "",
      ...(failures.length === 0
        ? ["None."]
        : failures.map((failure) => `- ${failure}`)),
      "",
      "## Resolved pilot findings",
      "",
      "The measurements below were taken before the small shared-token/component fixes. The current matrix above reflects the rerun after those fixes.",
      "",
      "- Admin small buttons measured 36px high; `.ui-button--sm` now uses the existing 44px control token.",
      "- Admin checkbox/radio labels measured 24.8px high across 3 controls; their shared label targets now use the 44px control token.",
      "- Site language links measured 43.75px and 43.89px wide; the shared language switcher now enforces the 44px touch token.",
      "- Site focus rings measured 1.69:1 in light and 2.48:1 in dark at 38% opacity; the shared focus-ring token now uses the focus color at full opacity.",
      "",
      "## Retained prior screenshots",
      "",
      "These pre-existing ignored PNGs use the previous filename order. Their listed contrast values reference the matching current browser measurement; the image files themselves were retained and were not pixel-resampled.",
      "",
      "| Artifact | Viewport | Theme | Locale | Text/background | Action/background | Action label/action | Focus/background | Focus visible | Overflow | Min target | Failures |",
      "|---|---:|---|---|---:|---:|---:|---:|---|---:|---:|---|",
      ...(legacy.length === 0
        ? ["| — | — | — | — | — | — | — | — | — | — | — | None |"]
        : legacy),
      "",
      "## Measurement sidecars",
      "",
      "- [admin/metrics.json](admin/metrics.json)",
      "- [site/shell-metrics.json](site/shell-metrics.json)",
      "- [site/content-metrics.json](site/content-metrics.json)",
      "",
    ].join("\n");
    await writeFile(resolve(reviewRoot, "INDEX.md"), report, "utf8");
  } finally {
    await rm(lock, { recursive: true, force: true });
  }
}

async function readAuditFile(path: string): Promise<VisualAudit[]> {
  try {
    const content = await readFile(path, "utf8");
    return JSON.parse(content) as VisualAudit[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function readLegacyScreenshots(
  audits: VisualAudit[],
  indexedArtifacts: Set<string>,
): Promise<string[]> {
  const legacyRows: string[] = [];
  for (const scope of ["admin", "site"] as const) {
    const directory = resolve(reviewRoot, scope);
    let files: string[];
    try {
      files = await readdir(directory);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
      throw error;
    }
    for (const file of files.filter((name) => name.endsWith(".png")).sort()) {
      const artifact = `${scope}/${file}`;
      if (indexedArtifacts.has(artifact)) continue;
      const equivalent = legacyEquivalent(scope, file, audits);
      legacyRows.push(
        equivalent === undefined
          ? `| [${artifact}](${artifact}) | — | — | — | — | — | — | — | — | — | — | No matching current measurement |`
          : renderAuditRow(
              { ...equivalent, artifact, failures: equivalent.failures },
              "retained previous filename",
            ),
      );
    }
  }
  return legacyRows;
}

function legacyEquivalent(
  scope: "admin" | "site",
  file: string,
  audits: VisualAudit[],
): VisualAudit | undefined {
  let match:
    | {
        surface: string;
        viewport: number;
        theme: VisualAudit["theme"];
        locale: string;
        direction: VisualAudit["direction"];
      }
    | undefined;
  if (scope === "admin") {
    const parts = file.match(/^(showcase|role|shell)-(\d+)-(light|dark)\.png$/);
    if (parts)
      match = {
        surface: parts[1]!,
        viewport: Number(parts[2]),
        theme: parts[3] as VisualAudit["theme"],
        locale: "en",
        direction: "ltr",
      };
  } else {
    const home = file.match(
      /^home-(en|th|ar)-(ltr|rtl)-(\d+)-(light|dark)\.png$/,
    );
    const cms = file.match(/^cms-en-ltr-(\d+)-(light|dark)\.png$/);
    const menu = file.match(/^mobile-menu-en-(\d+)-(light|dark)\.png$/);
    if (home)
      match = {
        surface: "home",
        locale: home[1]!,
        direction: home[2] as VisualAudit["direction"],
        viewport: Number(home[3]),
        theme: home[4] as VisualAudit["theme"],
      };
    if (cms)
      match = {
        surface: "cms",
        locale: "en",
        direction: "ltr",
        viewport: Number(cms[1]),
        theme: cms[2] as VisualAudit["theme"],
      };
    if (menu)
      match = {
        surface: "mobile-menu",
        locale: "en",
        direction: "ltr",
        viewport: Number(menu[1]),
        theme: menu[2] as VisualAudit["theme"],
      };
  }
  if (match === undefined) return undefined;
  return audits.find(
    (audit) =>
      audit.surface === match!.surface &&
      audit.viewport === match!.viewport &&
      audit.theme === match!.theme &&
      audit.locale === match!.locale &&
      audit.direction === match!.direction,
  );
}

function renderCoverageSummary(audits: VisualAudit[]): string[] {
  const surfaces = [
    [
      "showcase",
      "8",
      "320, 375, 768, 1440 × light/dark × en/ltr",
      "Admin UI Components showcase.",
    ],
    [
      "role",
      "8",
      "320, 375, 768, 1440 × light/dark × en/ltr",
      "Admin role administration.",
    ],
    [
      "shell",
      "8",
      "320, 375, 768, 1440 × light/dark × en/ltr",
      "Admin Foundation shell.",
    ],
    [
      "home",
      "24",
      "320, 375, 768, 1440 × light/dark × en/ltr, th/ltr, ar/rtl",
      "Localized Site home.",
    ],
    [
      "cms",
      "24",
      "320, 375, 768, 1440 × light/dark × en/ltr, th/ltr, ar/rtl",
      "Localized CMS pilot fixture for English, Thai, and Arabic RTL.",
    ],
    [
      "mobile-menu",
      "18",
      "320, 375, 768 × light/dark × en/ltr, th/ltr, ar/rtl",
      "Not captured at 1440: the shared shell hides the mobile menu at desktop width.",
    ],
  ];
  return surfaces.map(([surface, expected, coverage, notes]) => {
    const actual = audits.filter((audit) => audit.surface === surface).length;
    return `| ${surface} | ${actual}/${expected} | ${coverage} | ${notes} |`;
  });
}

function renderAuditRow(audit: VisualAudit, note?: string): string {
  const failureText =
    audit.failures.length === 0 ? "—" : audit.failures.join("; ");
  const failures = note === undefined ? failureText : `${note}; ${failureText}`;
  return `| [${audit.artifact}](${audit.artifact}) | ${audit.viewport} | ${audit.theme} | ${audit.locale}/${audit.direction} | ${audit.textContrast}:1 | ${audit.actionContrast}:1 | ${audit.actionTextContrast}:1 | ${audit.focusContrast}:1 | ${audit.focusVisible ? "yes" : "no"} | ${audit.horizontalOverflowPx}px | ${audit.minTouchTarget}px | ${failures} |`;
}

function contrastRatio(foreground: string, background: string): number {
  const left = luminance(parseColor(foreground).channels);
  const right = luminance(parseColor(background).channels);
  return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
}

function compositedContrastRatio(
  foreground: string,
  background: string,
): number {
  const foregroundColor = parseColor(foreground);
  const backgroundColor = parseColor(background);
  const composite = foregroundColor.channels.map(
    (channel, index) =>
      channel * foregroundColor.alpha +
      backgroundColor.channels[index]! * (1 - foregroundColor.alpha),
  ) as [number, number, number];
  const left = luminance(composite);
  const right = luminance(backgroundColor.channels);
  return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
}

function parseColor(value: string): {
  channels: [number, number, number];
  alpha: number;
} {
  const srgbBody = value.match(/^color\(\s*srgb\s+([^)]+)\)$/i)?.[1];
  if (srgbBody) {
    const parts = srgbBody
      .replace("/", " ")
      .split(/[\s,]+/)
      .filter(Boolean);
    if (parts.length < 3) throw new Error(`Unsupported color: ${value}`);
    const channels = parts
      .slice(0, 3)
      .map((part) =>
        part.endsWith("%")
          ? Number.parseFloat(part) * 2.55
          : Number.parseFloat(part) * 255,
      ) as [number, number, number];
    const alphaPart = parts[3];
    const alpha =
      alphaPart === undefined
        ? 1
        : alphaPart.endsWith("%")
          ? Number.parseFloat(alphaPart) / 100
          : Number.parseFloat(alphaPart);
    return { channels, alpha };
  }
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (hex) {
    const digits =
      hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex;
    return {
      channels: [0, 2, 4].map((index) =>
        Number.parseInt(digits.slice(index, index + 2), 16),
      ) as [number, number, number],
      alpha: 1,
    };
  }
  if (value === "transparent") return { channels: [0, 0, 0], alpha: 0 };
  const functionBody = value.match(/rgba?\(([^)]+)\)/i)?.[1];
  if (!functionBody) throw new Error(`Unsupported color: ${value}`);
  const parts = functionBody
    .replace("/", " ")
    .split(/[\s,]+/)
    .filter(Boolean);
  if (parts.length < 3) throw new Error(`Unsupported color: ${value}`);
  const channels = parts
    .slice(0, 3)
    .map((part) =>
      part.endsWith("%")
        ? Number.parseFloat(part) * 2.55
        : Number.parseFloat(part),
    ) as [number, number, number];
  const alphaPart = parts[3];
  const alpha =
    alphaPart === undefined
      ? 1
      : alphaPart.endsWith("%")
        ? Number.parseFloat(alphaPart) / 100
        : Number.parseFloat(alphaPart);
  return { channels, alpha };
}

function luminance([red, green, blue]: [number, number, number]): number {
  const channels = [red, green, blue].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
