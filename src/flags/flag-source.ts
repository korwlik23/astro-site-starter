import { createHash } from "node:crypto";

export interface PublicFlag {
  key: string;
  enabled: boolean;
  rollout_percentage: number;
}

export interface FlagSourceOptions {
  ttlMs: number;
  now?: () => number;
}

/**
 * Public feature flags of the back office, cached for a short TTL. An unknown flag is off. A failed
 * read never fails a page: the last flags stay, else every flag is off.
 */
export class FlagSource {
  private cached?: { flags: ReadonlyMap<string, PublicFlag>; expiresAt: number };
  private refresh: Promise<ReadonlyMap<string, PublicFlag>> | undefined;
  private readonly now: () => number;

  constructor(
    private readonly load: () => Promise<readonly PublicFlag[]>,
    private readonly options: FlagSourceOptions,
  ) {
    if (!Number.isFinite(options.ttlMs) || options.ttlMs <= 0) throw new Error("Flag TTL must be positive");
    this.now = options.now ?? Date.now;
  }

  /** Without a subject, a flag in partial rollout is off: cached pages look the same for everybody. */
  async isOn(key: string, subject?: string): Promise<boolean> {
    const flag = (await this.flags()).get(key);
    if (flag === undefined || !flag.enabled) return false;
    if (flag.rollout_percentage >= 100) return true;
    return subject !== undefined && rolloutBucket(key, subject) < flag.rollout_percentage;
  }

  private async flags(): Promise<ReadonlyMap<string, PublicFlag>> {
    if (this.cached && this.now() < this.cached.expiresAt) return this.cached.flags;
    try {
      this.refresh ??= this.reload();
      return await this.refresh;
    } catch {
      return this.cached?.flags ?? new Map();
    } finally {
      this.refresh = undefined;
    }
  }

  private async reload(): Promise<ReadonlyMap<string, PublicFlag>> {
    const flags = new Map((await this.load()).map((flag) => [flag.key, flag]));
    this.cached = { flags, expiresAt: this.now() + this.options.ttlMs };
    return flags;
  }
}

/** The bucket of the API (0-99): the same subject gets the same answer on the server and here. */
export function rolloutBucket(key: string, subject: string): number {
  return createHash("sha256").update(`${key}:${subject}`).digest().readUInt32BE(0) % 100;
}
