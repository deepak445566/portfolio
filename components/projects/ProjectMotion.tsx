"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, type Variants } from "motion/react";

const ease = [0.16, 1, 0.3, 1] as const;

/** Thin bar at the very top of a project page that fills as you read. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 start-0 end-0 h-[3px] bg-primary origin-left rtl:origin-right z-[70]"
      style={{ scaleX }}
    />
  );
}

/** Entrance animation played once on page load (hero items). */
export function HeroIn({
  children,
  as = "div",
  className,
  from,
  delay = 0,
}: {
  children: ReactNode;
  as?: "div" | "p";
  className?: string;
  /** Starting offset, e.g. { x: -14 } or { y: 16 }. */
  from: { x?: number; y?: number };
  delay?: number;
}) {
  const Comp = as === "p" ? motion.p : motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, ...from }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </Comp>
  );
}

/** Hero title revealed word by word (each word slides up out of a mask). */
export function SplitTitle({ text, delay = 0.15 }: { text: string; delay?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className="" aria-label={text}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true" className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "115%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.9, delay: delay + i * 0.06, ease }}
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Content block that settles into place when scrolled into view. */
export function InView({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 1, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, ease }}
    >
      {children}
    </motion.div>
  );
}

const groupVariants: Variants = {
  hidden: { opacity: 1 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 1, y: 12, scale: 0.99 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease } },
};

/** Container whose <StaggerItem> children appear one after another. */
export function StaggerGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={groupVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children }: { children: ReactNode }) {
  return (
    <motion.div className="" variants={itemVariants}>
      {children}
    </motion.div>
  );
}

/** Star rating that pops in when visible. */
export function Stars({ count, label }: { count: number; label: string }) {
  const n = Math.max(0, Math.min(5, Math.round(count)));
  return (
    <div className="ms-auto flex gap-0.5 text-yellow-500" aria-label={label}>
      {Array.from({ length: n }, (_, i) => (
        <motion.span
          key={i}
          initial={{ scale: 0, rotate: -30 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.1 + i * 0.07 }}
        >
          ★
        </motion.span>
      ))}
    </div>
  );
}

/**
 * Big cover image under the project title. It rises in on load, then the rounded
 * inset "window" opens up to full width while the page scrolls (with a light parallax).
 */
export function HeroMedia({ src, alt, address }: { src: string; alt: string; /** Shown in the address bar, e.g. "example.com". */ address?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const scale = useTransform(scrollYProgress, [0, 0.8], [0.94, 1]);

  return (
    <motion.div
      ref={ref}
      className="portfolio-container relative"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.35, ease }}
    >
      {/* The whole screenshot inside a browser window — never cropped or upscaled past its size. */}
      <motion.div
        style={{ scale }}
        className="mx-auto max-w-6xl overflow-hidden rounded-2xl md:rounded-3xl border border-border bg-card-bg shadow-2xl shadow-black/25"
      >
        <div className="flex items-center gap-2 border-b border-border bg-card-bg-soft px-4 py-3" aria-hidden="true">
          <span className="h-3 w-3 shrink-0 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 shrink-0 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 shrink-0 rounded-full bg-[#28c840]" />
          {address && (
            <span dir="ltr" className="mx-auto max-w-[60%] truncate rounded-md bg-foreground/5 px-4 py-1 font-mono text-xs text-muted">
              {address}
            </span>
          )}
        </div>
        <div className="relative aspect-[16/10] bg-white">
          <Image src={src} alt={alt} fill priority sizes="(min-width: 1280px) 1152px, 100vw" className="object-cover object-top" />
        </div>
      </motion.div>
    </motion.div>
  );
}
