import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, tr } from "@/lib/i18n";
import { getT } from "@/lib/messages";
import { formatMessage, siteTokens } from "@/lib/format";
import { cv, type CvExperience } from "@/content/cv";
import { CvShell } from "@/components/cv/CvShell";
import { cvAchievements, cvCertifications, cvEducation, cvIdentity, yearsOfExperience } from "@/components/cv/cv-data";

export async function generateMetadata({ params }: PageProps<"/[lang]/cv/ats">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "CV");
  return {
    title: t("atsTitle"),
    description: t("atsDesc"),
    alternates: {
      canonical: `/${lang}/cv/ats`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/cv/ats`])),
    },
  };
}

export default async function Page({ params }: PageProps<"/[lang]/cv/ats">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getT(lang, "CV");
  const extra = getT(lang, "CvExtra");
  const me = cvIdentity(lang);
  const years = await yearsOfExperience();
  const certs = cvCertifications(lang, cv.certifications.atsIds, 6);
  const education = cvEducation(lang);
  const achievements = cvAchievements(lang);
  const experience: CvExperience[] = cv.experience;
  const title = `${me.name} — ${t("atsTitle")}`;

  const atsProfile = cv.atsProfile[lang];
  const profile = atsProfile
    ? formatMessage(atsProfile, { ...siteTokens(lang), years, projects: cv.projectsShipped }, lang)
    : me.profile;
  const contact = [me.location, me.email, me.phone, me.linkedinLabel, me.githubLabel, me.domain].join(" | ");

  return (
    <CvShell locale={lang} active="ats" fileName={title}>
      <article aria-label={title} className="cv-sheet cv-ats">
        <header className="cva-head">
          <h1>{me.name}</h1>
          <p className="cva-role">{me.role}</p>
          <p className="cva-contact">{contact}</p>
        </header>

        <section aria-label={t("profile")}>
          <h2>{t("profile")}</h2>
          <p>{profile}</p>
        </section>

        {cv.skillGroups.length > 0 && (
          <section aria-label={t("skills")}>
            <h2>{t("skills")}</h2>
            {cv.skillGroups.map((group) => (
              <p key={tr(group.label, "en")}>
                <strong>{tr(group.label, lang)}: </strong>
                <span dir="ltr">{group.items.join(", ")}</span>
              </p>
            ))}
          </section>
        )}

        {experience.length > 0 && (
          <section aria-label={t("experience")}>
            <h2>{t("experience")}</h2>
            {experience.map((entry, i) => {
              const role = entry.role ? tr(entry.role, lang) : "";
              const period = entry.period ? tr(entry.period, lang) : "";
              return (
                <div key={i} className="cva-entry">
                  <h3>{role ? `${role} — ${tr(entry.title, lang)}` : tr(entry.title, lang)}</h3>
                  {(period || entry.stack.length > 0) && (
                    <p className="cva-cat">
                      {period}
                      {period && entry.stack.length > 0 && " | "}
                      {entry.stack.length > 0 && <span dir="ltr">{entry.stack.join(", ")}</span>}
                    </p>
                  )}
                  <ul>
                    {entry.highlights.map((line, j) => (
                      <li key={j}>{tr(line, lang)}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        )}

        {education.length > 0 && (
          <section aria-label={extra("education")}>
            <h2>{extra("education")}</h2>
            {education.map((item) => (
              <div key={item.degree} className="cva-entry">
                <h3>
                  {item.degree} — {item.school}
                </h3>
                <p className="cva-cat">
                  {item.period}
                  {item.detail && ` | ${item.detail}`}
                </p>
              </div>
            ))}
          </section>
        )}

        {achievements.length > 0 && (
          <section aria-label={extra("achievements")}>
            <h2>{extra("achievements")}</h2>
            <ul>
              {achievements.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        )}

        {cv.volunteering.length > 0 && (
          <section aria-label={t("volunteering")}>
            <h2>{t("volunteering")}</h2>
            <ul>
              {cv.volunteering.map((item, i) => (
                <li key={i} className="cva-entry">
                  <strong>{tr(item.role, lang)}</strong> — {tr(item.period, lang)} — {tr(item.organization, lang)}
                </li>
              ))}
            </ul>
          </section>
        )}

        {certs.length > 0 && (
          <section aria-label={t("certifications")}>
            <h2>{t("certifications")}</h2>
            <ul>
              {certs.map((cert) => (
                <li key={cert.id}>
                  <strong>{cert.title}</strong> — {cert.issuer} ({cert.year})
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </CvShell>
  );
}
