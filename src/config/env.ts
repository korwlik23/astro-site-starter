import { z } from "zod";

import { themePresetIds, type ThemePresetId } from "../themes/registry";

const publicSecretPattern = /(SECRET|TOKEN|PASSWORD|PRIVATE|CREDENTIAL|KEY)/i;
const booleanFlag = z.enum(["true", "false"]).optional();
const environmentSchema = z.object({
  SITE_API_BASE_URL: z.url(),
  PUBLIC_SITE_URL: z.url(),
  PUBLIC_SITE_THEME: z.enum(themePresetIds).optional(),
  SITE_THEME_GALLERY: booleanFlag,
});

export interface SiteEnvironment {
  server: {
    apiBaseUrl: string;
    /** Exposes the noindex `/{locale}/themes` gallery. Off unless explicitly enabled. */
    themeGallery: boolean;
  };
  public: {
    siteUrl: string;
    /** Deployment default; a CMS-managed `site.theme` setting overrides it. */
    theme: ThemePresetId | undefined;
  };
}

export function parseSiteEnvironment(
  values: Readonly<Record<string, string | undefined>>,
): SiteEnvironment {
  for (const key of Object.keys(values)) {
    if (key.startsWith("PUBLIC_") && publicSecretPattern.test(key)) {
      throw new Error(`${key} is not allowed in the public namespace`);
    }
  }

  const parsed = environmentSchema.parse(values);
  return {
    server: {
      apiBaseUrl: normalizeUrl(parsed.SITE_API_BASE_URL),
      themeGallery: parsed.SITE_THEME_GALLERY === "true",
    },
    public: {
      siteUrl: normalizeUrl(parsed.PUBLIC_SITE_URL),
      theme: parsed.PUBLIC_SITE_THEME,
    },
  };
}

function normalizeUrl(value: string): string {
  const url = new URL(value);
  if (url.username || url.password) {
    throw new Error("Configured URLs must not contain credentials");
  }
  return url.href.replace(/\/$/, "");
}
