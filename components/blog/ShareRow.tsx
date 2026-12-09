"use client";

import { useEffect, useRef, useState, type SVGProps } from "react";
import { Check, Link2 } from "lucide-react";

const btn =
  "blog-share-btn flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-primary hover:text-primary";

type IconProps = SVGProps<SVGSVGElement>;
const base = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/* Brand glyphs (lucide-react no longer ships brand icons); same paths as the original site. */
function TwitterIcon(props: IconProps) {
  return (
    <svg {...base} className="lucide lucide-twitter" {...props}>
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}
function FacebookIcon(props: IconProps) {
  return (
    <svg {...base} className="lucide lucide-facebook" {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}
function LinkedinIcon(props: IconProps) {
  return (
    <svg {...base} className="lucide lucide-linkedin" {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

/** The "Share" group of a post: X, Facebook, LinkedIn and a copy-link button (copies the current URL without #hash). */
export function ShareButtons({
  url,
  title,
  labels,
}: {
  url: string;
  title: string;
  labels: { share: string; x: string; facebook: string; linkedin: string; copy: string; copied: string };
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    const link = window.location.href.split("#")[0] || url;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const area = document.createElement("textarea");
      area.value = link;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const u = encodeURIComponent(url);
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold uppercase tracking-widest text-muted">{labels.share}</span>
      <a href={`https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer" aria-label={labels.x} className={btn}>
        <TwitterIcon />
      </a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer" aria-label={labels.facebook} className={btn}>
        <FacebookIcon />
      </a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer" aria-label={labels.linkedin} className={btn}>
        <LinkedinIcon />
      </a>
      <button type="button" aria-label={copied ? labels.copied : labels.copy} onClick={copy} className={btn}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}
