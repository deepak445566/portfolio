import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Printer } from "lucide-react";
import { href, isLocale, locales, pad2 } from "@/lib/i18n";
import { getT } from "@/lib/messages";
import { CvShell, cvVersions } from "@/components/cv/CvShell";

export async function generateMetadata({ params }: PageProps<"/[lang]/cv">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "CV");
  return {
    title: t("eyebrow"),
    description: t("selectVersionDesc"),
    alternates: {
      canonical: `/${lang}/cv`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/cv`])),
    },
  };
}

export default async function Page({ params }: PageProps<"/[lang]/cv">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getT(lang, "CV");

  return (
    <CvShell locale={lang}>
      <div className="cv-select w-full max-w-6xl mx-auto flex flex-col">
        <header className="cv-select-head text-center mb-12 md:mb-16 mt-6 md:mt-10">
          <p className="cv-eyebrow cv-load">
            <span className="cv-eyebrow-index">01</span>
            <span>{t("eyebrow")}</span>
          </p>
          <h1 className="cv-display cv-load cv-delay-1">{t("selectVersionTitle")}</h1>
          <p className="cv-lede cv-load cv-delay-2">{t("selectVersionDesc")}</p>
          <p className="cv-meta-row cv-load cv-delay-3">
            <Printer size={14} aria-hidden="true" />
            <span>{t("printHint")}</span>
          </p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 w-full items-stretch">
          {cvVersions.map(({ key, icon: Icon, tone }, i) => {
            const index = pad2(i + 1);
            const title = t(`${key}Title`);
            const use = t(`${key}Use`);
            return (
              <Link
                key={key}
                aria-label={`${title} — ${use}`}
                className={`cv-card cv-card--${tone} cv-load group`}
                style={{ "--cv-d": `${180 + i * 90}ms` } as CSSProperties}
                href={href(lang, `/cv/${key}`)}
              >
                <span aria-hidden="true" className="cv-card-ghost">
                  {index}
                </span>
                <span className="cv-card-icon">
                  <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="cv-card-body">
                  <span className="cv-card-index">{index}</span>
                  <span className="cv-card-title">{title}</span>
                  <span className="cv-card-desc">{t(`${key}Desc`)}</span>
                  <span className="cv-card-use">{use}</span>
                </span>
                <span className="cv-card-foot">
                  <span className="cv-card-cta">
                    {t("openVersion")}
                    <ArrowUpRight size={16} className="cv-card-arrow" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </CvShell>
  );
}
