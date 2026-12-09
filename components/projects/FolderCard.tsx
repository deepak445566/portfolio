import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { href, pad2, tr, type Locale } from "@/lib/i18n";
import { icons } from "@/components/ui/icons";
import type { Project } from "@/content/projects";

/** The folder-style project card ("fcard") used on the home page and the projects page. */
export function FolderCard({
  project,
  index,
  locale,
  headingLevel = "h3",
}: {
  project: Project;
  /** 0-based position, shown as 01, 02 … on the folder tab. */
  index: number;
  locale: Locale;
  headingLevel?: "h2" | "h3";
}) {
  const Icon = icons[project.categoryIcon];
  const Heading = headingLevel;
  const title = tr(project.title, locale);
  const sites = project.details?.sites ?? [];
  const c = project.colors;
  const style = {
    "--fcard-sky-a": c.skyA,
    "--fcard-sky-b": c.skyB,
    "--fcard-sky-c": c.skyC,
    "--fcard-accent": c.accent,
    "--fcard-bezel-dark": c.bezelDark,
    "--fcard-bezel-light": c.bezelLight,
  } as CSSProperties;

  return (
    <Link aria-label={title} className="fcard" style={style} href={href(locale, `/projects/${project.slug}`)}>
      <div className="fcard-viewport">
        <div className="fcard-backdrop" aria-hidden="true" />
        <div className="fcard-logo-stage" aria-hidden="true">
          {sites.length > 0 ? (
            /* Folder of websites: the first screenshots fan out of the folder instead of a logo. */
            <div className="fcard-logo-wrap" style={{ width: 236 }}>
              {sites.slice(0, 3).map((site, i, arr) => {
                const offset = i - (arr.length - 1) / 2;
                return (
                  <span
                    key={site.name}
                    className="absolute top-1/2 left-1/2 block w-[150px] aspect-[16/10] overflow-hidden rounded-lg border border-white/25 bg-white shadow-xl"
                    style={{
                      transform: `translate(-50%, -50%) translateX(${offset * 46}px) translateY(${Math.abs(offset) * 6}px) rotate(${offset * 9}deg)`,
                      zIndex: offset === 0 ? 3 : 2,
                    }}
                  >
                    <Image alt="" fill sizes="150px" className="object-cover object-top" src={site.image} />
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="fcard-logo-wrap">
              <Image alt="" fill sizes="160px" className="fcard-logo-img" src={project.logo} />
            </div>
          )}
        </div>
        <div className="fcard-flap">
          <div className="fcard-tab-row">
            <div className="fcard-tab">
              <span className="fcard-num" aria-hidden="true">
                {pad2(index + 1)}
              </span>
            </div>
            <svg className="fcard-curve" viewBox="0 0 56 44" width="56" height="44" aria-hidden="true">
              <path d="M0 0 C22 0 30 44 56 44 L0 44 Z" fill="currentColor" />
            </svg>
            <div className="fcard-tab-gap" aria-hidden="true" />
          </div>
          <div className="fcard-surface">
            <span className="fcard-arrow" aria-hidden="true">
              <ArrowUpRight size={20} className="rtl:-scale-x-100" aria-hidden="true" />
            </span>
            <div className="fcard-copy">
              <div className="fcard-meta">
                <span className="fcard-cat">
                  <Icon size={12} aria-hidden="true" />
                  <span>{tr(project.category, locale)}</span>
                </span>
                <span className="fcard-year">{project.year}</span>
              </div>
              <Heading className="fcard-title">{title}</Heading>
              <p className="fcard-desc">{tr(project.description, locale)}</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
