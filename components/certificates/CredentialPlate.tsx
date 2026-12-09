"use client";

import Image from "next/image";
import { forwardRef, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Award, BadgeCheck, Check, Copy } from "lucide-react";
import { formatMessage } from "@/lib/format";
import { pad2, type Locale } from "@/lib/i18n";
import type { CertTexts } from "./texts";
import type { CredentialItem } from "./types";

/** "Copy link" pill: copies the verification URL and confirms for two seconds. */
export function CopyLinkButton({ url, texts, className = "" }: { url: string; texts: CertTexts; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const label = copied ? texts.copiedLink : texts.copyLink;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={copy}
      className={
        className ||
        "inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-border px-2.5 text-[11px] font-medium text-muted transition-colors duration-200 hover:border-primary/40 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      }
    >
      {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
      <span>{label}</span>
    </button>
  );
}

/** Kind chip ("Skill Badge" / "Certificate") used on plates and in the ledger. */
export function KindChip({ kind, texts }: { kind: CredentialItem["kind"]; texts: CertTexts }) {
  return kind === "badge" ? (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold border-primary/35 bg-primary/10 text-primary-strong">
      <BadgeCheck size={11} aria-hidden="true" />
      <span>{texts.badgeKind}</span>
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold border-border bg-background/70 text-muted">
      <Award size={11} aria-hidden="true" />
      <span>{texts.certificateKind}</span>
    </span>
  );
}

/** One card of the "Plates" grid. */
export const CredentialPlate = forwardRef<
  HTMLElement,
  { item: CredentialItem; index: number; texts: CertTexts; locale: Locale; onOpen: () => void }
>(function CredentialPlate({ item, index, texts, locale, onOpen }, ref) {
  const isBadge = item.kind === "badge";
  return (
    <motion.article
      ref={ref}
      layout
      data-testid="plate-card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col rounded-2xl border border-border bg-card-bg-soft p-3 transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_18px_44px_-20px_color-mix(in_srgb,var(--primary)_45%,transparent)] focus-within:-translate-y-0.5 focus-within:border-primary/40"
    >
      <button
        type="button"
        aria-label={formatMessage(texts.openInViewer, { name: item.title }, locale)}
        onClick={onOpen}
        className={`relative block aspect-[1.41/1] w-full cursor-zoom-in overflow-hidden rounded-xl border border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ease-[cubic-bezier(0.16,1,0.3,1)] transition-[border-color] duration-300 group-hover:border-primary/40 ${
          isBadge
            ? "bg-[radial-gradient(75%_75%_at_50%_48%,color-mix(in_srgb,var(--primary)_11%,var(--surface)),var(--card-bg))]"
            : "bg-card-bg"
        }`}
      >
        <Image
          alt=""
          src={item.image}
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
          className={`h-full w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] ${isBadge ? "p-6" : "p-2"}`}
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] ring-2 ring-inset ring-black/[0.05]" />
        <span aria-hidden="true" className="absolute start-3 top-2.5 text-[11px] font-medium tabular-nums tracking-[0.22em] text-muted">
          {pad2(index + 1)}
        </span>
        <span aria-hidden="true" className="absolute end-3 top-3 h-2.5 w-2.5 border-e-2 border-t-2 border-primary/60" />
      </button>
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="flex min-w-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
            <Image
              alt=""
              src={item.issuerLogo}
              width={20}
              height={20}
              className="h-5 w-5 shrink-0 rounded-full border border-border bg-white object-cover"
            />
            <span className="truncate">{item.issuerName}</span>
          </p>
          <KindChip kind={item.kind} texts={texts} />
        </div>
        <h2 className="min-h-[2.75em] text-[15px] font-semibold leading-snug line-clamp-2">{item.title}</h2>
        <p className="mt-1 text-xs font-medium tabular-nums tracking-[0.08em] text-muted">
          <time dateTime={item.date}>{item.dateLabel}</time>
        </p>
        <div className="mt-2 flex min-h-[44px] items-center justify-between gap-2 border-t border-border/60 pt-1">
          {item.verifyUrl ? (
            <>
              <a
                href={item.verifyUrl}
                target="_blank"
                rel="noreferrer"
                className="portfolio-link inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-semibold text-primary-strong"
              >
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                />
                {isBadge ? texts.verifyBadge : texts.verifyCertificate}
              </a>
              <CopyLinkButton url={item.verifyUrl} texts={texts} />
            </>
          ) : (
            <span aria-hidden="true" />
          )}
        </div>
      </div>
    </motion.article>
  );
});
