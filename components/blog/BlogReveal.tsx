"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Scroll reveal used by the blog cards: renders `.blog-reveal` and adds `.is-inview` once it enters the viewport.
 * `delay` (ms) becomes the --blog-d variable the CSS transition delay reads.
 */
export function BlogReveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  return (
    <div ref={ref} className={`blog-reveal ${className}${inView ? " is-inview" : ""}`} style={{ "--blog-d": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}
