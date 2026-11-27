import { requireCatalogEntry, type CatalogEntries } from "../../i18n/catalog-schema";

/** Product names are proper nouns and are not translated. */
export const stackWordmarks = [
  "Go",
  "Gin",
  "PostgreSQL",
  "MariaDB",
  "MySQL",
  "OpenAPI",
  "Vue",
  "Vite",
  "Tailwind CSS",
  "Astro",
] as const;

export interface HomeFeature {
  id: string;
  title: string;
  body: string;
}

export interface HomeStat {
  id: string;
  value: string;
  label: string;
}

export interface HomeLayer {
  id: string;
  title: string;
  body: string;
}

export interface HomeProfile {
  id: string;
  name: string;
  tag: string;
  body: string;
  points: readonly string[];
  featured: boolean;
}

export interface HomeQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface HomeContent {
  hero: {
    badge: string;
    eyebrow: string;
    headline: string;
    summary: string;
    primaryCta: string;
    secondaryCta: string;
  };
  features: { eyebrow: string; title: string; summary: string; items: readonly HomeFeature[] };
  stats: { title: string; items: readonly HomeStat[] };
  stack: { eyebrow: string; title: string; label: string; layers: readonly HomeLayer[] };
  principle: { quote: string; source: string };
  profiles: { eyebrow: string; title: string; summary: string; items: readonly HomeProfile[] };
  faq: { eyebrow: string; title: string; items: readonly HomeQuestion[] };
  cta: { title: string; body: string; primary: string; secondary: string };
}

const featureIds = ["api", "admin", "site", "i18n", "security", "release"] as const;
const statIds = ["apps", "databases", "styles", "theme_js"] as const;
const layerIds = ["api", "admin", "site"] as const;
const profileIds = ["postgresql", "mariadb", "mysql"] as const;
const questionIds = ["language", "database", "theme"] as const;

export function buildHomeContent(marketing: CatalogEntries): HomeContent {
  const text = (key: string) => requireCatalogEntry(marketing, key);
  return {
    hero: {
      badge: text("hero_badge"),
      eyebrow: text("eyebrow"),
      headline: text("headline"),
      summary: text("summary"),
      primaryCta: text("primary_cta"),
      secondaryCta: text("secondary_cta"),
    },
    features: {
      eyebrow: text("features_eyebrow"),
      title: text("features_title"),
      summary: text("features_summary"),
      items: featureIds.map((id) => ({
        id,
        title: text(`feature_${id}_title`),
        body: text(`feature_${id}_body`),
      })),
    },
    stats: {
      title: text("stats_title"),
      items: statIds.map((id) => ({
        id,
        value: text(`stat_${id}_value`),
        label: text(`stat_${id}_label`),
      })),
    },
    stack: {
      eyebrow: text("architecture_eyebrow"),
      title: text("architecture_title"),
      label: text("stack_label"),
      layers: layerIds.map((id) => ({
        id,
        title: text(`architecture_${id}_title`),
        body: text(`architecture_${id}_body`),
      })),
    },
    principle: { quote: text("principle_quote"), source: text("principle_source") },
    profiles: {
      eyebrow: text("profiles_eyebrow"),
      title: text("profiles_title"),
      summary: text("profiles_summary"),
      items: profileIds.map((id, index) => ({
        id,
        name: text(`profile_${id}_name`),
        tag: text(`profile_${id}_tag`),
        body: text(`profile_${id}_body`),
        points: [1, 2, 3].map((point) => text(`profile_${id}_point_${point}`)),
        featured: index === 0,
      })),
    },
    faq: {
      eyebrow: text("faq_eyebrow"),
      title: text("faq_title"),
      items: questionIds.map((id) => ({
        id,
        question: text(`faq_${id}_question`),
        answer: text(`faq_${id}_answer`),
      })),
    },
    cta: {
      title: text("cta_title"),
      body: text("cta_body"),
      primary: text("cta_primary"),
      secondary: text("cta_secondary"),
    },
  };
}
