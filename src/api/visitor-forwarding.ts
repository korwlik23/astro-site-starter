import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Forwards the visitor's address to the API as X-Forwarded-For.
 *
 * The API rate-limits per client address. Without this every SSR call reaches the API from the site
 * container's address, so all visitors share one budget and a busy site gets 429 → 503. The site
 * acts like any proxy: it appends its peer (Traefik) to the chain Traefik sent. The API walks the
 * chain from the right, skips the proxies it trusts (TRUSTED_PROXY_CIDRS) and rate-limits the first
 * address it does not trust, so a value a visitor forges at the left end is never the one chosen.
 */
const visitor = new AsyncLocalStorage<string>();

const maxIncomingLength = 2_048;

/** The chain to send upstream: the incoming X-Forwarded-For plus the peer that sent it. */
export function forwardedChain(
  incoming: string | null,
  peer: string | undefined,
): string | undefined {
  const trimmed = incoming?.trim() ?? "";
  const chain =
    trimmed !== "" && trimmed.length <= maxIncomingLength ? [trimmed] : [];
  if (peer !== undefined && peer.trim() !== "") chain.push(peer.trim());
  return chain.length === 0 ? undefined : chain.join(", ");
}

/** Runs one visitor request; API calls made inside it carry that visitor's chain. */
export function runWithVisitor<T>(chain: string | undefined, fn: () => T): T {
  return chain === undefined ? fn() : visitor.run(chain, fn);
}

export function forwardVisitorAddress(request: typeof fetch): typeof fetch {
  return (input, init) => {
    const chain = visitor.getStore();
    if (chain === undefined) return request(input, init);
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    );
    headers.set("x-forwarded-for", chain);
    return request(input, { ...init, headers });
  };
}
