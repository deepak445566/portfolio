import Link from "next/link";
import type { ReactNode } from "react";

const base =
  "group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full font-semibold text-sm md:text-base transition-[transform,background-color,border-color,box-shadow,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary touch-manipulation select-none active:scale-[0.97]";

const variants = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-strong shadow-lg shadow-primary/20",
  secondary: "bg-foreground/5 text-foreground border border-border hover:border-border-strong hover:bg-foreground/10",
  link: "px-0 py-2 text-foreground font-medium portfolio-link",
};

export type ButtonVariant = keyof typeof variants;

/** Pill button / link used across the site (hero CTAs, "View all" links …). */
export function ButtonLink({
  href,
  children,
  icon,
  variant = "primary",
  className = "",
  external,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  external?: boolean;
  ariaLabel?: string;
}) {
  const cls = `${base} ${variants[variant]} ${className}`;
  const inner = (
    <>
      {children}
      {icon && <span className="inline-flex shrink-0 transition-transform duration-300 group-hover:scale-110">{icon}</span>}
    </>
  );
  const isExternal = external ?? /^(https?:|mailto:)/.test(href);
  /* Files in /public (e.g. the resume PDF) are not pages: next/link would route to them
     client-side and show the 404 page until a reload, so use a plain link in a new tab. */
  const isFile = /\.\w+(?:[?#].*)?$/.test(href);
  return (
    <span className="inline-block">
      {isExternal || isFile ? (
        <a className={cls} href={href} aria-label={ariaLabel} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <Link className={cls} href={href} aria-label={ariaLabel}>
          {inner}
        </Link>
      )}
    </span>
  );
}
