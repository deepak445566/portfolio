import { Briefcase } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export type ExperienceItem = {
  role: string;
  company: string;
  period: string;
  current: boolean;
  stack: string[];
  highlights: string[];
};

/** "Experience" — one ledger row per job: dates + company on the left, role, results and stack on the right. */
export function Experience({
  eyebrow,
  title,
  description,
  currentLabel,
  items,
}: {
  eyebrow: string;
  title: string;
  description: string;
  currentLabel: string;
  items: ExperienceItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section id="experience" className="scroll-mt-28 relative z-10 py-20 md:py-28">
      <div className="portfolio-container ">
        <Reveal>
          <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        </Reveal>

        <ol className="mt-10 md:mt-14 border-t border-border">
          {items.map((job, i) => (
            <Reveal
              as="li"
              key={`${job.company}-${job.period}`}
              delay={0.06 * i}
              className="group grid grid-cols-1 md:grid-cols-[minmax(0,0.85fr)_minmax(0,2fr)] gap-5 md:gap-12 border-b border-border py-9 md:py-12"
            >
              <div className="flex flex-col gap-3">
                <span dir="ltr" className="font-mono text-xs uppercase tracking-[0.14em] text-muted rtl:text-end">
                  {job.period}
                </span>
                <span className="inline-flex items-center gap-2.5 text-base md:text-lg font-semibold text-foreground">
                  <span className="w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center transition-colors duration-500 group-hover:bg-primary/20">
                    <Briefcase size={17} aria-hidden="true" />
                  </span>
                  {job.company}
                </span>
                {job.current && (
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card-bg-soft px-3 py-1 text-xs font-medium text-foreground">
                    <span className="availability-inline">
                      <span aria-hidden="true" data-status="available" className="availability-dot" />
                    </span>
                    {currentLabel}
                  </span>
                )}
              </div>

              <div className="flex min-w-0 flex-col gap-5">
                <h3 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-foreground">{job.role}</h3>
                <ul className="flex flex-col gap-3 text-sm md:text-[0.95rem] leading-relaxed text-muted">
                  {job.highlights.map((h) => (
                    <li key={h} className="relative ps-5">
                      <span aria-hidden="true" className="absolute start-0 top-[0.7em] h-px w-2.5 bg-primary" />
                      {h}
                    </li>
                  ))}
                </ul>
                {job.stack.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
                    {job.stack.map((t) => (
                      <li
                        key={t}
                        className="rounded-full border border-border bg-card-bg-soft px-3 py-1 font-mono text-[11px] font-medium text-foreground/80"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
