import en from "@/messages/en.json";
import hi from "@/messages/hi.json";
import type { Locale } from "./i18n";
import { makeT } from "./format";

/**
 * UI text for every page lives in /messages/{en,hi}.json (same keys in every file).
 * English is the fallback for any key a translation leaves out.
 */
export type AppMessages = typeof en;
export type Namespace = keyof AppMessages;

const catalogs: Record<Locale, unknown> = { en, hi };

function merge(base: unknown, over: unknown): unknown {
  if (over === undefined || over === null) return base;
  if (typeof base !== "object" || base === null || Array.isArray(base)) return over;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
    out[k] = merge((base as Record<string, unknown>)[k], v);
  }
  return out;
}

const cache = new Map<Locale, AppMessages>();

export function getMessages(locale: Locale): AppMessages {
  let m = cache.get(locale);
  if (!m) {
    m = (locale === "en" ? en : merge(en, catalogs[locale])) as AppMessages;
    cache.set(locale, m);
  }
  return m;
}

/** Server-side translator: const t = getT(locale, "Footer"); t("rights", { year }) */
export function getT<N extends Namespace>(locale: Locale, ns: N) {
  return makeT(getMessages(locale)[ns], locale);
}
