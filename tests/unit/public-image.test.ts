import { describe, expect, it } from "vitest";

import { PublicAPIClient } from "../../src/api/client";
import { publicImageResponse } from "../../src/cms/public-image";

function clientAnswering(response: Response, requests: Request[] = []): PublicAPIClient {
  return new PublicAPIClient("http://api.test/api/v1", async (input, init) => {
    requests.push(new Request(input, init));
    return response;
  });
}

describe("public image", () => {
  it("passes the image on with only the headers a browser needs", async () => {
    const requests: Request[] = [];
    const upstream = new Response("bytes", { headers: { "content-type": "image/png", etag: '"a"', "set-cookie": "x=1", "cache-control": "public, max-age=300" } });
    const response = await publicImageResponse(clientAnswering(upstream, requests), "translation-1", "asset-1", '"old"');

    expect(requests[0]?.url).toBe("http://api.test/api/v1/public/media/translation-1/asset-1");
    expect(requests[0]?.headers.get("if-none-match")).toBe('"old"');
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("bytes");
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("content-security-policy")).toContain("default-src 'none'");
    expect(response.headers.has("set-cookie")).toBe(false);
  });

  it("answers 304 and hides anything that is not an image", async () => {
    expect((await publicImageResponse(clientAnswering(new Response(null, { status: 304 })), "t", "a", '"a"')).status).toBe(304);
    const page = new Response("<html>", { headers: { "content-type": "text/html" } });
    expect((await publicImageResponse(clientAnswering(page), "t", "a", undefined)).status).toBe(502);
  });

  it("refuses odd IDs without asking the API and reports failures plainly", async () => {
    const requests: Request[] = [];
    expect((await publicImageResponse(clientAnswering(new Response(), requests), "..", "a", undefined)).status).toBe(404);
    expect(requests).toHaveLength(0);
    const missing = await publicImageResponse(clientAnswering(new Response("secret", { status: 404 })), "t", "a", undefined);
    expect([missing.status, missing.headers.get("cache-control")]).toEqual([404, "no-store"]);
    expect((await publicImageResponse(clientAnswering(new Response("", { status: 500 })), "t", "a", undefined)).status).toBe(503);
    expect((await publicImageResponse(clientAnswering(new Response("", { status: 429 })), "t", "a", undefined)).status).toBe(429);
  });
});
