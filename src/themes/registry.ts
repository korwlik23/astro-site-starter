/**
 * Site theme presets. Each preset is a complete visual identity: its tokens live in
 * `src/styles/themes/<id>.css` and its home-page composition is described here.
 */
export const themePresetIds = ["aurora", "editorial", "swiss", "brutal", "corporate", "midnight"] as const;
export type ThemePresetId = (typeof themePresetIds)[number];

export const defaultThemePreset: ThemePresetId = "aurora";

export type HeaderVariant = "bar" | "centered" | "minimal";
export type FooterVariant = "simple" | "columns";
export type HeroVariant = "split" | "centered" | "editorial" | "stats";
export type FeaturesVariant = "cards" | "bento" | "list";
export type HomeSection =
  | "features"
  | "stats"
  | "stack"
  | "principle"
  | "profiles"
  | "faq"
  | "cta";

export interface ThemeLayout {
  header: HeaderVariant;
  footer: FooterVariant;
  hero: HeroVariant;
  features: FeaturesVariant;
  /** Order of the sections rendered after the hero. */
  sections: readonly HomeSection[];
}

export interface ThemePreset {
  id: ThemePresetId;
  /** Human name shown in the theme gallery. Proper noun, not translated. */
  name: string;
  layout: ThemeLayout;
}

const presets: Record<ThemePresetId, ThemePreset> = {
  aurora: {
    id: "aurora",
    name: "Aurora",
    layout: {
      header: "bar",
      footer: "columns",
      hero: "split",
      features: "bento",
      sections: ["stack", "features", "stats", "principle", "profiles", "faq", "cta"],
    },
  },
  editorial: {
    id: "editorial",
    name: "Editorial",
    layout: {
      header: "centered",
      footer: "simple",
      hero: "editorial",
      features: "list",
      sections: ["features", "principle", "stack", "stats", "profiles", "faq", "cta"],
    },
  },
  swiss: {
    id: "swiss",
    name: "Swiss",
    layout: {
      header: "minimal",
      footer: "columns",
      hero: "stats",
      features: "cards",
      sections: ["stack", "features", "profiles", "principle", "faq", "cta"],
    },
  },
  brutal: {
    id: "brutal",
    name: "Brutal",
    layout: {
      header: "bar",
      footer: "simple",
      hero: "centered",
      features: "cards",
      sections: ["stack", "features", "stats", "profiles", "faq", "cta"],
    },
  },
  corporate: {
    id: "corporate",
    name: "Corporate",
    layout: {
      header: "bar",
      footer: "columns",
      hero: "split",
      features: "cards",
      sections: ["stack", "stats", "features", "profiles", "principle", "faq", "cta"],
    },
  },
  midnight: {
    id: "midnight",
    name: "Midnight",
    layout: {
      header: "minimal",
      footer: "columns",
      hero: "centered",
      features: "bento",
      sections: ["features", "stats", "stack", "principle", "faq", "cta"],
    },
  },
};

export function isThemePresetId(value: unknown): value is ThemePresetId {
  return typeof value === "string" && (themePresetIds as readonly string[]).includes(value);
}

export function getThemePreset(id: ThemePresetId): ThemePreset {
  return presets[id];
}

export function listThemePresets(): readonly ThemePreset[] {
  return themePresetIds.map((id) => presets[id]);
}

/**
 * Picks the active preset. A value managed in the CMS wins over the deployment default;
 * unknown values never reach the page.
 */
export function resolveThemePreset(...candidates: readonly unknown[]): ThemePresetId {
  return candidates.find(isThemePresetId) ?? defaultThemePreset;
}
