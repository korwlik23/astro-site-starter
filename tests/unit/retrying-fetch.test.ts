import { describe, expect, it, vi } from "vitest";

import { retryOnConnectionError } from "../../src/api/retrying-fetch";

const ok = () => new Response("{}", { status: 200 });
const refused = () =>
  Object.assign(new TypeError("fetch failed"), {
    cause: { code: "ECONNREFUSED" },
  });

describe("retryOnConnectionError", () => {
  it("retries a GET once when the connection fails (API container still starting)", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(refused())
      .mockResolvedValueOnce(ok());
    const response = await retryOnConnectionError(
      request,
      0,
    )("http://shop-api:8080/api/v1/locales");
    expect(response.status).toBe(200);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("gives up after one retry", async () => {
    const request = vi.fn<typeof fetch>().mockRejectedValue(refused());
    await expect(
      retryOnConnectionError(request, 0)("http://shop-api:8080/"),
    ).rejects.toThrow("fetch failed");
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("does not retry a timeout", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new DOMException("timed out", "TimeoutError"));
    await expect(
      retryOnConnectionError(request, 0)("http://shop-api:8080/"),
    ).rejects.toThrow("timed out");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("does not retry a POST", async () => {
    const request = vi.fn<typeof fetch>().mockRejectedValue(refused());
    await expect(
      retryOnConnectionError(request, 0)("http://shop-api:8080/", {
        method: "POST",
      }),
    ).rejects.toThrow();
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("does not retry an HTTP error response", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response("", { status: 503 }));
    const response = await retryOnConnectionError(
      request,
      0,
    )("http://shop-api:8080/");
    expect(response.status).toBe(503);
    expect(request).toHaveBeenCalledTimes(1);
  });
});
