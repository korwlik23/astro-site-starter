import { describe, expect, it } from "vitest";

import { statusLocale } from "../../src/i18n/status-locale";

describe("status page locale", () => {
  it("uses a bundled locale from the first path segment and falls back to English", () => {
    expect(statusLocale("/th/blog/missing/")).toBe("th");
    expect(statusLocale("/TH/")).toBe("th");
    expect(statusLocale("/en/")).toBe("en");
    expect(statusLocale("/fr/page/")).toBe("en");
    expect(statusLocale("/")).toBe("en");
  });
});
