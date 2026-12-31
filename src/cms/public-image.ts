import type { PublicAPIClient } from "../api/client";
import { APIRequestError } from "../api/errors";
import { isPublicID } from "../blocks/block-content";

/**
 * Serves an uploaded image from the address of the site, so browsers never need
 * to reach the API. The API decides whether a visitor may see the image.
 */
export async function publicImageResponse(
  api: PublicAPIClient,
  translationID: string,
  assetID: string,
  etag: string | undefined,
): Promise<Response> {
  if (!isPublicID(translationID) || !isPublicID(assetID)) return failure(404);
  let upstream: Response;
  try {
    upstream = await api.getImage(translationID, assetID, etag);
  } catch (error) {
    if (error instanceof APIRequestError) return failure(error.status === 404 || error.status === 429 ? error.status : 503);
    throw error;
  }
  const headers = new Headers({
    "content-security-policy": "default-src 'none'; sandbox",
    "x-content-type-options": "nosniff",
  });
  for (const name of ["cache-control", "content-length", "content-type", "etag"]) {
    const value = upstream.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  if (upstream.status === 304) return new Response(null, { status: 304, headers });
  if (!(headers.get("content-type") ?? "").startsWith("image/")) {
    await upstream.body?.cancel();
    return failure(502);
  }
  return new Response(upstream.body, { status: 200, headers });
}

function failure(status: number): Response {
  return new Response(null, { status, headers: { "cache-control": "no-store" } });
}
