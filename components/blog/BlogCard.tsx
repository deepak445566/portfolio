import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { readingTime, type BlogPost } from "@/content/blog";
import { href, localeMeta, tr, type Locale } from "@/lib/i18n";

/** Long date used across the blog: "October 27, 2026" (in the page language). */
export function formatPostDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(localeMeta[locale].dateLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** Grid card used on the blog index and in "Keep reading" (shows up to three topics). */
export function BlogCard({ post, locale, minRead }: { post: BlogPost; locale: Locale; minRead: string }) {
  return (
    <Link
      className="blog-card group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card-bg hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
      href={href(locale, `/blog/${post.slug}`)}
    >
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary">{post.category}</span>
          <span aria-hidden="true" className="blog-card-arrow ms-auto inline-flex text-muted">
            <ArrowUpRight size={16} aria-hidden="true" />
          </span>
        </div>
        <h2 className="mb-2 text-xl font-bold leading-snug text-foreground transition-colors group-hover:text-primary">{tr(post.title, locale)}</h2>
        <p className="mb-4 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{tr(post.description, locale)}</p>
        <div className="flex flex-wrap gap-1.5">
          {post.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-md bg-foreground/5 px-2 py-0.5 font-mono text-[11px] text-muted">
              #{tag}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-border pt-4 text-xs text-muted">
          <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
          <span aria-hidden="true">·</span>
          <span>
            {readingTime(post, locale)} {minRead}
          </span>
        </div>
      </div>
    </Link>
  );
}
