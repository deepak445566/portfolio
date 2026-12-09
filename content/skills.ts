import type { Localized } from "@/lib/i18n";

/**
 * ✏️  YOUR SKILLS — the three folders in the "Skills" section and the "Core stack" row in the hero.
 * Logos come from the Devicon CDN: https://devicon.dev (copy the icon path, e.g. "react/react-original.svg").
 * `invert: true` flips dark logos to white in dark mode.
 */

const devicon = (path: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${path}`;
/** For brands Devicon doesn't have (e.g. Cloudinary): single-colour logos from https://simpleicons.org — add `invert: true`. */
const simpleIcon = (slug: string) => `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`;

export type Skill = { name: string; logo: string; invert?: boolean };

export type SkillFolder = {
  id: "frontend" | "backend" | "tools";
  /** Accent colour (CSS value) of the folder. */
  accent: string;
  icon: "monitor" | "server" | "wrench";
  /** Title/description come from messages (Skills.frontend / Skills.frontendDesc …) unless overridden here. */
  title?: Localized;
  description?: Localized;
  items: Skill[];
};

export const coreStack: Skill[] = [
  { name: "React", logo: devicon("react/react-original.svg") },
  { name: "Next.js", logo: devicon("nextjs/nextjs-original.svg"), invert: true },
  { name: "Node.js", logo: devicon("nodejs/nodejs-original.svg") },
  { name: "TypeScript", logo: devicon("typescript/typescript-original.svg") },
  { name: "PostgreSQL", logo: devicon("postgresql/postgresql-original.svg") },
  { name: "MongoDB", logo: devicon("mongodb/mongodb-original.svg") },
];

/** Most projects are built with … (home stats). */
export const mainLanguage = "React & Next.js";

export const skillFolders: SkillFolder[] = [
  {
    id: "frontend",
    accent: "var(--primary)",
    icon: "monitor",
    items: [
      { name: "React.js", logo: devicon("react/react-original.svg") },
      { name: "React Native", logo: devicon("react/react-original-wordmark.svg") },
      { name: "Next.js", logo: devicon("nextjs/nextjs-original.svg"), invert: true },
      { name: "TypeScript", logo: devicon("typescript/typescript-original.svg") },
      { name: "JavaScript", logo: devicon("javascript/javascript-original.svg") },
      { name: "Tailwind CSS", logo: devicon("tailwindcss/tailwindcss-original.svg") },
      { name: "Redux Toolkit", logo: devicon("redux/redux-original.svg") },
      { name: "Bootstrap", logo: devicon("bootstrap/bootstrap-original.svg") },
      { name: "HTML5", logo: devicon("html5/html5-original.svg") },
      { name: "CSS3", logo: devicon("css3/css3-original.svg") },
    ],
  },
  {
    id: "backend",
    accent: "var(--secondary)",
    icon: "server",
    items: [
      { name: "Node.js", logo: devicon("nodejs/nodejs-original.svg") },
      { name: "Express.js", logo: devicon("express/express-original.svg"), invert: true },
      { name: "PostgreSQL", logo: devicon("postgresql/postgresql-original.svg") },
      { name: "MongoDB", logo: devicon("mongodb/mongodb-original.svg") },
      { name: "Prisma ORM", logo: devicon("prisma/prisma-original.svg"), invert: true },
      { name: "Redis", logo: devicon("redis/redis-original.svg") },
      { name: "Socket.io", logo: devicon("socketio/socketio-original.svg"), invert: true },
      { name: "C++", logo: devicon("cplusplus/cplusplus-original.svg") },
    ],
  },
  {
    id: "tools",
    accent: "var(--warning)",
    icon: "wrench",
    items: [
      { name: "Git", logo: devicon("git/git-original.svg") },
      { name: "GitHub", logo: devicon("github/github-original.svg"), invert: true },
      { name: "Vercel", logo: devicon("vercel/vercel-original.svg"), invert: true },
      { name: "Netlify", logo: devicon("netlify/netlify-original.svg") },
      { name: "Railway", logo: devicon("railway/railway-original.svg") },
      { name: "Render", logo: simpleIcon("render"), invert: true },
      { name: "Hostinger", logo: simpleIcon("hostinger"), invert: true },
      { name: "Cloudflare R2", logo: devicon("cloudflare/cloudflare-original.svg") },
      { name: "Cloudinary", logo: simpleIcon("cloudinary"), invert: true },
      { name: "Postman", logo: devicon("postman/postman-original.svg") },
      { name: "Docker", logo: devicon("docker/docker-original.svg") },
      { name: "Nginx", logo: devicon("nginx/nginx-original.svg") },
      { name: "Claude", logo: devicon("claude/claude-original.svg") },
      { name: "GitHub Copilot", logo: simpleIcon("githubcopilot"), invert: true },
    ],
  },
];
