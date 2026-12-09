import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { isLocale, locales, pad2 } from "@/lib/i18n";
import { getT } from "@/lib/messages";
import { cv } from "@/content/cv";
import { certificateCount } from "@/content/certificates";
import { CvShell } from "@/components/cv/CvShell";
import { GithubIcon, LinkedinIcon } from "@/components/cv/BrandIcons";
import {
  cvAchievements,
  cvCertifications,
  cvEducation,
  cvIdentity,
  cvKeyProjects,
  yearsOfExperience,
} from "@/components/cv/cv-data";

export async function generateMetadata({ params }: PageProps<"/[lang]/cv/modern">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "CV");
  return {
    title: t("modernTitle"),
    description: t("modernDesc"),
    alternates: {
      canonical: `/${lang}/cv/modern`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/cv/modern`])),
    },
  };
}

export default async function Page({ params }: PageProps<"/[lang]/cv/modern">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getT(lang, "CV");
  const extra = getT(lang, "CvExtra");
  const me = cvIdentity(lang);
  const years = await yearsOfExperience();
  const projects = cvKeyProjects(lang);
  const certs = cvCertifications(lang, cv.certifications.ids, 4);
  const education = cvEducation(lang);
  const achievements = cvAchievements(lang);
  const title = `${me.name} — ${t("modernTitle")}`;

  // Main-column sections, numbered 01, 02 … in the order they appear (empty ones are skipped).
  const sections: { label: string; body: ReactNode }[] = [
    { label: t("profile"), body: <p className="cv-profile">{me.profile}</p> },
  ];
  if (projects.length)
    sections.push({
      label: t("projects"),
      body: (
        <ol className="cv-projects">
          {projects.map((project, i) => (
            <li key={project.slug} className="cv-project">
              <span aria-hidden="true" className="cv-project-num">
                {pad2(i + 1)}
              </span>
              <div className="cv-project-body">
                <div className="cv-project-top">
                  <h3>{project.title}</h3>
                  <span className="cv-year">{project.year}</span>
                </div>
                <p className="cv-project-cat">{project.category}</p>
                <p className="cv-project-desc">{project.description}</p>
                <p className="cv-stack" dir="ltr">
                  {project.stack.slice(0, 5).join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ),
    });
  if (certs.length)
    sections.push({
      label: t("certifications"),
      body: (
        <ul className="cv-certs">
          {certs.map((cert) => (
            <li key={cert.id}>
              <h3>{cert.title}</h3>
              <p>
                {cert.issuer} · {cert.year}
              </p>
            </li>
          ))}
        </ul>
      ),
    });
  if (education.length)
    sections.push({
      label: extra("education"),
      body: (
        <ul className="cv-certs">
          {education.map((item) => (
            <li key={item.degree}>
              <h3>{item.degree}</h3>
              <p>
                {item.school} · {item.period}
                {item.detail && ` · ${item.detail}`}
              </p>
            </li>
          ))}
        </ul>
      ),
    });
  if (achievements.length)
    sections.push({
      label: extra("achievements"),
      body: (
        <ul className="m-0 flex list-disc flex-col gap-1.5 ps-4 marker:text-[var(--cv-ember)]">
          {achievements.map((line) => (
            <li key={line} className="cv-project-desc">
              {line}
            </li>
          ))}
        </ul>
      ),
    });

  return (
    <CvShell locale={lang} active="modern" fileName={title}>
      <article aria-label={title} className="cv-sheet cv-modern">
        <header className="cv-masthead">
          <p className="cv-eyebrow cv-eyebrow--on-paper">
            <span className="cv-eyebrow-index">01</span>
            <span>{t("eyebrow")}</span>
            <span aria-hidden="true" className="cv-eyebrow-rule" />
            <span>{me.location}</span>
          </p>
          <h1 className="cv-name">{me.name}</h1>
          <p className="cv-role">{me.role}</p>
          <ul className="cv-contact-line">
            <li>
              <a href={me.emailHref}>
                <Mail size={13} aria-hidden="true" />
                <span dir="ltr">{me.email}</span>
              </a>
            </li>
            <li>
              <a href={me.phoneHref} dir="ltr">
                <Phone size={13} aria-hidden="true" />
                <span dir="ltr">{me.phone}</span>
              </a>
            </li>
            <li aria-label={me.location}>
              <MapPin size={13} aria-hidden="true" />
              <span>{me.location}</span>
            </li>
          </ul>
        </header>

        <div className="cv-columns">
          <aside className="cv-side">
            <div className="cv-monogram" aria-hidden="true">
              {me.monogram}
            </div>
            <section aria-label={t("snapshot")}>
              <h2 className="cv-side-h">{t("snapshot")}</h2>
              <dl className="cv-snapshot">
                <div>
                  <dt>{t("yearsExp")}</dt>
                  <dd>
                    {years}
                    <span>+ {t("yearsSuffix")}</span>
                  </dd>
                </div>
                <div>
                  <dt>{t("projectsDone")}</dt>
                  <dd>
                    {cv.projectsShipped}
                    <span>+ {t("shippedSuffix")}</span>
                  </dd>
                </div>
                {certs.length > 0 && (
                  <div>
                    <dt>{t("certsCount")}</dt>
                    <dd>
                      {certificateCount}
                      <span>{t("verifiedSuffix")}</span>
                    </dd>
                  </div>
                )}
              </dl>
            </section>
            <section aria-label={t("contact")}>
              <h2 className="cv-side-h">{t("contact")}</h2>
              <ul className="cv-side-links">
                <li>
                  <a href={me.linkedin}>
                    <LinkedinIcon size={14} />
                    <span dir="ltr">LinkedIn</span>
                  </a>
                </li>
                <li>
                  <a href={me.github}>
                    <GithubIcon size={14} />
                    <span dir="ltr">GitHub</span>
                  </a>
                </li>
                <li>
                  <a href={me.emailHref}>
                    <Mail size={14} aria-hidden="true" />
                    <span dir="ltr">{me.email}</span>
                  </a>
                </li>
              </ul>
            </section>
            <section aria-label={t("skills")}>
              <h2 className="cv-side-h">{t("skills")}</h2>
              <ul className="cv-chips">
                {cv.topSkills.slice(0, 12).map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </section>
          </aside>

          <div className="cv-main-col">
            {sections.map((section, i) => (
              <section key={section.label} aria-label={section.label}>
                <h2 className="cv-sec-h">
                  <span className="cv-sec-index">{pad2(i + 1)}</span>
                  {section.label}
                </h2>
                {section.body}
              </section>
            ))}
            <footer className="cv-foot">
              <span>{t("references")}</span>
            </footer>
          </div>
        </div>
      </article>
    </CvShell>
  );
}
