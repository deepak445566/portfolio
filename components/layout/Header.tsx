"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Moon, Sun } from "lucide-react";
import { LogoMark } from "./LogoMark";
import { href, localeMeta, locales, switchLocalePath, type Locale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

export type HeaderLink = { label: string; href: string; external?: boolean; ariaLabel?: string };

export type HeaderProps = {
  locale: Locale;
  brandLabel: string;
  t: {
    navigationLabel: string;
    utilitiesLabel: string;
    menuOpen: string;
    menuClose: string;
    menuLabel: string;
    closeLabel: string;
    languageToggle: string;
    themeToggle: string;
    themeDark: string;
    themeLight: string;
    groupMain: string;
    groupMore: string;
    groupSocial: string;
    groupPreferences: string;
    groupLegal: string;
  };
  main: (HeaderLink & { match?: string })[];
  more: (HeaderLink & { match?: string })[];
  social: HeaderLink[];
  legal: HeaderLink[];
};

function isActive(pathname: string, match: string | undefined, locale: Locale) {
  if (!match) return false;
  const base = `/${locale}`;
  if (match === "/") return pathname === base || pathname === `${base}/`;
  return pathname === `${base}${match}` || pathname.startsWith(`${base}${match}/`);
}

export function Header({ locale, brandLabel, t, main, more, social, legal }: HeaderProps) {
  const pathname = usePathname() ?? `/${locale}`;
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const id = useId();
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: PointerEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLangOpen(false);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  const changeLocale = (to: Locale) => {
    setLangOpen(false);
    setOpen(false);
    if (to === locale) return;
    document.cookie = `NEXT_LOCALE=${to}; path=/; max-age=31536000; samesite=lax`;
    router.push(switchLocalePath(pathname, to) + window.location.hash);
  };

  const meta = localeMeta[locale];
  const close = () => setOpen(false);

  const renderLink = (link: HeaderLink & { match?: string }, current?: "page" | "location") => {
    const active = isActive(pathname, link.match, locale);
    const className = `fom-link${active ? " fom-link-active" : ""}`;
    if (link.external || link.href.startsWith("http") || link.href.startsWith("mailto:")) {
      return (
        <a
          className={className}
          href={link.href}
          aria-label={link.ariaLabel}
          target={link.href.startsWith("mailto:") ? undefined : "_blank"}
          rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
          onClick={close}
        >
          <span>{link.label}</span>
        </a>
      );
    }
    return (
      <Link className={className} href={link.href} aria-current={active ? current : undefined} aria-label={link.ariaLabel} onClick={close}>
        <span>{link.label}</span>
      </Link>
    );
  };

  return (
    <header className={`fom-component print:hidden${scrolled ? " fom-scrolled" : ""}${open ? " fom-nav-open" : ""}`}>
      <div className="fom-boundary">
        <nav className="fom-topbar" aria-label={t.navigationLabel}>
          <div className="fom-topbar-inner">
            <Link className="fom-logo-link" aria-label={brandLabel} href={href(locale)} onClick={close}>
              <span className="fom-logo-mark" aria-hidden="true">
                <LogoMark />
              </span>
            </Link>
            <div className="fom-topbar-actions">
              <div className="fom-quick-lang" ref={langRef}>
                <button
                  type="button"
                  aria-expanded={langOpen}
                  aria-haspopup="menu"
                  aria-controls={`${id}-lang-menu`}
                  aria-label={`${t.languageToggle}: ${meta.name}`}
                  title={t.languageToggle}
                  className={`fom-quick-lang-btn${langOpen ? " is-open" : ""}`}
                  onClick={() => setLangOpen((v) => !v)}
                >
                  <Globe size={15} className="fom-quick-lang-globe" aria-hidden="true" />
                  <span className="fom-quick-lang-short" aria-hidden="true">
                    {meta.code}
                  </span>
                  <span className="fom-quick-lang-name" dir={meta.dir}>
                    {meta.name}
                  </span>
                  <ChevronDown size={14} className="fom-quick-lang-caret" aria-hidden="true" />
                </button>
                {langOpen && (
                  <div id={`${id}-lang-menu`} role="menu" aria-label={t.languageToggle} className="fom-quick-lang-menu">
                    <div className="fom-quick-lang-head" aria-hidden="true">
                      {t.languageToggle}
                    </div>
                    <div className="fom-quick-lang-list">
                      {locales.map((l) => {
                        const m = localeMeta[l];
                        const active = l === locale;
                        return (
                          <button
                            key={l}
                            type="button"
                            role="menuitemradio"
                            aria-checked={active}
                            className={`fom-quick-lang-item${active ? " is-active" : ""}`}
                            onClick={() => changeLocale(l)}
                          >
                            <span className="fom-quick-lang-code" aria-hidden="true">
                              {m.code}
                            </span>
                            <span className="fom-quick-lang-label" dir={m.dir}>
                              {m.name}
                            </span>
                            {m.dir === "rtl" && <span className="fom-quick-lang-badge">RTL</span>}
                            {active && <Check size={14} className="fom-quick-lang-check" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
              <button
                type="button"
                className="fom-toggler"
                aria-expanded={open}
                aria-controls={id}
                aria-label={open ? t.menuClose : t.menuOpen}
                onClick={() => {
                  setLangOpen(false);
                  setOpen((v) => !v);
                }}
              >
                <span className="fom-toggler-label" aria-hidden="true">
                  {open ? t.closeLabel : t.menuLabel}
                </span>
                <span className="fom-toggler-icon" aria-hidden="true">
                  <span className="fom-toggler-bar" />
                  <span className="fom-toggler-bar" />
                </span>
              </button>
            </div>
          </div>
        </nav>

        <div id={id} role="dialog" aria-modal="true" aria-label={t.navigationLabel} aria-hidden={!open} inert={!open} className="fom-content">
          <div className="fom-background fom-background-1" aria-hidden="true" />
          <div className="fom-background fom-background-2" aria-hidden="true" />
          <div className="fom-background fom-background-3" aria-hidden="true" />
          <div className="fom-background fom-background-4" aria-hidden="true" />
          <div className="fom-panel-reveal">
            <div className="fom-panel">
              <div className="fom-menu">
                <div className="fom-layout">
                  <section className="fom-group fom-primary" aria-labelledby={`${id}-primary`}>
                    <h2 id={`${id}-primary`} className="fom-group-title">
                      {t.groupMain}
                    </h2>
                    <ul className="fom-list">
                      {main.map((link) => (
                        <li key={link.href}>{renderLink(link, "location")}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="fom-group fom-secondary" aria-labelledby={`${id}-secondary`}>
                    <h2 id={`${id}-secondary`} className="fom-group-title">
                      {t.groupMore}
                    </h2>
                    <ul className="fom-list">
                      {more.map((link) => (
                        <li key={link.href}>{renderLink(link, "page")}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="fom-group fom-social" aria-labelledby={`${id}-social`}>
                    <h2 id={`${id}-social`} className="fom-group-title">
                      {t.groupSocial}
                    </h2>
                    <ul className="fom-list">
                      {social.map((link) => (
                        <li key={link.href}>{renderLink(link)}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="fom-group fom-preferences" aria-labelledby={`${id}-prefs`}>
                    <h2 id={`${id}-prefs`} className="fom-group-title">
                      {t.groupPreferences}
                    </h2>
                    <div className="fom-prefs-stack" aria-label={t.utilitiesLabel}>
                      <button type="button" className="fom-pref-btn" aria-label={t.themeToggle} onClick={toggle}>
                        {theme === "dark" ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
                        <span suppressHydrationWarning>{theme === "dark" ? t.themeLight : t.themeDark}</span>
                      </button>
                      <div className="fom-lang-grid" role="group" aria-label={t.languageToggle}>
                        {locales.map((l) => {
                          const m = localeMeta[l];
                          const active = l === locale;
                          return (
                            <button
                              key={l}
                              type="button"
                              aria-label={m.name}
                              title={m.name}
                              aria-pressed={active}
                              className={`fom-lang-card${active ? " is-active" : ""}`}
                              onClick={() => changeLocale(l)}
                            >
                              <span className="fom-lang-card-top" aria-hidden="true">
                                <span className="fom-lang-card-code">{m.code}</span>
                                {active ? (
                                  <Check size={14} className="fom-lang-card-check" aria-hidden="true" />
                                ) : (
                                  m.dir === "rtl" && <span className="fom-lang-card-dir">RTL</span>
                                )}
                              </span>
                              <span className="fom-lang-card-name" dir={m.dir}>
                                {m.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </section>

                  <section className="fom-group fom-legal" aria-labelledby={`${id}-legal`}>
                    <h2 id={`${id}-legal`} className="fom-group-title">
                      {t.groupLegal}
                    </h2>
                    <ul className="fom-list">
                      {legal.map((link) => (
                        <li key={link.href}>{renderLink(link)}</li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
