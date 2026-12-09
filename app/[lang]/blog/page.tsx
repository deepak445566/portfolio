import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BlogCard } from "@/components/blog/BlogCard";
import { BlogReveal } from "@/components/blog/BlogReveal";
import { blogCategories, blogTopics, bodyText, featuredPost, postBody, readingTime, sortedPosts } from "@/content/blog";
import { href, isLocale, locales, pad2, tr, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/messages";

/** Cards per page (the original shows 12 and paginates with ?page=). */
const PAGE_SIZE = 12;

type Filters = { q: string; category: string; topic: string; page: number };
const NO_FILTERS: Filters = { q: "", category: "", topic: "", page: 1 };

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getT(lang, "Blog");
  const title = t("indexTitle");
  const description = t("indexDescription");
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: href(lang, "/blog"),
      languages: Object.fromEntries(locales.map((l) => [l, href(l, "/blog")])),
    },
    openGraph: { title, description, url: href(lang, "/blog"), type: "website" },
  };
}

/** /en/blog?category=…&topic=…&q=…&page=… */
function blogHref(locale: Locale, filters: Partial<Filters>) {
  const sp = new URLSearchParams();
  if (filters.q) sp.set("q", filters.q);
  if (filters.category) sp.set("category", filters.category);
  if (filters.topic) sp.set("topic", filters.topic);
  if (filters.page && filters.page > 1) sp.set("page", String(filters.page));
  const qs = sp.toString();
  return href(locale, "/blog") + (qs ? `?${qs}` : "");
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/blog">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getT(lang, "Blog");
  const x = getT(lang, "BlogExtra");

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <SiteHeader locale={lang} />
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-32 md:px-8">
        <nav aria-label={x("breadcrumb")} className="blog-load mb-6 text-sm text-muted">
          <Link className="transition-colors hover:text-foreground" href={href(lang)}>
            {t("home")}
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span aria-current="page" className="font-semibold text-foreground">
            {t("title")}
          </span>
        </nav>

        <header className="blog-index-hero">
          <p className="portfolio-eyebrow blog-load">{t("eyebrow")}</p>
          <h1 className="portfolio-hero-title blog-load blog-delay-1 max-w-5xl text-foreground">{t("heading")}</h1>
          <p className="blog-index-lede blog-load blog-delay-2">{t("subheading")}</p>
          <ul aria-label={t("allPosts")} className="blog-index-meta blog-load blog-delay-3">
            <li>
              <span className="blog-index-meta-count">{pad2(sortedPosts.length)}</span>
              <span>{t("allPosts")}</span>
            </li>
            <li aria-hidden="true" className="blog-index-meta-sep">
              /
            </li>
            <li>
              <span className="blog-index-meta-count">{pad2(blogCategories.length)}</span>
              <span>{t("categories")}</span>
            </li>
            <li aria-hidden="true" className="blog-index-meta-sep">
              /
            </li>
            <li>
              <span className="blog-index-meta-count">{pad2(blogTopics.length)}</span>
              <span>{t("topics")}</span>
            </li>
          </ul>
        </header>

        {/* The listing depends on ?q / ?category / ?topic / ?page: the unfiltered list is the prerendered fallback. */}
        <Suspense fallback={<BlogListing locale={lang} filters={NO_FILTERS} />}>
          <BlogListingFromParams locale={lang} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function BlogListingFromParams({ locale, searchParams }: { locale: Locale; searchParams: PageProps<"/[lang]/blog">["searchParams"] }) {
  const sp = await searchParams;
  const page = Number.parseInt(first(sp.page), 10);
  return (
    <BlogListing
      locale={locale}
      filters={{
        q: first(sp.q).slice(0, 100),
        category: first(sp.category),
        topic: first(sp.topic),
        page: Number.isFinite(page) && page > 0 ? page : 1,
      }}
    />
  );
}

function BlogListing({ locale, filters }: { locale: Locale; filters: Filters }) {
  const t = getT(locale, "Blog");
  const x = getT(locale, "BlogExtra");
  const minRead = t("minRead");

  const q = filters.q.toLocaleLowerCase(locale);
  const matches = sortedPosts.filter((p) => {
    if (filters.category && p.category !== filters.category) return false;
    if (filters.topic && !p.tags.includes(filters.topic)) return false;
    if (!q) return true;
    const haystack = [tr(p.title, locale), tr(p.description, locale), p.category, ...p.tags, ...bodyText(postBody(p, locale))]
      .join(" ")
      .toLocaleLowerCase(locale);
    return haystack.includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const shown = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isFiltered = !!(filters.q || filters.category || filters.topic);
  const featured = !isFiltered && page === 1 ? featuredPost() : undefined;

  const listTitle = filters.q
    ? x("searchResults", { query: filters.q })
    : filters.category
      ? filters.category
      : filters.topic
        ? `#${filters.topic}`
        : t("allPosts");

  const chip = "inline-flex min-h-[44px] items-center rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors";
  const chipOn = "border-primary bg-primary text-primary-foreground";
  const chipOff = "border-border bg-foreground/5 text-muted hover:text-foreground";
  const topicChip = "inline-flex min-h-[44px] items-center rounded-lg px-3 py-1.5 font-mono text-xs transition-colors";

  return (
    <>
      <Form key={filters.q} action={href(locale, "/blog")} className="blog-load mb-6 flex max-w-md gap-2" role="search">
        <label className="relative block flex-1">
          <span className="sr-only">{t("searchLabel")}</span>
          <input
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder={t("searchPlaceholder")}
            className="w-full min-h-[48px] rounded-full border border-border bg-card-bg px-5 py-3 text-sm text-foreground placeholder:text-muted-soft outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40"
          />
        </label>
        <button
          type="submit"
          className="min-h-[48px] shrink-0 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary-strong transition-colors"
        >
          {t("search")}
        </button>
      </Form>

      <div className="blog-load blog-delay-3 mb-10 flex flex-wrap gap-2" aria-label={t("categories")}>
        <Link aria-current={!filters.category ? "true" : undefined} className={`${chip} ${!filters.category ? chipOn : chipOff}`} href={href(locale, "/blog")}>
          {t("allPosts")} ({sortedPosts.length})
        </Link>
        {blogCategories.map((c) => {
          const on = filters.category === c.name;
          return (
            <Link
              key={c.name}
              aria-current={on ? "true" : undefined}
              className={`${chip} ${on ? chipOn : chipOff}`}
              href={blogHref(locale, { category: c.name })}
            >
              {c.name} ({c.count})
            </Link>
          );
        })}
      </div>

      {featured && (
        <section aria-label={t("featured")} className="blog-featured">
          <div className="blog-section-head blog-load">
            <h2 className="blog-section-title">{t("featured")}</h2>
          </div>
          <Link className="blog-spread blog-load blog-delay-1" aria-label={tr(featured.title, locale)} href={href(locale, `/blog/${featured.slug}`)}>
            <span className="blog-spread-body">
              <span className="blog-spread-eyebrow">
                {featured.category}
                <span aria-hidden="true">·</span>
                <span>
                  {readingTime(featured, locale)} {minRead}
                </span>
              </span>
              <span className="blog-spread-title">{tr(featured.title, locale)}</span>
              <span className="blog-spread-desc">{tr(featured.description, locale)}</span>
              <span className="blog-spread-tags">
                {featured.tags.map((tag) => (
                  <span key={tag} className="blog-spread-tag">
                    #{tag}
                  </span>
                ))}
              </span>
            </span>
            <span aria-hidden="true" className="blog-spread-arrow">
              <ArrowUpRight size={28} aria-hidden="true" />
            </span>
          </Link>
        </section>
      )}

      <section aria-label={t("allPosts")} className="blog-all">
        <div className="blog-section-head blog-load">
          <h2 className="blog-section-title">
            {listTitle} ({matches.length})
          </h2>
        </div>

        {shown.length ? (
          <div className="blog-index-grid">
            {shown.map((post, i) => (
              <BlogReveal key={post.slug} className="blog-card-slot" delay={Math.min(i, 3) * 75}>
                <BlogCard post={post} locale={locale} minRead={minRead} />
              </BlogReveal>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card-bg-soft px-6 py-16 text-center">
            <p className="text-lg font-bold text-foreground">{t("empty")}</p>
            <p className="mt-2 text-sm text-muted">{t("emptyHint")}</p>
            <Link
              href={href(locale, "/blog")}
              className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-strong"
            >
              {t("clearFilters")}
            </Link>
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label={x("pagination")} className="mt-10 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                aria-current={n === page ? "page" : undefined}
                aria-label={x("page", { page: n })}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border px-4 text-sm font-bold transition-colors ${
                  n === page ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted hover:text-foreground"
                }`}
                href={blogHref(locale, { ...filters, page: n })}
              >
                {n}
              </Link>
            ))}
          </nav>
        )}
      </section>

      <section aria-label={t("topics")} className="blog-topics">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-muted">{t("topics")}</h2>
        <div className="flex flex-wrap gap-2">
          {blogTopics.map((topic) => {
            const on = filters.topic === topic.name;
            return (
              <Link
                key={topic.name}
                aria-current={on ? "true" : undefined}
                className={`${topicChip} ${on ? "bg-primary text-primary-foreground" : "bg-foreground/5 text-muted hover:text-foreground"}`}
                href={on ? href(locale, "/blog") : blogHref(locale, { topic: topic.name })}
              >
                #{topic.name} ({topic.count})
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
