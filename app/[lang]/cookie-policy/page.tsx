import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChartColumn, Cookie, Eye, Palette } from "lucide-react";
import { isLocale, locales } from "@/lib/i18n";
import { getMessages, getT } from "@/lib/messages";
import { site } from "@/content/site";
import { LegalCallout, LegalContact, LegalList, LegalPage, LegalSection } from "@/components/legal/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[lang]/cookie-policy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "CookiePolicy");
  return {
    title: t("title"),
    description: t("introduction"),
    alternates: {
      canonical: `/${lang}/cookie-policy`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/cookie-policy`])),
    },
  };
}

/** The three consent categories, each with its own colour. */
const categories = [
  {
    key: "necessary",
    icon: Eye,
    box: "rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5",
    badge: "w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3",
  },
  {
    key: "analytics",
    icon: ChartColumn,
    box: "rounded-2xl border border-blue-500/30 bg-blue-500/5 p-5",
    badge: "w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 mb-3",
  },
  {
    key: "preferences",
    icon: Palette,
    box: "rounded-2xl border border-purple-500/30 bg-purple-500/5 p-5",
    badge: "w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 mb-3",
  },
] as const;

export default async function Page({ params }: PageProps<"/[lang]/cookie-policy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getT(lang, "CookiePolicy");
  const m = getMessages(lang).CookiePolicy;

  return (
    <LegalPage
      locale={lang}
      icon={Cookie}
      badge={t("introBadge")}
      title={t("title")}
      lastUpdated={t("lastUpdated")}
      intro={t("introduction")}
    >
      <LegalSection index="01" title={t("whatAre")}>
        <p>{t("whatAreText")}</p>
      </LegalSection>

      <LegalSection index="02" title={t("tiers")} tone="success">
        <p>{t("tiersText")}</p>
      </LegalSection>

      <LegalSection index="03" title={t("whyUse")}>
        <p>{t("whyUseText")}</p>
      </LegalSection>

      <LegalSection index="04" title={t("categoriesTitle")}>
        <p>{t("categoriesIntro")}</p>
      </LegalSection>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-0 md:pl-14">
        {categories.map(({ key, icon: Icon, box, badge }) => (
          <div key={key} className={box}>
            <div className={badge}>
              <Icon size={18} aria-hidden="true" />
            </div>
            <h3 className="font-bold text-foreground mb-2">{t(`categories.${key}.title`)}</h3>
            <p className="text-sm text-muted leading-relaxed">{t(`categories.${key}.description`)}</p>
          </div>
        ))}
      </div>

      <LegalSection index="05" title={t("specificTitle")}>
        <p>{t("specificIntro")}</p>
        <LegalList items={m.specificList} />
      </LegalSection>

      <LegalSection index="06" title={t("control")} tone="success">
        <p>{t("controlText")}</p>
      </LegalSection>

      <LegalSection index="07" title={t("browser")}>
        <p>{t("browserText")}</p>
        <LegalList items={m.browserList} />
      </LegalSection>

      <LegalSection index="08" title={t("consent")} tone="warning">
        <LegalCallout tone="warning">{t("consentText")}</LegalCallout>
      </LegalSection>

      <LegalSection index="09" title={t("changes")}>
        <p>{t("changesText")}</p>
      </LegalSection>

      <LegalContact title={t("contact")} text={t("contactText", { email: "{email}" })} email={site.email} />
    </LegalPage>
  );
}
