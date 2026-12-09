import { site } from "@/content/site";
import { tr, type Locale } from "./i18n";

type Values = Record<string, string | number | undefined>;

/** Values every message can use without passing them: {name}, {firstName}, {city} … (from content/site.ts). */
export function siteTokens(locale: Locale): Record<string, string> {
  const name = tr(site.name, locale);
  const location = tr(site.location, locale);
  return {
    name,
    firstName: name.split(/\s+/)[0] ?? name,
    location,
    city: location.split(/[,،]/)[0]?.trim() ?? location,
    timezone: site.timezone,
    email: site.email,
    domain: site.url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
  };
}

/* ------------------------------------------------------------------ *
 * Tiny ICU MessageFormat subset: {arg}, {n, plural, =0 {…} one {# x} other {# xs}},
 * {v, select, a {…} other {…}}. Enough for the site's messages.
 * ------------------------------------------------------------------ */

function findClose(s: string, open: number) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function parseOptions(body: string) {
  const options: Record<string, string> = {};
  let i = 0;
  while (i < body.length) {
    while (i < body.length && /\s/.test(body[i])) i++;
    let key = "";
    while (i < body.length && !/[\s{]/.test(body[i])) key += body[i++];
    while (i < body.length && /\s/.test(body[i])) i++;
    if (body[i] !== "{") break;
    const close = findClose(body, i);
    if (close < 0) break;
    options[key] = body.slice(i + 1, close);
    i = close + 1;
  }
  return options;
}

export function formatMessage(template: string, values: Values = {}, locale: Locale = "en"): string {
  let out = "";
  let i = 0;
  while (i < template.length) {
    const ch = template[i];
    if (ch !== "{") {
      out += ch;
      i++;
      continue;
    }
    const close = findClose(template, i);
    if (close < 0) {
      out += template.slice(i);
      break;
    }
    const inner = template.slice(i + 1, close);
    const [rawName, rawType, ...rest] = inner.split(",");
    const name = rawName.trim();
    const value = values[name];
    if (rawType === undefined) {
      out += value === undefined ? `{${inner}}` : String(value);
    } else {
      const type = rawType.trim();
      const options = parseOptions(rest.join(","));
      if (type === "plural") {
        const n = Number(value ?? 0);
        const exact = options[`=${n}`];
        const category = new Intl.PluralRules(locale).select(n);
        const chosen = exact ?? options[category] ?? options.other ?? "";
        out += formatMessage(chosen.replace(/#/g, new Intl.NumberFormat(locale).format(n)), values, locale);
      } else if (type === "select") {
        const chosen = options[String(value)] ?? options.other ?? "";
        out += formatMessage(chosen, values, locale);
      } else {
        out += value === undefined ? "" : String(value);
      }
    }
    i = close + 1;
  }
  return out;
}

type Leaf = string;
type Tree = { [key: string]: Leaf | Tree | Leaf[] | Tree[] };

function getPath(tree: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, key) => (node && typeof node === "object" ? (node as Tree)[key] : undefined), tree);
}

/**
 * Translator for one namespace of messages.
 *   const t = makeT(messages.Footer, locale);  t("rights", { year: 2026 })
 * Site tokens ({name}, {email} …) are filled in automatically.
 */
export function makeT(namespace: unknown, locale: Locale) {
  const tokens = siteTokens(locale);
  return (key: string, values: Values = {}) => {
    const raw = getPath(namespace, key);
    if (typeof raw !== "string") return key;
    return formatMessage(raw, { ...tokens, ...values }, locale);
  };
}

export type Translator = ReturnType<typeof makeT>;
