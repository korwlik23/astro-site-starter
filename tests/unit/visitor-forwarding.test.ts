import { describe, expect, it, vi } from "vitest";

import {
  forwardVisitorAddress,
  forwardedChain,
  runWithVisitor,
} from "../../src/api/visitor-forwarding";

const sentHeader = (request: ReturnType<typeof vi.fn<typeof fetch>>) =>
  new Headers(request.mock.calls[0]?.[1]?.headers).get("x-forwarded-for");

describe("forwardedChain", () => {
  it("appends the peer (Traefik) to the chain Traefik sent, like any proxy", () => {
    expect(forwardedChain("203.0.113.7, 162.158.1.1", "172.18.0.2")).toBe(
      "203.0.113.7, 162.158.1.1, 172.18.0.2",
    );
  });

  it("uses the peer alone when there is no incoming header", () => {
    expect(forwardedChain(null, "172.18.0.2")).toBe("172.18.0.2");
  });

  it("drops an oversized incoming header instead of forwarding it", () => {
    expect(forwardedChain("1.1.1.1,".repeat(1_000), "172.18.0.2")).toBe(
      "172.18.0.2",
    );
  });

  it("returns undefined when nothing is known", () => {
    expect(forwardedChain(null, undefined)).toBeUndefined();
  });
});

describe("forwardVisitorAddress", () => {
  it("sends the visitor chain to the API so rate limits apply per visitor", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}"));
    await runWithVisitor("203.0.113.7, 172.18.0.2", () =>
      forwardVisitorAddress(request)("http://shop-api:8080/api/v1/locales", {
        headers: { accept: "application/json" },
      }),
    );
    expect(sentHeader(request)).toBe("203.0.113.7, 172.18.0.2");
    expect(new Headers(request.mock.calls[0]?.[1]?.headers).get("accept")).toBe(
      "application/json",
    );
  });

  it("sends no header outside a visitor request (startup, background refresh)", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}"));
    await forwardVisitorAddress(request)("http://shop-api:8080/");
    expect(sentHeader(request)).toBeNull();
  });

  it("keeps each concurrent visitor's chain separate", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}"));
    const fetcher = forwardVisitorAddress(request);
    await Promise.all([
      runWithVisitor("198.51.100.1", async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        return fetcher("http://shop-api:8080/a");
      }),
      runWithVisitor("198.51.100.2", () => fetcher("http://shop-api:8080/b")),
    ]);
    const byUrl = Object.fromEntries(
      request.mock.calls.map(([url, init]) => [
        String(url),
        new Headers(init?.headers).get("x-forwarded-for"),
      ]),
    );
    expect(byUrl).toEqual({
      "http://shop-api:8080/a": "198.51.100.1",
      "http://shop-api:8080/b": "198.51.100.2",
    });
  });
});
