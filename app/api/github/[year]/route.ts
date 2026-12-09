import { cacheLife } from "next/cache";
import { site } from "@/content/site";

/**
 * GitHub contribution calendar for the home page widget, read straight from github.com
 * (the same public graph your profile shows, private contributions included when that profile
 * setting is on). Cached for about an hour. `year` is "last" (the last 12 months) or a calendar year.
 * Response shape matches github-contributions-api.jogruber.de, which the widget falls back to.
 */

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

async function contributions(username: string, year: string) {
  "use cache";
  cacheLife("hours");

  const range = year === "last" ? "" : `?from=${year}-01-01&to=${year}-12-31`;
  const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions${range}`, {
    headers: { "User-Agent": "portfolio-contributions-widget", Accept: "text/html" },
  });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  const html = (await res.text()).replace(/\s+/g, " ");

  /* Day cells: <td … data-date="2026-01-05" id="contribution-day-component-0-1" data-level="2" …> */
  const cells = new Map<string, { date: string; level: number }>();
  for (const [tag] of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const date = attr(tag, "data-date");
    const id = attr(tag, "id");
    if (date && id) cells.set(id, { date, level: Number(attr(tag, "data-level") ?? 0) });
  }
  /* Counts live in the tooltips: <tool-tip for="contribution-day-component-0-1">3 contributions on …</tool-tip> */
  const counts = new Map<string, number>();
  for (const [tag, text] of html.matchAll(/<tool-tip\b[^>]*>([^<]*)<\/tool-tip>/g)) {
    const id = attr(tag, "for");
    if (id) counts.set(id, Number(text.match(/^\s*([\d,]+)\s+contribution/)?.[1]?.replace(/,/g, "") ?? 0));
  }
  if (cells.size === 0) throw new Error("No contribution calendar found");

  const days: Day[] = [...cells]
    .map(([id, c]) => ({ date: c.date, count: counts.get(id) ?? 0, level: Math.min(4, Math.max(0, c.level)) as Day["level"] }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const heading = html.match(/([\d,]+) contributions? in (?:the last year|\d{4})/)?.[1];
  const total = heading ? Number(heading.replace(/,/g, "")) : days.reduce((s, d) => s + d.count, 0);

  return { total: { [year === "last" ? "lastYear" : year]: total }, contributions: days };
}

export async function GET(_request: Request, { params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  if (year !== "last" && !/^20\d{2}$/.test(year)) return Response.json({ error: "Invalid year" }, { status: 400 });
  try {
    return Response.json(await contributions(site.github.username, year));
  } catch {
    return Response.json({ error: "GitHub unavailable" }, { status: 502 });
  }
}
