"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChartColumn, Cookie, Palette, Settings, ShieldCheck, X, type LucideIcon } from "lucide-react";
import {
  CONSENT_OPEN_EVENT,
  isConsentDismissed,
  markConsentDismissed,
  readConsent,
  writeConsent,
} from "@/lib/consent";

type CategoryStrings = { title: string; description: string };

export type CookieConsentStrings = {
  title: string;
  description: string;
  postConsentNote: string;
  policyLink: string;
  privacyLink: string;
  customize: string;
  reject: string;
  accept: string;
  customizeTitle: string;
  customizeSub: string;
  modalIntro: string;
  categories: {
    necessary: CategoryStrings;
    analytics: CategoryStrings;
    preferences: CategoryStrings;
  };
  rejectAll: string;
  saveSelection: string;
  acceptAll: string;
};

export type CookieConsentProps = {
  strings: CookieConsentStrings;
  /** href(locale, "/cookie-policy") */
  policyHref: string;
  /** href(locale, "/privacy") */
  privacyHref: string;
};

/* The original hard-codes these two labels in English for every locale. */
const AFTER_ACCEPTING_LABEL = "After accepting";
const CLOSE_LABEL = "Close";

const linkClass = "text-primary hover:text-primary/80 underline underline-offset-2 font-semibold";
const ghostButton =
  "px-4 min-h-[44px] py-2.5 rounded-full text-xs md:text-sm font-semibold text-foreground bg-foreground/5 border border-border hover:bg-foreground/10 transition-colors";
const primaryGlow = "shadow-[0_0_24px_rgba(99,102,241,0.35)]";

function Switch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  disabled: boolean;
  label: string;
}) {
  return (
    <span className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center -m-2 p-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={onChange}
        className={[
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
          checked ? "bg-primary" : "bg-foreground/20",
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
        ].join(" ")}
      >
        <span
          className={[
            "inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200",
            checked ? "translate-x-5" : "translate-x-0.5",
          ].join(" ")}
        />
      </button>
    </span>
  );
}

