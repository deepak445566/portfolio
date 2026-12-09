import { cv, type CvCertificationPick } from "@/content/cv";
import { site, whatsappUrl } from "@/content/site";
import { getProject } from "@/content/projects";
import { credentials, issuers } from "@/content/certificates";
import { tr, type Locale } from "@/lib/i18n";

/** "https://www.example.com/in/name/" -> "www.example.com/in/name" (how links are printed on the CV). */
export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

/** Years since `site.since`. Cached so the current year can be read while prerendering. */
export async function yearsOfExperience() {
  "use cache";
  return Math.max(1, new Date().getFullYear() - site.since);
}

/** Identity + contact details shared by the three CV layouts. */
export function cvIdentity(locale: Locale) {
  const name = tr(site.name, locale);
  const words = name.split(/\s+/).filter(Boolean);
  const monogram = cv.monogram || words.slice(0, 2).map((w) => Array.from(w)[0] ?? "").join("").toUpperCase();
  return {
    name,
    /** Line under the name: the CV headline, or your job title when there is none. */
    role: tr(cv.headline || site.role, locale),
    location: tr(site.location, locale),
    email: site.email,
    emailHref: `mailto:${site.email}`,
    phone: cv.phone,
    phoneHref: whatsappUrl,
    linkedin: site.linkedin,
    linkedinLabel: displayUrl(site.linkedin),
    github: site.github.url,
    githubLabel: displayUrl(site.github.url),
    domain: displayUrl(site.url),
    monogram,
    profile: tr(cv.profile, locale),
  };
}

/** Key projects resolved against content/projects.ts (unknown slugs are skipped). */
export function cvKeyProjects(locale: Locale) {
  return cv.keyProjects.flatMap((entry) => {
    const project = getProject(entry.slug);
    if (!project) return [];
    return [
      {
        slug: project.slug,
        title: tr(project.title, locale),
        category: tr(project.category, locale),
        description: tr(project.description, locale),
        year: project.year,
        stack: entry.stack,
      },
    ];
  });
}

/** Certifications to print: the ids picked in content/cv.ts, the newest certificates ("newest"), or none ([]). */
export function cvCertifications(locale: Locale, pick: CvCertificationPick, limit: number) {
  const picked =
    pick === "newest"
      ? credentials.filter((c) => c.kind === "certificate")
      : pick.flatMap((id) => credentials.filter((c) => c.id === id));
  return picked.slice(0, limit).map((c) => ({
    id: c.id,
    title: tr(c.title, locale),
    issuer: tr(issuers[c.issuer].name, locale),
    year: c.date.slice(0, 4),
  }));
}

/** Education entries, resolved for the locale. */
export function cvEducation(locale: Locale) {
  return cv.education.map((e) => ({
    degree: tr(e.degree, locale),
    school: tr(e.school, locale),
    period: tr(e.period, locale),
    detail: e.detail ? tr(e.detail, locale) : "",
  }));
}

/** "Technical achievements" bullet points, resolved for the locale. */
export function cvAchievements(locale: Locale) {
  return cv.achievements.map((a) => tr(a, locale));
}
