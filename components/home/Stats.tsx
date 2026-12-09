"use client";

import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Award, Badge, Calendar, Layers, type LucideIcon } from "lucide-react";

const iconMap: Record<string, LucideIcon> = { layers: Layers, award: Award, badge: Badge, calendar: Calendar };

export type StatItem = { icon: keyof typeof iconMap; value: number; label: string; proof: string };

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [inView, to]);
  return <span ref={ref}>{value}</span>;
}

/** "Highlights" strip: projects / certificates / badges / years. */
/** Column classes per number of stats (the original layout is the 4-column one). */
const COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 min-[400px]:grid-cols-2",
  3: "grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4",
};

export function Stats({ label, items }: { label: string; items: StatItem[] }) {
  return (
    <section className="home-stats-section py-10 md:py-14 border-y border-border" aria-label={label}>
      <motion.div
        className="portfolio-container"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          role="list"
          className={`grid ${COLS[Math.min(items.length, 4)] ?? COLS[4]} gap-px bg-border border border-border rounded-2xl overflow-hidden`}
        >
          {items.map((item, i) => {
            const Icon = iconMap[item.icon];
            return (
              <motion.div
                key={item.label}
                role="listitem"
                className="group flex flex-col gap-3 px-5 py-6 min-[400px]:px-6 min-[400px]:py-8 md:px-10 bg-background transition-colors duration-500 hover:bg-card-bg-soft"
                initial={{ opacity: 0, y: 12, scale: 0.99 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.08 * i, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-500">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="text-3xl min-[400px]:text-4xl md:text-5xl font-bold text-foreground tabular-nums tracking-tight">
                  <CountUp to={item.value} />
                  <span className="text-primary">+</span>
                </span>
                <span className="text-sm text-muted group-hover:text-foreground transition-colors duration-500">{item.label}</span>
                <span className="text-xs leading-relaxed text-muted-soft">{item.proof}</span>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
