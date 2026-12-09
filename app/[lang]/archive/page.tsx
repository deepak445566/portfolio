import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ArrowLeft, ArrowUpRight } from "lucide-react";
import { href, isLocale, localeMeta, locales, tr } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { makeT } from "@/lib/format";
import { archivedProjects, projectCover } from "@/content/projects";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Reveal } from "@/components/ui/Reveal";

export async function generateMetadata({ params }: PageProps<"/[lang]/archive">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = makeT(getMessages(lang).SectionHeaders, lang);
  return {
    title: t("legacyProjects"),
    description: t("legacyProjectsSub"),
    alternates: {
      canonical: `/${lang}/archive`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/archive`])),
    },
    openGraph: { title: t("legacyProjects"), description: t("legacyProjectsSub"), url: `/${lang}/archive`, locale: localeMeta[lang].ogLocale },
    // An empty archive has nothing worth indexing; the page still works for the menu/footer links.
    ...(archivedProjects.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ArchivePage({ params }: PageProps<"/[lang]/archive">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const m = getMessages(lang);
  const t = makeT(m.SectionHeaders, lang);
  const tp = makeT(m.ProjectPage, lang);
  const tx = makeT(m.ProjectsExtra, lang);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors duration-300 relative">
      <SiteHeader locale={lang} />
      <main className="pt-32 pb-20 px-4 md:px-8 max-w-7xl mx-auto z-10 relative">
        <Link className="inline-flex items-center gap-2 text-muted hover:text-foreground transition-colors mb-10" href={href(lang)}>
          <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" /> {tp("backToHome")}
        </Link>
        <Reveal className="mb-14 text-center" y={20}>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold mb-4">
            <Archive size={13} aria-hidden="true" /> {t("legacyProjects")}
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground/80 mb-3">{t("legacyProjects")}</h1>
          <p className="text-lg text-muted">{t("legacyProjectsSub")}</p>
        </Reveal>
        {archivedProjects.length === 0 ? (
          <Reveal y={30}>
            <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-dashed border-amber-500/20 bg-amber-950/5 px-6 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400" aria-hidden="true">
                <Archive size={22} aria-hidden="true" />
              </span>
              <p className="text-muted">{tx("archiveEmpty")}</p>
              <Link
                className="portfolio-link inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-foreground"
                href={href(lang, "/projects")}
              >
                {t("viewAllProjects")} <ArrowUpRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {archivedProjects.map((project, i) => {
              const title = tr(project.title, lang);
              return (
                <Reveal key={project.slug} y={30} delay={Math.min(i, 5) * 0.08}>
                  <Link
                    className="group relative flex flex-col rounded-2xl border border-amber-500/10 bg-amber-950/5 hover:border-amber-500/30 hover:bg-amber-950/10 transition overflow-hidden h-full"
                    href={href(lang, `/projects/${project.slug}`)}
                  >
                    <div className="relative h-48 w-full overflow-hidden">
                      <Image
                        alt={title}
                        src={projectCover(project)}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover grayscale opacity-50 group-hover:opacity-75 group-hover:grayscale-0 transition duration-500 scale-105 group-hover:scale-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                      <span className="absolute top-3 start-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold tracking-wider uppercase backdrop-blur-sm">
                        <Archive size={10} aria-hidden="true" /> {tx("legacyBadge")}
                      </span>
                      <span className="absolute bottom-3 end-3 text-xs text-foreground/40 font-mono">{project.year}</span>
                    </div>
                    <div className="flex flex-col gap-2 p-5 flex-1">
                      <p className="text-amber-500/60 text-xs font-mono uppercase tracking-wider mb-0.5">{tr(project.category, lang)}</p>
                      <h3 className="text-foreground/80 font-bold text-lg group-hover:text-foreground transition-colors">{title}</h3>
                      <p className="text-muted text-sm line-clamp-3 flex-1">{tr(project.description, lang)}</p>
                      {project.details && project.details.tech.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {project.details.tech.slice(0, 4).map((tech) => (
                            <span key={tech} className="px-2 py-0.5 rounded-md bg-foreground/5 text-muted text-[10px] font-mono">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
