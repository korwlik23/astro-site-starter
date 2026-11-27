import { describe, expect, it, vi } from "vitest";

import { ThemeSource } from "../../src/themes/theme-source";

describe("theme source", () => {
  it("uses the CMS setting and caches it for the TTL", async () => {
    let now = 0;
    const fetchTheme = vi.fn().mockResolvedValue("swiss");
    const source = new ThemeSource(fetchTheme, "aurora", { ttlMs: 1_000, now: () => now });
    expect(await source.get()).toBe("swiss");
    now = 999;
    expect(await source.get()).toBe("swiss");
    expect(fetchTheme).toHaveBeenCalledTimes(1);
  });

  it("ignores unknown CMS values in favour of the deployment default", async () => {
    const source = new ThemeSource(async () => "neon", "editorial", { ttlMs: 1_000 });
    expect(await source.get()).toBe("editorial");
  });

  it("keeps the last good value, then the default, when the API is down", async () => {
    let now = 0;
    const fetchTheme = vi.fn().mockResolvedValueOnce("brutal").mockRejectedValue(new Error("down"));
    const source = new ThemeSource(fetchTheme, undefined, { ttlMs: 10, now: () => now });
    expect(await source.get()).toBe("brutal");
    now = 20;
    expect(await source.get()).toBe("brutal");

    const cold = new ThemeSource(async () => { throw new Error("down"); }, undefined, { ttlMs: 10 });
    expect(await cold.get()).toBe("aurora");
  });
});
