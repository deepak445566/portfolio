import type { Localized } from "@/lib/i18n";

/**
 * ✏️  YOUR CERTIFICATES & SKILL BADGES — sample entries, replace with your own.
 * Images go in /public/images/certificates and /public/images/badges.
 * Newest first: the home page deck and the certificates page use this order.
 */

export type Issuer = { id: string; name: Localized; logo: string };

export const issuers = {
  google: { id: "google", name: "Sample Cloud Co.", logo: "/images/issuers/issuer-01.svg" },
  academy: { id: "academy", name: "Sample Academy", logo: "/images/issuers/issuer-02.svg" },
  network: { id: "network", name: "Network Institute", logo: "/images/issuers/issuer-03.svg" },
  learning: { id: "learning", name: "Online Learning", logo: "/images/issuers/issuer-04.svg" },
  database: { id: "database", name: "Database University", logo: "/images/issuers/issuer-05.svg" },
  design: { id: "design", name: "Design School", logo: "/images/issuers/issuer-06.svg" },
} satisfies Record<string, Issuer>;

export type IssuerId = keyof typeof issuers;

export type Credential = {
  id: string;
  kind: "certificate" | "badge";
  title: Localized;
  issuer: IssuerId;
  /** ISO date, e.g. "2026-05-31". */
  date: string;
  image: string;
  /** Link to verify the credential (leave empty if there is none). */
  verifyUrl?: string;
  /** Optional short note shown on the certificates page. */
  description?: Localized;
  skills?: string[];
};

export const credentials: Credential[] = [
  {
    id: "responsible-ai",
    kind: "badge",
    title: "Introduction to Responsible AI",
    issuer: "google",
    date: "2026-05-31",
    image: "/images/badges/badge-01.svg",
    verifyUrl: "https://example.com/verify/badge-1",
    skills: ["AI", "Ethics"],
  },
  {
    id: "image-generation",
    kind: "badge",
    title: "Introduction to Image Generation",
    issuer: "google",
    date: "2026-05-30",
    image: "/images/badges/badge-02.svg",
    verifyUrl: "https://example.com/verify/badge-2",
    skills: ["Generative AI"],
  },
  {
    id: "networking-event",
    kind: "badge",
    title: "Networking Academy Learn-A-Thon 2026",
    issuer: "network",
    date: "2026-05-28",
    image: "/images/badges/badge-03.svg",
    verifyUrl: "https://example.com/verify/badge-3",
    skills: ["Networking"],
  },
  {
    id: "web-security-badge",
    kind: "badge",
    title: "Introduction to Web Security",
    issuer: "google",
    date: "2026-05-20",
    image: "/images/badges/badge-04.svg",
    verifyUrl: "https://example.com/verify/badge-4",
    skills: ["Security"],
  },
  {
    id: "ai-fluency",
    kind: "certificate",
    title: "AI Fluency for Small Businesses",
    issuer: "academy",
    date: "2026-05-14",
    image: "/images/certificates/certificate-01.svg",
    verifyUrl: "https://example.com/verify/cert-1",
    skills: ["AI", "Productivity"],
  },
  {
    id: "ai-capabilities",
    kind: "certificate",
    title: "AI Capabilities and Limitations",
    issuer: "academy",
    date: "2026-05-12",
    image: "/images/certificates/certificate-02.svg",
    verifyUrl: "https://example.com/verify/cert-2",
    skills: ["AI"],
  },
  {
    id: "github-actions",
    kind: "certificate",
    title: "Practical GitHub Actions",
    issuer: "learning",
    date: "2026-01-16",
    image: "/images/certificates/certificate-03.svg",
    skills: ["CI/CD", "GitHub"],
  },
  {
    id: "docker-compose",
    kind: "certificate",
    title: "Docker Compose: Multi-Container Applications",
    issuer: "learning",
    date: "2026-01-10",
    image: "/images/certificates/certificate-04.svg",
    verifyUrl: "https://example.com/verify/cert-4",
    skills: ["Docker"],
  },
  {
    id: "database-security",
    kind: "certificate",
    title: "Securing Self-Managed Databases",
    issuer: "database",
    date: "2025-12-25",
    image: "/images/certificates/certificate-05.svg",
    verifyUrl: "https://example.com/verify/cert-5",
    skills: ["Databases", "Security"],
  },
  {
    id: "ux-design",
    kind: "certificate",
    title: "User Experience Design",
    issuer: "design",
    date: "2025-12-20",
    image: "/images/certificates/certificate-06.svg",
    skills: ["UX", "Design"],
  },
];

export const certificateCount = credentials.filter((c) => c.kind === "certificate").length;
export const badgeCount = credentials.filter((c) => c.kind === "badge").length;

/** Issuer with the most credentials (used in the home stats "Top issuer: …"). */
export function topIssuer(kind?: Credential["kind"]) {
  const counts = new Map<IssuerId, number>();
  for (const c of credentials) if (!kind || c.kind === kind) counts.set(c.issuer, (counts.get(c.issuer) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}
