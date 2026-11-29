/**
 * Retries a GET/HEAD once when the connection itself fails.
 *
 * The site reaches the API over the internal Docker network (`http://<project>-api:8080`). During a
 * rolling deploy of the API, Docker DNS already lists the new container while it is still starting,
 * so one request can be refused. Traefik would hide this behind its health check; here a single retry
 * does. Timeouts, aborts, HTTP error responses and non-idempotent methods are never retried, and the
 * caller's timeout signal still bounds both attempts together.
 */
export function retryOnConnectionError(
  request: typeof fetch,
  delayMs = 150,
): typeof fetch {
  return async (input, init) => {
    try {
      return await request(input, init);
    } catch (error) {
      if (!isIdempotent(input, init) || isAbort(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return request(input, init);
    }
  };
}

function isIdempotent(
  input: Parameters<typeof fetch>[0],
  init: RequestInit | undefined,
): boolean {
  const method = (
    init?.method ?? (input instanceof Request ? input.method : "GET")
  ).toUpperCase();
  return method === "GET" || method === "HEAD";
}

function isAbort(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "AbortError" || error.name === "TimeoutError")
  );
}
