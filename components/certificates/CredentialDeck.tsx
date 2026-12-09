"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Award, BadgeCheck, ZoomIn } from "lucide-react";
import { formatMessage } from "@/lib/format";
import { pad2, type Locale } from "@/lib/i18n";
import type { CertTexts } from "./texts";
import type { CredentialItem } from "./types";

const isRtl = () => typeof document !== "undefined" && document.documentElement.dir === "rtl";

/**
 * "Deck" view: a fanned stack of cards (cred-deck-* styles). Drag, click a side card, use the arrow keys
 * or the thumbnails to move; click the front card (or "Inspect") to open the viewer.
 */
export function CredentialDeck({
  items,
  texts,
  locale,
  onOpen,
}: {
  items: CredentialItem[];
  texts: CertTexts;
  locale: Locale;
  onOpen: (index: number) => void;
}) {
  const [active, setActive] = useState(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const n = items.length;
  const current = items[Math.min(active, n - 1)];
  const go = useCallback((to: number) => n && setActive(((to % n) + n) % n), [n]);

  /** Signed distance from the front card on a loop: -1 = previous card, 1 = next card. */
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  if (!current) return null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={texts.deckLabel}
      tabIndex={0}
      data-testid="deck"
      className="cred-deck-shell focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(active + (isRtl() ? -1 : 1));
        else if (e.key === "ArrowLeft") go(active + (isRtl() ? 1 : -1));
        else if (e.key === "Home") go(0);
        else if (e.key === "End") go(n - 1);
        else return;
        e.preventDefault();
      }}
    >
      <div className="cred-deck-topbar">
        <div className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-primary shadow-[0_0_0_4px_var(--primary-glow)]" />
          <span className="truncate text-xs font-semibold tracking-wide text-foreground">{texts.eyebrow}</span>
          <span className="hidden text-[11px] text-muted-soft lg:inline">· {texts.dragHint}</span>
        </div>
        <p dir="ltr" aria-live="polite" className="shrink-0 font-mono text-xs font-semibold tabular-nums tracking-[0.16em] text-muted">
          <span className="text-foreground">{pad2(active + 1)}</span>
          <span aria-hidden="true"> / {pad2(n)}</span>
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
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 50) go(active + ((dx < 0) !== isRtl() ? 1 : -1));
          // Let the click handler see whether this was a drag, then reset.
          setTimeout(() => {
            drag.current = null;
          }, 0);
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
      >
        {items.map((c, i) => {
          const off = offsetOf(i);
          if (Math.abs(off) > 3) return null;
          const front = off === 0;
          const hidden = Math.abs(off) === 3;
          return (
            <button
              key={c.id}
              type="button"
              data-offset={off}
              aria-current={front || undefined}
              aria-hidden={hidden || undefined}
              tabIndex={hidden ? -1 : 0}
              aria-label={formatMessage(front ? texts.openPreview : texts.goToSlide, { name: c.title }, locale)}
              className="cred-deck-card group"
              onClick={(e) => {
                if (drag.current?.moved) return e.preventDefault();
                if (front) onOpen(i);
                else go(i);
              }}
            >
              <div className={`cred-deck-card-inner ${c.kind === "badge" ? "is-badge" : ""}`}>
                <Image
                  alt={front ? c.title : ""}
                  aria-hidden={front ? undefined : true}
                  src={c.image}
                  fill
                  sizes="(min-width: 1024px) 468px, (min-width: 640px) 390px, 72vw"
                  draggable={false}
                  loading={Math.abs(off) <= 1 ? "eager" : "lazy"}
                  className={`pointer-events-none select-none object-contain transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                    c.kind === "badge" ? "p-7 sm:p-10" : "p-2 sm:p-3"
                  } ${front ? "group-hover:scale-[1.02]" : ""}`}
                />
                <div className="cred-deck-scrim" aria-hidden="true" />
                <span className="cred-deck-pill">
                  <Image alt="" src={c.issuerLogo} width={16} height={16} className="h-4 w-4 shrink-0 rounded-full object-cover" />
                  <span className="truncate">{c.issuerName}</span>
                </span>
                {front && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 end-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-strong bg-surface/90 text-muted opacity-0 backdrop-blur-md transition-opacity duration-300 ease-[var(--ease-out-expo)] group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <ZoomIn size={14} aria-hidden="true" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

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
                    <span>{current.kind === "badge" ? texts.badgeKind : texts.certificateKind}</span>
                  </span>
                  <span className="font-mono text-[11px] font-medium tabular-nums text-muted">{current.dateLabel}</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-secondary">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-secondary" />
                    {current.verifyUrl ? texts.verifiedStatus : texts.archivalStatus}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold leading-snug text-foreground sm:text-2xl">{current.title}</h3>
                <p className="mt-1.5 flex items-center gap-2 text-sm text-muted">
                  <Image
                    alt=""
                    src={current.issuerLogo}
                    width={18}
                    height={18}
                    className="h-4.5 w-4.5 shrink-0 rounded-full border border-border bg-white object-cover"
                  />
                  <span className="truncate font-medium text-foreground/85">{current.issuerName}</span>
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
            <button
              type="button"
              onClick={() => onOpen(active)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-strong bg-background/70 px-4 py-2 text-xs font-semibold text-foreground transition-colors duration-300 ease-[var(--ease-out-expo)] hover:border-primary/50 hover:text-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
            >
              <ZoomIn size={16} aria-hidden="true" />
              <span>{texts.preview}</span>
            </button>
            {current.verifyUrl && (
              <a
                href={current.verifyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-[transform,background-color] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
              >
                <span>{current.kind === "badge" ? texts.verifyBadge : texts.verifyCertificate}</span>
                <ArrowUpRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />
              </a>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <div className="cred-deck-thumb-strip" role="group" aria-label={texts.deckLabel}>
            {items.map((c, i) => (
              <button
                key={c.id}
                type="button"
                aria-label={formatMessage(texts.goToSlide, { name: c.title }, locale)}
                aria-current={i === active || undefined}
                className={`cred-deck-thumb ${i === active ? "is-active" : ""}`}
                onClick={() => go(i)}
              >
                <span className="relative block h-full w-full overflow-hidden rounded-[calc(var(--radius)*0.4)] bg-background">
                  <Image alt="" aria-hidden="true" src={c.image} fill sizes="48px" className="object-contain p-0.5" />
                </span>
                {c.kind === "badge" && (
                  <span aria-hidden="true" className="absolute -top-0.5 end-0.5 h-2 w-2 rounded-full border border-surface bg-primary" />
                )}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" aria-label={texts.prevSlide} className="cred-deck-nav-btn" onClick={() => go(active - 1)}>
              <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
            </button>
            <button type="button" aria-label={texts.nextSlide} className="cred-deck-nav-btn" onClick={() => go(active + 1)}>
              <ArrowRight size={18} aria-hidden="true" className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
