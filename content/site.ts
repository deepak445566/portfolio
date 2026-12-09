import type { Localized } from "@/lib/i18n";

/**
 * ✏️  YOUR DETAILS — filled from Deepak Pandey's resume (public/resume/Deepak-Pandey-Resume.pdf).
 * Name, links and contact info are used across every page
 * (header, footer, CV, legal pages, SEO tags).
 */
export const site = {
  /** Full name shown in the About section, CV, footer and page titles. */
  name: {
    en: "Deepak Pandey",
    hi: "दीपक पांडे",
  } as Localized,
  /** Big outlined word at the bottom of the home footer (keep it short, uppercase looks best). */
  wordmark: "DEEPAK",
  /** Job title. */
  role: {
    en: "Full Stack Developer",
    hi: "फुल स्टैक डेवलपर",
  } as Localized,
  /** One-line pitch in the About section. */
  aboutLead: {
    en: "Building fast, SEO-ready web apps, REST APIs and AI automation tools — shipped end to end, from UI to database and deployment.",
    hi: "तेज़, SEO-रेडी वेब ऐप्स, REST APIs और AI ऑटोमेशन टूल्स बनाता हूँ — UI से लेकर डेटाबेस और डिप्लॉयमेंट तक, एंड-टू-एंड।",
  } as Localized,
  location: {
    en: "Uttar Pradesh, India",
    hi: "उत्तर प्रदेश, भारत",
  } as Localized,
  /** Label shown next to the location, e.g. "UTC+2". */
  timezone: "UTC+5:30",
  /** IANA zone for the live clock in the footer, e.g. "Asia/Kolkata", "Europe/London". */
  timeZoneId: "Asia/Kolkata",
  /** Answer of the footer CLI `stack` command. */
  stackLine: "Next.js · React · Node.js · Express · PostgreSQL · Prisma · MongoDB",
  /** Year you started building — used in "Shipping since …" and the years-of-experience stat. */
  since: 2025,
  /** Number shown in the home "Full Stack Projects" stat (as "15+"). */
  projectsCount: 15,

  /** Public URL of the deployed site (used for SEO / canonical links). */
  url: "https://deepakportfolio-smoky.vercel.app",
  email: "deepakpandey1212d@gmail.com",
  /** WhatsApp number in international format, digits only. */
  whatsapp: "919911577652",
  /** Phone as printed on the CV / contact blocks. */
  phoneDisplay: "+91-9911577652",
  /** "Book a call" link — currently opens WhatsApp; swap in a cal.com / Calendly link if you have one. */
  bookingUrl: "https://api.whatsapp.com/send?phone=919911577652&text=Hi%20Deepak%2C%20I%27d%20like%20to%20book%20a%20call.",
  github: { username: "deepak445566", url: "https://github.com/deepak445566" },
  linkedin: "https://www.linkedin.com/in/deepak-pandey-650638255",
  /** Optional — leave empty if you don't use X/Twitter. */
  twitter: { handle: "", url: "" },
  /** Your resume PDF (public/resume). */
  resumePdf: "/resume/Deepak-Pandey-Resume.pdf",

  /** Portrait in the hero (4:5). Put your photo in /public/images and update the path. */
  portrait: "/images/portrait.webp",
  /** Small square photo (WhatsApp chat popup). */
  avatar: "/images/avatar.webp",
  /** Optional intro video for the hero "Watch intro" button (YouTube embed URL). Leave empty to hide. */
  introVideo: "",
  introVideoTitle: {
    en: "From Idea to Impact | Web, SEO & AI Automation",
  } as Localized,

  /** Availability badge in the hero: "available" | "busy" | "away". */
  availability: "available" as "available" | "busy" | "away" | "offline",

  seo: {
    title: {
      en: "Deepak Pandey | Full Stack Developer",
      hi: "दीपक पांडे | फुल स्टैक डेवलपर",
    } as Localized,
    description: {
      en: "Portfolio of Deepak Pandey, a Full Stack Developer specializing in React, Next.js, and modern web technologies.",
      hi: "दीपक पांडे का पोर्टफोलियो, React, Next.js और आधुनिक वेब तकनीकों में विशेषज्ञ फुल स्टैक डेवलपर।",
    } as Localized,
    keywords: ["Deepak Pandey", "Full Stack Developer", "MERN Developer", "PERN Developer", "Next.js Developer", "React Developer", "Node.js Developer", "Technical SEO", "MCP Server", "AI Automation", "Portfolio"],
  },
};

export const whatsappUrl = `https://api.whatsapp.com/send?phone=${site.whatsapp}`;
export const mailtoUrl = `mailto:${site.email}`;
