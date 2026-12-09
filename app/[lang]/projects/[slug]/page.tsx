import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Blocks,
  Building2,
  Calendar,
  Download,
  ExternalLink,
  Globe,
  Lightbulb,
  ListOrdered,
  MessageSquare,
  Users,
  Wrench,
} from "lucide-react";
import { href, isLocale, localeMeta, locales, pad2, tr, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { makeT } from "@/lib/format";
import {
  getNextProject,
  getProject,
  projectCover,
  projects,
  type ProjectDetails,
  type ProjectLinkKind,
} from "@/content/projects";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { HeroIn, HeroMedia, InView, ReadingProgress, SplitTitle, StaggerGroup, StaggerItem, Stars } from "@/components/projects/ProjectMotion";
import { DiscordIcon, FacebookIcon, GithubIcon, InstagramIcon } from "@/components/projects/BrandIcons";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = getProject(slug);
  if (!isLocale(lang) || !project) return {};
  const title = tr(project.title, lang);
  const description = tr(project.description, lang);
  const cover = projectCover(project);
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}/projects/${slug}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/projects/${slug}`])),
    },
    openGraph: {
      title,
      description,
      url: `/${lang}/projects/${slug}`,
      locale: localeMeta[lang].ogLocale,
      type: "article",
      images: [{ url: cover, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [cover] },
  };
}

const builtForLink: Record<ProjectLinkKind, { className: string; icon: ReactNode; label: "visitServer" | "website" | "instagram" | "facebook" }> = {
  discord: {
    className: "bg-[#5865F2]/10 text-[#5865F2] border border-[#5865F2]/30 hover:bg-[#5865F2]/20",
    icon: <DiscordIcon />,
    label: "visitServer",
  },
  instagram: {
    className: "bg-[#E1306C]/10 text-[#E1306C] border border-[#E1306C]/30 hover:bg-[#E1306C]/20",
    icon: <InstagramIcon />,
    label: "instagram",
  },
  facebook: {
    className: "bg-[#1877F2]/10 text-[#1877F2] border border-[#1877F2]/30 hover:bg-[#1877F2]/20",
    icon: <FacebookIcon />,
    label: "facebook",
  },
  website: {
    className: "bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/20",
    icon: <ExternalLink size={12} aria-hidden="true" />,
    label: "website",
  },
};

const primaryCta =
  "inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-colors hover:bg-primary-strong";
const secondaryCta =
  "inline-flex min-h-[48px] items-center gap-2 rounded-full border border-border bg-foreground/5 px-6 py-3 text-sm font-bold text-foreground transition-colors hover:bg-foreground/10 hover:border-border-strong";

export default async function ProjectPage({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const project = getProject(slug);
  if (!project) notFound();

  const m = getMessages(lang);
  const tp = makeT(m.ProjectPage, lang);
  const td = makeT(m.ProjectDetails, lang);
  const tx = makeT(m.ProjectsExtra, lang);

  const title = tr(project.title, lang);
  const category = tr(project.category, lang);
  const details: ProjectDetails = project.details ?? { overview: project.description, tech: [], gallery: [] };
  const overview = tr(details.overview, lang);
  const sites = details.sites ?? [];
  const tools = details.sitesKind === "tools";
  /* A folder project lists its websites/tools as cards; the gallery keeps only screens not already on a card. */
  const gallery = details.gallery.filter((img) => !sites.some((site) => site.image === img));
  const cover = projectCover(project);
  const learned = details.learned ? tr(details.learned, lang) : [];
  const collaborators = details.collaborators ?? [];
  const reviews = details.reviews ?? [];
  const links = details.links ?? {};
  const next = getNextProject(project.slug);
  const status = project.status ? tx(project.status === "ongoing" ? "statusOngoing" : "statusInProgress") : "";

  const toc = [
    { id: "overview", label: td("overview") },
    ...(sites.length ? [{ id: "websites", label: tx(tools ? "toolsInFolder" : "websitesInFolder") }] : []),
    ...(gallery.length ? [{ id: "gallery", label: td("gallery") }] : []),
    ...(learned.length ? [{ id: "learned", label: td("whatLearned") }] : []),
    ...(collaborators.length ? [{ id: "collaborators", label: tp("collaborators") }] : []),
    ...(reviews.length ? [{ id: "reviews", label: tp("userReviews") }] : []),
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors duration-300">
      <ReadingProgress />
      <SiteHeader locale={lang} />

      <header className="relative overflow-hidden">
        <div aria-hidden="true" className="brand-aura absolute inset-0 pointer-events-none" />
        <div className="portfolio-container relative pt-32 md:pt-40 pb-10 md:pb-14">
          <HeroIn from={{ x: -14 }}>
            <Link
              className="portfolio-link inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
              href={href(lang, "/projects")}
            >
              <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {tp("backToProjects")}
            </Link>
          </HeroIn>
          <HeroIn as="p" className="portfolio-eyebrow mt-8" from={{ y: 12 }} delay={0.08}>
            {category} · {project.year}
            {status && <> · {status}</>}
            {gallery.length > 0 && <> · {tx("visuals", { count: gallery.length })}</>}
            {sites.length > 0 && <> · {tx(tools ? "toolsCount" : "websitesCount", { count: sites.length })}</>}
          </HeroIn>
          <h1 className="portfolio-hero-title text-foreground max-w-6xl">
            <SplitTitle text={title} />
          </h1>
          <HeroIn as="p" className="mt-6 max-w-2xl text-lg md:text-xl text-muted leading-relaxed" from={{ y: 16 }} delay={0.3}>
            {overview}
          </HeroIn>
          {(links.live || links.release || links.source || details.tech.length > 0) && (
            <HeroIn className="mt-8 flex flex-wrap items-center gap-3" from={{ y: 16 }} delay={0.4}>
              {links.live && (
                <span className="inline-block ">
                  <a href={links.live} target="_blank" rel="noreferrer" className={primaryCta}>
                    <ExternalLink size={17} aria-hidden="true" /> {tp("liveDemo")}
                  </a>
                </span>
              )}
              {links.release && (
                <span className="inline-block ">
                  <a href={links.release} target="_blank" rel="noreferrer" className={links.live ? secondaryCta : primaryCta}>
                    <Download size={17} aria-hidden="true" /> {tp("releasePage")}
                  </a>
                </span>
              )}
              {links.source && (
                <span className="inline-block ">
                  <a href={links.source} target="_blank" rel="noreferrer" className={secondaryCta}>
                    <GithubIcon size={17} /> {tp("sourceCode")}
                  </a>
                </span>
              )}
              {details.tech.slice(0, 4).map((tech) => (
                <span key={tech} className="rounded-full border border-border bg-foreground/5 px-4 py-2 font-mono text-xs text-muted">
                  {tech}
                </span>
              ))}
            </HeroIn>
          )}
        </div>
        <HeroMedia
          src={cover}
          alt={title}
          address={(links.live ?? (sites.find((site) => site.image === cover) ?? sites[0])?.url)?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
        />
      </header>

      <main className="portfolio-container grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] gap-10 lg:gap-16 items-start py-14 md:py-20">
        <aside className="lg:sticky lg:top-28 min-w-0 order-2 lg:order-1">
          <InView>
            <nav aria-label={tx("onThisPage")} className="rounded-2xl border border-border bg-card-bg-soft p-5">
              <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                <ListOrdered size={13} aria-hidden="true" /> {tx("onThisPage")}
              </p>
              <ul className="space-y-1 text-sm font-semibold">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="portfolio-link block py-1.5 text-muted hover:text-foreground transition-colors">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </InView>
          <InView>
            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-border bg-card-bg-soft p-5 text-sm text-muted">
              <Calendar size={15} aria-hidden="true" />
              <span className="font-mono">{project.year}</span>
              <span aria-hidden="true" className="text-muted-soft">
                ·
              </span>
              <span className="font-semibold text-primary">{category}</span>
              {status && (
                <span className="ms-auto shrink-0 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {status}
                </span>
              )}
            </div>
          </InView>
        </aside>

        <div className="min-w-0 order-1 lg:order-2">
          <section id="overview" className="scroll-mt-28">
            <InView>
              <p className="portfolio-eyebrow">{td("overview")}</p>
              <p className="max-w-3xl text-lg md:text-xl leading-relaxed text-foreground/85">{overview}</p>
            </InView>
            {details.tech.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-foreground">
                  <Blocks size={18} aria-hidden="true" /> {tp("techStack")}
                </h2>
                <StaggerGroup className="flex flex-wrap gap-2">
                  {details.tech.map((tech) => (
                    <StaggerItem key={tech}>
                      <span className="inline-block cursor-default rounded-xl border border-border bg-card-bg px-3.5 py-2 text-sm font-semibold text-foreground/80 hover:border-primary/50 hover:text-foreground">
                        {tech}
                      </span>
                    </StaggerItem>
                  ))}
                </StaggerGroup>
              </div>
            )}
          </section>

          {sites.length > 0 && (
            <section id="websites" className="mt-14 border-t border-border pt-10 scroll-mt-28">
              <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-foreground">
                {tools ? <Wrench size={20} aria-hidden="true" /> : <Globe size={20} aria-hidden="true" />} {tx(tools ? "toolsInFolder" : "websitesInFolder")}
                <span className="ms-1 rounded-full border border-border bg-card-bg-soft px-2.5 py-0.5 font-mono text-xs font-semibold text-muted">
                  {sites.length}
                </span>
              </h2>
              <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {sites.map((site, i) => {
                  const domain = site.url?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
                  const linkText = tx(tools ? "openTool" : "visitWebsite");
                  const body = (
                    <>
                      <span className="relative block aspect-[16/10] overflow-hidden border-b border-border bg-white">
                        <Image
                          src={site.image}
                          alt={site.name}
                          fill
                          sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <span className="absolute start-3 top-3 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur">
                          {pad2(i + 1)}
                        </span>
                      </span>
                      <span className="flex flex-1 flex-col gap-3 p-5">
                        <span dir="ltr" className="font-mono text-xs text-muted rtl:text-end">
                          {domain ?? tx("internalTool")}
                        </span>
                        <span className="text-lg font-bold leading-snug text-foreground">{site.name}</span>
                        <span className="text-sm leading-relaxed text-muted">{tr(site.description, lang)}</span>
                        {site.tags && site.tags.length > 0 && (
                          <span className="flex flex-wrap gap-1.5">
                            {site.tags.map((tag) => (
                              <span key={tag} className="rounded-full border border-border bg-foreground/5 px-2.5 py-1 font-mono text-[11px] text-muted">
                                {tag}
                              </span>
                            ))}
                          </span>
                        )}
                        {site.url && (
                          <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-primary">
                            {linkText}
                            <ArrowUpRight size={16} aria-hidden="true" className="rtl:-scale-x-100 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        )}
                      </span>
                    </>
                  );
                  const cardClass =
                    "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card-bg-soft transition-[border-color,transform,box-shadow] duration-300";
                  return (
                  <StaggerItem key={site.name}>
                    {site.url ? (
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${site.name} — ${linkText}`}
                        className={`${cardClass} hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10`}
                      >
                        {body}
                      </a>
                    ) : (
                      <div className={cardClass}>{body}</div>
                    )}
                  </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </section>
          )}

          {gallery.length > 0 && (
            <section id="gallery" className="mt-14 scroll-mt-28">
              <ProjectGallery
                images={gallery}
                title={title}
                labels={{
                  gallery: td("gallery"),
                  previous: tx("previousImage"),
                  next: tx("nextImage"),
                  list: tx("projectGallery"),
                  openImage: tp("openImage"),
                  close: tx("closeGallery"),
                }}
              />
            </section>
          )}

          {learned.length > 0 && (
            <section id="learned" className="mt-14 border-t border-border pt-10 scroll-mt-28">
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <Lightbulb size={20} aria-hidden="true" /> {td("whatLearned")}
              </h2>
              <StaggerGroup className="space-y-3">
                {learned.map((item, i) => (
                  <StaggerItem key={item}>
                    <div className="flex items-start gap-3 bg-card-bg-soft p-4 rounded-xl border border-border hover:border-border-strong transition-colors">
                      <span className="pt-0.5 font-mono text-xs font-semibold text-primary">{pad2(i + 1)}</span>
                      <p className="text-foreground/80 text-sm leading-relaxed">{item}</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>
          )}

          {collaborators.length > 0 && (
            <section id="collaborators" className="mt-14 border-t border-border pt-10 scroll-mt-28">
              <h2 className="text-xl font-bold text-foreground mb-1 flex items-center gap-2">
                <Users size={20} aria-hidden="true" /> {tp("collaborators")}
              </h2>
              <p className="text-sm text-muted mb-6">{tp("collaboratorsSub")}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {collaborators.map((person) => (
                  <Collaborator key={person.name} name={person.name} role={tr(person.role, lang)} avatar={person.avatar} link={person.href} />
                ))}
              </div>
            </section>
          )}

          {details.builtFor && (
            <section className="mt-14 border-t border-border pt-10">
              <h2 className="text-sm font-semibold text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
                <Building2 size={15} aria-hidden="true" />
                {tp("builtFor")}
              </h2>
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-card-bg border border-border hover:border-primary/30 transition-colors">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-border">
                  <Image alt={tr(details.builtFor.name, lang)} src={details.builtFor.logo} fill sizes="48px" className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground text-sm">{tr(details.builtFor.name, lang)}</p>
                  <p className="text-xs text-muted truncate">{tr(details.builtFor.description, lang)}</p>
                </div>
                {details.builtFor.links.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    {details.builtFor.links.map((link) => {
                      const style = builtForLink[link.kind];
                      return (
                        <a
                          key={`${link.kind}-${link.href}`}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`px-3 py-1.5 min-h-[44px] inline-flex items-center text-xs font-bold rounded-lg ${style.className} transition-colors gap-1.5`}
                        >
                          {style.icon}
                          {tp(style.label)}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          <section id="reviews" className="mt-14 border-t border-border pt-10 scroll-mt-28">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <MessageSquare size={20} aria-hidden="true" /> {tp("userReviews")}
            </h2>
            {reviews.length > 0 ? (
              <StaggerGroup className="space-y-4">
                {reviews.map((review, i) => (
                  <StaggerItem key={`${review.name}-${i}`}>
                    <div className="bg-card-bg-soft p-4 rounded-xl border border-border hover:border-border-strong transition-colors">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 relative rounded-full overflow-hidden">
                          <Image alt={review.name} src={review.avatar} fill sizes="32px" className="object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-foreground">{review.name}</p>
                          <p className="text-xs text-muted">{tr(review.role, lang)}</p>
                        </div>
                        <Stars count={review.rating} label={tx("starsLabel", { count: review.rating })} />
                      </div>
                      <p className="text-foreground/80 text-sm">“{tr(review.text, lang)}”</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            ) : (
              <p className="text-muted italic">{tp("noReviews")}</p>
            )}
          </section>
        </div>
      </main>

      {next && <NextProject locale={lang} slug={next.slug} title={tr(next.title, lang)} cover={projectCover(next)} label={tx("nextProject")} aria={tx("nextProjectAria", { title: tr(next.title, lang) })} />}
    </div>
  );
}

function Collaborator({ name, role, avatar, link }: { name: string; role: string; avatar: string; link?: string }) {
  const body = (
    <>
      <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 border border-border">
        <Image alt={name} src={avatar} fill sizes="40px" className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-foreground text-sm truncate">{name}</p>
        <p className="text-xs text-muted truncate">{role}</p>
      </div>
      {link && <ArrowUpRight size={16} className="shrink-0 text-muted transition-colors group-hover:text-foreground rtl:-scale-x-100" aria-hidden="true" />}
    </>
  );
  const cls = "group flex items-center gap-3 p-4 rounded-2xl bg-card-bg border border-border hover:border-primary/30 transition-colors";
  return link ? (
    <a href={link} target="_blank" rel="noopener noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function NextProject({ locale, slug, title, cover, label, aria }: { locale: Locale; slug: string; title: string; cover: string; label: string; aria: string }) {
  return (
    <footer className="border-t border-border">
      <Link className="group portfolio-container flex flex-col gap-4 py-14 md:py-20" aria-label={aria} href={href(locale, `/projects/${slug}`)}>
        <span className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-muted">
          {label}{" "}
          <ArrowUpRight
            size={14}
            aria-hidden="true"
            className="transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </span>
        <span className="portfolio-hero-title text-foreground transition-colors duration-300 group-hover:text-primary">{title}</span>
        <span className="relative mt-4 aspect-[21/9] w-full overflow-hidden rounded-3xl border border-border">
          <Image
            alt=""
            aria-hidden="true"
            src={cover}
            fill
            sizes="100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
        </span>
      </Link>
    </footer>
  );
}
