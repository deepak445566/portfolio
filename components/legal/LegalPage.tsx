import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import type { Locale } from "@/lib/i18n";
import { LegalBar, LegalCard, LegalReveal } from "./LegalMotion";

/** Accent colours used by the numbered badges, bullets and callouts. Full class names so Tailwind sees them. */
export type LegalTone = "primary" | "success" | "warning" | "danger";

const tones: Record<LegalTone, { badge: string; badgeText: string; dot: string; callout: string }> = {
  primary: {
    badge: "bg-primary/20 flex items-center justify-center border border-primary/30",
    badgeText: "text-primary",
    dot: "bg-primary",
    callout: "border-primary/30 bg-primary/5",
  },
  success: {
    badge: "bg-success/20 flex items-center justify-center border border-success/30",
    badgeText: "text-success",
    dot: "bg-success",
    callout: "border-success/30 bg-success/5",
  },
  warning: {
    badge: "bg-warning/20 flex items-center justify-center border border-warning/30",
    badgeText: "text-warning",
    dot: "bg-warning",
    callout: "border-warning/30 bg-warning/5",
  },
  danger: {
    badge: "bg-danger/20 flex items-center justify-center border border-danger/30",
    badgeText: "text-danger",
    dot: "bg-danger",
    callout: "border-danger/30 bg-danger/5",
  },
};

const noise =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")";

/** Page frame for /privacy and /cookie-policy: blurred blobs, frosted card, icon + title header, intro. */
export function LegalPage({
  locale,
  icon: Icon,
  badge,
  title,
  lastUpdated,
  intro,
  children,
}: {
  locale: Locale;
  icon: LucideIcon;
  badge: string;
  title: string;
  lastUpdated: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 selection:text-primary-200 transition-colors duration-300 relative overflow-hidden">
      <SiteHeader locale={locale} />
      <div className="absolute top-1/4 left-1/4 w-[min(500px,130vw)] h-[min(500px,130vw)] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[min(500px,130vw)] h-[min(500px,130vw)] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <main className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative z-10">
        <LegalCard className="bg-card-bg-soft backdrop-blur-xl border border-border shadow-2xl rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: noise }} />
          <LegalReveal as="div" className="flex flex-col items-center text-center mb-12">
            <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary mb-5 shadow-[0_0_30px_rgba(99,102,241,0.25)]">
              <Icon size={28} aria-hidden="true" />
            </div>
            <span className="text-xs uppercase tracking-widest font-bold text-primary/80 mb-3 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
              {badge}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">{title}</h1>
            <LegalBar />
            <p className="text-sm text-muted font-medium px-4 py-1.5 rounded-full bg-foreground/5 border border-border inline-block">
              {lastUpdated}
            </p>
          </LegalReveal>
          <LegalReveal className="prose prose-invert max-w-none bg-foreground/5 border border-border p-6 rounded-2xl hover:bg-foreground/10 transition-colors duration-300 mb-12">
            <p className="text-lg leading-relaxed text-foreground font-medium m-0">{intro}</p>
          </LegalReveal>
          <div className="space-y-8 relative z-10">{children}</div>
        </LegalCard>
      </main>
    </div>
  );
}

/** Numbered section: "01  Title" + indented body. */
export function LegalSection({
  index,
  title,
  tone = "primary",
  children,
}: {
  index: string;
  title: string;
  tone?: LegalTone;
  children: ReactNode;
}) {
  const c = tones[tone];
  return (
    <LegalReveal className="relative p-4 md:p-5 -mx-4 rounded-2xl hover:bg-foreground/5 transition-colors duration-300">
      <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-3">
        <span className={`w-10 h-10 rounded-xl ${c.badge} shrink-0`}>
          <span className={`${c.badgeText} text-sm font-bold`}>{index}</span>
        </span>
        {title}
      </h2>
      <div className="leading-relaxed text-muted pl-0 md:pl-14 space-y-3">{children}</div>
    </LegalReveal>
  );
}

/** Bullet list with coloured dots. */
export function LegalList({ items, tone = "primary" }: { items: string[]; tone?: LegalTone }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          <span className={`mt-2 w-1.5 h-1.5 rounded-full ${tones[tone].dot} shrink-0`} />
          <span className="text-muted leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Highlighted note with a coloured start border. */
export function LegalCallout({ tone, children }: { tone: LegalTone; children: ReactNode }) {
  return (
    <div className={`border-s-4 ${tones[tone].callout} rounded-e-xl p-4 text-foreground/90 text-sm md:text-base`}>{children}</div>
  );
}

/** Closing "Contact" panel. `text` contains an {email} placeholder that becomes a mailto link. */
export function LegalContact({ title, text, email }: { title: string; text: string; email: string }) {
  const [before, after = ""] = text.split("{email}");
  return (
    <LegalReveal className="bg-gradient-to-br from-foreground/10 to-transparent border border-border-strong rounded-2xl p-6 md:p-8 mt-12 shadow-xl relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
      <h2 className="text-2xl font-bold text-foreground mb-4 relative z-10">{title}</h2>
      <p className="leading-relaxed text-foreground relative z-10">
        {before}
        <a
          href={`mailto:${email}`}
          className="text-primary hover:text-primary/80 underline underline-offset-4 transition-colors font-semibold mx-1"
        >
          {email}
        </a>
        {after}
      </p>
    </LegalReveal>
  );
}
