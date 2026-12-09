import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shield } from "lucide-react";
import { isLocale, locales } from "@/lib/i18n";
import { getMessages, getT } from "@/lib/messages";
import { site } from "@/content/site";
import { LegalCallout, LegalContact, LegalList, LegalPage, LegalSection } from "@/components/legal/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "PrivacyPolicy");
  return {
    title: t("title"),
    description: t("introduction"),
    alternates: {
      canonical: `/${lang}/privacy`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/privacy`])),
    },
  };
}

export default async function Page({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getT(lang, "PrivacyPolicy");
  const m = getMessages(lang).PrivacyPolicy;

  return (
    <LegalPage
      locale={lang}
      icon={Shield}
      badge={t("introBadge")}
      title={t("title")}
      lastUpdated={t("lastUpdated")}
      intro={t("introduction")}
    >
      <LegalSection index="01" title={t("dataCollection")}>
        <p>{t("dataCollectionText")}</p>
        <LegalList items={m.dataCollectionList} />
      </LegalSection>

      <LegalSection index="02" title={t("analytics")}>
        <p>{t("analyticsIntro")}</p>
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 md:p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            <h3 className="text-base font-bold text-foreground">{t("preConsent")}</h3>
          </div>
          <p className="text-sm text-muted leading-relaxed mb-3">{t("preConsentIntro")}</p>
          <LegalList items={m.preConsentList} tone="success" />
        </div>
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 md:p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-block w-2 h-2 rounded-full bg-primary" />
            <h3 className="text-base font-bold text-foreground">{t("postConsent")}</h3>
          </div>
          <p className="text-sm text-muted leading-relaxed mb-3">{t("postConsentIntro")}</p>
          <LegalList items={m.postConsentList} />
        </div>
        <LegalCallout tone="success">{t("analyticsNote")}</LegalCallout>
      </LegalSection>

      <LegalSection index="03" title={t("cookies")}>
        <p>{t("cookiesText")}</p>
      </LegalSection>

      <LegalSection index="04" title={t("visitorIds")}>
        <p>{t("visitorIdsText")}</p>
      </LegalSection>

      <LegalSection index="05" title={t("use")} tone="success">
        <p>{t("useText")}</p>
        <LegalList items={m.useList} tone="success" />
      </LegalSection>

      <LegalSection index="06" title={t("thirdParties")} tone="warning">
        <p>{t("thirdPartiesText")}</p>
        <LegalList items={m.thirdPartiesList} tone="warning" />
      </LegalSection>

      <LegalSection index="07" title={t("retention")}>
        <p>{t("retentionText")}</p>
      </LegalSection>

      <LegalSection index="08" title={t("security")} tone="danger">
        <p>{t("securityText")}</p>
        {/* The original repeats the security text as a highlighted note. */}
        <LegalCallout tone="danger">{t("securityText")}</LegalCallout>
      </LegalSection>

      <LegalSection index="09" title={t("rights")}>
        <p>{t("rightsText")}</p>
      </LegalSection>

      <LegalSection index="10" title={t("changes")}>
        <p>{t("changesText")}</p>
      </LegalSection>

      <LegalSection index="11" title={t("disclaimer")} tone="warning">
        <LegalCallout tone="warning">{t("disclaimerText")}</LegalCallout>
      </LegalSection>

      <LegalContact title={t("contact")} text={t("contactText", { email: "{email}" })} email={site.email} />
    </LegalPage>
  );
}
