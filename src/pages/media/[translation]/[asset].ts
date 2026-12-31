import type { APIRoute } from "astro";

import { publicImageResponse } from "../../../cms/public-image";
import { getSiteRuntime } from "../../../runtime/site-runtime";

export const prerender = false;

export const GET: APIRoute = ({ params, request }) =>
  publicImageResponse(
    getSiteRuntime().publicApi,
    params.translation ?? "",
    params.asset ?? "",
    request.headers.get("if-none-match") ?? undefined,
  );
