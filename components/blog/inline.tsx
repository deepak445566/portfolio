import Link from "next/link";
import type { ReactNode } from "react";

/** **bold**, `code`, [text](url) and *italic* — the inline syntax used in content/blog.ts. */
const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*\*)/g;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

/** Internal links (/…, #…) use next/link; others open in a new tab. */
export function renderInline(text: string, keyPrefix = ""): ReactNode[] {
  return text.split(TOKEN).map((part, i) => {
    const key = `${keyPrefix}${i}`;
    if (!part) return null;
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{renderInline(part.slice(2, -2), `${key}-`)}</strong>;
    }
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={key} className="blog-code-inline">
          {part.slice(1, -1)}
        </code>
      );
    }
    const link = LINK.exec(part);
    if (link) {
      const [, label, url] = link;
      if (url.startsWith("/") || url.startsWith("#")) {
        return (
          <Link key={key} href={url} className="blog-link">
            {renderInline(label, `${key}-`)}
          </Link>
        );
      }
      return (
        <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="blog-link">
          {renderInline(label, `${key}-`)}
        </a>
      );
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
      return <em key={key}>{renderInline(part.slice(1, -1), `${key}-`)}</em>;
    }
    return part;
  });
}
