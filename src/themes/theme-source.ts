import { resolveThemePreset, type ThemePresetId } from "./registry";

export interface ThemeSourceOptions {
  ttlMs: number;
  now?: () => number;
}

/**
 * Resolves the active preset from the CMS-managed `site.theme` setting, cached for a short
 * TTL. The theme is cosmetic, so an unavailable or invalid setting never fails a page:
 * it falls back to the last good value, then to the deployment default.
 */
export class ThemeSource {
  private cached?: { theme: ThemePresetId; expiresAt: number };
  private refresh: Promise<ThemePresetId> | undefined;
  private readonly now: () => number;

  constructor(
    private readonly fetchTheme: () => Promise<unknown>,
    private readonly fallback: ThemePresetId | undefined,
    private readonly options: ThemeSourceOptions,
  ) {
    if (!Number.isFinite(options.ttlMs) || options.ttlMs <= 0) {
      throw new Error("Theme TTL must be positive");
    }
    this.now = options.now ?? Date.now;
  }

  async get(): Promise<ThemePresetId> {
    if (this.cached && this.now() < this.cached.expiresAt) return this.cached.theme;
    try {
      this.refresh ??= this.reload();
      return await this.refresh;
    } catch {
      return this.cached?.theme ?? resolveThemePreset(this.fallback);
    } finally {
      this.refresh = undefined;
    }
  }

  private async reload(): Promise<ThemePresetId> {
    const theme = resolveThemePreset(await this.fetchTheme(), this.fallback);
    this.cached = { theme, expiresAt: this.now() + this.options.ttlMs };
    return theme;
  }
}
