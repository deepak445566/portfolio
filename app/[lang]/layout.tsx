import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { JetBrains_Mono, Lilita_One, Noto_Sans_Devanagari, Space_Grotesk, Tajawal } from "next/font/google";
import "../globals.css";
import { dirOf, isLocale, localeMeta, locales, tr } from "@/lib/i18n";
import { getT } from "@/lib/messages";
import { site } from "@/content/site";
import { themeInitScript } from "@/lib/theme-script";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { GlobalWidgets } from "@/components/layout/GlobalWidgets";

const tajawal = Tajawal({
  weight: ["400", "500", "700", "800"],
  subsets: ["arabic", "latin"],
  variable: "--font-tajawal",
  display: "swap",
});
const spaceGrotesk = Space_Grotesk({
  weight: ["500", "600", "700"],
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-display-src",
  display: "swap",
});
const devanagari = Noto_Sans_Devanagari({
  weight: ["400", "500", "600", "700"],
  subsets: ["devanagari", "latin", "latin-ext"],
  variable: "--font-devanagari",
  display: "swap",
});
const lilita = Lilita_One({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-lilita",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  weight: ["500", "700"],
  subsets: ["latin", "latin-ext", "cyrillic", "greek", "vietnamese"],
  variable: "--font-mono",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d10" },
  ],
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "Metadata");
  const title = t("title");
  const description = t("description");
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${tr(site.name, lang)}` },
    description,
    authors: [{ name: tr(site.name, "en") }],
    keywords: site.seo.keywords,
    creator: tr(site.name, "en"),
    publisher: tr(site.name, "en"),
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}`])), "x-default": "/" },
    },
    openGraph: {
      title,
      description,
      url: `/${lang}`,
      siteName: `${tr(site.name, lang)} Portfolio`,
      locale: localeMeta[lang].ogLocale,
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, ...(site.twitter.handle ? { creator: site.twitter.handle } : {}) },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={`${tajawal.variable} ${spaceGrotesk.variable} ${devanagari.variable} ${lilita.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script id="theme-init" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased font-sans transition-colors duration-300 overflow-x-hidden">
        <MotionProvider>
          {children}
          <GlobalWidgets locale={lang} />
        </MotionProvider>
      </body>
    </html>
  );
}
