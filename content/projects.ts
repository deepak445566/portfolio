import type { Localized } from "@/lib/i18n";
import type { IconName } from "@/components/ui/icons";

/**
 * ✏️  PROJECTS — Deepak Pandey's work (from the resume).
 * Order matters: the first 6 with `featured: true` appear on the home page, and the
 * "All work" page (/[lang]/projects) lists every project in this order. The "Next project"
 * link at the bottom of each project page goes to the following entry.
 * Each project gets its own page at /[lang]/projects/[slug].
 * Projects with `archived: true` are also listed on the archive page (/[lang]/archive);
 * when there are none, the archive page shows an empty state.
 *
 * Images: logos and screenshots are still placeholders (/images/projects/…).
 * Replace `logo` and `details.gallery` with real images when you have them.
 */

export type ProjectColors = {
  /** Card gradient: dark → mid → bright, then accent and the frame colour for dark / light theme. */
  skyA: string;
  skyB: string;
  skyC: string;
  accent: string;
  bezelDark: string;
  bezelLight: string;
};

export type ProjectPlatform = "web" | "mobile" | "desktop" | "bots" | "ai" | "extensions";

/** Optional work-in-progress label shown on the project page ("Ongoing", "In progress"). */
export type ProjectStatus = "ongoing" | "in-progress";

export type Project = {
  slug: string;
  title: Localized;
  /** One or two sentences for cards. */
  description: Localized;
  category: Localized;
  categoryIcon: IconName;
  platform: ProjectPlatform;
  year: number;
  featured?: boolean;
  /** Not finished yet — shown next to the category on the project page. */
  status?: ProjectStatus;
  /** Older work: shown on the archive page with a "Legacy" badge (still listed on the All work page). */
  archived?: boolean;
  /** Square logo/icon (PNG or SVG with transparent background). */
  logo: string;
  colors: ProjectColors;
  /** Everything shown on the project's own page. */
  details?: ProjectDetails;
};

/** Buttons on the "Built For" card. */
export type ProjectLinkKind = "discord" | "website" | "instagram" | "facebook";

/** The client / community the project was built for ("Built For" card). */
export type ProjectClient = {
  name: Localized;
  description: Localized;
  /** Square image (shown at 48×48). */
  logo: string;
  links: { kind: ProjectLinkKind; href: string }[];
};

export type ProjectReview = {
  name: string;
  role: Localized;
  /** Square image (shown as a 32×32 circle). */
  avatar: string;
  /** 1 to 5 stars. */
  rating: number;
  text: Localized;
};

export type ProjectCollaborator = {
  name: string;
  role: Localized;
  avatar: string;
  /** Optional profile link. */
  href?: string;
};

/** One website or tool inside a "folder" project (e.g. the Travel Websites folder). Leave `url` out for an internal tool with no public link. */
export type ProjectSite = {
  name: string;
  url?: string;
  description: Localized;
  /** Screenshot (16:10), e.g. /images/projects/travel/delhi-agra.webp */
  image: string;
  tags?: string[];
};

/** Content of /[lang]/projects/[slug]. Only `overview`, `tech` and `gallery` are required. */
export type ProjectDetails = {
  /** Long description: shown under the title and in the Overview section. */
  overview: Localized;
  /** Technologies. The first 4 also appear as chips under the title. Leave empty to hide the Tech Stack block. */
  tech: string[];
  /** Screenshots (16:9 looks best). The first one is the cover (big image under the title, archive card, "Next project" banner). */
  gallery: string[];
  /** Optional cover image if it should differ from the first screenshot. */
  cover?: string;
  /** Buttons under the title. */
  links?: { live?: string; source?: string; release?: string };
  /** "Built For" card (client, community or company). */
  builtFor?: ProjectClient;
  /** Optional "What I Learned" list. */
  learned?: Localized<string[]>;
  /** Optional "People I've Worked With" section. */
  collaborators?: ProjectCollaborator[];
  /** "User Reviews" section; when empty the page shows "No reviews yet." */
  reviews?: ProjectReview[];
  /**
   * Makes the project a folder of websites: its page lists every site (screenshot, description,
   * "Visit website") instead of a gallery, and its card shows the first screenshots fanned out.
   */
  sites?: ProjectSite[];
  /** What `sites` holds: websites (default) or tools — changes the section heading and link text. */
  sitesKind?: "websites" | "tools";
};

