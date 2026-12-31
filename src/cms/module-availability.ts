export interface ModuleAvailabilityOptions {
  ttlMs: number;
  now?: () => number;
}

/**
 * Whether the API has one of its optional modules on, cached for a short TTL. It only decides what a page
 * offers, so a failed check never fails a page: the last answer stays, else the module counts as off.
 */
export class ModuleAvailability {
  private cached?: { available: boolean; expiresAt: number };
  private refresh: Promise<boolean> | undefined;
  private readonly now: () => number;

  constructor(
    private readonly probe: (locale: string) => Promise<boolean>,
    private readonly options: ModuleAvailabilityOptions,
  ) {
    if (!Number.isFinite(options.ttlMs) || options.ttlMs <= 0) throw new Error("Module availability TTL must be positive");
    this.now = options.now ?? Date.now;
  }

  async get(locale: string): Promise<boolean> {
    if (this.cached && this.now() < this.cached.expiresAt) return this.cached.available;
    try {
      this.refresh ??= this.reload(locale);
      return await this.refresh;
    } catch {
      return this.cached?.available ?? false;
    } finally {
      this.refresh = undefined;
    }
  }

  private async reload(locale: string): Promise<boolean> {
    const available = await this.probe(locale);
    this.cached = { available, expiresAt: this.now() + this.options.ttlMs };
    return available;
  }
}
