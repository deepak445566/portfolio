"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";
import { stickerArt } from "./footerStickers";

/* ------------------------------------------------------------------ *
 * Scalloped top edge
 * ------------------------------------------------------------------ */
const { SCALLOP_PATH, SCALLOP_CREST } = (() => {
  let crest = "M0,24 ";
  for (let t = 0; t < 24; t++) crest += `Q${60 * t + 30},-4 ${(t + 1) * 60},24 `;
  return { SCALLOP_CREST: crest.trim(), SCALLOP_PATH: `M0,40 L0,24 ${crest.slice(6)}L1440,40 Z` };
})();

/* ------------------------------------------------------------------ *
 * Stickers on the stage (positions in % of the stage box)
 * ------------------------------------------------------------------ */
type Piece = {
  id: keyof typeof stickerArt;
  x: number;
  y: number;
  size: number;
  mx?: number;
  my?: number;
  ms?: number;
  restRot: number;
  mobileHidden?: boolean;
};

const PIECES: Piece[] = [
  { id: "keycap", x: 16, y: 82, size: 11.2, mx: 15, my: 82, ms: 17, restRot: -14 },
  { id: "terminal", x: 29, y: 26, size: 11.8, restRot: 7, mobileHidden: true },
  { id: "devclub", x: 50, y: 56, size: 12.6, mx: 52, my: 53, ms: 18.5, restRot: -4 },
  { id: "coffee", x: 72, y: 80, size: 11.5, mx: 85, my: 79, ms: 17, restRot: -5 },
  { id: "codeheart", x: 86, y: 27, size: 11.2, restRot: 11, mobileHidden: true },
];

type Body = { x: number; y: number; vx: number; vy: number; rot: number; vrot: number; scale: number; vscale: number };

const linkCls = "hover:text-primary hover:underline underline-offset-4 transition-colors";
const legalCls = "hover:text-foreground hover:underline underline-offset-4 transition-colors";

export type HomeFooterTexts = {
  navAria: string;
  colNavigation: string;
  colConnect: string;
  colWorkspace: string;
  allWork: string;
  blog: string;
  archive: string;
  githubLabel: string;
  linkedinLabel: string;
  emailLabel: string;
  whatsappLabel: string;
  location: string;
  openForWork: string;
  bookCall: string;
  terminalPrompt: string;
  terminalPlaceholder: string;
  copyBtn: string;
  runBtn: string;
  copiedBtn: string;
  copiedFeedback: string;
  rights: string;
  privacy: string;
  cookies: string;
  reportIssue: string;
};

export type HomeFooterProps = {
  t: HomeFooterTexts;
  /** Locale-prefixed hrefs. */
  routes: {
    projects: string;
    blog: string;
    archive: string;
    privacy: string;
    cookies: string;
    reportIssue: string;
    cv: string;
  };
  links: { github: string; linkedin: string; email: string; whatsapp: string; booking: string };
  email: string;
  /** IANA time zone for the live clock, e.g. "Asia/Kolkata". */
  timeZone: string;
  wordmark: string;
  /** Answers for the little CLI. */
  cli: { help: string; stack: string; whoami: string; ping: string; githubUrl: string; githubOpening: string; notFound: string };
};

