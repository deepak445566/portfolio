import { ArrowUpRight, Bot, Code, Gauge, Layers, MonitorSmartphone, Palette, PanelsTopLeft, Server } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { pad2 } from "@/lib/i18n";

/** One icon per service id (messages: ServicesSection.<id>.title / .desc). */
const ICONS = {
  webDevelopment: Code,
  webDesign: Palette,
  backend: Server,
  responsive: MonitorSmartphone,
  fullStack: Layers,
  frontend: PanelsTopLeft,
  seo: Gauge,
  aiAutomation: Bot,
};

export type Service = { id: keyof typeof ICONS; title: string; desc: string };

/** "What I Do" — sticky intro on the left, numbered ledger of services on the right. */
export function Services({
  eyebrow,
  title,
  contactLabel,
  contactHref,
  services,
}: {
  eyebrow: string;
  title: string;
  contactLabel: string;
  contactHref: string;
  services: Service[];
}) {
  return (
    <section id="services" className="services-section scroll-mt-28 relative z-10">
      <div className="portfolio-container ">
        <div className="services-layout">
          <div className="services-intro lg:sticky lg:top-28">
            <SectionHeading eyebrow={eyebrow} title={title} flush />
          </div>
          <div className="services-ledger" role="list">
            {services.map((s, i) => {
              const Icon = ICONS[s.id];
              return (
                <Reveal key={s.id} role="listitem" scale={0.99} delay={0.06 * i}>
                  <a href={contactHref} className="service-row group" aria-label={`${s.title} — ${contactLabel}`}>
                    <span className="service-numeral" aria-hidden="true">
                      {pad2(i + 1)}
                    </span>
                    <span className="service-body">
                      <span className="service-title-row">
                        <Icon size={18} className="service-icon" aria-hidden="true" />
                        <h3 className="service-title">{s.title}</h3>
                      </span>
                      <p className="service-desc">{s.desc}</p>
                    </span>
                    <ArrowUpRight size={18} className="service-arrow" aria-hidden="true" />
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
