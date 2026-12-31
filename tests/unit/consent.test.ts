import { describe, expect, it, vi } from "vitest";

import { APIRequestError } from "../../src/api/errors";
import { consentStorageKey, currentConsent, readConsent, saveConsent } from "../../src/consent/consent";
import { pageViewResponse } from "../../src/consent/page-view";

const storage = (value?: string) => {
  const values = new Map(value === undefined ? [] : [[consentStorageKey, value]]);
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, next: string) => void values.set(key, next) };
};
const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };

describe("consent", () => {
  it("is undecided until the visitor chooses, and survives blocked storage", () => {
    const own = storage();
    expect(readConsent(own)).toBeUndefined();
    saveConsent(own, "denied");
    expect(readConsent(own)).toBe("denied");
    expect(readConsent(storage("yes"))).toBeUndefined();
    expect(readConsent(blocked)).toBeUndefined();
    expect(() => saveConsent(blocked, "granted")).not.toThrow();
  });

  it("takes Global Privacy Control as no, unless the visitor chose here", () => {
    expect(currentConsent(storage(), { globalPrivacyControl: true })).toBe("denied");
    expect(currentConsent(storage("granted"), { globalPrivacyControl: true })).toBe("granted");
    expect(currentConsent(storage(), {})).toBeUndefined();
  });
});

function send(body: unknown, headers: Record<string, string> = {}) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return new Request("http://site.test/stats/view", {
    method: "POST", body: text, headers: { "content-length": String(text.length), "user-agent": "Safari", ...headers },
  });
}

describe("page view relay", () => {
  it("splits the language from the address and passes the browser name on", async () => {
    const recordPageView = vi.fn().mockResolvedValue(undefined);
    const response = await pageViewResponse({ recordPageView }, send({ consent: "granted", path: "/th/%E0%B8%9A%E0%B9%89%E0%B8%B2%E0%B8%99/" }, { "sec-fetch-site": "same-origin" }));
    expect(response.status).toBe(204);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(recordPageView).toHaveBeenCalledWith({ locale: "th", path: "/บ้าน/" }, "Safari");
    await pageViewResponse({ recordPageView }, send({ consent: "granted", path: "/en" }));
    expect(recordPageView).toHaveBeenLastCalledWith({ locale: "en", path: "/" }, "Safari");
  });

  it("refuses other sites, missing consent and odd bodies without asking the API", async () => {
    const recordPageView = vi.fn();
    expect((await pageViewResponse({ recordPageView }, send({ consent: "granted", path: "/en" }, { "sec-fetch-site": "cross-site" }))).status).toBe(403);
    for (const body of [{ path: "/en" }, { consent: "denied", path: "/en" }, { consent: "granted", path: "/en?a=1" }, { consent: "granted", path: "/en/%zz" }, "null", "x", `"${"a".repeat(5_000)}"`])
      expect((await pageViewResponse({ recordPageView }, send(body))).status).toBe(400);
    expect(recordPageView).not.toHaveBeenCalled();
  });

  it.each([[404, 404], [429, 429], [500, 503]])("answers %i of the API with %i", async (status, expected) => {
    const recordPageView = vi.fn().mockRejectedValue(new APIRequestError("failed", status));
    expect((await pageViewResponse({ recordPageView }, send({ consent: "granted", path: "/en" }))).status).toBe(expected);
  });
});
