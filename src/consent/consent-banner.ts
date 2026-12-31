import { currentConsent, saveConsent, type ConsentChoice } from "./consent";

export const pageViewEndpoint = "/stats/view";

/** Runs in the browser. Pages are cached, so the banner is in every page and hidden until it is needed. */
export function startConsent(banner: HTMLElement, reopen: HTMLElement | null): void {
  const storage = browserStorage();
  let counted = false;

  const count = (): void => {
    if (counted) return;
    counted = true;
    const body = JSON.stringify({ consent: "granted", path: location.pathname });
    // keepalive: the view still counts when the visitor moves on at once. A lost view is no error.
    fetch(pageViewEndpoint, { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => undefined);
  };
  const choose = (choice: ConsentChoice): void => {
    saveConsent(storage, choice);
    banner.hidden = true;
    if (banner.contains(document.activeElement) || document.activeElement === document.body) reopen?.focus({ preventScroll: true });
    if (choice === "granted") count();
  };

  for (const button of banner.querySelectorAll<HTMLButtonElement>("[data-consent-choice]"))
    button.addEventListener("click", () => choose(button.dataset.consentChoice === "granted" ? "granted" : "denied"));
  reopen?.addEventListener("click", () => {
    banner.hidden = false;
    banner.querySelector("button")?.focus();
  });

  const consent = currentConsent(storage, navigator as Navigator & { globalPrivacyControl?: boolean });
  if (consent === undefined) banner.hidden = false;
  if (consent === "granted") count();
}

function browserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
