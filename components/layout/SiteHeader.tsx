import { Header } from "./Header";
import { href, tr, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { makeT } from "@/lib/format";
import { mailtoUrl, site, whatsappUrl } from "@/content/site";

/**
 * The fixed top bar + full-screen menu used on every page.
 * `onHome` makes section links (#projects …) scroll in place instead of navigating to the home page.
 */
export function SiteHeader({ locale, onHome = false }: { locale: Locale; onHome?: boolean }) {
  const m = getMessages(locale);
  const nav = makeT(m.Navigation, locale);
  const foot = makeT(m.Footer, locale);
  const section = (hash: string) => (onHome ? hash : href(locale, hash));

  return (
    <Header
      locale={locale}
      brandLabel={tr(site.name, locale)}
      t={{
        navigationLabel: nav("navigationLabel"),
        utilitiesLabel: nav("utilitiesLabel"),
        menuOpen: nav("menuOpen"),
        menuClose: nav("menuClose"),
        menuLabel: nav("menuLabel"),
        closeLabel: nav("closeLabel"),
        languageToggle: nav("languageToggle"),
        themeToggle: nav("themeToggle"),
        themeDark: nav("themeDark"),
        themeLight: nav("themeLight"),
        groupMain: nav("groupMain"),
        groupMore: nav("groupMore"),
        groupSocial: nav("groupSocial"),
        groupPreferences: nav("groupPreferences"),
        groupLegal: nav("groupLegal"),
      }}
      main={[
        { label: nav("home"), href: href(locale), match: "/" },
        { label: nav("work"), href: section("#projects") },
        { label: nav("services"), href: section("#services") },
        { label: nav("about"), href: section("#about") },
        { label: nav("blog"), href: href(locale, "/blog"), match: "/blog" },
        { label: nav("contact"), href: section("#contact") },
      ]}
      more={[
        { label: foot("allWork"), href: href(locale, "/projects"), match: "/projects" },
        { label: foot("certificates"), href: href(locale, "/certificates"), match: "/certificates" },
        { label: foot("archive"), href: href(locale, "/archive"), match: "/archive" },
        { label: nav("cvLabel"), href: href(locale, "/cv"), match: "/cv" },
        { label: nav("bookCall"), href: site.bookingUrl, external: true, ariaLabel: nav("bookShortcut") },
        { label: foot("reportIssue"), href: href(locale, "/report-issue"), match: "/report-issue" },
      ]}
      social={[
        { label: foot("githubLabel"), href: site.github.url, external: true },
        { label: foot("linkedinLabel"), href: site.linkedin, external: true },
        { label: foot("whatsappLabel"), href: whatsappUrl, external: true, ariaLabel: nav("contactShortcut") },
        { label: foot("emailLabel"), href: mailtoUrl },
      ]}
      legal={[
        { label: foot("privacy"), href: href(locale, "/privacy") },
        { label: foot("cookies"), href: href(locale, "/cookie-policy") },
      ]}
    />
  );
}
