import { describe, expect, it, vi } from "vitest";

import { PublicAPIClient } from "../../src/api/client";

const hit = {
  content_id: "c1", kind: "post", slug: "house", path: "/house", title: "รับสร้างบ้าน", summary: "ทีมช่าง",
  updated_at: "2026-12-31T00:00:00Z",
};

function clientAnswering(status: number, body: unknown) {
  const request = vi.fn<(url: URL) => Promise<Response>>(async () => Response.json(body, { status }));
  return { request, client: new PublicAPIClient("http://api.test/api/v1", request as unknown as typeof fetch) };
}

describe("public search client", () => {
  it("sends the text encoded and reads the page of results", async () => {
    const { client, request } = clientAnswering(200, { items: [hit], has_more: true });
    await expect(client.search("th", "บ้าน & สวน", 10, 20)).resolves.toEqual({ items: [hit], has_more: true });
    const url = request.mock.calls[0]![0];
    expect(url.pathname).toBe("/api/v1/public/search/th");
    expect(Object.fromEntries(url.searchParams)).toEqual({ q: "บ้าน & สวน", limit: "10", offset: "20" });
  });

  it("rejects an answer that does not match the contract", async () => {
    const { client } = clientAnswering(200, { items: [{ ...hit, kind: "script" }], has_more: false });
    await expect(client.search("th", "บ้าน", 10, 0)).rejects.toMatchObject({ status: 502 });
  });

  it("tells a disabled module from one that only refuses the empty question", async () => {
    await expect(clientAnswering(404, {}).client.searchAvailable("th")).resolves.toBe(false);
    await expect(clientAnswering(400, {}).client.searchAvailable("th")).resolves.toBe(true);
    await expect(clientAnswering(429, {}).client.searchAvailable("th")).resolves.toBe(true);
    await expect(clientAnswering(500, {}).client.searchAvailable("th")).rejects.toMatchObject({ status: 500 });
  });
});
