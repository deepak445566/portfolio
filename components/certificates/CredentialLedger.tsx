"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { formatMessage } from "@/lib/format";
import { pad2, type Locale } from "@/lib/i18n";
import { CopyLinkButton, KindChip } from "./CredentialPlate";
import type { CertTexts } from "./texts";
import type { CredentialItem } from "./types";

const COLS = "md:grid-cols-[3rem_5.5rem_minmax(0,1fr)_11rem_8rem_auto]";

/** "Ledger" view: one compact row per credential. */
export function CredentialLedger({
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
  return (
    <div data-testid="ledger" className="overflow-hidden rounded-2xl border border-border bg-card-bg-soft">
      <div
        aria-hidden="true"
        className={`hidden items-center gap-4 border-b border-border px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted md:grid ${COLS}`}
      >
        <span>#</span>
        <span />
        <span>{texts.colCredential}</span>
        <span>{texts.colIssuer}</span>
        <span>{texts.colDate}</span>
        <span />
      </div>
      <ol>
        <AnimatePresence initial={false}>
          {items.map((c, i) => (
            <motion.li
              key={c.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={`group grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-b border-border/60 px-4 py-3 transition-colors duration-300 last:border-b-0 hover:bg-foreground/[0.03] md:gap-4 md:px-5 ${COLS}`}
            >
              <span aria-hidden="true" className="font-mono text-[11px] font-medium tabular-nums tracking-[0.22em] text-muted">
                {pad2(i + 1)}
              </span>
              <button
                type="button"
                aria-label={formatMessage(texts.openInViewer, { name: c.title }, locale)}
                onClick={() => onOpen(i)}
                className={`relative block h-12 w-[4.25rem] cursor-zoom-in overflow-hidden rounded-lg border border-border transition-[border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-primary/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:h-14 md:w-[5.5rem] ${
                  c.kind === "badge"
                    ? "bg-[radial-gradient(75%_75%_at_50%_48%,color-mix(in_srgb,var(--primary)_11%,var(--surface)),var(--card-bg))]"
                    : "bg-card-bg"
                }`}
              >
                <Image alt="" src={c.image} fill sizes="88px" className={`object-contain ${c.kind === "badge" ? "p-1.5" : "p-0.5"}`} />
              </button>
              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-semibold leading-snug">{c.title}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <KindChip kind={c.kind} texts={texts} />
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-muted md:hidden">
                    <span className="truncate">{c.issuerName}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={c.date} className="tabular-nums">
                      {c.dateLabel}
                    </time>
                  </span>
                </div>
              </div>
              <p className="hidden min-w-0 items-center gap-2 text-xs font-medium text-muted md:flex">
                <Image
                  alt=""
                  src={c.issuerLogo}
                  width={20}
                  height={20}
                  className="h-5 w-5 shrink-0 rounded-full border border-border bg-white object-cover"
                />
                <span className="truncate">{c.issuerName}</span>
              </p>
              <p className="hidden text-xs font-medium tabular-nums tracking-[0.08em] text-muted md:block">
                <time dateTime={c.date}>{c.dateLabel}</time>
              </p>
              <div className="col-span-full flex items-center justify-end gap-2 md:col-span-1">
                {c.verifyUrl ? (
                  <>
                    <a
                      href={c.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="portfolio-link inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-semibold text-primary-strong"
                    >
                      <ArrowUpRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
                      {c.kind === "badge" ? texts.verifyBadge : texts.verifyCertificate}
                    </a>
                    <CopyLinkButton url={c.verifyUrl} texts={texts} />
                  </>
                ) : (
                  <span aria-hidden="true" />
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  );
}
