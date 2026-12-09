import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ArticleListen } from "@/components/blog/ArticleListen";
import { BlogBody } from "@/components/blog/BlogBody";
import { BlogCard, formatPostDate } from "@/components/blog/BlogCard";
import { BlogReveal } from "@/components/blog/BlogReveal";
import { BlogToc } from "@/components/blog/BlogToc";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { ShareButtons } from "@/components/blog/ShareRow";
import { bodyText, getPost, postBody, postHeadings, postLocales, posts, readingTime, relatedPosts } from "@/content/blog";
import { site } from "@/content/site";
import { dirOf, href, isLocale, localeMeta, tr, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/messages";

export function generateStaticParams() {
  // Runs once per language from app/[lang]/layout.tsx.
  return posts.map((p) => ({ slug: p.slug }));
}

function postUrl(locale: Locale, slug: string) {
  return new URL(href(locale, `/blog/${slug}`), site.url).toString();
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const post = getPost(slug);
  if (!post) return {};
  const title = tr(post.title, lang);
  const description = tr(post.description, lang);
  return {
    title: { absolute: title },
    description,
    keywords: post.tags,
    authors: [{ name: tr(site.name, lang) }],
    alternates: {
      canonical: href(lang, `/blog/${slug}`),
      languages: Object.fromEntries(postLocales(post).map((l) => [l, href(l, `/blog/${slug}`)])),
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: href(lang, `/blog/${slug}`),
      locale: localeMeta[lang].ogLocale,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [tr(site.name, lang)],
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** Sentences of the post, grouped into chunks the speech synthesiser reads reliably. */
function speechSegments(parts: string[]) {
  const out: string[] = [];
  for (const part of parts) {
    const sentences = part.match(/[^.!?。؟।]+[.!?。؟।]*\s*/g) ?? [part];
    let chunk = "";
    for (const s of sentences) {
      if ((chunk + s).length > 220 && chunk) {
        out.push(chunk.trim());
        chunk = "";
      }
      chunk += s;
    }
    if (chunk.trim()) out.push(chunk.trim());
  }
  return out;
}

export default async function Page({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const post = getPost(slug);
  if (!post) notFound();

  const t = getT(lang, "Blog");
  const x = getT(lang, "BlogExtra");
  const title = tr(post.title, lang);
  const description = tr(post.description, lang);
  const blocks = postBody(post, lang);
  const { ids, toc } = postHeadings(blocks);
  const author = tr(site.name, lang);
  const minutes = readingTime(post, lang);
  const related = relatedPosts(post);
  const url = postUrl(lang, post.slug);
  const available = postLocales(post);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: localeMeta[lang].dateLocale,
    keywords: post.tags.join(", "),
    author: { "@type": "Person", name: author, url: site.url },
    mainEntityOfPage: url,
    url,
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <ReadingProgress />
      <SiteHeader locale={lang} />
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-32 md:px-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <nav aria-label={x("breadcrumb")} className="blog-load mb-8 text-sm text-muted">
          <Link className="transition-colors hover:text-foreground" href={href(lang)}>
            {t("home")}
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <Link className="transition-colors hover:text-foreground" href={href(lang, "/blog")}>
            {t("title")}
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span aria-current="page" className="font-semibold text-foreground">
            {title}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
          <article className="blog-measure min-w-0">
            <header>
              <div className="blog-load mb-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{post.category}</span>
                {post.tags.map((tag) => (
                  <span key={tag} className="rounded-md bg-foreground/5 px-2 py-0.5 font-mono text-[11px] text-muted">
                    #{tag}
                  </span>
                ))}
              </div>
              <h1 className="blog-article-h1 blog-load blog-delay-1">{title}</h1>
              <p className="blog-article-lede blog-load blog-delay-2">{description}</p>
              <div className="blog-byline blog-load blog-delay-3">
                <span aria-hidden="true" className="blog-avatar">
                  {Array.from(author)[0]?.toUpperCase()}
                </span>
                <span className="blog-byline-name">{author}</span>
                <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time>
                <span aria-hidden="true">·</span>
                <span>
                  {minutes} {t("minRead")}
                </span>
                {post.updated && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t("updated")}: {post.updated}
                    </span>
                  </>
                )}
              </div>
              <ArticleListen
                segments={speechSegments([title, ...bodyText(blocks)])}
                lang={localeMeta[lang].dateLocale}
                labels={{
                  heading: x("listenHeading"),
                  region: x("listenLabel", { title }),
                  play: x("play"),
                  pause: x("pause"),
                  resume: x("resume"),
                  stop: x("stop"),
                  speed: x("speed"),
                  progress: x("listeningProgress"),
                  unsupported: x("listenUnsupported"),
                }}
              />
            </header>

            <div className="blog-dropcap mt-8">
              <BlogBody blocks={blocks} ids={ids} />
            </div>

            <div className="blog-share-row mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <ShareButtons
                url={url}
                title={title}
                labels={{
                  share: t("share"),
                  x: x("shareOn", { network: "X" }),
                  facebook: x("shareOn", { network: "Facebook" }),
                  linkedin: x("shareOn", { network: "LinkedIn" }),
                  copy: t("copyLink"),
                  copied: t("copied"),
                }}
              />
              <div className="flex items-center gap-2 text-sm">
                <span className="text-xs font-bold uppercase tracking-widest text-muted">{t("readIn")}</span>
                {available.map((l) => (
                  <Link
                    key={l}
                    hrefLang={l}
                    className={`rounded-full px-3 py-1 font-bold transition-colors ${
                      l === lang ? "bg-primary text-primary-foreground" : "border border-border text-muted hover:text-foreground"
                    }`}
                    href={href(l, `/blog/${post.slug}`)}
                  >
                    {localeMeta[l].code}
                  </Link>
                ))}
              </div>
            </div>

            <nav aria-label={t("backToBlog")} className="mt-8">
              <Link className="blog-back-link inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={href(lang, "/blog")}>
                {dirOf(lang) === "rtl" ? "→" : "←"} {t("backToBlog")}
              </Link>
            </nav>
          </article>

          {toc.length > 0 && (
            <aside className="blog-toc-aside hidden lg:block">
              <BlogToc items={toc} title={t("onThisPage")} />
            </aside>
          )}
        </div>

        {related.length > 0 && (
          <section aria-label={t("related")} className="blog-related mt-16 border-t border-border pt-10">
            <div className="blog-section-head">
              <h2 className="blog-section-title">{t("related")}</h2>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((p, i) => (
                <BlogReveal key={p.slug} delay={i * 75}>
                  <BlogCard post={p} locale={lang} minRead={t("minRead")} />
                </BlogReveal>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
