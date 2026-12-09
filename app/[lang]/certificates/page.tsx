import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CertificatesExplorer } from "@/components/certificates/CertificatesExplorer";
import { certificateTexts } from "@/components/certificates/texts";
import type { CredentialItem } from "@/components/certificates/types";
import { credentials, issuers } from "@/content/certificates";
import { href, isLocale, localeMeta, locales, tr, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/messages";

export async function generateMetadata({ params }: PageProps<"/[lang]/certificates">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "AllCertificatesPage");
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: {
      canonical: href(lang, "/certificates"),
      languages: Object.fromEntries(locales.map((l) => [l, href(l, "/certificates")])),
    },
    openGraph: { title: t("title"), description: t("subtitle"), url: href(lang, "/certificates") },
  };
}

/** Credentials from content/certificates.ts, newest first, with dates formatted for the page language. */
function credentialItems(locale: Locale): CredentialItem[] {
  const dateLocale = localeMeta[locale].dateLocale;
  const fullDate = new Intl.DateTimeFormat(dateLocale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  const yearOnly = new Intl.DateTimeFormat(dateLocale, { year: "numeric", timeZone: "UTC" });
  return [...credentials]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((c) => {
      const issuer = issuers[c.issuer];
      const date = new Date(`${c.date}T00:00:00Z`);
      return {
        id: c.id,
        kind: c.kind,
        title: tr(c.title, locale),
        issuerId: issuer.id,
        issuerName: tr(issuer.name, locale),
        issuerLogo: issuer.logo,
        date: c.date,
        year: c.date.slice(0, 4),
        // Like the original: skill badges show the full date, certificates show the year.
        dateLabel: (c.kind === "badge" ? fullDate : yearOnly).format(date),
        image: c.image,
        verifyUrl: c.verifyUrl || undefined,
      };
    });
}

export default async function Page({ params }: PageProps<"/[lang]/certificates">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <div className="relative min-h-screen bg-background font-sans text-foreground transition-colors duration-300">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[440px] overflow-hidden">
        <div className="absolute inset-0 opacity-50 [background-image:repeating-linear-gradient(to_bottom,var(--border)_0_1px,transparent_1px_46px)] [mask-image:linear-gradient(to_bottom,black_20%,transparent_95%)]" />
      </div>
      <SiteHeader locale={lang} />
      <main className="relative mx-auto w-full max-w-7xl px-4 pb-20 pt-32 md:px-8">
        <CertificatesExplorer items={credentialItems(lang)} texts={certificateTexts(lang)} locale={lang} homeHref={href(lang)} />
      </main>
    </div>
  );
}
