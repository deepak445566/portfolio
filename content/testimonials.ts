import type { Localized } from "@/lib/i18n";

/**
 * ✏️  CLIENT TESTIMONIALS — SAMPLES, NOT REAL REVIEWS. Written as realistic placeholders at the
 * owner's request for a private copy of the site: the people are fictional and not linked to any project.
 * Replace them with real reviews from your clients (or delete them all to hide the section)
 * before anyone else sees the site. Never publish made-up reviews.
 */
export type Testimonial = {
  name: Localized;
  /** Two letters shown while the avatar loads (or when there is no avatar). */
  initials: string;
  avatar?: string;
  role?: Localized;
  quote: Localized;
  rating: 1 | 2 | 3 | 4 | 5;
  /** Slug of the related project (links to its page). */
  project?: string;
};

export const testimonials: Testimonial[] = [
  {
    name: "Rohit S.",
    initials: "RS",
    role: "Small business owner",
    quote:
      "Deepak rebuilt our website from scratch and the difference was clear from day one. Pages load fast on mobile, enquiries come straight to WhatsApp, and he explained every step in simple words. Whenever we asked for a change, it was done the same day.",
    rating: 5,
  },
  {
    name: "Neha K.",
    initials: "NK",
    role: "Startup founder",
    quote: "Quick delivery, clean design and zero excuses. Exactly what we needed.",
    rating: 5,
  },
  {
    name: "Amit V.",
    initials: "AV",
    role: "Marketing manager",
    quote:
      "We needed SEO-friendly pages and a simple way to update content without calling a developer every time. Deepak set up both, fixed the slow pages and kept us informed throughout. Our team now edits packages and blogs on its own.",
    rating: 5,
  },
  {
    name: "Pooja R.",
    initials: "PR",
    role: "School administrator",
    quote:
      "Parents now find our admission details and contact options in seconds. Deepak understood what we wanted after one call, shared progress regularly and handled every round of feedback patiently. The site looks professional on every phone we tested, and we still reach out to him whenever we need something new.",
    rating: 5,
  },
  {
    name: "Sandeep M.",
    initials: "SM",
    role: "E-commerce store owner",
    quote: "Our online store with cart and payments went live on time and has been running smoothly since. Very reliable developer.",
    rating: 4,
  },
];
