import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { href, isLocale, tr, type Locale } from "@/lib/i18n";
import { getMessages, getT } from "@/lib/messages";
import { mailtoUrl, site, whatsappUrl } from "@/content/site";
import { featuredProjects, projects } from "@/content/projects";
import { coreStack, mainLanguage, skillFolders } from "@/content/skills";
import { testimonials } from "@/content/testimonials";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { FolderCard } from "@/components/projects/FolderCard";
import { Hero } from "@/components/home/Hero";
import { Stats, type StatItem } from "@/components/home/Stats";
import { Services, type Service } from "@/components/home/Services";
import { SkillFolders, type FolderView } from "@/components/home/SkillFolders";
import { GitHubActivity } from "@/components/home/GitHubActivity";
import { WebsitesShowcase, type WebsiteGroup, type WebsiteView } from "@/components/home/WebsitesShowcase";
import { Testimonials, type TestimonialView } from "@/components/home/Testimonials";
import HomeFooter from "@/components/home/HomeFooter";
import { Experience, type ExperienceItem } from "@/components/home/Experience";
import { Education } from "@/components/home/Education";
import { Connect } from "@/components/home/Connect";
import { cv } from "@/content/cv";

/** The current year, cached so the page can still be prerendered. */
async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const year = await currentYear();

  const hero = getT(locale, "Hero");
  const nav = getT(locale, "Navigation");
  const avail = getT(locale, "Availability");
  const sh = getT(locale, "SectionHeaders");
  const stats = getT(locale, "Stats");
  const svc = getT(locale, "ServicesSection");
  const skills = getT(locale, "Skills");
  const gh = getT(locale, "GitHubWidget");
  const cred = getT(locale, "Credentials");
  const certs = getT(locale, "Certifications");
  const foot = getT(locale, "Footer");
  const ws = getT(locale, "WebsitesShowcase");
  const px = getT(locale, "ProjectsExtra");
  /* These contain {name} = the website name, so keep them unformatted (site tokens would replace {name}). */
  const wsRaw = getMessages(locale).WebsitesShowcase;

  const name = tr(site.name, locale);
  const role = tr(site.role, locale);
  const yearsExperience = Math.max(1, year - site.since);

  /* ---------- Stats ---------- */
  const statItems: StatItem[] = [
    { icon: "layers", value: site.projectsCount, label: stats("fullStackProjects"), proof: stats("proofProjects", { tech: mainLanguage }) },
    { icon: "calendar", value: yearsExperience, label: stats("experience"), proof: stats("proofExperience", { since: site.since }) },
  ];

  /* ---------- Experience (jobs from content/cv.ts) ---------- */
  const exp = getT(locale, "ExperienceSection");
  const edu = getT(locale, "EducationSection");
  const con = getT(locale, "ConnectSection");
  const experienceItems: ExperienceItem[] = cv.experience
    .filter((job) => job.role && job.period)
    .map((job) => {
      const period = tr(job.period!, locale);
      return {
        role: tr(job.role!, locale),
        company: tr(job.title, locale),
        period,
        current: /present|now|current/i.test(tr(job.period!, "en")),
        stack: job.stack,
        highlights: job.highlights.map((h) => tr(h, locale)),
      };
    });

  /* ---------- Services ---------- */
  const services: Service[] = (["webDevelopment", "webDesign", "backend", "responsive", "fullStack", "frontend", "seo", "aiAutomation"] as const).map((id) => ({
    id,
    title: svc(`${id}.title`),
    desc: svc(`${id}.desc`),
  }));

  /* ---------- Skills ---------- */
  const folders: FolderView[] = skillFolders.map((f) => ({
    id: f.id,
    title: f.title ? tr(f.title, locale) : skills(f.id),
    description: f.description ? tr(f.description, locale) : skills(`${f.id}Desc`),
    accent: f.accent,
    icon: f.icon,
    items: f.items,
  }));

  /* ---------- GitHub ---------- */
  const ghYears: number[] = [];
  for (let y = year; y >= Math.max(site.since, year - 3); y--) ghYears.push(y);

  /* ---------- Live websites (every site of the folder projects + projects with a live link) ---------- */
  const websiteGroups: WebsiteGroup[] = [];
  const websiteViews: WebsiteView[] = [];
  for (const p of projects) {
    const d = p.details;
    if (!d) continue;
    const label = tr(p.title, locale).split(" – ")[0];
    const projectHref = href(locale, `/projects/${p.slug}`);
    const sites = d.sites?.length
      ? d.sites.map((s) => ({ name: s.name, url: s.url, image: s.image, description: tr(s.description, locale) }))
      : d.links?.live && d.gallery[0] && !d.gallery[0].endsWith(".svg")
        ? [{ name: label, url: d.links.live, image: d.cover ?? d.gallery[0], description: tr(p.description, locale) }]
        : [];
    if (sites.length === 0) continue;
    websiteGroups.push({ id: p.slug, label, icon: p.categoryIcon, color: p.colors.skyC });
    for (const s of sites) websiteViews.push({ ...s, id: `${p.slug}:${s.name}`, group: p.slug, projectHref });
  }

  /* ---------- Testimonials ---------- */
  const testimonialViews: TestimonialView[] = testimonials.map((item) => {
    const project = item.project ? projects.find((p) => p.slug === item.project) : undefined;
    return {
      name: tr(item.name, locale),
      initials: item.initials,
      avatar: item.avatar,
      role: item.role ? tr(item.role, locale) : "",
      quote: tr(item.quote, locale),
      rating: item.rating,
      project: project ? { title: tr(project.title, locale), href: href(locale, `/projects/${project.slug}`) } : undefined,
    };
  });

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors duration-300 relative">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader locale={locale} onHome />

      <main id="main" className="relative">
        <Hero
          t={{
            availability: site.availability === "available" ? hero("availability") : avail(`${site.availability}Title`),
            eyebrow: hero("eyebrow"),
            lineOne: hero("headlineLineOne"),
            lineTwo: hero("headlineLineTwo"),
            intro: hero("intro"),
            bookCall: hero("bookCall"),
            viewProjects: hero("ctaPrimary"),
            downloadCv: nav("cv"),
            coreStack: hero("coreStack"),
            watchVideo: hero("watchVideo"),
            videoHint: hero("videoHint"),
            videoTitle: site.introVideoTitle ? tr(site.introVideoTitle, locale) : hero("videoTitle"),
            videoEyebrow: hero("videoEyebrow"),
            videoClose: hero("videoClose"),
            videoDialogLabel: hero("videoDialogLabel"),
            videoOpenYouTube: hero("videoOpenYouTube"),
            portraitAlt: name,
          }}
          status={site.availability}
          bookingUrl={site.bookingUrl}
          projectsHref="#projects"
          cvHref={site.resumePdf}
          portrait={site.portrait}
          video={site.introVideo}
          stack={coreStack}
        />

        {/* ---------- Featured projects ---------- */}
        <section id="projects" className="project-showcase scroll-mt-28 py-20 md:py-28 relative z-10">
          <div className="portfolio-container ">
            <div className="project-showcase-head">
              <SectionHeading
                flush
                className="project-showcase-heading"
                eyebrow={sh("featuredLabel")}
                title={sh("latestProjectsSub")}
                description={sh("featuredDescription")}
              />
              <ButtonLink href={href(locale, "/projects")} variant="secondary" className="shrink-0" icon={<ArrowRight size={18} className="rtl:rotate-180" />}>
                {sh("viewAllProjects")}
              </ButtonLink>
            </div>
            <div id="project-list" className="project-showcase-grid">
              {featuredProjects.map((project, i) => (
                <Reveal key={project.slug} className="project-showcase-item" delay={0.05 * i}>
                  <FolderCard project={project} index={i} locale={locale} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section id="about" className="about-section scroll-mt-28 border-y border-border">
          <div className="portfolio-container about-layout">
            <Reveal className="about-identity">
              <span className="portfolio-eyebrow">{nav("about")}</span>
              <h2 className="about-name">{name}</h2>
              <p className="about-role">{role}</p>
            </Reveal>
            <Reveal className="about-content" delay={0.08}>
              <p className="about-lead">{tr(site.aboutLead, locale)}</p>
            </Reveal>
          </div>
        </section>

        <Experience
          eyebrow={exp("eyebrow")}
          title={exp("title")}
          description={exp("description")}
          currentLabel={exp("current")}
          items={experienceItems}
        />

        <Education
          eyebrow={edu("eyebrow")}
          title={edu("title")}
          description={edu("description")}
          items={cv.education.map((e) => ({
            degree: tr(e.degree, locale),
            school: tr(e.school, locale),
            period: tr(e.period, locale),
            detail: e.detail ? tr(e.detail, locale) : undefined,
          }))}
        />

        <Stats label={stats("label")} items={statItems} />

        <Services eyebrow={svc("title")} title={svc("subtitle")} contactLabel={nav("contact")} contactHref="#connect" services={services} />

        {/* ---------- Skills ---------- */}
        <section id="skills" className="stack-section scroll-mt-28 relative z-10">
          <div className="portfolio-container ">
            <Reveal>
              <SectionHeading eyebrow={sh("techArsenal")} title={sh("skills")} description={skills("subtitle")} />
            </Reveal>
            <SkillFolders folders={folders} t={{ itemsLabel: skills("itemsLabel"), openLabel: skills("openLabel"), closeLabel: skills("closeLabel") }} />
          </div>
        </section>

        {/* ---------- GitHub ---------- */}
        <section id="github" className="gh-section scroll-mt-28 relative z-10 py-16 md:py-24">
          <div className="portfolio-container ">
            <Reveal>
              <SectionHeading className="mb-10 md:mb-12" eyebrow={gh("eyebrow")} title={sh("githubActivity")} />
            </Reveal>
            <Reveal delay={0.08}>
              <GitHubActivity
                username={site.github.username}
                profileUrl={site.github.url}
                locale={locale}
                years={ghYears}
                t={{
                  titleLastYear: gh("titleLastYear"),
                  titleYear: gh("titleYear"),
                  contributions: gh("contributions"),
                  lastYear: gh("lastYear"),
                  less: gh("less"),
                  more: gh("more"),
                  openProfile: gh("openProfile", { username: site.github.username }),
                  dayTooltip: gh("dayTooltip"),
                  dayTooltipOne: gh("dayTooltipOne"),
                  dayTooltipZero: gh("dayTooltipZero"),
                }}
              />
            </Reveal>
          </div>
        </section>

        {/* ---------- Live websites (in place of the certificates deck) ---------- */}
        {websiteViews.length > 0 && (
          <section id="websites" className="mb-32 relative z-10 scroll-mt-28">
            <div className="portfolio-container ">
              <div className="mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 sm:mb-9">
                <div className="min-w-0">
                  <SectionHeading flush eyebrow={sh("websitesEyebrow")} title={sh("websitesTitle")} description={sh("websitesSummary")} />
                </div>
                <div className="shrink-0">
                  <ButtonLink href={href(locale, "/projects")} variant="secondary" icon={<ArrowUpRight size={18} className="rtl:-scale-x-100" />}>
                    {sh("viewAllProjects")}
                  </ButtonLink>
                </div>
              </div>
              <WebsitesShowcase
                items={websiteViews}
                groups={websiteGroups}
                locale={locale}
                t={{
                  eyebrow: sh("websitesEyebrow"),
                  all: sh("all"),
                  live: ws("live"),
                  internalTool: px("internalTool"),
                  preview: cred("preview"),
                  visitWebsite: px("visitWebsite"),
                  viewProject: sh("viewProject"),
                  prevSlide: ws("prevSlide"),
                  nextSlide: ws("nextSlide"),
                  goToSlide: wsRaw.goToSlide,
                  openPreview: wsRaw.openPreview,
                  deckLabel: ws("deckLabel"),
                  dragHint: cred("dragHint"),
                  closePreview: certs("closePreview"),
                }}
              />
            </div>
          </section>
        )}

        {/* ---------- Testimonials ---------- */}
        {testimonialViews.length > 0 && (
          <section id="testimonials" className="tm-section scroll-mt-28 relative z-10" aria-label={sh("testimonials")}>
            <div className="portfolio-container ">
              <SectionHeading eyebrow={sh("testimonials")} title={sh("testimonialsSub")} />
              <Reveal>
                <Testimonials items={testimonialViews} label={sh("testimonials")} />
              </Reveal>
            </div>
          </section>
        )}

        {/* ---------- Let's connect (call to action above the footer) ---------- */}
        <Connect
          t={{
            eyebrow: con("eyebrow"),
            title: con("title"),
            description: con("description"),
            available: site.availability === "available" ? con("available") : "",
            whatsappCta: con("whatsappCta"),
            emailCta: con("emailCta"),
            emailLabel: con("emailLabel"),
            whatsappLabel: con("whatsappLabel"),
            linkedinLabel: con("linkedinLabel"),
            githubLabel: con("githubLabel"),
          }}
          links={{
            email: site.email,
            mailto: mailtoUrl,
            whatsapp: whatsappUrl,
            phoneDisplay: site.phoneDisplay,
            linkedin: site.linkedin,
            github: site.github.url,
            githubUsername: site.github.username,
            location: `${tr(site.location, locale)} · ${site.timezone}`,
          }}
        />
      </main>

      <HomeFooter
        t={{
          navAria: foot("navAria"),
          colNavigation: foot("colNavigation"),
          colConnect: foot("colConnect"),
          colWorkspace: foot("colWorkspace"),
          allWork: foot("allWork"),
          blog: foot("blog"),
          archive: foot("archive"),
          githubLabel: foot("githubLabel"),
          linkedinLabel: foot("linkedinLabel"),
          emailLabel: foot("emailLabel"),
          whatsappLabel: foot("whatsappLabel"),
          location: foot("location"),
          openForWork: foot("openForWork"),
          bookCall: foot("bookCall"),
          terminalPrompt: foot("terminalPrompt"),
          terminalPlaceholder: foot("terminalPlaceholder"),
          copyBtn: foot("copyBtn"),
          runBtn: foot("runBtn"),
          copiedBtn: foot("copiedBtn"),
          copiedFeedback: foot("copiedFeedback"),
          rights: foot("rights", { year }),
          privacy: foot("privacy"),
          cookies: foot("cookies"),
          reportIssue: foot("reportIssue"),
        }}
        routes={{
          projects: href(locale, "/projects"),
          blog: href(locale, "/blog"),
          archive: href(locale, "/archive"),
          privacy: href(locale, "/privacy"),
          cookies: href(locale, "/cookie-policy"),
          reportIssue: href(locale, "/report-issue"),
          cv: href(locale, "/cv/ats"),
        }}
        links={{ github: site.github.url, linkedin: site.linkedin, email: mailtoUrl, whatsapp: whatsappUrl, booking: site.bookingUrl }}
        email={site.email}
        timeZone={site.timeZoneId}
        wordmark={site.wordmark}
        cli={{
          help: "help · stack · whoami · ping · projects · cv · github · clear",
          stack: site.stackLine,
          whoami: `${tr(site.name, "en")} — ${tr(site.role, "en")} (${yearsExperience}+ yrs · ${site.projectsCount}+ shipped)`,
          ping: `pong! 0ms · ${tr(site.location, "en").split(",")[0]} (${site.timezone}) · open for selected projects`,
          githubUrl: site.github.url,
          githubOpening: `→ Opening ${site.github.url.replace(/^https?:\/\//, "")}`,
          notFound: "command not found: {cmd} — try 'help'",
        }}
      />
    </div>
  );
}
