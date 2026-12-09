"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Award, BadgeCheck, X } from "lucide-react";
import { pad2 } from "@/lib/i18n";
import { CopyLinkButton } from "./CredentialPlate";
import type { CertTexts } from "./texts";
import type { CredentialItem } from "./types";

const isRtl = () => document.documentElement.dir === "rtl";

/**
 * Full-screen viewer for one credential of the current list.
 * Esc closes, arrow keys / swipe / the side buttons move through the list, clicking the backdrop closes.
 */
export function CredentialViewer({
  items,
  index,
  texts,
  onIndex,
  onClose,
}: {
  items: CredentialItem[];
  index: number;
  texts: CertTexts;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const n = items.length;
  const item = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<number | null>(null);
  const swiped = useRef(false);
  const go = (to: number) => n && onIndex(((to % n) + n) % n);

  // Focus the close button, lock page scroll, restore both on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      root.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onIndex((((index + (isRtl() ? -1 : 1)) % n) + n) % n);
      else if (e.key === "ArrowLeft") onIndex((((index + (isRtl() ? 1 : -1)) % n) + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, n, onClose, onIndex]);

  if (!item) return null;
  const isBadge = item.kind === "badge";
  const closeLabel = isBadge ? texts.closeBadge : texts.closeCertificate;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      data-testid="credential-viewer"
      className="fixed inset-0 z-[90] flex flex-col bg-black/85 text-white backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      onKeyDown={(e) => {
        // Keep Tab inside the dialog.
        if (e.key !== "Tab") return;
        const focusable = e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-5">
        <p dir="ltr" aria-live="polite" className="font-mono text-xs font-semibold tabular-nums tracking-[0.16em] text-white/60">
          <span className="text-white">{pad2(index + 1)}</span>
          <span aria-hidden="true"> / {pad2(n)}</span>
        </p>
        <button
          ref={closeRef}
          type="button"
          aria-label={closeLabel}
          title={texts.close}
          onClick={onClose}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors duration-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 cursor-zoom-out items-center justify-center px-4 py-4 sm:px-20"
        onClick={() => {
          if (swiped.current) swiped.current = false;
          else onClose();
        }}
        onPointerDown={(e) => {
          swipe.current = e.clientX;
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          const start = swipe.current;
          swipe.current = null;
          if (start === null) return;
          const dx = e.clientX - start;
          if (Math.abs(dx) > 60) {
            swiped.current = true;
            go(index + ((dx < 0) !== isRtl() ? 1 : -1));
          }
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={item.id}
            className="relative h-full max-h-[min(78dvh,820px)] w-full max-w-5xl cursor-default"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              alt={item.title}
              src={item.image}
              fill
              sizes="(min-width: 1024px) 1024px, 100vw"
              draggable={false}
              className={`select-none object-contain ${isBadge ? "p-6 sm:p-12" : ""}`}
            />
          </motion.div>
        </AnimatePresence>

        {n > 1 && (
          <>
            <button
              type="button"
              aria-label={texts.prevSlide}
              onClick={(e) => {
                e.stopPropagation();
                go(index - 1);
              }}
              className="absolute start-3 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors duration-300 hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:start-5"
            >
              <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
            </button>
            <button
              type="button"
              aria-label={texts.nextSlide}
              onClick={(e) => {
                e.stopPropagation();
                go(index + 1);
              }}
              className="absolute end-3 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors duration-300 hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:end-5"
            >
              <ArrowRight size={18} aria-hidden="true" className="rtl:rotate-180" />
            </button>
          </>
        )}
      </div>

      <div className="border-t border-white/10 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
              <Image alt="" src={item.issuerLogo} width={20} height={20} className="h-5 w-5 shrink-0 rounded-full border border-white/20 bg-white object-cover" />
              <span>{item.issuerName}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                {isBadge ? <BadgeCheck size={11} aria-hidden="true" /> : <Award size={11} aria-hidden="true" />}
                {isBadge ? texts.badgeKind : texts.certificateKind}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={item.date} className="tabular-nums">
                {item.dateLabel}
              </time>
            </p>
            <h2 className="mt-1.5 font-display text-lg font-semibold leading-snug sm:text-xl">{item.title}</h2>
          </div>
          {item.verifyUrl && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={item.verifyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-[transform,background-color] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
              >
                <span>{isBadge ? texts.verifyBadge : texts.verifyCertificate}</span>
                <ArrowUpRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />
              </a>
              <CopyLinkButton
                url={item.verifyUrl}
                texts={texts}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/20 px-4 text-xs font-medium text-white/80 transition-colors duration-200 hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}
