import { afterEach, describe, expect, it, vi } from "vitest";

import { parseSiteEnvironment } from "../../src/config/env";
import { loadSiteConfig } from "../../src/config/site";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("S2", () => {
  it("separates server settings from the public site origin", () => {
    expect(
      parseSiteEnvironment({
        SITE_API_BASE_URL: "https://api.tewarach-dev.me/api/v1",
        PUBLIC_SITE_URL: "https://tewarach-dev.me",
      }),
    ).toEqual({
      server: { apiBaseUrl: "https://api.tewarach-dev.me/api/v1", themeGallery: false },
      public: { siteUrl: "https://tewarach-dev.me", theme: undefined },
    });
  });

  it("accepts a known theme preset and an explicit gallery flag", () => {
    const parsed = parseSiteEnvironment({
      SITE_API_BASE_URL: "https://api.tewarach-dev.me/api/v1",
      PUBLIC_SITE_URL: "https://tewarach-dev.me",
      PUBLIC_SITE_THEME: "editorial",
      SITE_THEME_GALLERY: "true",
    });
    expect(parsed.public.theme).toBe("editorial");
    expect(parsed.server.themeGallery).toBe(true);
  });

  it("treats empty optional settings as unset (compose passes ${VAR:-} as an empty string)", () => {
    const parsed = parseSiteEnvironment({
      SITE_API_BASE_URL: "https://api.tewarach-dev.me/api/v1",
      PUBLIC_SITE_URL: "https://tewarach-dev.me",
      PUBLIC_SITE_THEME: "",
      SITE_THEME_GALLERY: "",
    });
    expect(parsed.public.theme).toBeUndefined();
    expect(parsed.server.themeGallery).toBe(false);
  });

  it("rejects unknown theme presets and non-boolean gallery flags", () => {
    const base = {
      SITE_API_BASE_URL: "https://api.tewarach-dev.me/api/v1",
      PUBLIC_SITE_URL: "https://tewarach-dev.me",
    };
    expect(() => parseSiteEnvironment({ ...base, PUBLIC_SITE_THEME: "neon" })).toThrow();
    expect(() => parseSiteEnvironment({ ...base, SITE_THEME_GALLERY: "yes" })).toThrow();
  });

  it("rejects secret-like values in the public namespace", () => {
    expect(() =>
      parseSiteEnvironment({
        SITE_API_BASE_URL: "https://api.tewarach-dev.me/api/v1",
        PUBLIC_SITE_URL: "https://tewarach-dev.me",
        PUBLIC_API_TOKEN: "must-not-leak",
      }),
    ).toThrow("PUBLIC_API_TOKEN");
  });

  it("loads server configuration from the runtime process environment", () => {
    vi.stubEnv("SITE_API_BASE_URL", "http://127.0.0.1:8080/api/v1");
    vi.stubEnv("PUBLIC_SITE_URL", "https://tewarach-dev.me");

    expect(loadSiteConfig().server.apiBaseUrl).toBe("http://127.0.0.1:8080/api/v1");
  });
});
