"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { pad2 } from "@/lib/i18n";

export type TestimonialView = {
  name: string;
  initials: string;
  avatar?: string;
  role: string;
  quote: string;
  rating: number;
  project?: { title: string; href: string };
};

const ease = [0.16, 1, 0.3, 1] as const;

function quoteSize(text: string) {
  const n = text.length;
  if (n < 110) return "is-short";
  if (n < 260) return "is-medium";
  if (n < 560) return "is-long";
  return "is-xlong";
}

function Avatar({ t }: { t: TestimonialView }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      <span className="tm-avatar-fallback" aria-hidden="true">
        {t.initials}
      </span>
      {t.avatar && (
        <Image src={t.avatar} alt="" fill sizes="48px" className={`tm-avatar-img${loaded ? " is-loaded" : ""}`} onLoad={() => setLoaded(true)} />
      )}
    </>
  );
}

function Star() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 0.75L8.88 4.56L13.09 5.17L10.04 8.14L10.76 12.33L7 10.35L3.24 12.33L3.96 8.14L0.91 5.17L5.12 4.56L7 0.75Z" fill="currentColor" />
    </svg>
  );
}

export function Testimonials({ items, label }: { items: TestimonialView[]; label: string }) {
  const [active, setActive] = useState(0);
  const total = pad2(items.length);

  return (
    <div
      role="tablist"
      aria-label={label}
      className="tm-deck"
      style={{ "--tm-count": items.length } as CSSProperties}
      onKeyDown={(e) => {
        const rtl = document.documentElement.dir === "rtl";
        if (e.key === "ArrowRight" || e.key === "ArrowDown") setActive((a) => (a + (rtl && e.key === "ArrowRight" ? -1 : 1) + items.length) % items.length);
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") setActive((a) => (a + (rtl && e.key === "ArrowLeft" ? 1 : -1) + items.length) % items.length);
      }}
    >
      {items.map((t, i) => {
        const on = i === active;
        return (
          <div
            key={i}
            role="tab"
            id={`tm-tab-${i}`}
            aria-selected={on}
            aria-controls={`tm-panel-${i}`}
            tabIndex={on ? 0 : -1}
            data-tone={i % 5}
            className={`tm-card${on ? " is-active" : ""}`}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(i);
              }
            }}
          >
            <div className="tm-pill" aria-hidden="true">
              <span className="tm-pill-label-wrap">
                <span className="tm-pill-name">{t.name}</span>
              </span>
              <span className="tm-pill-meta-mobile" dir="ltr" aria-hidden="true">
                {pad2(i + 1)}
              </span>
              <span className="tm-pill-avatar">
                <Avatar t={t} />
              </span>
            </div>
            <div id={`tm-panel-${i}`} role="tabpanel" aria-labelledby={`tm-tab-${i}`} aria-hidden={!on} className="tm-card-accordion">
              <div className="tm-card-accordion-inner">
                <motion.div
                  className="tm-card-expanded"
                  initial={false}
                  animate={on ? { opacity: 1, x: 0 } : { opacity: 0, x: 22 }}
                  transition={{ duration: 0.55, delay: on ? 0.12 : 0, ease }}
                >
                  <div className="tm-card-top">
                    <svg width="30" height="24" viewBox="0 0 30 24" fill="none" aria-hidden="true" className="tm-quote-mark">
                      <path
                        d="M12.6 0H5.4C2.42 0 0 2.42 0 5.4V12.6C0 14.59 1.61 16.2 3.6 16.2H7.2V17.4C7.2 19.39 5.59 21 3.6 21H2.4C1.57 21 0.9 21.67 0.9 22.5C0.9 23.33 1.57 24 2.4 24H3.6C7.24 24 10.2 21.04 10.2 17.4V5.4C10.2 2.42 12.6 0 12.6 0ZM29.4 0H22.2C19.22 0 16.8 2.42 16.8 5.4V12.6C16.8 14.59 18.41 16.2 20.4 16.2H24V17.4C24 19.39 22.39 21 20.4 21H19.2C18.37 21 17.7 21.67 17.7 22.5C17.7 23.33 18.37 24 19.2 24H20.4C24.04 24 27 21.04 27 17.4V5.4C27 2.42 29.4 0 29.4 0Z"
                        fill="currentColor"
                      />
                    </svg>
                    <span className="tm-card-counter" dir="ltr">
                      {pad2(i + 1)} / {total}
                    </span>
                  </div>
                  <div className="tm-quote-scroll">
                    <blockquote className={`tm-card-quote ${quoteSize(t.quote)}`}>{t.quote}</blockquote>
                  </div>
                  <div className="tm-card-bottom">
                    <motion.div
                      className="tm-card-divider"
                      style={{ transformOrigin: "0% 50%" }}
                      initial={false}
                      animate={{ scaleX: on ? 1 : 0 }}
                      transition={{ duration: 0.7, delay: on ? 0.2 : 0, ease }}
                    />
                    <div className="tm-card-footer">
                      <div className="tm-card-author">
                        <span className="tm-card-avatar">
                          <Avatar t={t} />
                        </span>
                        <div className="tm-card-author-meta">
                          <span className="tm-card-author-name">{t.name}</span>
                          <span className="tm-card-author-role">
                            <span>{t.role}</span>
                            {t.project && (
                              <>
                                <span>·</span>
                                <Link className="tm-card-project-link" href={t.project.href} tabIndex={on ? 0 : -1} onClick={(e) => e.stopPropagation()}>
                                  <span>{t.project.title}</span>
                                  <ArrowUpRight size={12} className="tm-card-project-icon" aria-hidden="true" />
                                </Link>
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="tm-card-stars" role="img" aria-label={`${t.rating} / 5`}>
                        {Array.from({ length: 5 }, (_, s) => (
                          <motion.span
                            key={s}
                            className={`tm-card-star${s < t.rating ? " is-on" : ""}`}
                            initial={false}
                            animate={on ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
                            transition={{ duration: 0.4, delay: on ? 0.3 + s * 0.06 : 0, ease }}
                          >
                            <Star />
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