function CategoryRow({
  icon: Icon,
  title,
  description,
  checked,
  disabled,
  onChange,
  last = false,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
  last?: boolean;
}) {
  return (
    <div className={["flex items-start gap-4 py-4", last ? "" : "border-b border-border"].join(" ")}>
      <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-3">
          <h4 className="font-semibold text-foreground">{title}</h4>
          <Switch checked={checked} onChange={onChange} disabled={disabled} label={title} />
        </div>
        <p className="text-sm text-muted mt-1 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

/**
 * Cookie banner + "Customize" preferences modal.
 * Another page can open the modal with `openConsentPreferences()` from "@/lib/consent"
 * (dispatches the window event CONSENT_OPEN_EVENT).
 */
export function CookieConsent({ strings: t, policyHref, privacyHref }: CookieConsentProps) {
  const [bannerVisible, setBannerVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [preferences, setPreferences] = useState(false);

  // Show the banner shortly after load when the visitor has not decided yet.
  useEffect(() => {
    if (readConsent() || isConsentDismissed()) return;
    const id = window.setTimeout(() => setBannerVisible(true), 700);
    return () => window.clearTimeout(id);
  }, []);

  // Reopen the preferences from anywhere (e.g. the cookie-policy page), pre-filled with the stored choice.
  useEffect(() => {
    const onOpen = () => {
      const current = readConsent();
      setAnalytics(current?.analytics ?? false);
      setPreferences(current?.preferences ?? false);
      setModalOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  const finish = useCallback(() => {
    markConsentDismissed();
    setBannerVisible(false);
    setModalOpen(false);
  }, []);

  const acceptAll = useCallback(() => {
    writeConsent({ analytics: true, preferences: true });
    finish();
  }, [finish]);

  const rejectAll = useCallback(() => {
    writeConsent({ analytics: false, preferences: false });
    finish();
  }, [finish]);

  const saveSelection = useCallback(() => {
    writeConsent({ analytics, preferences });
    finish();
  }, [analytics, preferences, finish]);

  const openCustomize = useCallback(() => {
    setAnalytics(false);
    setPreferences(false);
    setModalOpen(true);
  }, []);

  // While the modal is open: lock page scroll and close on Escape.
  useEffect(() => {
    if (!modalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [modalOpen]);

  return (
    <>
      <AnimatePresence>
        {bannerVisible && !modalOpen && (
          <motion.div
            key="banner"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 240, damping: 26 }}
            className="fixed bottom-[max(5.75rem,env(safe-area-inset-bottom))] sm:bottom-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-3xl px-1 print:hidden"
            role="dialog"
            aria-live="polite"
            aria-label={t.title}
          >
            <div className="relative bg-card-bg-soft backdrop-blur-2xl border border-border shadow-2xl rounded-3xl p-5 md:p-6 overflow-hidden">
              <div className="absolute -top-12 -left-12 w-40 h-40 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
              <div className="relative flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-11 h-11 shrink-0 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                    <Cookie size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base md:text-lg font-bold text-foreground">{t.title}</p>
                    <p className="text-sm text-muted leading-relaxed mt-1">
                      {t.description}{" "}
                      <Link href={policyHref} className={linkClass}>
                        {t.policyLink}
                      </Link>
                      .
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap md:flex-nowrap">
                  <button type="button" onClick={openCustomize} className={`${ghostButton} flex items-center gap-1.5`}>
                    <Settings size={14} />
                    {t.customize}
                  </button>
                  <button type="button" onClick={rejectAll} className={ghostButton}>
                    {t.reject}
                  </button>
                  <button
                    type="button"
                    onClick={acceptAll}
                    className={`px-4 min-h-[44px] py-2.5 rounded-full text-xs md:text-sm font-bold text-primary-foreground bg-primary hover:bg-primary/90 transition-colors ${primaryGlow}`}
                  >
                    {t.accept}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            key="modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6 bg-black/60 backdrop-blur-sm print:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t.customizeTitle}
          >
            <motion.div
              initial={{ y: 40, scale: 0.97, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 40, scale: 0.97, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto bg-card-bg-soft backdrop-blur-2xl border border-border shadow-2xl rounded-3xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 p-5 border-b border-border bg-card-bg-soft/95 backdrop-blur-xl">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                    <Settings size={18} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-foreground">{t.customizeTitle}</h3>
                    <p className="text-xs text-muted">{t.customizeSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-w-[44px] min-h-[44px] p-2 rounded-full text-muted hover:text-foreground hover:bg-foreground/10 transition-colors flex items-center justify-center"
                  aria-label={CLOSE_LABEL}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-5">
                <p className="text-sm text-muted leading-relaxed mb-3">
                  {t.modalIntro}{" "}
                  <Link href={privacyHref} className={linkClass}>
                    {t.privacyLink}
                  </Link>
                  .
                </p>
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 mb-4">
                  <div className="text-[10px] uppercase tracking-widest font-bold text-primary mb-1">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mr-1.5 align-middle" />
                    {AFTER_ACCEPTING_LABEL}
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{t.postConsentNote}</p>
                </div>
                <div className="mt-2">
                  <CategoryRow
                    icon={ShieldCheck}
                    title={t.categories.necessary.title}
                    description={t.categories.necessary.description}
                    checked
                    disabled
                    onChange={() => {}}
                  />
                  <CategoryRow
                    icon={ChartColumn}
                    title={t.categories.analytics.title}
                    description={t.categories.analytics.description}
                    checked={analytics}
                    disabled={false}
                    onChange={() => setAnalytics((v) => !v)}
                  />
                  <CategoryRow
                    icon={Palette}
                    title={t.categories.preferences.title}
                    description={t.categories.preferences.description}
                    checked={preferences}
                    disabled={false}
                    onChange={() => setPreferences((v) => !v)}
                    last
                  />
                </div>
              </div>

              <div className="sticky bottom-0 z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 p-5 border-t border-border bg-card-bg-soft/95 backdrop-blur-xl">
                <button
                  type="button"
                  onClick={rejectAll}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold text-foreground bg-foreground/5 border border-border hover:bg-foreground/10 transition-colors"
                >
                  {t.rejectAll}
                </button>
                <button
                  type="button"
                  onClick={saveSelection}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold text-primary-foreground bg-primary hover:bg-primary/90 transition-colors ${primaryGlow}`}
                >
                  {t.saveSelection}
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold text-primary-foreground bg-gradient-to-r from-primary to-primary-strong hover:from-primary/90 hover:to-primary-strong/90 transition-colors ${primaryGlow}`}
                >
                  {t.acceptAll}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
