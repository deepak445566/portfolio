"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion, type BezierDefinition, type Transition } from "motion/react";
import { ArrowUpRight, CheckCheck, ChevronDown, Send, X, createLucideIcon } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

export type WhatsAppPopupStrings = {
  title: string;
  greeting: string;
  placeholder: string;
  toggleLabel: string;
  closeLabel: string;
  minimizeLabel: string;
  sendLabel: string;
  emojiLabel: string;
  suggestionsLabel: string;
  suggestionOne: string;
  suggestionTwo: string;
  suggestionThree: string;
  sentNote: string;
  openAgain: string;
  you: string;
};

export type WhatsAppPopupProps = {
  strings: WhatsAppPopupStrings;
  /** Owner name shown on the greeting bubble and as the avatar alt text. */
  name: string;
  /** Avatar image (site.portrait). */
  avatar: string;
  /** WhatsApp number, international format (site.whatsapp). Non-digits are stripped. */
  phone: string;
  locale: Locale;
};

type SentMessage = { id: string; text: string; url: string; time: string };

/* Motion presets shared by the original site. */
const EASE_OUT: BezierDefinition = [0.16, 1, 0.3, 1];
const SPRING_POP: Transition = { type: "spring", stiffness: 420, damping: 22 };
const SPRING_PANEL: Transition = { type: "spring", stiffness: 300, damping: 28 };
const TYPING_EASE: BezierDefinition = [0.45, 0, 0.25, 1];

const EMOJIS = ["👋", "🚀", "💡", "💼", "⚡", "✨", "🙏", "🔥"];
const BRAND_GRADIENT = "linear-gradient(135deg, #eb5e24 0%, #d4460f 100%)";

/** Lucide "smile" as drawn by the original site (newer lucide versions changed the glyph). */
const Smile = createLucideIcon({
  name: "smile",
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "M8 14s1.5 2 4 2 4-2 4-2", key: "1y1vjs" }],
    ["line", { x1: "9", x2: "9.01", y1: "9", y2: "9", key: "yxxnd0" }],
    ["line", { x1: "15", x2: "15.01", y1: "9", y2: "9", key: "1p4y9e" }],
  ],
});

const noopSubscribe = () => () => {};

/** WhatsApp-style doodle wallpaper as an SVG data URL. */
function doodlePattern(stroke: string, strokeOpacity: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220' fill='none' stroke='${stroke}' stroke-opacity='${strokeOpacity}' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'>
    <path d='M18 22h22a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H25l-7 6V26a4 4 0 0 1 4-4z'/>
    <circle cx='88' cy='28' r='10'/><path d='M84 26h.01M92 26h.01M84 31a5 5 0 0 0 8 0'/>
    <path d='M138 18l5 3-3 12-5-3zM155 24a10 10 0 0 1 9 9'/>
    <path d='M190 22l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z'/>
    <rect x='22' y='74' width='26' height='18' rx='3'/><path d='M18 96h34'/>
    <path d='M82 78l-6 6 6 6M94 78l6 6-6 6M90 76l-4 16'/>
    <path d='M136 74h18v12a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6V74zM154 77h4a3 3 0 0 1 0 6h-4'/>
    <path d='M186 78l18-7-7 18-3-8-8-3z'/>
    <circle cx='34' cy='134' r='11'/><path d='M34 128v6l4 2'/>
    <path d='M78 134l4 4 9-9M86 138l9-9'/>
    <path d='M138 124c3-5 11-5 14 0 3 6-7 13-7 13s-10-7-7-13z'/>
    <rect x='182' y='122' width='20' height='15' rx='3'/><circle cx='192' cy='129' r='3.5'/><path d='M188 122l2-3h4l2 3'/>
    <path d='M24 184a10 10 0 1 0 14-14 8 8 0 0 1-14 14z'/>
    <path d='M76 174h22v16H76zM76 174l11 9 11-9'/>
    <path d='M134 176c0-4 3-7 7-7s7 3 7 7c0 5-7 12-7 12s-7-7-7-12z'/><circle cx='141' cy='176' r='2'/>
    <path d='M184 174v14a3 3 0 1 1-3-3h3m0-11l14-3v11a3 3 0 1 1-3-3h3'/>
  </svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** 24h "HH:MM" in the visitor's language. Call outside render only. */
function formatTime(date: Date, locale: Locale) {
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return date.toTimeString().slice(0, 5);
  }
}

