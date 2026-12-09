import type { ReactNode } from "react";

/** Eyebrow + title (+ optional description) used at the top of each section. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  flush = false,
  className = "",
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  flush?: boolean;
  className?: string;
}) {
  return (
    <div className={`portfolio-section-heading${flush ? " portfolio-section-heading--flush" : ""}${className ? ` ${className}` : ""}`}>
      <span className="portfolio-eyebrow">{eyebrow}</span>
      <h2 className="portfolio-section-title">{title}</h2>
      {description && <p className="portfolio-section-description">{description}</p>}
    </div>
  );
}
