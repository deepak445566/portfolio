import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n";

const REMOVED_LOCALES = ["ar", "fr"];

/** Pick the best language: saved choice (cookie) → browser language → English. */
function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get("NEXT_LOCALE")?.value;
  if (saved && isLocale(saved)) return saved;
  const header = request.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const code = part.split(";")[0]?.trim().slice(0, 2).toLowerCase();
    if (code && isLocale(code)) return code;
  }
  return defaultLocale;
}

/** Every page lives under /{locale}/… — send bare URLs like "/" or "/projects" to the right language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) return;

  const url = request.nextUrl.clone();
  /* Arabic and French were removed: send their old links to the same page in the visitor's language. */
  const rest = REMOVED_LOCALES.includes(first) ? pathname.slice(first.length + 1) : pathname;
  url.pathname = `/${preferredLocale(request)}${rest === "/" ? "" : rest}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes and files with an extension (images, icons, robots.txt …).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};

