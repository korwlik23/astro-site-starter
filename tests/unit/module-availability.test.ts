import { describe, expect, it, vi } from "vitest";

import { ModuleAvailability } from "../../src/cms/module-availability";

describe("module availability", () => {
  it("asks once per TTL, also when pages render at the same time", async () => {
    let now = 0;
    const probe = vi.fn().mockResolvedValueOnce(true).mockResolvedValue(false);
    const availability = new ModuleAvailability(probe, { ttlMs: 1_000, now: () => now });
    expect(await Promise.all([availability.get("en"), availability.get("th")])).toEqual([true, true]);
    now = 999;
    expect(await availability.get("en")).toBe(true);
    expect(probe).toHaveBeenCalledTimes(1);
    now = 1_000;
    expect(await availability.get("en")).toBe(false);
  });

  it("never fails a page: keeps the last answer, else the module is off", async () => {
    let now = 0;
    const probe = vi.fn().mockResolvedValueOnce(true).mockRejectedValue(new Error("down"));
    const availability = new ModuleAvailability(probe, { ttlMs: 10, now: () => now });
    await availability.get("en");
    now = 20;
    expect(await availability.get("en")).toBe(true);
    const cold = new ModuleAvailability(async () => { throw new Error("down"); }, { ttlMs: 10 });
    expect(await cold.get("en")).toBe(false);
  });
});
