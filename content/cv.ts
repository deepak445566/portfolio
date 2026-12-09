import type { Locale, Localized } from "@/lib/i18n";
import { site } from "./site";

/**
 * ✏️  YOUR CV — data for /cv/modern, /cv/normal and /cv/ats.
 * Name, email, phone, links and location come from content/site.ts.
 * Key projects reuse content/projects.ts (by slug); certifications reuse content/certificates.ts.
 * Plain strings are used for every language; write `{ en: "…" }` to translate a value.
 * Any list left empty hides its section on the CV.
 */

export type CvKeyProject = {
  /** Slug of a project in content/projects.ts (title, category, description and year come from there). */
  slug: string;
  /** Technologies, most important first. Modern CV shows the first 5, Normal CV the first 6 (+N more). */
  stack: string[];
};

export type CvSkillGroup = {
  label: Localized;
  items: string[];
};

export type CvExperience = {
  /** Your role, e.g. "Full Stack Developer". Leave out for a personal project. */
  role?: Localized;
  /** Company / client / project name. */
  title: Localized;
  /** e.g. "April 2026 – Present". Leave out if there are no dates. */
  period?: Localized;
  stack: string[];
  /** Bullet points with measurable results. */
  highlights: Localized[];
};

export type CvEducation = {
  degree: Localized;
  school: Localized;
  period: Localized;
  /** Extra line, e.g. "CGPA: 7.5 / 10". */
  detail?: Localized;
};

export type CvVolunteering = {
  role: Localized;
  /** e.g. "Jan 2025 - Present". */
  period: Localized;
  /** Organisation, community or project. */
  organization: Localized;
};

/**
 * Certifications: credential ids from content/certificates.ts in the order to show them,
 * "newest" to list your newest certificates automatically, or [] to hide the section.
 */
export type CvCertificationPick = string[] | "newest";

