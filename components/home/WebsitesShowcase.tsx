"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers, X, ZoomIn } from "lucide-react";
import { formatMessage } from "@/lib/format";
import { pad2, type Locale } from "@/lib/i18n";
import { icons, type IconName } from "@/components/ui/icons";

/** One live website or tool (a site of a folder project, or a project with its own live link). */
export type WebsiteView = {
  id: string;
  /** Slug of the project it belongs to (= its tab). */
  group: string;
  name: string;
  /** Public link; left out for an internal tool. */
  url?: string;
  description: string;
  /** Screenshot (16:10). */
  image: string;
  /** Project page of the folder / project. */
  projectHref: string;
};

export type WebsiteGroup = { id: string; label: string; icon: IconName; color: string };

export type WebsitesTexts = {
  eyebrow: string;
  all: string;
  live: string;
  internalTool: string;
  preview: string;
  visitWebsite: string;
  viewProject: string;
  prevSlide: string;
  nextSlide: string;
  /** Contains {name}. */
  goToSlide: string;
  /** Contains {name}. */
  openPreview: string;
  deckLabel: string;
  dragHint: string;
  closePreview: string;
};

const domainOf = (url?: string) => url?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Cards with the proportions of a 16:10 screenshot instead of a certificate. */
const stageStyle = { "--deck-card-h": "calc(var(--deck-card-w) * 0.66)" } as CSSProperties;

