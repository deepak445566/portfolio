"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarClock, ChevronRight, Download, Play, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import type { Skill } from "@/content/skills";

const ease = [0.16, 1, 0.3, 1] as const;

export type HeroProps = {
  t: {
    availability: string;
    eyebrow: string;
    lineOne: string;
    lineTwo: string;
    intro: string;
    bookCall: string;
    viewProjects: string;
    downloadCv: string;
    coreStack: string;
    watchVideo: string;
    videoHint: string;
    videoTitle: string;
    videoEyebrow: string;
    videoClose: string;
    videoDialogLabel: string;
    videoOpenYouTube: string;
    portraitAlt: string;
  };
  status: "available" | "busy" | "away" | "offline";
  bookingUrl: string;
  projectsHref: string;
  cvHref: string;
  portrait: string;
  video: string;
  stack: Skill[];
};

function toEmbed(url: string) {
  const id = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : url;
}

export function Hero({ t, status, bookingUrl, projectsHref, cvHref, portrait, video, stack }: HeroProps) {
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    if (!videoOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setVideoOpen(false);
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [videoOpen]);

  const fade = (delay: number, y = 14) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease },
  });

  return (
    <section className="relative min-h-[86svh] flex flex-col justify-center overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -start-40 size-[30rem] rounded-full bg-primary/10 blur-[130px]" />
      <div className="portfolio-container relative z-10 w-full pt-28 pb-14 md:pt-32 md:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] gap-10 lg:gap-14 items-center">
          <div className="flex min-w-0 flex-col gap-6">
            <motion.div className="inline-flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted" {...fade(0.05, 12)}>
              <span className="inline-flex items-center rounded-full border border-border bg-card-bg-soft px-3.5 py-1.5 text-xs font-medium text-foreground">
                <span className="availability-inline">
                  <span aria-hidden="true" data-status={status} className="availability-dot" />
                  <span>{t.availability}</span>
                </span>
              </span>
              <span className="text-xs font-medium text-muted">{t.eyebrow}</span>
            </motion.div>

            <h1 className="portfolio-hero-title text-foreground">
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1, ease }}>
                  {t.lineOne}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.1em]">
                <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.22, ease }}>
                  {t.lineTwo}
                </motion.span>
              </span>
            </h1>

            <motion.p className="text-base md:text-lg text-muted leading-relaxed max-w-[50ch]" {...fade(0.35)}>
              {t.intro}
            </motion.p>

            <motion.div className="hero-ctas flex flex-wrap items-center gap-3 sm:gap-4" {...fade(0.45)}>
              <ButtonLink
                href={bookingUrl}
                variant="primary"
                icon={
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock size={18} aria-hidden="true" />
                    <ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" />
                  </span>
                }
              >
                {t.bookCall}
              </ButtonLink>
              <ButtonLink href={projectsHref} variant="secondary" icon={<ArrowUpRight size={18} aria-hidden="true" />}>
                {t.viewProjects}
              </ButtonLink>
              <ButtonLink href={cvHref} variant="link" className="ms-1" icon={<Download size={18} aria-hidden="true" />}>
                {t.downloadCv}
              </ButtonLink>
            </motion.div>

            <motion.div
              className="mt-2 pt-5 border-t border-border/70 flex flex-wrap items-center gap-x-5 gap-y-3"
              aria-label={t.coreStack}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6, ease }}
            >
              <span className="text-xs font-medium text-muted">{t.coreStack}</span>
              <span className="flex items-center gap-4">
                {stack.map((s) => (
                  <span key={s.name} className="inline-flex items-center" title={s.name}>
                    <Image
                      src={s.logo}
                      alt={s.name}
                      width={22}
                      height={22}
                      unoptimized
                      className={`h-[22px] w-[22px] opacity-70 transition duration-300 hover:opacity-100${s.invert ? " stack-item-logo--dark-invert" : ""}`}
                    />
                  </span>
                ))}
              </span>
            </motion.div>
          </div>

          <motion.div
            className="relative justify-self-stretch md:justify-self-end w-full max-w-sm md:max-w-none md:w-full lg:w-[24.5rem]"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease }}
          >
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-border shadow-2xl bg-card-bg">
              <Image src={portrait} alt={t.portraitAlt} fill priority sizes="(min-width: 1024px) 392px, (min-width: 768px) 40vw, 384px" className="object-cover" />
              {/* "Watch intro" shows only when site.introVideo is set. */}
              {video && (
                <>
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                  <button
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    aria-label={`${t.watchVideo} — ${t.videoTitle}`}
                    className="group absolute inset-x-3.5 bottom-3.5 flex items-center gap-3 rounded-2xl border border-white/15 bg-black/65 px-3.5 py-2.5 text-start text-white backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-h-[56px]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-105">
                      <Play size={16} fill="currentColor" className="ms-0.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 grow">
                      <span className="block truncate text-sm font-bold">{t.watchVideo}</span>
                      <span className="hero-video-hint block truncate text-xs text-white/75">{t.videoHint}</span>
                    </span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {video && videoOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t.videoDialogLabel}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVideoOpen(false)}
          >
            <motion.div
              className="w-full max-w-4xl"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.4, ease }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between gap-4 text-white">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">{t.videoEyebrow}</p>
                  <p className="truncate font-display text-lg font-semibold">{t.videoTitle}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {video && (
                    <a
                      href={video}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 px-4 text-xs font-semibold text-white/90 hover:bg-white/10"
                    >
                      {t.videoOpenYouTube}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setVideoOpen(false)}
                    aria-label={t.videoClose}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
                {video ? (
                  <iframe
                    src={toEmbed(video)}
                    title={t.videoTitle}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/70">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
                      <Play className="ms-0.5 size-6" aria-hidden="true" />
                    </span>
                    <span className="text-sm">{t.videoTitle}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
