export const locales = ["en", "hi"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeMeta: Record<
  Locale,
  { code: string; name: string; dir: "ltr" | "rtl"; ogLocale: string; dateLocale: string }
> = {
  en: { code: "EN", name: "English", dir: "ltr", ogLocale: "en_US", dateLocale: "en-US" },
  hi: { code: "HI", name: "हिंदी", dir: "ltr", ogLocale: "hi_IN", dateLocale: "hi-IN" },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function dirOf(locale: Locale) {
  return localeMeta[locale].dir;
}

/** Build an internal link for a locale: href("en", "/projects") -> "/en/projects". */
export function href(locale: Locale, path = "") {
  if (!path || path === "/") return `/${locale}`;
  if (path.startsWith("#")) return `/${locale}/${path}`;
  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Swap the locale segment of a pathname: "/en/projects" -> "/hi/projects". */
export function switchLocalePath(pathname: string, to: Locale) {
  const parts = pathname.split("/");
  if (parts.length > 1 && isLocale(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join("/") || `/${to}`;
}

/**
 * A value that can be written once (plain string) or per language.
 * English is the fallback, so `{ en: "Hello", hi: "नमस्ते" }` works for any locale.
 */
export type Localized<T = string> = T | ({ en: T } & Partial<Record<Exclude<Locale, "en">, T>>);

function isLocalizedRecord<T>(value: Localized<T>): value is { en: T } & Partial<Record<Locale, T>> {
  return typeof value === "object" && value !== null && !Array.isArray(value) && "en" in (value as object);
}

/** Resolve a Localized value for the current locale (falls back to English). */
export function tr<T>(value: Localized<T>, locale: Locale): T {
  if (isLocalizedRecord(value)) return (value[locale] ?? value.en) as T;
  return value as T;
}

type DeepPartial<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

/** Message catalog: English is complete, other languages may leave keys out (English is used). */
export type Messages<T> = { en: T } & Partial<Record<Exclude<Locale, "en">, DeepPartial<T>>>;

/** Widen string literals so translations type-check against the English shape. */
export type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : T extends object
      ? { -readonly [K in keyof T]: Widen<T[K]> }
      : T;

export function defineMessages<T>(messages: { en: T } & Partial<Record<Exclude<Locale, "en">, DeepPartial<Widen<T>>>>) {
  return messages as Messages<Widen<T>>;
}

function deepMerge<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base;
  if (typeof base !== "object" || base === null || Array.isArray(base)) return override as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    out[key] = deepMerge((base as Record<string, unknown>)[key], value);
  }
  return out as T;
}

/** Pick the messages for a locale, filling any missing keys from English. */
export function pick<T>(messages: Messages<T>, locale: Locale): T {
  if (locale === "en") return messages.en;
  return deepMerge(messages.en, messages[locale]);
}

/** Replace {name} placeholders: fmt("Hi {name}", { name: "Sam" }). */
export function fmt(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}

/** Two-digit index used across the design: 1 -> "01". */
export function pad2(n: number) {
  return String(n).padStart(2, "0");
}
