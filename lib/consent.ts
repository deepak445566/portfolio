/**
 * Cookie-consent state, stored exactly like the original site:
 *   localStorage "ab_consent"   → JSON { necessary: true, analytics, preferences, decidedAt, version }
 *   localStorage "ab_consent_v" → "1"
 *   cookie       "ab_consent"   → "analytics" | "prefs" | "essential" (1 year, path=/, SameSite=Lax)
 *   localStorage "ab_consent_dismissed_v1" → "1" once the banner has been answered
 * Every change fires `window` CustomEvent "ab:consent-changed" with the new state as `detail`.
 *
 * No analytics request is ever sent from here: only the visitor's choice is stored.
 * Safe to import from server code (every function touches the browser only when called).
 */

export const CONSENT_STORAGE_KEY = "ab_consent";
export const CONSENT_VERSION_KEY = "ab_consent_v";
export const CONSENT_COOKIE_NAME = "ab_consent";
export const CONSENT_DISMISSED_KEY = "ab_consent_dismissed_v1";
export const CONSENT_VERSION = 1;

/** Fired on `window` after the consent changes; `event.detail` is the new ConsentState. */
export const CONSENT_CHANGED_EVENT = "ab:consent-changed";
/** Dispatch on `window` to open the cookie-preferences modal (see openConsentPreferences). */
export const CONSENT_OPEN_EVENT = "ab:consent-open";

export type ConsentChoice = { analytics: boolean; preferences: boolean };

export type ConsentState = {
  necessary: true;
  analytics: boolean;
  preferences: boolean;
  /** ms since epoch when the visitor decided. */
  decidedAt: number;
  version: number;
};

const COOKIE_MAX_AGE_MS = 31536e6; // 365 days

function getItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setItem(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

/** The stored consent, or null when the visitor has not decided yet (or storage is unreadable). */
export function readConsent(): ConsentState | null {
  if (typeof window === "undefined") return null;
  const raw = getItem(CONSENT_STORAGE_KEY);
  const version = Number(getItem(CONSENT_VERSION_KEY));
  if (!raw || !version || version < 1) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || !parsed) return null;
    const value = parsed as Partial<Record<keyof ConsentState, unknown>>;
    return {
      necessary: true,
      analytics: !!value.analytics,
      preferences: !!value.preferences,
      decidedAt: typeof value.decidedAt === "number" ? value.decidedAt : 0,
      version,
    };
  } catch {
    return null;
  }
}

/** True only when the visitor allowed analytics. */
export function hasAnalyticsConsent(): boolean {
  return readConsent()?.analytics === true;
}

/** True when the visitor allowed preference storage (theme, language …). */
export function hasPreferencesConsent(): boolean {
  return readConsent()?.preferences === true;
}

/** Subscribe to consent changes. Returns the unsubscribe function. */
export function onConsentChange(callback: (state: ConsentState) => void): () => void {
  const listener = (event: Event) => callback((event as CustomEvent<ConsentState>).detail);
  window.addEventListener(CONSENT_CHANGED_EVENT, listener);
  return () => window.removeEventListener(CONSENT_CHANGED_EVENT, listener);
}

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  const expires = new Date();
  expires.setTime(expires.getTime() + COOKIE_MAX_AGE_MS);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
}

/** Store a decision (localStorage + cookie) and broadcast CONSENT_CHANGED_EVENT. Call from event handlers only. */
export function writeConsent(choice: ConsentChoice): ConsentState {
  const state: ConsentState = {
    necessary: true,
    analytics: !!choice.analytics,
    preferences: !!choice.preferences,
    decidedAt: Date.now(),
    version: CONSENT_VERSION,
  };
  setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  setItem(CONSENT_VERSION_KEY, String(CONSENT_VERSION));
  try {
    writeCookie(CONSENT_COOKIE_NAME, state.analytics ? "analytics" : state.preferences ? "prefs" : "essential");
  } catch {
    /* cookies unavailable */
  }
  window.dispatchEvent(new CustomEvent<ConsentState>(CONSENT_CHANGED_EVENT, { detail: state }));
  return state;
}

/** Whether the banner was already answered on this device. */
export function isConsentDismissed(): boolean {
  return getItem(CONSENT_DISMISSED_KEY) === "1";
}

export function markConsentDismissed() {
  setItem(CONSENT_DISMISSED_KEY, "1");
}

/** Open the cookie-preferences modal from anywhere (e.g. a "Manage cookies" button on /cookie-policy). */
export function openConsentPreferences() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}
