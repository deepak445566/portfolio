"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { pad2 } from "@/lib/i18n";

export type GalleryLabels = {
  gallery: string;
  previous: string;
  next: string;
  list: string;
  openImage: string;
  close: string;
};

const ease = [0.16, 1, 0.3, 1] as const;

const navButton =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card-bg-soft text-muted transition-colors duration-300 hover:border-border-strong hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-border disabled:hover:text-muted ";

const noopSubscribe = () => () => {};
/** true in the browser after hydration, false on the server (safe for portals). */
function useIsClient() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

function isRtl(el: HTMLElement) {
  return getComputedStyle(el).direction === "rtl";
}

/** Horizontal screenshot strip with arrow buttons; clicking a screenshot opens a full-screen viewer. */
export function ProjectGallery({ images, title, labels }: { images: string[]; title: string; labels: GalleryLabels }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(images.length > 2);
  const [open, setOpen] = useState<number | null>(null);
  const total = images.length;

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft); // negative in RTL
    setCanPrev(pos > 4);
    setCanNext(pos < max - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    // ResizeObserver also fires once right away, which sets the initial arrow state.
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const scrollByItem = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const item = el.firstElementChild as HTMLElement | null;
    const step = item ? item.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step * (isRtl(el) ? -1 : 1), behavior: "smooth" });
  };

  return (
    <>
      <motion.div className="" initial={{ opacity: 1, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease }}>
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Images size={18} aria-hidden="true" /> {labels.gallery}
            <span className="rounded-full bg-foreground/5 px-2.5 py-0.5 font-mono text-xs text-muted">{total}</span>
          </h2>
          <div className="flex items-center gap-2 ">
            <button type="button" disabled={!canPrev} aria-label={labels.previous} className={navButton} onClick={() => scrollByItem(-1)}>
              <ChevronLeft size={20} className="rtl:rotate-180" aria-hidden="true" />
            </button>
            <button type="button" disabled={!canNext} aria-label={labels.next} className={navButton} onClick={() => scrollByItem(1)}>
              <ChevronRight size={20} className="rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>
      <motion.div className="" initial={{ opacity: 1, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease }}>
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="list"
          aria-label={labels.list}
        >
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              role="listitem"
              aria-label={`${labels.openImage} ${i + 1}`}
              className="group relative aspect-video w-[78%] sm:w-[46%] shrink-0 snap-start overflow-hidden rounded-2xl border border-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              onClick={() => setOpen(i)}
            >
              <Image
                alt={`${title} ${i + 1}`}
                src={src}
                fill
                loading={i < 2 ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 46vw, 78vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span aria-hidden="true" className="absolute bottom-3 start-3 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur-sm">
                {pad2(i + 1)} / {pad2(total)}
              </span>
            </button>
          ))}
        </div>
      </motion.div>
      <Lightbox images={images} title={title} labels={labels} index={open} onIndex={setOpen} />
    </>
  );
}

function Lightbox({
  images,
  title,
  labels,
  index,
  onIndex,
}: {
  images: string[];
  title: string;
  labels: GalleryLabels;
  index: number | null;
  onIndex: (i: number | null) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [dir, setDir] = useState(1);
  const total = images.length;
  const isOpen = index !== null;
  const isClient = useIsClient();

  const go = useCallback(
    (step: 1 | -1) => {
      if (index === null) return;
      setDir(step);
      onIndex((index + step + total) % total);
    },
    [index, onIndex, total],
  );

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      root.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const rtl = document.documentElement.dir === "rtl";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onIndex(null);
      else if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      else if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, go, onIndex]);

  if (!isClient) return null;

  const control =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-sm transition-colors duration-300 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return createPortal(
    <AnimatePresence>
      {index !== null && (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={labels.gallery}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md md:p-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={() => onIndex(null)}
        >
          <span className="absolute top-5 start-5 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[11px] text-white" aria-live="polite">
            {pad2(index + 1)} / {pad2(total)}
          </span>
          <button ref={closeRef} type="button" aria-label={labels.close} className={`absolute top-4 end-4 ${control}`} onClick={() => onIndex(null)}>
            <X size={20} aria-hidden="true" />
          </button>
          {total > 1 && (
            <>
              <button
                type="button"
                aria-label={labels.previous}
                className={`absolute start-3 top-1/2 z-10 -translate-y-1/2 md:start-6 ${control}`}
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
              >
                <ChevronLeft size={22} className="rtl:rotate-180" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={labels.next}
                className={`absolute end-3 top-1/2 z-10 -translate-y-1/2 md:end-6 ${control}`}
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
              >
                <ChevronRight size={22} className="rtl:rotate-180" aria-hidden="true" />
              </button>
            </>
          )}
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={index}
              className="relative aspect-video w-full max-w-6xl max-h-[80svh] overflow-hidden rounded-2xl border border-white/10"
              initial={{ opacity: 0, x: dir * 40, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: dir * -40, scale: 0.98 }}
              transition={{ duration: 0.35, ease }}
              drag={total > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                const rtl = document.documentElement.dir === "rtl";
                if (Math.abs(info.offset.x) < 60) return;
                const forward = info.offset.x < 0 ? 1 : -1;
                go((rtl ? -forward : forward) as 1 | -1);
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={images[index]} alt={`${title} ${index + 1}`} fill sizes="100vw" className="object-contain" draggable={false} />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
