"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { formatMessage } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

export type GitHubTexts = {
  titleLastYear: string;
  titleYear: string;
  contributions: string;
  lastYear: string;
  less: string;
  more: string;
  openProfile: string;
  dayTooltip: string;
  dayTooltipOne: string;
  dayTooltipZero: string;
};

/* This site's own route (app/api/github/[year]) reads github.com directly, so private contributions
   show as soon as GitHub shows them. The public key-less API is the fallback
   (https://github.com/grubersjoe/github-contributions-api); it can serve data that is hours old. */
const OWN_API = "/api/github";
const API = "https://github-contributions-api.jogruber.de/v4";

type ApiResponse = { total: Record<string, number>; contributions: Day[] };

const getJson = (url: string) => fetch(url).then((r) => (r.ok ? (r.json() as Promise<ApiResponse>) : Promise.reject(r.status)));

function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** Empty calendar shown while loading or if the API is unreachable. */
function emptyRange(year: "last" | number, now: number): Day[] {
  const end = year === "last" ? new Date(now) : new Date(Date.UTC(year, 11, 31));
  const start = year === "last" ? new Date(end.getTime() - 364 * 864e5) : new Date(Date.UTC(year, 0, 1));
  const days: Day[] = [];
  for (let t = start.getTime(); t <= end.getTime(); t += 864e5) days.push({ date: isoDay(new Date(t)), count: 0, level: 0 });
  return days;
}

function toWeeks(days: Day[]) {
  const weeks: (Day | null)[][] = [];
  if (!days.length) return weeks;
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  let week: (Day | null)[] = Array.from({ length: first }, () => null);
  for (const d of days) {
    week.push(d);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push([...week, ...Array.from({ length: 7 - week.length }, () => null)]);
  return weeks;
}

export function GitHubActivity({
  username,
  profileUrl,
  locale,
  t,
  years,
}: {
  username: string;
  profileUrl: string;
  locale: Locale;
  t: GitHubTexts;
  /** Calendar years offered after "This year" (newest first). */
  years: number[];
}) {
  const [year, setYear] = useState<"last" | number>("last");
  const [data, setData] = useState<Record<string, { days: Day[]; total: number }>>({});
  const [hover, setHover] = useState<Day | null>(null);
  /* "Today" is read after mount: reading the clock during render would block prerendering.
     Until then the empty grid ends on 31 Dec of the newest year offered. */
  const [now, setNow] = useState<number>(() => Date.UTC(years[0] ?? 2026, 11, 31));
  useEffect(() => setNow(Date.now()), []);

  useEffect(() => {
    const key = String(year);
    if (data[key]) return;
    let cancelled = false;
    getJson(`${OWN_API}/${year}`)
      .catch(() => getJson(`${API}/${encodeURIComponent(username)}?y=${year}`))
      .then((json) => {
        if (cancelled) return;
        const days = json.contributions ?? [];
        const total = year === "last" ? (json.total?.lastYear ?? 0) : (json.total?.[key] ?? days.reduce((s, d) => s + d.count, 0));
        setData((prev) => ({ ...prev, [key]: { days, total } }));
      })
      .catch(() => {
        if (!cancelled) setData((prev) => ({ ...prev, [key]: { days: [], total: -1 } }));
      });
    return () => {
      cancelled = true;
    };
  }, [year, username, data]);

  const current = data[String(year)];
  const days = current?.days.length ? current.days : emptyRange(year, now);
  const weeks = useMemo(() => toWeeks(days), [days]);

  const monthFmt = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }), [locale]);
  const dayFmt = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }), [locale]);

  const months = useMemo(() => {
    const labels: { col: number; label: string }[] = [];
    let last = -1;
    weeks.forEach((w, col) => {
      const firstDay = w.find(Boolean);
      if (!firstDay) return;
      const m = new Date(`${firstDay.date}T00:00:00Z`).getUTCMonth();
      if (m !== last) {
        if (col < weeks.length - 2) labels.push({ col, label: monthFmt.format(new Date(`${firstDay.date}T00:00:00Z`)) });
        last = m;
      }
    });
    return labels;
  }, [weeks, monthFmt]);

  const title = year === "last" ? t.titleLastYear : formatMessage(t.titleYear, { year }, locale);
  const total = current && current.total >= 0 ? new Intl.NumberFormat(locale).format(current.total) : "—";

  const tip = (d: Day) => {
    const date = dayFmt.format(new Date(`${d.date}T00:00:00Z`));
    if (d.count === 0) return formatMessage(t.dayTooltipZero, { date }, locale);
    if (d.count === 1) return formatMessage(t.dayTooltipOne, { date }, locale);
    return formatMessage(t.dayTooltip, { count: d.count, date }, locale);
  };

  return (
    <div className="gh-card">
      <div className="gh-card-head">
        <div className="gh-card-title-group">
          <h3 className="gh-card-title">{title}</h3>
          <a
            href={profileUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={formatMessage(t.openProfile, { username }, locale)}
            className="gh-handle"
          >
            <span dir="ltr">@{username}</span>
            <ArrowUpRight size={14} className="gh-handle-arrow rtl:-scale-x-100" aria-hidden="true" />
          </a>
        </div>
        <div className="gh-total-group">
          <span className="gh-total-num">{total}</span>
          <span className="gh-total-label">{t.contributions}</span>
        </div>
      </div>

      <div className="gh-scroll-wrap">
        <div className="gh-grid-shell" style={{ "--gh-cols": weeks.length } as CSSProperties}>
          <div className="gh-months" aria-hidden="true">
            {months.map((m) => (
              <span key={`${m.col}-${m.label}`} className="gh-month-label" style={{ insetInlineStart: `${(m.col / weeks.length) * 100}%` }}>
                {m.label}
              </span>
            ))}
          </div>
          <div className="gh-grid" role="grid" aria-label={title}>
            {weeks.map((week, wi) => (
              <div key={wi} className="gh-col" role="row">
                {week.map((d, di) =>
                  d ? (
                    <span
                      key={d.date}
                      role="gridcell"
                      tabIndex={-1}
                      aria-label={tip(d)}
                      title={tip(d)}
                      data-level={d.level || undefined}
                      className={`gh-cell${hover?.date === d.date ? " is-hovered" : ""}`}
                      onMouseEnter={() => setHover(d)}
                      onMouseLeave={() => setHover(null)}
                    />
                  ) : (
                    <span key={`s-${di}`} className="gh-cell gh-cell--spacer" aria-hidden="true" />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="gh-card-foot">
        <div className="gh-years" role="group" aria-label={title}>
          {(["last", ...years] as const).map((y) => (
            <button
              key={String(y)}
              type="button"
              className={`gh-year-btn${year === y ? " is-active" : ""}`}
              aria-pressed={year === y}
              onClick={() => setYear(y)}
            >
              {y === "last" ? t.lastYear : y}
            </button>
          ))}
        </div>
        <div className="gh-foot-right">
          {hover ? (
            <span className="gh-live-tip" aria-live="polite">
              {tip(hover)}
            </span>
          ) : (
            <div className="gh-legend" aria-hidden="true">
              <span className="gh-legend-label">{t.less}</span>
              {[0, 1, 2, 3, 4].map((l) => (
                <span key={l} className="gh-legend-sq" data-level={l || undefined} />
              ))}
              <span className="gh-legend-label">{t.more}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
