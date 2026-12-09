"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpDown,
  Award,
  BadgeCheck,
  LayoutGrid,
  Layers,
  Rows3,
  Search,
  SearchX,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { formatMessage } from "@/lib/format";
import { pad2, type Locale } from "@/lib/i18n";
import { CredentialPlate } from "./CredentialPlate";
import { CredentialDeck } from "./CredentialDeck";
import { CredentialLedger } from "./CredentialLedger";
import { CredentialViewer } from "./CredentialViewer";
import type { CertTexts } from "./texts";
import type { CredentialItem, ViewMode } from "./types";

type Kind = "all" | CredentialItem["kind"];
type Sort = "newest" | "oldest";

const EASE = [0.16, 1, 0.3, 1] as const;
const rise = (y: number, delay: number) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.25, ease: EASE },
};

const focusRing ="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const easeColors = "transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]";

/** The whole certificates page body: header, index panel, filters, issuer tabs, the three views and the viewer. */
export function CertificatesExplorer({
  items,
  texts,
  locale,
  homeHref,
}: {
  items: CredentialItem[];
  texts: CertTexts;
  locale: Locale;
  homeHref: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<ViewMode>("plates");
  const [kind, setKind] = useState<Kind>("all");
  const [year, setYear] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("newest");
  const [issuer, setIssuer] = useState<string | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fm = useCallback((template: string, values: Record<string, string | number>) => formatMessage(template, values, locale), [locale]);

  /* ---------- static facts about the whole collection ---------- */
  const counts = useMemo(
    () => ({
      all: items.length,
      certificate: items.filter((c) => c.kind === "certificate").length,
      badge: items.filter((c) => c.kind === "badge").length,
    }),
    [items],
  );
  const issuers = useMemo(() => {
    const map = new Map<string, { id: string; name: string; logo: string; count: number }>();
    for (const c of items) {
      const e = map.get(c.issuerId) ?? { id: c.issuerId, name: c.issuerName, logo: c.issuerLogo, count: 0 };
      e.count++;
      map.set(c.issuerId, e);
    }
    return [...map.values()];
  }, [items]);
  const years = useMemo(() => [...new Set(items.map((c) => c.year))].sort((a, b) => b.localeCompare(a)), [items]);
  const span = years.length > 1 ? `${years[years.length - 1]}–${years[0]}` : (years[0] ?? "—");

  /* ---------- filtered list ---------- */
  const list = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(locale);
    const out = items.filter(
      (c) =>
        (kind === "all" || c.kind === kind) &&
        (!year || c.year === year) &&
        (!issuer || c.issuerId === issuer) &&
        (!q || c.title.toLocaleLowerCase(locale).includes(q) || c.issuerName.toLocaleLowerCase(locale).includes(q)),
    );
    out.sort((a, b) => (sort === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
    return out;
  }, [items, kind, year, issuer, query, sort, locale]);

  const inView = useMemo(() => {
    const seen = new Map<string, { id: string; name: string; logo: string }>();
    for (const c of list) if (!seen.has(c.issuerId)) seen.set(c.issuerId, { id: c.issuerId, name: c.issuerName, logo: c.issuerLogo });
    return [...seen.values()];
  }, [list]);

  const filtersKey = `${kind}|${year}|${issuer}|${query}|${sort}`;
  const filtered = kind !== "all" || !!year || !!issuer || !!query;
  const reset = () => {
    setQuery("");
    setKind("all");
    setYear(null);
    setIssuer(null);
  };

  /* ---------- issuer tabs keyboard support (roving focus) ---------- */
  const tabIds = [null, ...issuers.map((i) => i.id)];
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, pos: number) => {
    const rtl = document.documentElement.dir === "rtl";
    let next = pos;
    if (e.key === "ArrowRight") next = pos + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") next = pos + (rtl ? 1 : -1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabIds.length - 1;
    else return;
    e.preventDefault();
    next = (next + tabIds.length) % tabIds.length;
    setIssuer(tabIds[next]);
    tabRefs.current[next]?.focus();
  };

  const kindButtons: { id: Kind; label: string; icon: LucideIcon; count: number }[] = [
    { id: "all", label: texts.all, icon: Layers, count: counts.all },
    { id: "certificate", label: texts.certificatesTab, icon: Award, count: counts.certificate },
    { id: "badge", label: texts.badgesTab, icon: BadgeCheck, count: counts.badge },
  ];
  const viewButtons: { id: ViewMode; label: string; icon: LucideIcon }[] = [
    { id: "plates", label: texts.viewPlates, icon: LayoutGrid },
    { id: "deck", label: texts.viewDeck, icon: Sparkles },
    { id: "ledger", label: texts.viewLedger, icon: Rows3 },
  ];
  const sortLabel = sort === "newest" ? texts.newestFirst : texts.oldestFirst;
  const activeTab = issuer ? `${uid}-issuer-tab-${issuer}` : `${uid}-issuer-tab-all`;

  const stats = [
    { label: texts.total, value: String(counts.all) },
    { label: texts.issuers, value: String(issuers.length) },
    { label: texts.span, value: span },
    { label: texts.latest, value: years[0] ?? "—" },
  ];

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <motion.div {...rise(16, 0)}>
            <Link
              href={homeHref}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-md text-sm text-muted ${easeColors} hover:text-foreground ${focusRing}`}
            >
              <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
              {texts.backToHome}
            </Link>
          </motion.div>
          <motion.p className="portfolio-eyebrow mt-6 gap-2" {...rise(16, 0.05)}>
            <Award size={14} aria-hidden="true" />
            {texts.eyebrow}
          </motion.p>
          <motion.h1
            className="max-w-[14ch] text-[clamp(2.65rem,6.5vw,4.85rem)] font-bold leading-[0.95] tracking-[-0.04em]"
            {...rise(28, 0.1)}
          >
            {texts.title}
          </motion.h1>
          <motion.p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg" {...rise(20, 0.16)}>
            {texts.subtitle}
          </motion.p>
        </div>

        <div className="lg:col-span-5 lg:pt-14">
          <motion.section aria-label={texts.indexLabel} className="overflow-hidden rounded-2xl border border-border bg-card-bg-soft" {...rise(24, 0.2)}>
            <div className="grid grid-cols-2 gap-px border-b border-border bg-border">
              {stats.map((s, i) => (
                <div key={s.label} className="bg-card-bg-soft p-4 md:p-5">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{s.label}</p>
                  <motion.span className="font-display block text-2xl tabular-nums md:text-3xl" {...rise(10, 0.3 + i * 0.06)}>
                    {s.value}
                  </motion.span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 md:px-5">
              <div className="flex min-h-[24px] flex-1 items-center">
                <ul aria-label={texts.issuersInView} className="flex flex-wrap items-center gap-1.5">
                  {inView.map((is) => (
                    <li key={is.id} title={is.name}>
                      <Image alt="" src={is.logo} width={24} height={24} className="h-6 w-6 rounded-full border border-border bg-white object-cover" />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col items-end gap-0.5 text-end">
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{texts.issuersInView}</span>
                <span className="font-mono text-[11px] font-medium tabular-nums text-primary-strong">
                  {fm(texts.inViewSummary, {
                    certs: list.filter((c) => c.kind === "certificate").length,
                    badges: list.filter((c) => c.kind === "badge").length,
                  })}
                </span>
              </div>
            </div>
          </motion.section>
        </div>
      </div>

      <motion.div className="mt-10 flex flex-col gap-3.5" {...rise(18, 0.26)}>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <label htmlFor={`${uid}-search`} className="sr-only">
              {texts.searchLabel}
            </label>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id={`${uid}-search`}
              data-testid="cert-search"
              type="search"
              placeholder={texts.searchPlaceholder}
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  setQuery("");
                }
              }}
              className="h-[52px] w-full rounded-2xl border border-border bg-card-bg-soft pe-14 ps-11 text-[15px] text-foreground placeholder:text-muted/70 transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-border-strong focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/30 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                aria-label={texts.clearSearch}
                onClick={() => setQuery("")}
                className={`absolute end-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted ${easeColors} hover:bg-foreground/5 hover:text-foreground ${focusRing}`}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <div role="group" aria-label={texts.viewLabel} className="flex flex-wrap items-center self-start rounded-full border border-border bg-card-bg-soft p-1 md:self-auto">
            {viewButtons.map((b) => {
              const on = view === b.id;
              const Icon = b.icon;
              return (
                <button
                  key={b.id}
                  type="button"
                  data-testid={`view-${b.id}`}
                  aria-pressed={on}
                  onClick={() => setView(b.id)}
                  className={`relative flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-medium ${easeColors} ${focusRing} ${
                    on ? "text-primary-foreground" : "text-muted hover:text-foreground"
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId={`${uid}-view-pill`}
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ duration: 0.45, ease: EASE }}
                    />
                  )}
                  <Icon size={16} aria-hidden="true" className="relative" />
                  <span className="relative">{b.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={texts.typeLabel}>
            {kindButtons.map((b) => {
              const on = kind === b.id;
              const Icon = b.icon;
              return (
                <button
                  key={b.id}
                  type="button"
                  data-testid={`kind-${b.id}`}
                  aria-pressed={on}
                  onClick={() => setKind(b.id)}
                  className={`flex min-h-[42px] items-center gap-2 rounded-full border px-4 text-xs font-semibold ${easeColors} ${focusRing} sm:text-sm ${
                    on
                      ? "border-primary/55 bg-primary/12 text-primary-strong"
                      : "border-border bg-card-bg-soft text-muted hover:border-border-strong hover:text-foreground"
                  }`}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{b.label}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-80">{pad2(b.count)}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={texts.yearLabel}>
              {[null, ...years].map((y) => {
                const on = year === y;
                return (
                  <button
                    key={y ?? "all"}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setYear(y)}
                    className={`flex min-h-[42px] items-center rounded-full border px-4 text-xs font-medium tabular-nums ${easeColors} ${focusRing} sm:text-sm ${
                      on
                        ? "border-primary/50 bg-primary/10 text-foreground"
                        : "border-border bg-transparent text-muted hover:border-border-strong hover:text-foreground"
                    }`}
                  >
                    {y ?? texts.all}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-label={fm(texts.sortLabel, { order: sortLabel })}
              onClick={() => setSort((s) => (s === "newest" ? "oldest" : "newest"))}
              className={`flex min-h-[42px] items-center gap-2 rounded-full border border-border bg-card-bg-soft px-3.5 text-xs font-medium text-muted ${easeColors} hover:border-border-strong hover:text-foreground ${focusRing} sm:text-sm`}
            >
              <ArrowUpDown size={14} aria-hidden="true" />
              <span>{sortLabel}</span>
            </button>
          </div>
        </div>
      </motion.div>

      <div className="mt-8">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{texts.issuersAndProviders}</p>
        <div
          role="tablist"
          aria-label={texts.issuersAndProviders}
          className="-mx-4 flex flex-nowrap gap-x-6 gap-y-1 overflow-x-auto border-b border-border px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:gap-x-7 sm:overflow-visible sm:px-0"
        >
          {tabIds.map((id, pos) => {
            const on = issuer === id;
            const meta = id ? issuers.find((i) => i.id === id) : null;
            return (
              <button
                key={id ?? "all"}
                ref={(el) => {
                  tabRefs.current[pos] = el;
                }}
                type="button"
                role="tab"
                id={`${uid}-issuer-tab-${id ?? "all"}`}
                aria-selected={on}
                aria-controls={`${uid}-cert-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setIssuer(id)}
                onKeyDown={(e) => onTabKey(e, pos)}
                className={`relative flex min-h-[44px] shrink-0 items-center gap-2 pb-3 font-mono text-xs uppercase tracking-[0.14em] transition-colors duration-300 ease-[var(--ease-out-expo)] sm:shrink ${focusRing} ${
                  on ? "text-primary-strong" : "text-muted hover:text-foreground"
                }`}
              >
                {meta && <Image alt="" src={meta.logo} width={16} height={16} className="h-4 w-4 rounded-full bg-white object-cover" />}
                <span>{meta ? meta.name : texts.allCredentials}</span>
                <span aria-hidden="true" className="tabular-nums text-[11px]">
                  {pad2(meta ? meta.count : counts.all)}
                </span>
                {on && (
                  <motion.span
                    layoutId={`${uid}-issuer-line`}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-[2px] bg-primary"
                    transition={{ duration: 0.45, ease: EASE }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id={`${uid}-cert-panel`} aria-labelledby={activeTab} className="pt-4">
          <div className="mb-4 flex min-h-[44px] flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm text-muted">
              {texts.results} ·{" "}
              <strong className="font-semibold tabular-nums text-foreground">{fm(texts.resultsCount, { shown: list.length, total: counts.all })}</strong>
            </p>
            {filtered && (
              <button
                type="button"
                onClick={reset}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-xs font-medium text-muted ${easeColors} hover:text-foreground ${focusRing}`}
              >
                <X size={14} aria-hidden="true" />
                {texts.resetFilters}
              </button>
            )}
          </div>

          {list.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card-bg-soft px-6 py-16 text-center">
              <SearchX size={28} aria-hidden="true" className="mb-2 text-muted" />
              <p className="text-base font-semibold text-foreground">{texts.emptyTitle}</p>
              <p className="text-sm text-muted">{texts.emptyHint}</p>
              <button
                type="button"
                onClick={reset}
                className={`mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-background/70 px-5 text-sm font-semibold text-foreground ${easeColors} hover:border-primary/50 hover:text-primary-strong ${focusRing}`}
              >
                {texts.resetFilters}
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {view === "plates" ? (
                <motion.div key="plates" data-testid="plates-grid" className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" {...fade}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {list.map((c, i) => (
                      <CredentialPlate key={c.id} item={c} index={i} texts={texts} locale={locale} onOpen={() => setViewerIndex(i)} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : view === "deck" ? (
                <motion.div key="deck" {...fade}>
                  <CredentialDeck key={filtersKey} items={list} texts={texts} locale={locale} onOpen={setViewerIndex} />
                </motion.div>
              ) : (
                <motion.div key="ledger" {...fade}>
                  <CredentialLedger items={list} texts={texts} locale={locale} onOpen={setViewerIndex} />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>

      <AnimatePresence>
        {viewerIndex !== null && list[viewerIndex] && (
          <CredentialViewer
            key="viewer"
            items={list}
            index={viewerIndex}
            texts={texts}
            onIndex={setViewerIndex}
            onClose={() => setViewerIndex(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
