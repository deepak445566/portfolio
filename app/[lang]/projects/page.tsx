import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { href, isLocale, localeMeta, locales } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { makeT } from "@/lib/format";
import { projects } from "@/content/projects";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProjectsBrowser } from "@/components/projects/ProjectsBrowser";

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = makeT(getMessages(lang).AllProjectsPage, lang);
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: {
      canonical: `/${lang}/projects`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/projects`])),
    },
    openGraph: { title: t("title"), description: t("subtitle"), url: `/${lang}/projects`, locale: localeMeta[lang].ogLocale },
  };
}

export default async function ProjectsPage({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const m = getMessages(lang);
  const t = makeT(m.AllProjectsPage, lang);
  const tp = makeT(m.ProjectPage, lang);

  // Card data only — the detail-page content stays on the server.
  const cards = projects.map((project) => ({ ...project, details: undefined }));

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors duration-300 relative">
      <SiteHeader locale={lang} />
      <main className="pt-32 pb-20 px-4 md:px-8 max-w-7xl mx-auto z-10 relative">
        <Link className="inline-flex min-h-[44px] items-center gap-2 text-muted hover:text-foreground transition-colors mb-8" href={href(lang)}>
          <ArrowLeft size={20} className="rtl:rotate-180" aria-hidden="true" /> {tp("backToHome")}
        </Link>
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-3">{t("title")}</h1>
          <p className="text-lg text-muted">{t("subtitle")}</p>
        </div>
        <ProjectsBrowser
          projects={cards}
          locale={lang}
          labels={{
            year: t("yearLabel"),
            allYears: t("allYears"),
            clearYear: t("clearYear"),
            projectsCount: m.SectionHeaders.projectsCount,
            showing: m.SectionHeaders.showingProjects,
          }}
        />
      </main>
    </div>
  );
}
