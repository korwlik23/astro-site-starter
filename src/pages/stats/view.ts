import type { APIRoute } from "astro";

import { pageViewResponse } from "../../consent/page-view";
import { getSiteRuntime } from "../../runtime/site-runtime";

export const prerender = false;

export const POST: APIRoute = ({ request }) => pageViewResponse(getSiteRuntime().publicApi, request);