/** Placeholder screenshots: /images/projects/shots/project-NN-K.svg (NN = artwork set, K = 1…5). */
function shots(n: number, count = 5) {
  return Array.from({ length: count }, (_, i) => `/images/projects/shots/project-${String(n).padStart(2, "0")}-${i + 1}.svg`);
}

const webFullStack: Localized = { en: "Web / Full-Stack", hi: "वेब / फुल-स्टैक" };
const seoAutomation: Localized = { en: "SEO / Automation", hi: "SEO / ऑटोमेशन" };

export const projects: Project[] = [
  {
    slug: "travel-websites",
    title: { en: "Travel Websites", hi: "ट्रैवल वेबसाइट्स" },
    description: {
      en: "A folder of 5 live tour & pilgrimage websites — Delhi Agra, Varanasi Ayodhya, Vrindavan, Mathura Vrindavan and Somnath Dwarka.",
      hi: "5 लाइव टूर और तीर्थयात्रा वेबसाइट्स का फ़ोल्डर — दिल्ली आगरा, वाराणसी अयोध्या, वृंदावन, मथुरा वृंदावन और सोमनाथ द्वारका।",
    },
    category: { en: "TravelTech / Web", hi: "ट्रैवलटेक / वेब" },
    categoryIcon: "globe",
    platform: "web",
    year: 2026,
    featured: true,
    logo: "/images/projects/project-06.svg",
    colors: { skyA: "#04141f", skyB: "#0e5e6f", skyC: "#f97316", accent: "#fdba74", bezelDark: "#0b1418", bezelLight: "#d3e4e8" },
    details: {
      overview: {
        en: "Five live travel and pilgrimage websites built at Inventoapps with Next.js — prerendered pages for speed and SEO, tour packages with clear pricing, temple and destination guides, blogs, and enquiry forms with WhatsApp booking. Each site runs on a custom CMS, and remote MCP servers let the team update packages, blogs, SEO fields and images through Claude, draft-first.",
        hi: "Inventoapps में Next.js से बनी पाँच लाइव ट्रैवल और तीर्थयात्रा वेबसाइट्स — स्पीड और SEO के लिए प्री-रेंडर्ड पेज, साफ़ कीमतों वाले टूर पैकेज, मंदिर और डेस्टिनेशन गाइड, ब्लॉग और WhatsApp बुकिंग वाले एन्क्वायरी फ़ॉर्म। हर साइट कस्टम CMS पर चलती है, और रिमोट MCP सर्वर से टीम पैकेज, ब्लॉग, SEO फ़ील्ड और इमेज Claude के ज़रिए ड्राफ़्ट-फ़र्स्ट अपडेट करती है।",
      },
      tech: ["Next.js", "React", "Custom CMS", "MCP servers", "Technical SEO", "Hostinger · Cloudflare"],
      /* Cover (project page, "Next project" banner): the Ayodhya Varanasi homepage. */
      cover: "/images/projects/travel/varanasi-ayodhya.webp",
      gallery: [
        "/images/projects/travel/varanasi-ayodhya.webp",
        "/images/projects/travel/delhi-agra.webp",
        "/images/projects/travel/vrindavan-tours.webp",
        "/images/projects/travel/mathura-vrindavan-guide.webp",
        "/images/projects/travel/somnath-dwarka.webp",
      ],
      sites: [
        {
          name: "Delhi Agra Tour Packages",
          url: "https://delhiagratourpackages.com/",
          image: "/images/projects/travel/delhi-agra.webp",
          tags: ["Taj Mahal", "Golden Triangle"],
          description: {
            en: "Private Delhi & Agra trips — Taj Mahal day tours, Golden Triangle itineraries and private cars with local guides, booked on WhatsApp.",
            hi: "दिल्ली और आगरा की प्राइवेट ट्रिप्स — ताजमहल डे टूर, गोल्डन ट्रायंगल प्लान और लोकल गाइड के साथ प्राइवेट कार, WhatsApp पर बुकिंग।",
          },
        },
        {
          name: "Varanasi Ayodhya Tours",
          url: "https://varanasiayodhyatours.com/",
          image: "/images/projects/travel/varanasi-ayodhya.webp",
          tags: ["Kashi", "Ayodhya", "Prayagraj"],
          description: {
            en: "Spiritual Ayodhya–Varanasi tour packages with VIP darshan, expert local guides and stays across Kashi and Prayagraj.",
            hi: "अयोध्या–वाराणसी के आध्यात्मिक टूर पैकेज — VIP दर्शन, अनुभवी लोकल गाइड और काशी व प्रयागराज में ठहरने की व्यवस्था।",
          },
        },
        {
          name: "Vrindavan Tours and Packages",
          url: "https://www.vrindavantoursandpackages.com/",
          image: "/images/projects/travel/vrindavan-tours.webp",
          tags: ["Banke Bihari", "Prem Mandir"],
          description: {
            en: "Vrindavan tour and holiday packages — Banke Bihari, Prem Mandir and ISKCON darshan with a private car and local guide, price fixed before you pay.",
            hi: "वृंदावन टूर और हॉलिडे पैकेज — बांके बिहारी, प्रेम मंदिर और इस्कॉन दर्शन, प्राइवेट कार और लोकल गाइड के साथ, पेमेंट से पहले कीमत तय।",
          },
        },
        {
          name: "Vrindavan Mathura Guide",
          url: "https://www.vrindavanmathuraguide.com/",
          image: "/images/projects/travel/mathura-vrindavan-guide.webp",
          tags: ["Braj Yatra", "Local guide"],
          description: {
            en: "Private Mathura–Vrindavan Braj yatra with a Braj-born local guide, AC car and darshan timed around the crowds.",
            hi: "मथुरा–वृंदावन की प्राइवेट ब्रज यात्रा — ब्रज के लोकल गाइड, AC कार और भीड़ के हिसाब से प्लान किए गए दर्शन।",
          },
        },
        {
          name: "Somnath Dwarka Tour Package",
          url: "https://somnathdwarkatourpackage.com/",
          image: "/images/projects/travel/somnath-dwarka.webp",
          tags: ["Jyotirlinga", "Gujarat"],
          description: {
            en: "Somnath–Dwarka pilgrimage packages planned by a Dwarka local — named 4 and 5 star hotels, private AC car, darshan help and honest pricing.",
            hi: "द्वारका के लोकल द्वारा प्लान किए गए सोमनाथ–द्वारका तीर्थ पैकेज — नामित 4 और 5 स्टार होटल, प्राइवेट AC कार, दर्शन में मदद और ईमानदार कीमतें।",
          },
        },
      ],
    },
  },
  {
    slug: "edtech-websites",
    title: { en: "EdTech Websites", hi: "एडटेक वेबसाइट्स" },
    description: {
      en: "A folder of 4 live education websites — CourseUnbox, Law Prep Tutorial Delhi NCR, CLAT Coaching Delhi NCR and LNAT Exam India.",
      hi: "4 लाइव एजुकेशन वेबसाइट्स का फ़ोल्डर — CourseUnbox, Law Prep Tutorial दिल्ली NCR, CLAT Coaching दिल्ली NCR और LNAT Exam India।",
    },
    category: { en: "EdTech / Web", hi: "एडटेक / वेब" },
    categoryIcon: "monitor",
    platform: "web",
    year: 2026,
    featured: true,
    logo: "/images/projects/project-07.svg",
    colors: { skyA: "#1b063b", skyB: "#4c1d95", skyC: "#f59e0b", accent: "#fbbf24", bezelDark: "#15092b", bezelLight: "#dfd6ec" },
    details: {
      overview: {
        en: "Four live education websites built at Inventoapps with Next.js — CourseUnbox's career-course platform plus three law-entrance coaching sites for CLAT, AILET and LNAT aspirants. Built end to end (UI, APIs, database, deployment and SEO) with 90+ Lighthouse scores through SSR/SSG, image optimization and lazy loading. The coaching sites run on a custom CMS, and remote MCP servers let the team update pages, blogs, SEO fields and images through Claude, draft-first.",
        hi: "Inventoapps में Next.js से बनी चार लाइव एजुकेशन वेबसाइट्स — CourseUnbox का करियर-कोर्स प्लेटफ़ॉर्म और CLAT, AILET व LNAT की तैयारी के लिए तीन लॉ-एंट्रेंस कोचिंग साइट्स। शुरू से अंत तक बनाई गईं (UI, APIs, डेटाबेस, डिप्लॉयमेंट और SEO), SSR/SSG, इमेज ऑप्टिमाइज़ेशन और लेज़ी लोडिंग से 90+ Lighthouse स्कोर के साथ। कोचिंग साइट्स कस्टम CMS पर चलती हैं, और रिमोट MCP सर्वर से टीम पेज, ब्लॉग, SEO फ़ील्ड और इमेज Claude के ज़रिए ड्राफ़्ट-फ़र्स्ट अपडेट करती है।",
      },
      tech: ["Next.js", "React", "Custom CMS", "MCP servers", "Technical SEO", "Lighthouse 90+"],
      /* Cover (project page, "Next project" banner): the CourseUnbox homepage. */
      cover: "/images/projects/edtech/courseunbox.webp",
      gallery: [
        "/images/projects/edtech/courseunbox.webp",
        "/images/projects/edtech/lawprep-delhi.webp",
        "/images/projects/edtech/clat-coaching-delhi.webp",
        "/images/projects/edtech/lnat-exam-india.webp",
      ],
      sites: [
        {
          name: "CourseUnbox",
          url: "https://courseunbox.com/",
          image: "/images/projects/edtech/courseunbox.webp",
          tags: ["Career courses", "Placements"],
          description: {
            en: "Cohort-based online courses in full stack development, digital marketing, cybersecurity and content creation, with placement support.",
            hi: "फुल स्टैक डेवलपमेंट, डिजिटल मार्केटिंग, साइबर सिक्योरिटी और कंटेंट क्रिएशन के कोहॉर्ट-आधारित ऑनलाइन कोर्स, प्लेसमेंट सपोर्ट के साथ।",
          },
        },
        {
          name: "Law Prep Tutorial Delhi NCR",
          url: "https://lawpreptutorialdelhi.com/",
          image: "/images/projects/edtech/lawprep-delhi.webp",
          tags: ["CLAT", "AILET"],
          description: {
            en: "The Delhi-NCR branch site of Law Prep Tutorial — CLAT & AILET coaching across 5 centres, with programmes, results and free counselling booking.",
            hi: "Law Prep Tutorial की दिल्ली-NCR ब्रांच की साइट — 5 सेंटर्स में CLAT और AILET कोचिंग, प्रोग्राम, रिज़ल्ट और फ़्री काउंसलिंग बुकिंग के साथ।",
          },
        },
        {
          name: "CLAT Coaching Delhi NCR",
          url: "https://clatcoachingdelhi.com/",
          image: "/images/projects/edtech/clat-coaching-delhi.webp",
          tags: ["CLAT", "Exam guides"],
          description: {
            en: "CLAT and AILET coaching site with centre pages, exam guides, results, a blog and free demo-class booking.",
            hi: "CLAT और AILET कोचिंग साइट — सेंटर पेज, एग्ज़ाम गाइड, रिज़ल्ट, ब्लॉग और फ़्री डेमो-क्लास बुकिंग के साथ।",
          },
        },
        {
          name: "LNAT Exam India",
          url: "https://lnatexamindia.com/",
          image: "/images/projects/edtech/lnat-exam-india.webp",
          tags: ["LNAT", "UK law"],
          description: {
            en: "LNAT coaching for UK law admissions (Oxford, Cambridge, UCL, LSE) — university guides, free resources and mentor chat on WhatsApp.",
            hi: "UK लॉ एडमिशन (Oxford, Cambridge, UCL, LSE) के लिए LNAT कोचिंग — यूनिवर्सिटी गाइड, फ़्री रिसोर्सेज़ और WhatsApp पर मेंटर चैट।",
          },
        },
      ],
    },
  },
  {
    slug: "freelance-projects",
    title: { en: "Freelance Projects", hi: "फ्रीलांस प्रोजेक्ट्स" },
    description: {
      en: "A folder of many live client websites built as freelance work — including an engineering firm, a pre-primary school, an agro store, a fashion label, a spa chain and a digital agency.",
      hi: "फ्रीलांस काम के तौर पर बनी कई लाइव क्लाइंट वेबसाइट्स का फ़ोल्डर — जैसे एक इंजीनियरिंग फ़र्म, एक प्री-प्राइमरी स्कूल, एक एग्रो स्टोर, एक फ़ैशन ब्रांड, एक स्पा चेन और एक डिजिटल एजेंसी।",
    },
    category: { en: "Freelance / Web", hi: "फ्रीलांस / वेब" },
    categoryIcon: "briefcase",
    platform: "web",
    year: 2026,
    featured: true,
    logo: "/images/projects/freelance/logo.svg",
    colors: { skyA: "#1f0a16", skyB: "#9d174d", skyC: "#f472b6", accent: "#f9a8d4", bezelDark: "#1a0d14", bezelLight: "#ecd7e1" },
    details: {
      overview: {
        en: "Many live websites built for freelance clients with React, Vite and Tailwind CSS, each designed around the client’s business, including a corporate site for an engineering firm, an admissions site for a pre-primary school, an online agro store with search, cart, login and Razorpay payments, a fashion storefront, a multi-location spa site with WhatsApp booking and a digital-agency site. All are responsive and deployed on Vercel or Netlify.",
        hi: "फ्रीलांस क्लाइंट्स के लिए React, Vite और Tailwind CSS से बनी कई लाइव वेबसाइट्स, हर एक क्लाइंट के बिज़नेस के हिसाब से डिज़ाइन की गई, जैसे: एक इंजीनियरिंग फ़र्म की कॉर्पोरेट साइट, एक प्री-प्राइमरी स्कूल की एडमिशन साइट, सर्च, कार्ट, लॉगिन और Razorpay पेमेंट वाला ऑनलाइन एग्रो स्टोर, एक फ़ैशन स्टोर, WhatsApp बुकिंग वाली मल्टी-लोकेशन स्पा साइट और एक डिजिटल एजेंसी की साइट। सभी रिस्पॉन्सिव हैं और Vercel या Netlify पर डिप्लॉय हैं।",
      },
      tech: ["React", "Vite", "Tailwind CSS", "React Router", "Razorpay", "Vercel · Netlify"],
      /* Cover (project page, "Next project" banner): the Mahika Russian Spa homepage. */
      cover: "/images/projects/freelance/mahika-spa.webp",
      gallery: [
        "/images/projects/freelance/mahika-spa.webp",
        "/images/projects/freelance/avtech-plus.webp",
        "/images/projects/freelance/florawing.webp",
        "/images/projects/freelance/kuntal-agro.webp",
        "/images/projects/freelance/creation-empire.webp",
        "/images/projects/freelance/digital-express-india.webp",
      ],
      sites: [
        {
          name: "AVtech Plus LLP",
          url: "https://avtech-plus-new.vercel.app/",
          image: "/images/projects/freelance/avtech-plus.webp",
          tags: ["Engineering", "Corporate"],
          description: {
            en: "Corporate site for an engineering and infrastructure firm — services, projects, turnkey solutions, a gallery and a free-consultation form.",
            hi: "एक इंजीनियरिंग और इंफ्रास्ट्रक्चर फ़र्म की कॉर्पोरेट साइट — सर्विसेज़, प्रोजेक्ट्स, टर्नकी सॉल्यूशंस, गैलरी और फ़्री कंसल्टेशन फ़ॉर्म।",
          },
        },
        {
          name: "Florawings Pre-Primary School",
          url: "https://florawing.com/",
          image: "/images/projects/freelance/florawing.webp",
          tags: ["School", "Admissions"],
          description: {
            en: "Pre-primary school website — programs for every age group, founder and director pages, admission and franchise enquiries, and WhatsApp chat.",
            hi: "प्री-प्राइमरी स्कूल की वेबसाइट — हर उम्र के लिए प्रोग्राम, फ़ाउंडर और डायरेक्टर पेज, एडमिशन और फ़्रैंचाइज़ एन्क्वायरी, और WhatsApp चैट।",
          },
        },
        {
          name: "Kuntal Agro Agencies",
          url: "https://kloi-one.vercel.app/",
          image: "/images/projects/freelance/kuntal-agro.webp",
          tags: ["E-commerce", "Razorpay"],
          description: {
            en: "Online agro store from Sohna, Haryana — seeds, fertilizers, pesticides, sprayers and farm machinery, with product search, cart, login and Razorpay payments.",
            hi: "सोहना, हरियाणा का ऑनलाइन एग्रो स्टोर — बीज, खाद, कीटनाशक, स्प्रेयर और खेती की मशीनें, प्रोडक्ट सर्च, कार्ट, लॉगिन और Razorpay पेमेंट के साथ।",
          },
        },
        {
          name: "Creation Empire",
          url: "https://www.creationempire.in/",
          image: "/images/projects/freelance/creation-empire.webp",
          tags: ["Fashion", "E-commerce"],
          description: {
            en: "Fashion storefront for Creation Empire by Priya — a full-screen video and image slideshow, featured collections and an online shop with prices.",
            hi: "Creation Empire by Priya का फ़ैशन स्टोर — फ़ुल-स्क्रीन वीडियो और इमेज स्लाइडशो, फ़ीचर्ड कलेक्शन और कीमतों के साथ ऑनलाइन शॉप।",
          },
        },
        {
          name: "Mahika Russian Spa",
          url: "https://spa-kappa-sand.vercel.app/",
          image: "/images/projects/freelance/mahika-spa.webp",
          tags: ["Spa", "WhatsApp booking"],
          description: {
            en: "Website for a spa chain with 25 locations across Delhi NCR — signature treatments with prices, location pages, a call button and WhatsApp booking.",
            hi: "दिल्ली NCR में 25 लोकेशन वाली स्पा चेन की वेबसाइट — कीमतों के साथ सिग्नेचर ट्रीटमेंट्स, लोकेशन पेज, कॉल बटन और WhatsApp बुकिंग।",
          },
        },
        {
          name: "Digital Express India",
          url: "https://digitalexpressindia.com/",
          image: "/images/projects/freelance/digital-express-india.webp",
          tags: ["Agency", "Services"],
          description: {
            en: "Website for a digital services company — website development, Google services, advertising and branding, with careers and enquiry pages.",
            hi: "एक डिजिटल सर्विसेज़ कंपनी की वेबसाइट — वेबसाइट डेवलपमेंट, Google सर्विसेज़, विज्ञापन और ब्रांडिंग, करियर और एन्क्वायरी पेजों के साथ।",
          },
        },
      ],
    },
  },
  {
    slug: "smart-farmer-marketplace",
    title: "Smart Farmer Marketplace & Logistics Platform",
    description: {
      en: "A full-stack marketplace connecting farmers, buyers, drivers and admins — with bidding, orders, logistics tracking and real-time chat.",
      hi: "किसानों, खरीदारों, ड्राइवरों और एडमिन को जोड़ने वाला फुल-स्टैक मार्केटप्लेस — बोली, ऑर्डर, लॉजिस्टिक्स ट्रैकिंग और रियल-टाइम चैट के साथ।",
    },
    category: webFullStack,
    categoryIcon: "globe",
    platform: "web",
    year: 2026,
    featured: true,
    status: "ongoing",
    logo: "/images/projects/project-01.svg",
    colors: { skyA: "#0b1912", skyB: "#1a3b1f", skyC: "#84cc16", accent: "#bef264", bezelDark: "#0c120f", bezelLight: "#d6dfd8" },
    details: {
      overview: {
        en: "Smart Farmer Marketplace is an ongoing full-stack platform that connects farmers, buyers, drivers and admins. It includes JWT authentication with role-based access control, crop listings, bidding, order management and logistics tracking. The backend exposes 60+ RESTful APIs built with Node.js, Express.js, PostgreSQL and Prisma ORM, covering user management, bidding, orders, logistics and farmer-focused services. Real-time chat runs on Socket.io, alongside location-based discovery, weather advisory, government scheme recommendations and expense tracking. Redis, Docker and Nginx keep the backend scalable, with optimized database queries that reduce API response times for concurrent users.",
        hi: "Smart Farmer Marketplace एक चल रहा फुल-स्टैक प्लेटफ़ॉर्म है जो किसानों, खरीदारों, ड्राइवरों और एडमिन को जोड़ता है। इसमें रोल-आधारित एक्सेस कंट्रोल के साथ JWT ऑथेंटिकेशन, फसल लिस्टिंग, बोली, ऑर्डर मैनेजमेंट और लॉजिस्टिक्स ट्रैकिंग शामिल हैं। बैकएंड Node.js, Express.js, PostgreSQL और Prisma ORM से बने 60+ RESTful APIs देता है, जो यूज़र मैनेजमेंट, बोली, ऑर्डर, लॉजिस्टिक्स और किसान-केंद्रित सेवाओं को कवर करते हैं। Socket.io पर रियल-टाइम चैट के साथ लोकेशन-आधारित खोज, मौसम सलाह, सरकारी योजनाओं की सिफ़ारिशें और खर्च ट्रैकिंग भी है। Redis, Docker और Nginx बैकएंड को स्केलेबल रखते हैं, और ऑप्टिमाइज़्ड डेटाबेस क्वेरीज़ एक साथ कई यूज़र्स के लिए API रिस्पॉन्स टाइम घटाती हैं।",
      },
      tech: ["React.js", "Node.js", "Express.js", "PostgreSQL", "Prisma", "Redis", "Docker", "Nginx", "Socket.io"],
      gallery: shots(1),
    },
  },
  {
    slug: "servy",
    title: "Servy – Multi-Role Service Booking Platform",
    description: {
      en: "A multi-role service booking platform with dedicated User, Worker and Admin dashboards, built with the MERN stack.",
      hi: "मल्टी-रोल सर्विस बुकिंग प्लेटफ़ॉर्म, जिसमें यूज़र, वर्कर और एडमिन के लिए अलग डैशबोर्ड हैं — MERN स्टैक से बना।",
    },
    category: webFullStack,
    categoryIcon: "briefcase",
    platform: "web",
    year: 2026,
    featured: true,
    logo: "/images/projects/project-04.svg",
    colors: { skyA: "#09192e", skyB: "#0369a1", skyC: "#38bdf8", accent: "#7dd3fc", bezelDark: "#0b1523", bezelLight: "#d2e2ee" },
    details: {
      overview: {
        en: "Servy is a full-stack service booking platform built with the MERN stack, with dedicated dashboards for users, workers and admins. JWT authentication and role-based access control (RBAC) cover all 3 user roles, and 30+ RESTful APIs handle authentication, bookings, worker management and admin operations. On the frontend, 10+ reusable React components keep the interface consistent and easy to maintain.",
        hi: "Servy एक फुल-स्टैक सर्विस बुकिंग प्लेटफ़ॉर्म है जो MERN स्टैक से बना है, जिसमें यूज़र्स, वर्कर्स और एडमिन के लिए अलग डैशबोर्ड हैं। JWT ऑथेंटिकेशन और रोल-आधारित एक्सेस कंट्रोल (RBAC) तीनों यूज़र रोल्स को कवर करते हैं, और 30+ RESTful APIs ऑथेंटिकेशन, बुकिंग, वर्कर मैनेजमेंट और एडमिन ऑपरेशंस संभालते हैं। फ्रंटएंड पर 10+ रीयूज़ेबल React कंपोनेंट्स UI को एकसमान और मेंटेन करने में आसान रखते हैं।",
      },
      tech: ["React.js", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "JWT"],
      // Screenshots of the live app (first one = cover). Add more screenshots to public/images/projects/servy/ and list them here.
      gallery: [
        "/images/projects/servy/servy-dashboard.webp",
        "/images/projects/servy/servy-services.webp",
        "/images/projects/servy/servy-bookings.webp",
        "/images/projects/servy/servy-register.webp",
      ],
      // ✏️ The resume says the source is on GitHub: replace this profile link with the repository URL.
      links: { live: "https://worker-ihaa.vercel.app/", source: "https://github.com/deepak445566" },
    },
  },
  {
    slug: "tools",
    title: { en: "Tools", hi: "टूल्स" },
    description: {
      en: "A folder of 2 in-house SEO tools — GMB Circle Tool, which cuts the SEO team's manual work by about 80%, and Competitor Monitor, which watches 20 competitor websites for changes.",
      hi: "2 इन-हाउस SEO टूल्स का फ़ोल्डर — GMB Circle Tool, जो SEO टीम का मैन्युअल काम लगभग 80% कम करता है, और Competitor Monitor, जो 20 कॉम्पिटिटर वेबसाइट्स के बदलाव ट्रैक करता है।",
    },
    category: seoAutomation,
    categoryIcon: "wrench",
    platform: "web",
    year: 2026,
    featured: true,
    logo: "/images/projects/tools/gmb-logo.svg",
    colors: { skyA: "#04140f", skyB: "#065f46", skyC: "#10b981", accent: "#6ee7b7", bezelDark: "#0b1512", bezelLight: "#d1e7df" },
    details: {
      overview: {
        en: "Two in-house tools I built for the SEO team at Inventoapps, both complete and in daily use. GMB Circle Tool automates the Google Business Profile (GMB) geo-grid workflow: import a keyword sheet once, paste the business's Google Maps coordinate, and download a Google My Maps-ready Excel file with 1,800 keyword-tagged points in 360° rings from 50 m to 4.4 km — work that used to take hours now takes a few clicks, saving about 80% of the team's time. Competitor Monitor watches 20 competitor websites across travel and EdTech (3,500+ pages found through sitemaps and RSS) and flags new blogs and pages, price changes, content and image changes, internal-link changes, 404s and redirects, with in-app and desktop alerts and Excel reports.",
        hi: "Inventoapps में SEO टीम के लिए बनाए गए दो इन-हाउस टूल्स, दोनों पूरे हो चुके हैं और रोज़ इस्तेमाल होते हैं। GMB Circle Tool, Google Business Profile (GMB) का जियो-ग्रिड काम ऑटोमेट करता है: एक बार कीवर्ड शीट इम्पोर्ट करो, बिज़नेस का Google Maps कोऑर्डिनेट पेस्ट करो, और Google My Maps के लिए तैयार Excel फ़ाइल डाउनलोड करो जिसमें 50 मीटर से 4.4 किलोमीटर तक 360° रिंग्स में कीवर्ड वाले 1,800 पॉइंट होते हैं — जो काम पहले घंटों लेता था वह अब कुछ क्लिक में होता है, और टीम का लगभग 80% समय बचता है। Competitor Monitor ट्रैवल और EdTech की 20 कॉम्पिटिटर वेबसाइट्स (sitemap और RSS से मिले 3,500+ पेज) पर नज़र रखता है और नए ब्लॉग व पेज, प्राइस बदलाव, कंटेंट और इमेज बदलाव, इंटरनल लिंक बदलाव, 404 और रीडायरेक्ट पकड़ता है — इन-ऐप और डेस्कटॉप अलर्ट और Excel रिपोर्ट के साथ।",
      },
      tech: ["Next.js", "TypeScript", "MongoDB", "ExcelJS", "Web scraping", "Vercel"],
      cover: "/images/projects/tools/gmb-tool.webp",
      sitesKind: "tools",
      /* Extra screens; the two cards' own images are skipped in the gallery. */
      gallery: [
        "/images/projects/tools/gmb-files.webp",
        "/images/projects/tools/gmb-preview.webp",
        "/images/projects/tools/ct-notifications.webp",
        "/images/projects/tools/ct-competitors.webp",
        "/images/projects/tools/gmb-login.webp",
      ],
      sites: [
        {
          name: "GMB Circle Tool",
          image: "/images/projects/tools/gmb-tool.webp",
          tags: ["Local SEO", "Google My Maps", "~80% time saved"],
          description: {
            en: "Turns one Google Maps coordinate into 1,800 keyword-tagged points (360° rings, 50 m – 4.4 km) and a Google My Maps-ready Excel file, cutting the SEO team's manual work by about 80%.",
            hi: "एक Google Maps कोऑर्डिनेट से कीवर्ड वाले 1,800 पॉइंट (360° रिंग्स, 50 मीटर – 4.4 किमी) और Google My Maps के लिए तैयार Excel फ़ाइल बनाता है — SEO टीम का मैन्युअल काम लगभग 80% कम।",
          },
        },
        {
          name: "Competitor Monitor",
          url: "https://competitor-wine.vercel.app/",
          image: "/images/projects/tools/ct-group.webp",
          tags: ["Competitor tracking", "Alerts", "Excel reports"],
          description: {
            en: "Watches 20 competitor websites (3,500+ pages) and flags new blogs and pages, price, content and image changes, internal-link changes, 404s and redirects, with desktop alerts.",
            hi: "20 कॉम्पिटिटर वेबसाइट्स (3,500+ पेज) पर नज़र रखता है और नए ब्लॉग व पेज, प्राइस, कंटेंट और इमेज बदलाव, इंटरनल लिंक बदलाव, 404 और रीडायरेक्ट पकड़ता है — डेस्कटॉप अलर्ट के साथ।",
          },
        },
      ],
    },
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export const featuredProjects = projects.filter((p) => p.featured).slice(0, 6);

/** Older work shown on the archive page (may be empty — the page then shows an empty state). */
export const archivedProjects = projects.filter((p) => p.archived);

/** Cover image of a project: details.cover, else the first screenshot, else the logo. */
export function projectCover(project: Project) {
  return project.details?.cover ?? project.details?.gallery[0] ?? project.logo;
}

/** The project after `slug` in the list (wraps around) — used for the "Next project" link. */
export function getNextProject(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0 || projects.length < 2) return undefined;
  return projects[(i + 1) % projects.length];
}