/** Open a URL in a new tab from a click / key handler. */
function openInNewTab(url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function WhatsAppGlyph({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" focusable="false">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .9 2.15.07.15.12.32.02.51-.1.19-.15.31-.3.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.45.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
    </svg>
  );
}

/** The little "tail" on the top corner of a chat bubble (mirrors in RTL). */
function BubbleTail({ side = "start", color }: { side?: "start" | "end"; color: string }) {
  return (
    <svg
      viewBox="0 0 8 13"
      width="8"
      height="13"
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 ${
        side === "start"
          ? "-left-[7px] rtl:left-auto rtl:-right-[7px] rtl:-scale-x-100"
          : "-right-[7px] rtl:right-auto rtl:-left-[7px] rtl:-scale-x-100"
      }`}
    >
      {side === "start" ? (
        <path d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" fill={color} />
      ) : (
        <path d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" fill={color} />
      )}
    </svg>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1 px-0.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: "#8696a0" }}
          animate={{ y: [0, -3.5, 0], opacity: [0.45, 1, 0.45] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: 0.14 * i, ease: TYPING_EASE }}
        />
      ))}
    </span>
  );
}

/** Floating WhatsApp button + chat popup. Sending opens api.whatsapp.com with the typed text. */
export function WhatsAppPopup({ strings: t, name, avatar, phone, locale }: WhatsAppPopupProps) {
  const reduce = useReducedMotion() === true;
  const { theme } = useTheme();
  const isLight = theme === "light";
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const phoneDigits = useMemo(() => phone.replace(/[^\d]/g, ""), [phone]);
  const pattern = useMemo(
    () => (isLight ? doodlePattern("#111317", "0.065") : doodlePattern("#ffffff", "0.045")),
    [isLight],
  );

  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [greeted, setGreeted] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<SentMessage[]>([]);
  const [greetingTime, setGreetingTime] = useState("");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    setEmojiOpen(false);
    setTyping(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  const toggle = useCallback(() => {
    if (open) {
      close(false);
      return;
    }
    const now = formatTime(new Date(), locale);
    setGreetingTime((prev) => prev || now);
    if (!greeted && !reduce) setTyping(true);
    setOpen(true);
  }, [open, close, locale, greeted, reduce]);

  // Short "typing…" beat before the greeting appears (first open only).
  useEffect(() => {
    if (!open || !typing) return;
    const id = setTimeout(() => {
      setTyping(false);
      setGreeted(true);
    }, 340);
    return () => clearTimeout(id);
  }, [open, typing]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Auto-grow the composer up to ~4 lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 84)}px`;
  }, [draft, open]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  const send = useCallback(
    (preset?: string) => {
      const text = (preset ?? draft).trim();
      if (!text) return;
      const url = `https://api.whatsapp.com/send/?phone=${encodeURIComponent(phoneDigits)}&text=${encodeURIComponent(text)}&type=phone_number&app_absent=0`;
      openInNewTab(url);
      const stamp = Date.now();
      const time = formatTime(new Date(stamp), locale);
      setMessages((prev) => [...prev, { id: `${stamp}-${prev.length}`, text, url, time }]);
      if (!preset) setDraft("");
      setEmojiOpen(false);
    },
    [draft, phoneDigits, locale],
  );

  if (!mounted) return null;

  const suggestions = [t.suggestionOne, t.suggestionTwo, t.suggestionThree];
  const canSend = draft.trim().length > 0;
  const bubbleIn = isLight ? "#ffffff" : "#202c33";
  const textMain = isLight ? "#111b21" : "#e9edef";
  const textMeta = isLight ? "#667781" : "#8696a0";
  const canvas = isLight ? "#efeae2" : "#0b141a";
  const surface = isLight ? "#ffffff" : "#2a3942";
  const accentText = isLight ? "#d4460f" : "#ff8e5c";
  const bubbleShadow = isLight ? "0 1px 2px rgba(17, 19, 23, 0.12)" : "0 1px 2px rgba(0, 0, 0, 0.3)";

  return (
    <>
      <motion.button
        ref={toggleRef}
        id="whatsapp-popup-toggle"
        type="button"
        aria-label={open ? t.closeLabel : t.toggleLabel}
        aria-expanded={open}
        onClick={toggle}
        className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] end-4 sm:end-6 z-[9999] flex h-13 w-13 min-h-[52px] min-w-[52px] items-center justify-center rounded-full text-white cursor-pointer"
        style={{
          background: BRAND_GRADIENT,
          boxShadow: "0 12px 32px -6px rgba(226, 83, 25, 0.45), 0 8px 20px -6px rgba(0, 0, 0, 0.4)",
        }}
        whileHover={reduce ? undefined : { scale: 1.07 }}
        whileTap={reduce ? undefined : { scale: 0.93 }}
        transition={SPRING_POP}
      >
        {!open && (
          <span aria-hidden="true" className="absolute -top-0.5 -end-0.5 flex h-3.5 w-3.5 items-center justify-center">
            {!reduce && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-65" />
            )}
            <span className="relative inline-flex h-3 w-3 rounded-full bg-success ring-2 ring-background" />
          </span>
        )}
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              className="flex"
              initial={{ rotate: reduce ? 0 : -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: reduce ? 0 : 90, opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
            >
              <X size={23} strokeWidth={2.3} aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              className="flex"
              initial={{ rotate: reduce ? 0 : 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: reduce ? 0 : -90, opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
            >
              <WhatsAppGlyph className="w-7 h-7" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="whatsapp-popup"
            role="dialog"
            aria-labelledby="whatsapp-popup-title"
            initial={{ opacity: 0, y: reduce ? 0 : 18, scale: reduce ? 1 : 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduce ? 0 : 18, scale: reduce ? 1 : 0.95 }}
            transition={reduce ? { duration: 0 } : SPRING_PANEL}
            className="wa-popup-card fixed bottom-[calc(max(1.5rem,env(safe-area-inset-bottom))+4.5rem)] end-4 sm:end-6 z-[9999] flex flex-col overflow-hidden w-[min(350px,calc(100vw-2rem))] h-[min(460px,calc(100dvh-7.5rem))]"
            style={{
              borderRadius: "16px",
              backgroundColor: canvas,
              boxShadow: isLight
                ? "0 20px 55px -12px rgba(17, 19, 23, 0.25), 0 0 0 1px rgba(17, 19, 23, 0.08)"
                : "0 24px 64px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.09)",
            }}
          >
            {/* Header */}
            <div
              className="relative flex shrink-0 items-center justify-between gap-2.5 px-4 py-3 text-white"
              style={{ background: BRAND_GRADIENT }}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <WhatsAppGlyph className="w-6 h-6 shrink-0 text-white" />
                <div className="min-w-0 text-start">
                  <h3
                    id="whatsapp-popup-title"
                    className="truncate text-[15px] font-semibold leading-tight text-white"
                    style={{ fontFamily: "var(--font-sans)", letterSpacing: "-0.01em" }}
                  >
                    {t.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => close(true)}
                aria-label={t.minimizeLabel}
                title={t.minimizeLabel}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90 hover:bg-white/15 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              >
                <ChevronDown size={20} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>

            {/* Chat canvas */}
            <div
              className="relative flex flex-1 min-h-0 flex-col"
              style={{
                backgroundColor: canvas,
                backgroundImage: pattern,
                backgroundRepeat: "repeat",
                backgroundSize: "220px 220px",
              }}
            >
              <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-3.5 pt-4 pb-2">
                <div className="flex flex-col gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full shadow-xs ring-1 ring-black/10 dark:ring-white/10">
                      <Image src={avatar} alt={name} width={32} height={32} className="h-full w-full object-cover" />
                    </div>
                    {typing ? (
                      <div
                        className="wa-bubble-in relative px-3.5 py-2"
                        style={{
                          backgroundColor: bubbleIn,
                          borderRadius: "12px",
                          borderStartStartRadius: "0px",
                          boxShadow: bubbleShadow,
                        }}
                      >
                        <BubbleTail side="start" color={bubbleIn} />
                        <TypingDots />
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        className="wa-bubble-in relative max-w-[82%] px-3 py-2"
                        style={{
                          backgroundColor: bubbleIn,
                          color: textMain,
                          borderRadius: "12px",
                          borderStartStartRadius: "0px",
                          boxShadow: bubbleShadow,
                        }}
                      >
                        <BubbleTail side="start" color={bubbleIn} />
                        <p className="text-[12px] font-semibold leading-tight mb-0.5" style={{ color: accentText }}>
                          {name}
                        </p>
                        <p dir="auto" className="text-[14px] leading-[1.42]" style={{ color: textMain }}>
                          {t.greeting}
                        </p>
                        <div
                          className="mt-1 flex items-center justify-start gap-1 text-[11px] tabular-nums"
                          style={{ color: textMeta }}
                        >
                          <span>{greetingTime}</span>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: reduce ? 0 : 8, scale: reduce ? 1 : 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.22, ease: EASE_OUT }}
                      className="flex flex-col items-end gap-1 pe-1.5"
                    >
                      <div
                        className="wa-bubble-out relative max-w-[82%] px-3 py-2 text-white"
                        style={{
                          background: BRAND_GRADIENT,
                          borderRadius: "12px",
                          borderStartEndRadius: "0px",
                          boxShadow: "0 1px 2px rgba(0, 0, 0, 0.22)",
                        }}
                      >
                        <BubbleTail side="end" color="#eb5e24" />
                        <span className="sr-only">{`${t.you}: `}</span>
                        <p dir="auto" className="text-[14px] leading-[1.42] whitespace-pre-wrap break-words">
                          {message.text}
                        </p>
                        <div className="mt-0.5 flex items-center justify-end gap-1 text-[10.5px] text-white/85 tabular-nums">
                          <span>{message.time}</span>
                          <CheckCheck size={14} aria-hidden="true" />
                        </div>
                      </div>
                      <a
                        href={message.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-1 text-[11px] font-medium hover:underline transition-colors"
                        style={{ color: textMeta }}
                      >
                        <span>{`${t.sentNote} · ${t.openAgain}`}</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    </motion.div>
                  ))}
                </div>
              </div>

              {!typing && messages.length === 0 && (
                <div role="group" aria-label={t.suggestionsLabel} className="flex flex-wrap gap-1.5 px-3.5 pb-1.5">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        setDraft(suggestion);
                        requestAnimationFrame(() => inputRef.current?.focus());
                      }}
                      className="px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer"
                      style={{
                        borderRadius: "9999px",
                        backgroundColor: isLight ? "rgba(255, 255, 255, 0.85)" : "rgba(32, 44, 51, 0.88)",
                        color: textMain,
                        border: isLight ? "1px solid rgba(17, 19, 23, 0.08)" : "1px solid rgba(255, 255, 255, 0.08)",
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              <AnimatePresence>
                {emojiOpen && (
                  <motion.div
                    key="emoji-picker"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.14, ease: EASE_OUT }}
                    className="mx-3 mb-1.5 flex items-center justify-between gap-1 px-2.5 py-1.5"
                    style={{
                      borderRadius: "14px",
                      backgroundColor: surface,
                      boxShadow: isLight ? "0 4px 14px rgba(17, 19, 23, 0.12)" : "0 4px 14px rgba(0, 0, 0, 0.4)",
                    }}
                  >
                    {EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          setDraft((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}${emoji}`);
                          requestAnimationFrame(() => inputRef.current?.focus());
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-base hover:bg-foreground/10 transition-colors cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Composer */}
              <div className="px-3 pt-1 pb-3">
                <div className="flex items-end gap-2">
                  <div
                    className="wa-composer-pill flex flex-1 items-center gap-1.5 px-2.5 py-1.5 transition-shadow"
                    style={{
                      borderRadius: "9999px",
                      backgroundColor: surface,
                      boxShadow: isLight ? "0 1px 3px rgba(17, 19, 23, 0.14)" : "0 1px 3px rgba(0, 0, 0, 0.36)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setEmojiOpen((v) => !v)}
                      aria-label={t.emojiLabel}
                      aria-expanded={emojiOpen}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
                      style={{ color: emojiOpen ? accentText : textMeta }}
                    >
                      <Smile size={20} aria-hidden="true" />
                    </button>
                    <textarea
                      ref={inputRef}
                      rows={1}
                      maxLength={1000}
                      dir="auto"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                          event.preventDefault();
                          send();
                        }
                      }}
                      placeholder={t.placeholder}
                      aria-label={t.placeholder}
                      className="wa-composer-input flex-1 resize-none bg-transparent py-1 text-[14.5px] leading-snug outline-none"
                      style={{ color: textMain }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => send()}
                    disabled={!canSend}
                    aria-label={t.sendLabel}
                    title={t.sendLabel}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all ${
                      canSend ? "text-white hover:brightness-110 active:scale-95 cursor-pointer" : "cursor-not-allowed"
                    }`}
                    style={{
                      background: canSend ? BRAND_GRADIENT : isLight ? "#cfd6da" : "#2a3942",
                      color: canSend || isLight ? "#ffffff" : "#8696a0",
                      boxShadow: canSend
                        ? "0 4px 14px rgba(226, 83, 25, 0.35)"
                        : isLight
                          ? "0 1px 3px rgba(17, 19, 23, 0.1)"
                          : "0 1px 3px rgba(0, 0, 0, 0.28)",
                    }}
                  >
                    <Send size={18} className="rtl:-scale-x-100" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
