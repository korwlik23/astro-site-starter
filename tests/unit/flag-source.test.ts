import { describe, expect, it, vi } from "vitest";

import { FlagSource, rolloutBucket } from "../../src/flags/flag-source";

const flag = (key: string, enabled: boolean, rollout_percentage = 100) => ({ key, enabled, rollout_percentage });

describe("flag source", () => {
  it("turns on only known, enabled flags and reads them once per TTL", async () => {
    const load = vi.fn().mockResolvedValue([flag("new-home", true), flag("old", false)]);
    const flags = new FlagSource(load, { ttlMs: 1_000, now: () => 0 });
    expect(await Promise.all([flags.isOn("new-home"), flags.isOn("old"), flags.isOn("unknown")])).toEqual([true, false, false]);
    await flags.isOn("new-home");
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("decides a partial rollout per subject like the API does", async () => {
    // The vectors of the API test (feature_flags/domain/flag_test.go).
    const bucket = rolloutBucket("checkout", "user-1");
    expect(bucket).toBe(71);
    expect(rolloutBucket("beta", "ผู้ใช้")).toBe(57);
    const at = (percentage: number) => new FlagSource(async () => [flag("checkout", true, percentage)], { ttlMs: 10 });
    expect(await at(bucket + 1).isOn("checkout", "user-1")).toBe(true);
    expect(await at(bucket).isOn("checkout", "user-1")).toBe(false);
    expect(await at(99).isOn("checkout")).toBe(false);
  });

  it("never fails a page: keeps the last flags, else all are off", async () => {
    let now = 0;
    const load = vi.fn().mockResolvedValueOnce([flag("a", true)]).mockRejectedValue(new Error("down"));
    const flags = new FlagSource(load, { ttlMs: 10, now: () => now });
    await flags.isOn("a");
    now = 20;
    expect(await flags.isOn("a")).toBe(true);
    expect(await new FlagSource(async () => { throw new Error("down"); }, { ttlMs: 10 }).isOn("a")).toBe(false);
  });
});