/** "Live websites" — the credentials-style card deck, filled with every website and tool from content/projects.ts. */
export function WebsitesShowcase({
  items,
  groups,
  t,
  locale,
}: {
  items: WebsiteView[];
  groups: WebsiteGroup[];
  t: WebsitesTexts;
  locale: Locale;
}) {
  const uid = useId();
  const [group, setGroup] = useState<string>("all");
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<WebsiteView | null>(null);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  const list = useMemo(() => (group === "all" ? items : items.filter((w) => w.group === group)), [items, group]);
  const groupOf = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);

  const n = list.length;
  const current = list[Math.min(active, n - 1)];
  const go = useCallback((to: number) => n && setActive(((to % n) + n) % n), [n]);

  useEffect(() => setActive(0), [group]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPreview(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  /** Signed distance from the active card on a loop, e.g. -1 = previous card. */
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const tabs = [
    { id: "all", label: t.all, Icon: Layers, count: items.length },
    ...groups.map((g) => ({ id: g.id, label: g.label, Icon: icons[g.icon], count: items.filter((w) => w.group === g.id).length })),
  ];

  const currentGroup = current ? groupOf.get(current.group) : undefined;
  const CurrentIcon = currentGroup ? icons[currentGroup.icon] : Layers;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border">
        <div
          role="tablist"
          aria-label={t.eyebrow}
          className="flex flex-nowrap gap-x-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-x-8"
        >
          {tabs.map((tab) => {
            const on = group === tab.id;
            return (
              <button
                key={tab.id}
                id={`${uid}-group-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${uid}-panel`}
                onClick={() => setGroup(tab.id)}
                className={`relative flex min-h-[44px] shrink-0 items-center gap-2 pb-3 text-xs font-semibold transition-colors duration-300 ease-[var(--ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:text-sm ${on ? "text-primary-strong" : "text-muted hover:text-foreground"}`}
              >
                <tab.Icon size={15} aria-hidden="true" />
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">{pad2(tab.count)}</span>
                {on && <motion.span layoutId={`${uid}-tab-line`} className="absolute inset-x-0 -bottom-px h-[2px] bg-primary" />}
              </button>
            );
          })}
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
        <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-group-${group}`}>
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label={t.deckLabel}
            tabIndex={0}
            className="cred-deck-shell focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            onKeyDown={(e) => {
              const rtl = document.documentElement.dir === "rtl";
              if (e.key === "ArrowRight") go(active + (rtl ? -1 : 1));
              if (e.key === "ArrowLeft") go(active + (rtl ? 1 : -1));
            }}
          >
            <div className="cred-deck-topbar">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-primary shadow-[0_0_0_4px_var(--primary-glow)]" />
                <span className="truncate text-xs font-semibold tracking-wide text-foreground">{t.eyebrow}</span>
                <span className="hidden text-[11px] text-muted-soft lg:inline">· {t.dragHint}</span>
              </div>
              <p className="shrink-0 font-mono text-xs font-semibold tabular-nums tracking-[0.16em] text-muted" dir="ltr">
                <span className="text-foreground">{pad2(n ? active + 1 : 0)}</span>
                <span> / {pad2(n)}</span>
              </p>
            </div>

            <div
              className="cred-deck-stage"
              style={stageStyle}
              onPointerDown={(e) => {
                drag.current = { x: e.clientX, moved: false };
              }}
              onPointerMove={(e) => {
                if (drag.current && Math.abs(e.clientX - drag.current.x) > 6) drag.current.moved = true;
              }}
              onPointerUp={(e) => {
                const d = drag.current;
                drag.current = null;
                if (!d) return;
                const dx = e.clientX - d.x;
                const rtl = document.documentElement.dir === "rtl";
                if (Math.abs(dx) > 50) go(active + ((dx < 0) !== rtl ? 1 : -1));
              }}
              onPointerLeave={() => {
                drag.current = null;
              }}
            >
              {list.map((w, i) => {
                const off = offsetOf(i);
                if (Math.abs(off) > 3) return null;
                const isActive = off === 0;
                const g = groupOf.get(w.group);
                return (
                  <button
                    key={w.id}
                    type="button"
                    data-offset={off}
                    aria-current={isActive || undefined}
                    aria-hidden={Math.abs(off) === 3 || undefined}
                    tabIndex={Math.abs(off) === 3 ? -1 : 0}
                    aria-label={formatMessage(isActive ? t.openPreview : t.goToSlide, { name: w.name }, locale)}
                    className="cred-deck-card group"
                    onClick={(e) => {
                      if (drag.current?.moved) return e.preventDefault();
                      if (isActive) setPreview(w);
                      else go(i);
                    }}
                  >
                    <div className="cred-deck-card-inner">
                      <Image
                        src={w.image}
                        alt={isActive ? w.name : ""}
                        fill
                        sizes="(min-width: 1024px) 470px, (min-width: 640px) 390px, 72vw"
                        draggable={false}
                        className={`pointer-events-none select-none object-cover object-top transition-transform duration-500 ease-[var(--ease-out-expo)] ${isActive ? "group-hover:scale-[1.02]" : ""}`}
                      />
                      <div className="cred-deck-scrim" aria-hidden="true" />
                      <span className="cred-deck-pill">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: g?.color }} />
                        <span className="truncate">{g?.label}</span>
                      </span>
                      {isActive && (
                        <span className="pointer-events-none absolute bottom-3 end-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-strong bg-surface/90 text-muted opacity-0 backdrop-blur-md transition-opacity duration-300 ease-[var(--ease-out-expo)] group-hover:opacity-100 group-focus-visible:opacity-100">
                          <ZoomIn size={14} aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {current && (
              <div className="cred-deck-footer">
                <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={current.id}
                        className="min-w-0"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold border-primary/35 bg-primary/10 text-primary-strong">
                            <CurrentIcon size={12} aria-hidden="true" />
                            <span>{currentGroup?.label}</span>
                          </span>
                          <span dir="ltr" className="font-mono text-[11px] font-medium text-muted">
                            {domainOf(current.url) ?? t.internalTool}
                          </span>
                          {current.url && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-secondary">
                              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                              {t.live}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-lg font-semibold leading-snug text-foreground sm:text-2xl">{current.name}</h3>
                        <p className="mt-1.5 line-clamp-2 max-w-2xl text-sm leading-relaxed text-muted">{current.description}</p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
                    <button
                      type="button"
                      onClick={() => setPreview(current)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-strong bg-background/70 px-4 py-2 text-xs font-semibold text-foreground transition-colors duration-300 ease-[var(--ease-out-expo)] hover:border-primary/50 hover:text-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
                    >
                      <ZoomIn size={15} aria-hidden="true" />
                      <span>{t.preview}</span>
                    </button>
                    <Link
                      href={current.projectHref}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-strong bg-background/70 px-4 py-2 text-xs font-semibold text-foreground transition-colors duration-300 ease-[var(--ease-out-expo)] hover:border-primary/50 hover:text-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
                    >
                      <span>{t.viewProject}</span>
                    </Link>
                    {current.url && (
                      <a
                        href={current.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-[transform,background-color] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
                      >
                        <span>{t.visitWebsite}</span>
                        <ArrowUpRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                  <div className="cred-deck-thumb-strip" role="group" aria-label={t.deckLabel}>
                    {list.map((w, i) => (
                      <button
                        key={w.id}
                        type="button"
                        aria-label={formatMessage(t.goToSlide, { name: w.name }, locale)}
                        aria-current={i === active || undefined}
                        className={`cred-deck-thumb ${i === active ? "is-active" : ""}`}
                        onClick={() => go(i)}
                      >
                        <span className="relative block h-full w-full overflow-hidden rounded-[calc(var(--radius)*0.4)] bg-background">
                          <Image src={w.image} alt="" fill sizes="48px" className="object-cover object-top" />
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button type="button" className="cred-deck-nav-btn" aria-label={t.prevSlide} onClick={() => go(active - 1)}>
                      <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
                    </button>
                    <button type="button" className="cred-deck-nav-btn" aria-label={t.nextSlide} onClick={() => go(active + 1)}>
                      <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {preview && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={preview.name}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreview(null)}
          >
            <motion.div
              className="relative w-full max-w-5xl"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between gap-4 text-white">
                <p className="truncate font-display text-lg font-semibold">{preview.name}</p>
                <div className="flex shrink-0 items-center gap-2">
                  {preview.url && (
                    <a
                      href={preview.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 px-4 text-sm font-semibold text-white hover:bg-white/10"
                    >
                      <span>{t.visitWebsite}</span>
                      <ArrowUpRight size={15} className="rtl:-scale-x-100" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    aria-label={t.closePreview}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-black">
                <Image src={preview.image} alt={preview.name} fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-contain" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
