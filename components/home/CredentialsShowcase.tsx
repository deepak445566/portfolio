"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Award, BadgeCheck, Layers, X, ZoomIn } from "lucide-react";
import { formatMessage } from "@/lib/format";
import { pad2, type Locale } from "@/lib/i18n";

export type CredentialView = {
  id: string;
  kind: "certificate" | "badge";
  title: string;
  issuerId: string;
  issuerName: string;
  issuerLogo: string;
  date: string;
  image: string;
  verifyUrl?: string;
};

export type CredentialsTexts = {
  eyebrow: string;
  all: string;
  certificatesTab: string;
  badgesTab: string;
  allIssuers: string;
  certificateKind: string;
  badgeKind: string;
  verifiedStatus: string;
  archivalStatus: string;
  preview: string;
  verifyCertificate: string;
  verifyBadge: string;
  prevSlide: string;
  nextSlide: string;
  goToSlide: string;
  openPreview: string;
  deckLabel: string;
  dragHint: string;
  closePreview: string;
};

type Kind = "all" | "certificate" | "badge";

export function CredentialsShowcase({ items, t, locale }: { items: CredentialView[]; t: CredentialsTexts; locale: Locale }) {
  const uid = useId();
  const [kind, setKind] = useState<Kind>("all");
  const [issuer, setIssuer] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<CredentialView | null>(null);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  const byKind = useMemo(() => (kind === "all" ? items : items.filter((c) => c.kind === kind)), [items, kind]);
  const list = useMemo(() => (issuer ? byKind.filter((c) => c.issuerId === issuer) : byKind), [byKind, issuer]);
  const issuers = useMemo(() => {
    const map = new Map<string, { id: string; name: string; logo: string; count: number }>();
    for (const c of byKind) {
      const e = map.get(c.issuerId) ?? { id: c.issuerId, name: c.issuerName, logo: c.issuerLogo, count: 0 };
      e.count++;
      map.set(c.issuerId, e);
    }
    return [...map.values()];
  }, [byKind]);

  const n = list.length;
  const current = list[Math.min(active, n - 1)];
  const go = useCallback((to: number) => n && setActive(((to % n) + n) % n), [n]);

  useEffect(() => setActive(0), [kind, issuer]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPreview(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  const dateFmt = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }), [locale]);

  /** Signed distance from the active card on a loop, e.g. -1 = previous card. */
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const tabs: { id: Kind; label: string; icon: typeof Layers; count: number }[] = [
    { id: "all", label: t.all, icon: Layers, count: items.length },
    { id: "certificate", label: t.certificatesTab, icon: Award, count: items.filter((c) => c.kind === "certificate").length },
    { id: "badge", label: t.badgesTab, icon: BadgeCheck, count: items.filter((c) => c.kind === "badge").length },
  ];

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-border">
        <div
          role="tablist"
          aria-label={t.eyebrow}
          className="flex flex-nowrap gap-x-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-x-8"
        >
          {tabs.map((tab) => {
            const on = kind === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                id={`${uid}-kind-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${uid}-panel`}
                onClick={() => {
                  setKind(tab.id);
                  setIssuer(null);
                }}
                className={`relative flex min-h-[44px] shrink-0 items-center gap-2 pb-3 text-xs font-semibold transition-colors duration-300 ease-[var(--ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:text-sm ${on ? "text-primary-strong" : "text-muted hover:text-foreground"}`}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">{pad2(tab.count)}</span>
                {on && <motion.span layoutId={`${uid}-tab-line`} className="absolute inset-x-0 -bottom-px h-[2px] bg-primary" />}
              </button>
            );
          })}
        </div>
      </div>

      <div role="group" aria-label={t.allIssuers} className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          aria-pressed={issuer === null}
          onClick={() => setIssuer(null)}
          className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors duration-300 ease-[var(--ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${issuer === null ? "border-primary/55 bg-primary/12 text-primary-strong" : "border-border bg-card-bg-soft text-muted hover:border-border-strong hover:text-foreground"}`}
        >
          <span>{t.allIssuers}</span>
          <span className="font-mono text-[11px] tabular-nums opacity-75">{pad2(byKind.length)}</span>
        </button>
        {issuers.map((is) => {
          const on = issuer === is.id;
          return (
            <button
              key={is.id}
              type="button"
              aria-pressed={on}
              onClick={() => setIssuer(on ? null : is.id)}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors duration-300 ease-[var(--ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${on ? "border-primary/55 bg-primary/12 text-primary-strong font-semibold" : "border-border bg-card-bg-soft text-muted hover:border-border-strong hover:text-foreground"}`}
            >
              <Image src={is.logo} alt="" width={16} height={16} className="h-4 w-4 shrink-0 rounded-full bg-white object-cover" />
              <span>{is.name}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-70">{pad2(is.count)}</span>
            </button>
          );
        })}
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
        <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-kind-${kind}`}>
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
              {list.map((c, i) => {
                const off = offsetOf(i);
                if (Math.abs(off) > 3) return null;
                const isActive = off === 0;
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-offset={off}
                    aria-current={isActive || undefined}
                    aria-hidden={Math.abs(off) === 3 || undefined}
                    tabIndex={Math.abs(off) === 3 ? -1 : 0}
                    aria-label={formatMessage(isActive ? t.openPreview : t.goToSlide, { name: c.title }, locale)}
                    className="cred-deck-card group"
                    onClick={(e) => {
                      if (drag.current?.moved) return e.preventDefault();
                      if (isActive) setPreview(c);
                      else go(i);
                    }}
                  >
                    <div className={`cred-deck-card-inner ${c.kind === "badge" ? "is-badge" : ""}`}>
                      <Image
                        src={c.image}
                        alt={isActive ? c.title : ""}
                        fill
                        sizes="280px"
                        draggable={false}
                        className={`pointer-events-none select-none object-contain transition-transform duration-500 ease-[var(--ease-out-expo)] ${c.kind === "badge" ? "p-7 sm:p-10" : "p-2 sm:p-3"} ${isActive ? "group-hover:scale-[1.02]" : ""}`}
                      />
                      <div className="cred-deck-scrim" aria-hidden="true" />
                      <span className="cred-deck-pill">
                        <Image src={c.issuerLogo} alt="" width={16} height={16} className="h-4 w-4 shrink-0 rounded-full object-cover" />
                        <span className="truncate">{c.issuerName}</span>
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
                            {current.kind === "badge" ? <BadgeCheck size={12} aria-hidden="true" /> : <Award size={12} aria-hidden="true" />}
                            <span>{current.kind === "badge" ? t.badgeKind : t.certificateKind}</span>
                          </span>
                          <span className="font-mono text-[11px] font-medium tabular-nums text-muted">{dateFmt.format(new Date(current.date))}</span>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-secondary">
                            <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                            {current.verifyUrl ? t.verifiedStatus : t.archivalStatus}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold leading-snug text-foreground sm:text-2xl">{current.title}</h3>
                        <p className="mt-1.5 flex items-center gap-2 text-sm text-muted">
                          <Image src={current.issuerLogo} alt="" width={18} height={18} className="h-4.5 w-4.5 shrink-0 rounded-full border border-border bg-white object-cover" />
                          <span className="truncate font-medium text-foreground/85">{current.issuerName}</span>
                        </p>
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
                    {current.verifyUrl && (
                      <a
                        href={current.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-[transform,background-color] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
                      >
                        <span>{current.kind === "badge" ? t.verifyBadge : t.verifyCertificate}</span>
                        <ArrowUpRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                  <div className="cred-deck-thumb-strip" role="group" aria-label={t.deckLabel}>
                    {list.map((c, i) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={formatMessage(t.goToSlide, { name: c.title }, locale)}
                        aria-current={i === active || undefined}
                        className={`cred-deck-thumb ${i === active ? "is-active" : ""}`}
                        onClick={() => go(i)}
                      >
                        <span className="relative block h-full w-full overflow-hidden rounded-[calc(var(--radius)*0.4)] bg-background">
                          <Image src={c.image} alt="" fill sizes="48px" className="object-contain p-0.5" />
                        </span>
                        {c.kind === "badge" && <span className="absolute -top-0.5 end-0.5 h-2 w-2 rounded-full border border-surface bg-primary" />}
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
            aria-label={preview.title}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreview(null)}
          >
            <motion.div
              className="relative w-full max-w-4xl"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between gap-4 text-white">
                <p className="truncate font-display text-lg font-semibold">{preview.title}</p>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  aria-label={t.closePreview}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-white">
                <Image src={preview.image} alt={preview.title} fill sizes="(min-width: 1024px) 896px, 100vw" className="object-contain p-4" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
