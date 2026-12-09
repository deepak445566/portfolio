import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n";
import { getT } from "@/lib/messages";
import { cv } from "@/content/cv";
import { certificateCount } from "@/content/certificates";
import { CvShell } from "@/components/cv/CvShell";
import {
  cvAchievements,
  cvCertifications,
  cvEducation,
  cvIdentity,
  cvKeyProjects,
  yearsOfExperience,
} from "@/components/cv/cv-data";

/** Normal CV lists the first 6 technologies of each project, then "+N more". */
const STACK_LIMIT = 6;

export async function generateMetadata({ params }: PageProps<"/[lang]/cv/normal">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "CV");
  return {
    title: t("normalTitle"),
    description: t("normalDesc"),
    alternates: {
      canonical: `/${lang}/cv/normal`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/cv/normal`])),
    },
  };
}

export default async function Page({ params }: PageProps<"/[lang]/cv/normal">) {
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
  const title = `${me.name} — ${t("normalTitle")}`;

  return (
    <CvShell locale={lang} active="normal" fileName={title}>
      <article aria-label={title} className="cv-sheet cv-normal">
        <header className="cvn-head">
          <p className="cv-eyebrow cv-eyebrow--on-paper">
            <span className="cv-eyebrow-index">02</span>
            <span>{t("eyebrow")}</span>
          </p>
          <h1 className="cvn-name">{me.name}</h1>
          <p className="cvn-role">{me.role}</p>
          <ul className="cvn-contact" dir="ltr">
            <li>
              <a href={me.emailHref}>{me.email}</a>
            </li>
            <li>
              <a href={me.phoneHref}>{me.phone}</a>
            </li>
            <li>
              <a href={me.linkedin}>{me.linkedinLabel}</a>
            </li>
            <li>
              <a href={me.github}>{me.githubLabel}</a>
            </li>
          </ul>
          <p className="cvn-locale">{me.location}</p>
        </header>

        <div className="cvn-columns">
          <div className="cvn-main">
            <section aria-label={t("profile")}>
              <h2 className="cvn-sec-h">{t("profile")}</h2>
              <p className="cvn-bio">{me.profile}</p>
            </section>
            {projects.length > 0 && (
            <section aria-label={t("projects")}>
              <h2 className="cvn-sec-h">{t("projects")}</h2>
              <ol className="cvn-projects">
                {projects.map((project) => {
                  const hidden = project.stack.length - STACK_LIMIT;
                  return (
                    <li key={project.slug} className="cvn-project">
                      <div className="cvn-project-top">
                        <h3>{project.title}</h3>
                        <span className="cvn-year">{project.year}</span>
                      </div>
                      <p className="cvn-cat">{project.category}</p>
                      <p className="cvn-desc">{project.description}</p>
                      <p className="cvn-stack" dir="ltr">
                        <span>{t("stackLabel")}: </span>
                        {project.stack.slice(0, STACK_LIMIT).join(", ")}
                        {hidden > 0 && (
                          <span>
                            {" "}+{hidden} {extra("more")}
                          </span>
                        )}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </section>
            )}
            {achievements.length > 0 && (
              <section aria-label={extra("achievements")}>
                <h2 className="cvn-sec-h">{extra("achievements")}</h2>
                <ul className="m-0 flex list-disc flex-col gap-1.5 ps-4 marker:text-[var(--cv-ember)]">
                  {achievements.map((line) => (
                    <li key={line} className="cvn-desc">
                      {line}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <div className="cvn-side">
            <section aria-label={t("snapshot")}>
              <h2 className="cvn-sec-h">{t("snapshot")}</h2>
              <ul className="cvn-facts">
                <li>
                  <strong>{years}+</strong>
                  <span>{t("yearsExp")}</span>
                </li>
                <li>
                  <strong>{cv.projectsShipped}+</strong>
                  <span>{t("projectsDone")}</span>
                </li>
                {certs.length > 0 && (
                  <li>
                    <strong>{certificateCount}</strong>
                    <span>{t("certsCount")}</span>
                  </li>
                )}
              </ul>
            </section>
            <section aria-label={t("skills")}>
              <h2 className="cvn-sec-h">{t("skills")}</h2>
              <ul className="cvn-skills" dir="ltr">
                {cv.topSkills.slice(0, 10).map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </section>
            {certs.length > 0 && (
            <section aria-label={t("certifications")}>
              <h2 className="cvn-sec-h">{t("certifications")}</h2>
              <ul className="cvn-certs">
                {certs.map((cert) => (
                  <li key={cert.id}>
                    <h3>{cert.title}</h3>
                    <p>
                      {cert.issuer} · {cert.year}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
            )}
            {education.length > 0 && (
              <section aria-label={extra("education")}>
                <h2 className="cvn-sec-h">{extra("education")}</h2>
                <ul className="cvn-certs">
                  {education.map((item) => (
                    <li key={item.degree}>
                      <h3>{item.degree}</h3>
                      <p>{item.school}</p>
                      <p>
                        {item.period}
                        {item.detail && ` · ${item.detail}`}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        <footer className="cv-foot">
          <span>{t("references")}</span>
        </footer>
      </article>
    </CvShell>
  );
}
