import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, LayoutTemplate, TextAlignStart, type LucideIcon } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { href, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/messages";
import { CvPrintButton } from "./CvPrintButton";

export type CvVersion = "modern" | "normal" | "ats";

/** The three CV layouts, in the order of the selector cards and the toolbar. */
export const cvVersions: { key: CvVersion; icon: LucideIcon; tone: string }[] = [
  { key: "modern", icon: LayoutTemplate, tone: "ember" },
  { key: "normal", icon: FileText, tone: "ink" },
  { key: "ats", icon: TextAlignStart, tone: "paper" },
];

/**
 * Page frame shared by /cv and the three CV layouts:
 * header (hidden when printing) + centred main + (on a CV) the floating toolbar.
 */
export function CvShell({
  locale,
  active,
  fileName,
  children,
}: {
  locale: Locale;
  /** The CV being shown; leave out on the version selector (no toolbar there). */
  active?: CvVersion;
  /** File name suggested when saving the PDF. */
  fileName?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="cv-root min-h-screen bg-background text-foreground font-sans transition-colors duration-300 relative print:bg-white print:text-black"
      dir="ltr"
    >
      <div className="print:hidden">
        <SiteHeader locale={locale} />
      </div>
      <main className="cv-main pt-28 md:pt-32 pb-40 px-4 flex flex-col items-center w-full print:p-0 print:block">{children}</main>
      {active && <CvToolbar locale={locale} active={active} fileName={fileName ?? ""} />}
    </div>
  );
}

function CvToolbar({ locale, active, fileName }: { locale: Locale; active: CvVersion; fileName: string }) {
  const t = getT(locale, "CV");
  return (
    <div className="cv-toolbar print:hidden fixed bottom-5 inset-x-0 z-50 flex justify-center px-4">
      <div
        role="toolbar"
        aria-label={t("versions")}
        className="cv-toolbar-dock cv-load flex items-center gap-1.5 rounded-full border border-border bg-card-bg/90 backdrop-blur-xl shadow-xl px-2 py-2"
      >
        <Link aria-label={t("backToVersions")} className="cv-toolbar-btn" href={href(locale, "/cv")}>
          <ArrowLeft size={17} aria-hidden="true" />
        </Link>
        <span aria-hidden="true" className="cv-toolbar-sep" />
        {cvVersions.map(({ key, icon: Icon }) => {
          const label = t(`${key}Title`);
          const isActive = key === active;
          return (
            <Link
              key={key}
              aria-current={isActive ? "page" : undefined}
              aria-label={label}
              title={label}
              className={`cv-toolbar-btn${isActive ? " is-active" : ""}`}
              href={href(locale, `/cv/${key}`)}
            >
              <Icon size={17} aria-hidden="true" />
            </Link>
          );
        })}
        <span aria-hidden="true" className="cv-toolbar-sep" />
        <CvPrintButton label={t("print")} fileName={fileName} />
      </div>
    </div>
  );
}
