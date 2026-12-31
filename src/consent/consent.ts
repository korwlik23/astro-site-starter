/** What a visitor decided about statistics. It stays in their browser and is never sent anywhere. */
export type ConsentChoice = "granted" | "denied";

export const consentStorageKey = "site.statistics-consent";

type ConsentStorage = Pick<Storage, "getItem" | "setItem">;

export function readConsent(storage: ConsentStorage | undefined): ConsentChoice | undefined {
  try {
    const value = storage?.getItem(consentStorageKey);
    return value === "granted" || value === "denied" ? value : undefined;
  } catch {
    return undefined; // storage is blocked
  }
}

export function saveConsent(storage: ConsentStorage | undefined, choice: ConsentChoice): void {
  try {
    storage?.setItem(consentStorageKey, choice);
  } catch {
    // Storage is blocked: the choice holds for this page only.
  }
}

/** A browser that signals Global Privacy Control has already answered no, so it is not asked. */
export function currentConsent(
  storage: ConsentStorage | undefined,
  browser: { globalPrivacyControl?: boolean },
): ConsentChoice | undefined {
  return readConsent(storage) ?? (browser.globalPrivacyControl === true ? "denied" : undefined);
}
