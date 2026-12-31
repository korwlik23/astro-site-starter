export interface SearchAvailabilityOptions {
  ttlMs: number;
  now?: () => number;
}

/**
 * Whether the API has its optional search module on, cached for a short TTL. It only decides if links
 * to search are shown, so a failed check never fails a page: the last answer stays, else search is hidden.
 */
export class SearchAvailability {
  private cached?: { available: boolean; expiresAt: number };
  private refresh: Promise<boolean> | undefined;
  private readonly now: () => number;

  constructor(
    private readonly probe: (locale: string) => Promise<boolean>,
    private readonly options: SearchAvailabilityOptions,
  ) {
    if (!Number.isFinite(options.ttlMs) || options.ttlMs <= 0) throw new Error("Search availability TTL must be positive");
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
