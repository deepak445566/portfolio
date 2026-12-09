"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

const ease = [0.16, 1, 0.3, 1] as const;

/** The frosted card: fades in on load. */
export function LegalCard({ className, children }: { className: string; children: ReactNode }) {
  return (
    <motion.div className={className} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, ease }}>
      {children}
    </motion.div>
  );
}

/** Blocks inside the card: rise + scale in once when they scroll into view. */
export function LegalReveal({
  as = "section",
  className,
  children,
}: {
  as?: "section" | "div";
  className: string;
  children: ReactNode;
}) {
  const Comp = (as === "div" ? motion.div : motion.section) as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, ease }}
    >
      {children}
    </Comp>
  );
}

/** Accent bar under the page title: grows from 0 on load. */
export function LegalBar() {
  return (
    <motion.div
      className="h-1 bg-primary rounded-full mb-6"
      initial={{ width: 0 }}
      animate={{ width: 80 }}
      transition={{ duration: 0.8, delay: 0.3, ease }}
    />
  );
}