export default function HomeFooter({ t, routes, links, email, timeZone, wordmark, cli }: HomeFooterProps) {
  const router = useRouter();
  const reduced = useReducedMotion();

  /* ---- live workspace clock ---- */
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => {
      try {
        const v = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date());
        setTime(v.toUpperCase());
      } catch {
        setTime("");
      }
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [timeZone]);

  /* ---- CLI ---- */
  const [value, setValue] = useState("");
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {}
    setCopied(true);
    setStatus(t.copiedFeedback);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2200);
  }, [email, t.copiedFeedback]);

  const onSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const cmd = value.trim().toLowerCase().replace(/^\$\s*/, "");
      if (!cmd || cmd === email.toLowerCase() || cmd === "email" || cmd === "copy") {
        void copyEmail();
        return;
      }
      if (cmd === "clear") {
        setValue("");
        setStatus("");
        return;
      }
      if (cmd === "help") setStatus(cli.help);
      else if (cmd === "stack") setStatus(cli.stack);
      else if (cmd === "whoami") setStatus(cli.whoami);
      else if (cmd === "ping") setStatus(cli.ping);
      else if (cmd === "projects" || cmd === "work") {
        router.push(routes.projects);
        return;
      } else if (cmd === "cv" || cmd === "resume") {
        router.push(routes.cv);
        return;
      } else if (cmd === "github") {
        window.open(cli.githubUrl, "_blank", "noreferrer");
        setStatus(cli.githubOpening);
      } else setStatus(cli.notFound.replace("{cmd}", cmd));
      setValue("");
    },
    [value, email, copyEmail, cli, router, routes.projects, routes.cv],
  );

  const isCommand = value.trim().length > 0 && value.trim().toLowerCase() !== email.toLowerCase();

  /* ---- sticker spring physics ---- */
  const stageRef = useRef<HTMLDivElement>(null);
  const pieceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const raf = useRef(0);
  const bodies = useRef<Body[]>(PIECES.map((p) => ({ x: 0, y: 0, vx: 0, vy: 0, rot: p.restRot, vrot: 0, scale: 1, vscale: 0 })));

  const start = useCallback(() => {
    if (reduced || raf.current) return;
    const step = () => {
      const stage = stageRef.current;
      if (!stage) {
        raf.current = 0;
        return;
      }
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const mobile = w <= 560;
      const radius = Math.max(105, 0.19 * w);
      const strength = Math.min(82, 0.085 * w);
      const p = pointer.current;
      let moving = false;

      PIECES.forEach((piece, i) => {
        const el = pieceRefs.current[i];
        const b = bodies.current[i];
        if (!el || !b) return;
        const px = mobile && piece.mx !== undefined ? piece.mx : piece.x;
        const py = mobile && piece.my !== undefined ? piece.my : piece.y;
        let tx = 0;
        let ty = 0;
        let trot = piece.restRot;
        let tscale = 1;
        if (p.active) {
          const dx = (px / 100) * w - p.x;
          const dy = (py / 100) * h - p.y;
          const d = Math.hypot(dx, dy);
          if (d < radius) {
            const a = Math.pow((radius - d) / radius, 1.35);
            const dirX = d > 1 ? dx / d : 0.75;
            const dirY = d > 1 ? dy / d : -0.65;
            tx = dirX * strength * a;
            ty = dirY * strength * a;
            trot = piece.restRot + Math.max(-20, Math.min(20, 16 * dirX * a));
            tscale = 1 + 0.065 * a;
          }
        }
        b.vx = (b.vx + (tx - b.x) * 0.14) * 0.76;
        b.vy = (b.vy + (ty - b.y) * 0.14) * 0.76;
        b.vrot = (b.vrot + (trot - b.rot) * 0.14) * 0.76;
        b.vscale = (b.vscale + (tscale - b.scale) * 0.18) * 0.72;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vrot;
        b.scale += b.vscale;
        el.style.transform = `translate(-50%, -50%) translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0px) rotate(${b.rot.toFixed(2)}deg) scale(${b.scale.toFixed(3)})`;
        if (
          p.active ||
          Math.abs(b.vx) > 0.05 ||
          Math.abs(b.vy) > 0.05 ||
          Math.abs(b.vrot) > 0.05 ||
          Math.abs(tx - b.x) > 0.15 ||
          Math.abs(ty - b.y) > 0.15 ||
          Math.abs(trot - b.rot) > 0.15
        )
          moving = true;
      });

      raf.current = moving ? requestAnimationFrame(step) : 0;
    };
    raf.current = requestAnimationFrame(step);
  }, [reduced]);

  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current);
  }, []);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (reduced || e.pointerType === "touch") return;
      const r = stageRef.current?.getBoundingClientRect();
      if (!r) return;
      pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top, active: true };
      start();
    },
    [reduced, start],
  );

  const onPointerLeave = useCallback(() => {
    pointer.current.active = false;
    start();
  }, [start]);

  const bump = useCallback(
    (i: number) => {
      if (reduced) return;
      const b = bodies.current[i];
      if (!b) return;
      const sign = i % 2 === 0 ? -1 : 1;
      b.vy -= 8.5;
      b.vx += sign * 4.5;
      b.vrot += sign * 7.5;
      b.vscale += 0.09;
      start();
    },
    [reduced, start],
  );

  return (
    <footer id="contact" className="nudge-footer scroll-mt-24 mt-16 md:mt-24 pt-14 md:pt-20 pb-28 sm:pb-8">
      <div className="nudge-footer-scallop" aria-hidden="true">
        <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="w-full h-full block">
          <path d={SCALLOP_PATH} fill="var(--nf-bg)" />
          <path d={SCALLOP_CREST} fill="none" stroke="var(--border)" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="portfolio-container flex flex-col">
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-10 xl:gap-16">
          <nav aria-label={t.navAria} className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10 lg:gap-14 flex-1 text-center sm:text-start">
            <div className="flex flex-col items-center sm:items-start gap-2.5">
              <h3 className="nudge-footer-heading text-[1.4rem] md:text-[1.55rem]">{t.colNavigation}</h3>
              <ul className="flex flex-col gap-1.5 text-[0.95rem] font-medium text-foreground/80">
                <li>
                  <Link className={linkCls} href={routes.projects}>
                    {t.allWork}
                  </Link>
                </li>
                <li>
                  <Link className={linkCls} href={routes.blog}>
                    {t.blog}
                  </Link>
                </li>
                <li>
                  <Link className={linkCls} href={routes.archive}>
                    {t.archive}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex flex-col items-center sm:items-start gap-2.5">
              <h3 className="nudge-footer-heading text-[1.4rem] md:text-[1.55rem]">{t.colConnect}</h3>
              <ul className="flex flex-col gap-1.5 text-[0.95rem] font-medium text-foreground/80">
                <li>
                  <a href={links.github} target="_blank" rel="noreferrer" className={linkCls}>
                    {t.githubLabel}
                  </a>
                </li>
                <li>
                  <a href={links.linkedin} target="_blank" rel="noreferrer" className={linkCls}>
                    {t.linkedinLabel}
                  </a>
                </li>
                <li>
                  <a href={links.email} className={linkCls}>
                    {t.emailLabel}
                  </a>
                </li>
                <li>
                  <a href={links.whatsapp} target="_blank" rel="noreferrer" className={linkCls}>
                    {t.whatsappLabel}
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col items-center sm:items-start gap-2.5">
              <h3 className="nudge-footer-heading text-[1.4rem] md:text-[1.55rem]">{t.colWorkspace}</h3>
              <ul className="flex flex-col gap-1.5 text-[0.95rem] font-medium text-foreground/80">
                <li>{t.location}</li>
                <li className="inline-flex items-center justify-center sm:justify-start gap-2 font-mono text-[0.84rem] text-secondary">
                  <span className="inline-block w-2 h-2 rounded-full bg-secondary shrink-0" aria-hidden="true" />
                  <span className="inline-flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                    {time ? (
                      <span dir="ltr" className="inline-block">
                        {time} ·
                      </span>
                    ) : null}
                    <span>{t.openForWork}</span>
                  </span>
                </li>
                <li>
                  <a
                    href={links.booking}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:text-primary-strong hover:underline underline-offset-4 transition-colors font-semibold"
                  >
                    <span>{t.bookCall}</span>
                    <ArrowUpRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
                  </a>
                </li>
              </ul>
            </div>
          </nav>

          <div className="w-full xl:w-[400px] shrink-0 flex flex-col items-center sm:items-start gap-2.5">
            <label htmlFor="footer-cli-input" className="text-[0.95rem] font-medium text-foreground text-center sm:text-start">
              {t.terminalPrompt}
            </label>
            <form onSubmit={onSubmit} dir="ltr" className="w-full flex items-center gap-2">
              <div className="nudge-footer-input-wrap flex-1 min-w-0">
                <span className="font-mono text-sm font-bold text-primary select-none shrink-0" aria-hidden="true">
                  $
                </span>
                <input
                  id="footer-cli-input"
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={t.terminalPlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="nudge-footer-input"
                />
              </div>
              <button type="submit" className="nudge-footer-btn">
                {copied ? (
                  <>
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                    <span>{t.copiedBtn}</span>
                  </>
                ) : isCommand ? (
                  <span>{t.runBtn}</span>
                ) : (
                  <span>{t.copyBtn}</span>
                )}
              </button>
            </form>
            {status ? (
              <p role="status" aria-live="polite" className="font-mono text-xs text-secondary mt-0.5 text-center sm:text-start">
                {status}
              </p>
            ) : null}
          </div>
        </div>

        <div ref={stageRef} dir="ltr" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} className="nudge-footer-stage mt-10 md:mt-14">
          <div className="nudge-footer-wordmark" aria-hidden="true">
            {wordmark}
          </div>
          {PIECES.map((piece, i) => {
            const style = {
              "--nx": `${piece.x}%`,
              "--ny": `${piece.y}%`,
              "--ns": `${piece.size}%`,
              ...(piece.mx !== undefined ? { "--nmx": `${piece.mx}%` } : {}),
              ...(piece.my !== undefined ? { "--nmy": `${piece.my}%` } : {}),
              ...(piece.ms !== undefined ? { "--nms": `${piece.ms}%` } : {}),
              transform: `translate(-50%, -50%) translate3d(0px, 0px, 0px) rotate(${piece.restRot}deg)`,
            } as CSSProperties;
            return (
              <div
                key={piece.id}
                ref={(el) => {
                  pieceRefs.current[i] = el;
                }}
                onClick={() => bump(i)}
                aria-hidden="true"
                className={`nudge-piece ${piece.mobileHidden ? "nudge-piece--desktop-only" : ""}`}
                style={style}
              >
                {stickerArt[piece.id]}
              </div>
            );
          })}
        </div>

        <div className="mt-6 md:mt-8 pt-5 border-t border-border flex flex-col-reverse sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-muted px-6 sm:px-0 sm:pe-16">
          <p className="text-center sm:text-start">{t.rights}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <Link className={legalCls} href={routes.privacy}>
              {t.privacy}
            </Link>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <Link className={legalCls} href={routes.cookies}>
              {t.cookies}
            </Link>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <Link className={legalCls} href={routes.reportIssue}>
              {t.reportIssue}
            </Link>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <Link className={`${legalCls} font-mono text-xs`} href={routes.cv}>
              CV
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
