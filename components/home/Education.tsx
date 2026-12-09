import { GraduationCap } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export type EducationItem = {
  degree: string;
  school: string;
  period: string;
  /** Extra line, e.g. "CGPA: 7.5 / 10". */
  detail?: string;
};

/** "Education" — same ledger rows as Experience: dates + school on the left, degree and details on the right. */
export function Education({
  eyebrow,
  title,
  description,
  items,
}: {
  eyebrow: string;
  title: string;
  description: string;
  items: EducationItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section id="education" className="scroll-mt-28 relative z-10 py-20 md:py-28">
      <div className="portfolio-container ">
        <Reveal>
          <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        </Reveal>

        <ol className="mt-10 md:mt-14 border-t border-border">
          {items.map((edu, i) => (
            <Reveal
              as="li"
              key={`${edu.school}-${edu.period}`}
              delay={0.06 * i}
              className="group grid grid-cols-1 md:grid-cols-[minmax(0,0.85fr)_minmax(0,2fr)] gap-5 md:gap-12 border-b border-border py-9 md:py-12"
            >
              <div className="flex flex-col gap-3">
                <span dir="ltr" className="font-mono text-xs uppercase tracking-[0.14em] text-muted rtl:text-end">
                  {edu.period}
                </span>
                <span className="inline-flex items-center gap-2.5 text-base md:text-lg font-semibold text-foreground">
                  <span className="w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center transition-colors duration-500 group-hover:bg-primary/20">
                    <GraduationCap size={17} aria-hidden="true" />
                  </span>
                  {edu.school}
                </span>
              </div>

              <div className="flex min-w-0 flex-col gap-4">
                <h3 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-foreground">{edu.degree}</h3>
                {edu.detail && (
                  <span className="w-fit rounded-full border border-border bg-card-bg-soft px-3 py-1 font-mono text-xs font-medium text-foreground/80">
                    {edu.detail}
                  </span>
                )}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
