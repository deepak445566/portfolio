import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n";
import { getMessages, getT } from "@/lib/messages";
import { mailtoUrl } from "@/content/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ReportIssueForm } from "@/components/report-issue/ReportIssueForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/report-issue">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "ReportIssue");
  return {
    title: { absolute: t("metaTitle") },
    description: t("metaDescription"),
    alternates: {
      canonical: `/${lang}/report-issue`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/report-issue`])),
    },
  };
}

export default async function Page({ params }: PageProps<"/[lang]/report-issue">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getT(lang, "ReportIssue");
  const messages = getMessages(lang);
  const steps = [t("hero.step1"), t("hero.step2"), t("hero.step3")];

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <SiteHeader locale={lang} />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(60% 42% at 50% 0%, color-mix(in srgb, var(--primary) 9%, transparent), transparent 70%)",
          }}
        />
        <div
          className="absolute inset-0 text-foreground opacity-[0.05]"
          style={{
            backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>
      <main className="portfolio-container pt-28 pb-24 md:pt-32">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <div className="text-start">
              <p className="portfolio-eyebrow">{t("hero.badge")}</p>
              <h1
                className="font-display max-w-[14ch] font-semibold tracking-tight text-balance text-foreground"
                style={{ fontSize: "clamp(2.5rem, 4.5vw + 1rem, 4.5rem)", lineHeight: 1.02 }}
              >
                {t("hero.title")}
              </h1>
              <p className="mt-4 max-w-[60ch] leading-relaxed text-muted">{t("hero.description")}</p>
              <ol aria-label={t("hero.processLabel")} className="mt-8 flex flex-row flex-wrap items-center gap-x-3 gap-y-2">
                {steps.map((step, i) => (
                  <li key={i} className="inline-flex shrink-0 items-baseline gap-x-2 whitespace-nowrap">
                    {i > 0 && (
                      <span aria-hidden="true" className="font-mono text-xs text-border-strong rtl:rotate-180">
                        →
                      </span>
                    )}
                    <span className="font-mono text-xs font-semibold text-primary">{`0${i + 1}`}</span>
                    <span className="text-sm font-medium text-foreground-soft">{step}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-8 space-y-3 border-t border-border pt-6">
                <p className="text-sm leading-relaxed text-muted">
                  <span className="font-mono text-xs font-semibold text-success">● </span>
                  {t("rail.responseNote")}
                </p>
                <p className="text-sm text-muted">
                  {t("rail.emailLabel")}{" "}
                  <a className="portfolio-link font-medium text-primary" href={mailtoUrl}>
                    {t("rail.emailLink")}
                  </a>
                </p>
              </div>
            </div>
          </div>
          <div className="min-w-0">
            <ReportIssueForm locale={lang} messages={messages.ReportIssue} extra={messages.ReportIssueExtra} />
          </div>
        </div>
      </main>
    </div>
  );
}