export const cv = {
  /** Phone number as printed on the CV (the link still opens WhatsApp). */
  phone: site.phoneDisplay,

  /** Line under your name on every CV. */
  headline: "Full Stack Developer (MERN + PERN) | Next.js | SEO & Workflow Automation" as Localized,

  /** Letters in the dark sidebar of the Modern CV. Leave empty to use the initials of your name. */
  monogram: "",

  /** One-line summary (Modern + Normal CV, and the ATS CV in languages without `atsProfile`). */
  profile: {
    en: "Full Stack Developer with 1+ year of experience building and shipping end-to-end websites and apps across EdTech, TravelTech, and custom client products.",
    hi: "1+ वर्ष के अनुभव वाला फुल स्टैक डेवलपर, जो EdTech, TravelTech और कस्टम क्लाइंट प्रोडक्ट्स के लिए एंड-टू-एंड वेबसाइट और ऐप बनाकर लॉन्च करता है।",
  } as Localized,

  /**
   * Full summary for the ATS CV. You can use {years} (years of experience) and {projects} (projectsShipped).
   * Languages left out here use `profile` instead.
   */
  atsProfile: {
    en: "Full Stack Developer with 1+ year of experience building and shipping end-to-end websites and apps across EdTech, TravelTech, and custom client products. Delivered 10+ production projects deployed on Vercel and Hostinger with 90+ Lighthouse scores (LCP, Core Web Vitals, speed). Skilled in React.js, Next.js, Node.js, Express.js, MongoDB, PostgreSQL, and Prisma, with 60+ production-grade REST APIs built. Built a Google Business Profile (GMB) local-SEO automation tool that cuts the SEO team's manual work by about 80%, and deliver technical SEO for client websites. Built remote MCP (Model Context Protocol) servers with OAuth 2.1 that let Claude read and edit live CMS content across multiple production websites.",
  } as Partial<Record<Locale, string>>,

  /** "Projects · shipped" number in the snapshot (shown as "10+"). */
  projectsShipped: 10,

  /** Skill chips. Modern CV shows the first 12, Normal CV the first 10. */
  topSkills: [
    "React.js",
    "Next.js",
    "Node.js",
    "Express.js",
    "TypeScript",
    "JavaScript",
    "MongoDB",
    "PostgreSQL",
    "Prisma",
    "Tailwind CSS",
    "Redis",
    "Docker",
  ],

  /**
   * "Key projects" on the Modern and Normal CV (in this order; 4 fit on one A4 page).
   * Other projects you could add: "edtech-websites", "freelance-projects".
   */
  keyProjects: [
    {
      slug: "smart-farmer-marketplace",
      stack: ["React.js", "Node.js", "Express.js", "PostgreSQL", "Prisma", "Redis", "Docker", "Socket.io", "Nginx"],
    },
    { slug: "servy", stack: ["React.js", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"] },
    { slug: "travel-websites", stack: ["Next.js", "Custom CMS", "MCP servers", "Technical SEO"] },
    { slug: "tools", stack: ["Next.js", "MongoDB", "ExcelJS", "Local SEO automation", "Competitor monitoring"] },
  ] satisfies CvKeyProject[],

  certifications: {
    /** Modern + Normal CV (first 4 are shown). */
    ids: [] as CvCertificationPick,
    /** ATS CV (first 6 are shown). */
    atsIds: [] as CvCertificationPick,
  },

  /** ATS CV: "Top skills" grouped by area. */
  skillGroups: [
    { label: "Programming Languages", items: ["JavaScript (ES6+)", "TypeScript", "C++"] },
    {
      label: "Frontend Development",
      items: ["HTML5", "CSS3", "React.js", "Next.js", "Tailwind CSS", "Bootstrap", "Redux Toolkit"],
    },
    {
      label: "Backend Development",
      items: ["Node.js", "Express.js", "REST APIs", "JWT Authentication", "Socket.io", "Redis"],
    },
    { label: "Databases", items: ["MongoDB", "PostgreSQL", "Prisma ORM"] },
    {
      label: "AI & Automation",
      items: ["GMB (Google Business Profile) local-SEO automation", "Automation tools", "API-driven workflows", "MCP servers"],
    },
    {
      label: "SEO & Performance",
      items: ["Technical SEO", "SSR/SSG", "Core Web Vitals (LCP)", "Lighthouse 90+ optimization", "image optimization", "lazy loading"],
    },
    {
      label: "Cloud & DevOps",
      items: ["Vercel", "Cloudflare (R2, deployments)", "Hostinger", "Docker", "Nginx", "Git", "GitHub"],
    },
    {
      label: "Core Concepts",
      items: ["Data Structures & Algorithms", "Authentication & Authorization", "Responsive Design", "Agile (Scrum)"],
    },
  ] satisfies CvSkillGroup[],

  /** ATS CV: "Professional experience & projects" (jobs first, then projects). */
  experience: [
    {
      role: "Full Stack Developer",
      title: "Inventoapps (EdTech, TravelTech & Client Products)",
      period: "April 2026 – Present",
      stack: ["Next.js", "MERN", "PostgreSQL", "Prisma", "REST APIs"],
      highlights: [
        "Built and deployed 10+ websites and apps end to end at Inventoapps across EdTech (CourseUnbox), TravelTech (Experience My India), and custom client products, covering UI, APIs, database, deployment, and SEO.",
        "Built and deployed remote MCP servers (Streamable HTTP, OAuth 2.1 with dynamic client registration, token refresh and revocation) for 5+ production websites, letting the team update tour packages, blogs, SEO fields and images through Claude in plain language instead of an admin panel. Designed typed MCP tools (list, get, create, update, delete, image upload) with schema validation and draft-first publishing, so AI edits never go live without review.",
        "Achieved 90+ Lighthouse performance scores using SSR, SSG, image optimization, lazy loading, and Core Web Vitals (LCP) improvements, reducing page load time by 30%.",
        "Architected 25+ RESTful APIs with secure authentication, CRUD operations, file uploads, and relational data modeling using MongoDB, PostgreSQL, and Prisma ORM.",
        "Deployed production projects on Vercel and Hostinger, managing domains, environment setup, and releases.",
        "Delivered on-page and technical SEO for client websites to improve search visibility and rankings.",
        "Built a GMB (Google Business Profile) local-SEO automation tool that turns one Google Maps coordinate into 1,800 keyword-tagged My Maps points, cutting the SEO team's manual work by about 80%.",
      ],
    },
    {
      role: "Frontend Developer",
      title: "Digital Express India",
      period: "Nov 2025 – April 2026",
      stack: ["React.js", "JavaScript", "Tailwind CSS", "REST APIs", "Git", "MERN"],
      highlights: [
        "Built and shipped 10+ responsive React.js applications, delivering consistent UI/UX across desktop, tablet, and mobile platforms.",
        "Integrated 20+ RESTful APIs to streamline frontend-backend communication, improving application responsiveness by 25%.",
        "Collaborated in an Agile team using Git to resolve 20+ UI and responsiveness issues, contributing to backend API integration for key features.",
      ],
    },
    {
      role: "Freelance Web Developer",
      title: "Freelance Clients",
      /* Not a date range yet: replace with real dates, e.g. "2025 – Present". */
      period: "Freelance · Remote",
      stack: ["React.js", "Vite", "Tailwind CSS", "React Router", "Razorpay", "Vercel", "Netlify"],
      highlights: [
        "Built and deployed many live websites for freelance clients, including an engineering firm, a pre-primary school, an agro store, a fashion label, a spa chain and a digital agency.",
        "Built an online agro store with product search, cart, login and Razorpay payments, and a multi-location spa site with service prices, location pages and WhatsApp booking.",
        "Delivered responsive React, Vite and Tailwind CSS sites with enquiry and WhatsApp contact, deployed on Vercel and Netlify.",
      ],
    },
    {
      title: "Smart Farmer Marketplace & Logistics Platform (Ongoing)",
      stack: ["React.js", "Node.js", "Express.js", "PostgreSQL", "Prisma", "Redis", "Docker"],
      highlights: [
        "Developed a full-stack marketplace connecting Farmers, Buyers, Drivers, and Admins with JWT authentication, role-based access control, crop listings, bidding, order management, and logistics tracking.",
        "Designed and implemented 60+ RESTful APIs using Node.js, Express.js, PostgreSQL, and Prisma ORM, covering user management, bidding, orders, logistics, and farmer-focused services.",
        "Integrated real-time chat with Socket.io, location-based discovery, weather advisory, government scheme recommendations, and expense tracking.",
        "Built a scalable backend using Redis, Docker, and Nginx, optimizing database queries and reducing API response times for concurrent users.",
      ],
    },
    {
      title: "Servy – Multi-Role Service Booking Platform",
      stack: ["React.js", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
      highlights: [
        "Built a full-stack service booking platform with dedicated User, Worker, and Admin dashboards using the MERN stack.",
        "Implemented JWT authentication and role-based access control (RBAC) across 3 user roles.",
        "Designed and integrated 30+ RESTful APIs for authentication, bookings, worker management, and admin operations.",
        "Developed 10+ reusable React components, improving maintainability and UI consistency.",
      ],
    },
    {
      title: "GMB Automation Tool",
      stack: ["Next.js", "TypeScript", "MongoDB", "ExcelJS"],
      highlights: [
        "Built a local-SEO tool for Google Business Profile: import a keyword sheet once (saved in MongoDB), paste the business coordinate, and download a Google My Maps-ready Excel file.",
        "Generates 1,800 keyword-tagged points in 360° rings from 50 m to 4.4 km around the business, replacing hours of manual circle drawing and Excel work.",
        "Cut the SEO team's manual time on this task by about 80%.",
      ],
    },
    {
      title: "Competitor Monitor",
      stack: ["Next.js", "TypeScript", "MongoDB", "Web scraping"],
      highlights: [
        "Built a tool that watches 20 competitor websites (3,500+ pages found through sitemaps and RSS) across travel and EdTech.",
        "Flags new blogs and pages, price, content and image changes, internal-link changes, 404s and redirects, with desktop alerts and Excel reports.",
      ],
    },
  ] satisfies CvExperience[],

  /** Education (all three CVs). */
  education: [
    {
      degree: "Bachelor of Technology in Computer Science",
      school: "RD Engineering College Research Center (RDEC), Uttar Pradesh",
      period: "2022 – 2026",
      detail: "CGPA: 7.86 / 10",
    },
  ] satisfies CvEducation[],

  /** "Technical achievements" (all three CVs). */
  achievements: [
    "Solved 2 real-world problems at Razorpay Fix My Itch 2026.",
    "Shipped 10+ production projects with 90+ Lighthouse performance scores.",
    "Built full-stack products with real-time features: a service booking platform and a farmer marketplace and logistics platform.",
  ] satisfies Localized[],

  /** ATS CV: "Volunteering" (empty = hidden). */
  volunteering: [] as CvVolunteering[],
};
