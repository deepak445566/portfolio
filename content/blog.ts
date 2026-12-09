import { locales, tr, type Locale, type Localized } from "@/lib/i18n";

/**
 * ✏️  YOUR BLOG POSTS — sample entries, replace with your own.
 *
 * Each post has a `body`: a list of blocks rendered with the original site's `blog-*` classes.
 * Text inside blocks understands a tiny inline syntax:
 *   **bold**   *italic*   `inline code`   [link text](https://example.com)
 *
 * Block types:
 *   { type: "h2", text }               section heading (listed in "On this page"; id is generated from the text)
 *   { type: "h3", text }               sub-heading
 *   { type: "p", text }                paragraph
 *   { type: "ul" | "ol", items }       bullet / numbered list
 *   { type: "quote", text }            highlighted quote
 *   { type: "code", code, language? } code block (shown left-to-right in every language)
 *   { type: "table", head, rows }      table
 *   { type: "image", src, alt, width, height }
 *   { type: "faq", items: [{ question, answer }] }
 *
 * Translations: `title`, `description` and `body` accept `{ en: …, hi: … }`.
 * English is used for any language you leave out; the "Read in" links list the languages a body exists in.
 */

export type BlogBlock =
  | { type: "h1"; text: string }
  | { type: "h2"; text: string; id?: string }
  | { type: "h3"; text: string; id?: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "code"; code: string; language?: string }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "image"; src: string; alt: string; width: number; height: number }
  | { type: "faq"; items: { question: string; answer: string }[] };

export type BlogPost = {
  /** URL segment: /blog/<slug>. */
  slug: string;
  title: Localized;
  /** One or two sentences: used on cards, as the article lede and as the meta description. */
  description: Localized;
  /** Main category (the coloured pill, and the ?category= filter). */
  category: string;
  /** Topics (the #tags, and the ?topic= filter). */
  tags: string[];
  /** ISO date, e.g. "2026-11-20". */
  date: string;
  /** Optional ISO date of the last update. */
  updated?: string;
  /** Shown in the big "Featured" spread on the blog index (the newest featured post wins). */
  featured?: boolean;
  /** Minutes. Calculated from the body when left out. */
  readingTime?: number;
  body: Localized<BlogBlock[]>;
};

export const posts: BlogPost[] = [
  {
    slug: "getting-started-with-nextjs-app-router",
    title: "Getting Started with the Next.js App Router",
    description:
      "A friendly tour of the App Router: file-based routes, layouts, server components, loading states, and the small habits that keep a new project tidy.",
    category: "Next.js",
    tags: ["Next.js", "App Router", "React"],
    date: "2026-11-24",
    updated: "2026-11-28",
    featured: true,
    body: [
      { type: "h2", text: "Summary" },
      {
        type: "p",
        text: "The App Router organises a Next.js project around folders. Every folder inside `app/` is a route segment, and special files such as `page.tsx` and `layout.tsx` decide what renders for that segment.",
      },
      {
        type: "p",
        text: "This post walks through the pieces you meet on day one and a few conventions that make the structure easier to grow.",
      },
      { type: "h2", text: "Routes are folders" },
      {
        type: "p",
        text: "A route becomes public as soon as its folder contains a `page.tsx` file. Folders without a page are still useful: they can hold components, tests, or styles that live next to the route that uses them.",
      },
      {
        type: "code",
        language: "text",
        code: "app/\n  layout.tsx        // shared shell for every page\n  page.tsx          // the home page: /\n  blog/\n    page.tsx        // /blog\n    [slug]/\n      page.tsx      // /blog/any-post-slug",
      },
      { type: "h2", text: "Layouts wrap pages" },
      {
        type: "p",
        text: "A layout receives the page below it as `children` and stays mounted while visitors move between sibling routes. That makes it the right place for navigation, fonts, and providers.",
      },
      {
        type: "code",
        language: "tsx",
        code: 'export default function Layout({ children }: { children: React.ReactNode }) {\n  return (\n    <div className="shell">\n      <nav>…</nav>\n      <main>{children}</main>\n    </div>\n  );\n}',
      },
      { type: "h2", text: "Server components by default" },
      {
        type: "p",
        text: "Components in the `app/` folder run on the server unless the file starts with `\"use client\"`. Keep data loading and heavy logic on the server, and move only the interactive parts, such as a menu toggle or a form, into small client components.",
      },
      {
        type: "ul",
        items: [
          "**Server components** can read files, query a database, and keep secrets out of the browser bundle.",
          "**Client components** can use state, effects, and browser APIs.",
          "Pass plain data from server to client components through props.",
        ],
      },
      { type: "h2", text: "Habits worth keeping" },
      {
        type: "ol",
        items: [
          "Give every route a `loading.tsx` or a `<Suspense>` boundary around slow data.",
          "Co-locate small components with the route that uses them.",
          "Use `generateMetadata` for titles and descriptions instead of editing the document head by hand.",
        ],
      },
      {
        type: "quote",
        text: "Start with server components and add interactivity only where a person actually clicks, types, or drags.",
      },
      { type: "h2", text: "Further reading" },
      {
        type: "ul",
        items: [
          "[Next.js documentation](https://nextjs.org/docs)",
          "[React documentation](https://react.dev)",
        ],
      },
    ],
  },
  {
    slug: "designing-accessible-forms",
    title: "Designing Accessible Forms That Everyone Can Use",
    description:
      "Labels, hints, error messages, and focus order: a short checklist for forms that work with a keyboard, a screen reader, and a busy thumb.",
    category: "Accessibility",
    tags: ["Accessibility", "Forms", "UX"],
    date: "2026-11-10",
    body: [
      { type: "h2", text: "Summary" },
      {
        type: "p",
        text: "Forms are where a website asks people for effort. A few structural choices make that effort smaller for everyone, including people who navigate with a keyboard or listen to the page with a screen reader.",
      },
      { type: "h2", text: "Every field needs a real label" },
      {
        type: "p",
        text: "Placeholder text disappears as soon as someone starts typing, so it cannot replace a label. Connect each `<label>` to its input with matching `for` and `id` attributes, or wrap the input inside the label.",
      },
      {
        type: "code",
        language: "html",
        code: '<label for="email">Email address</label>\n<input id="email" name="email" type="email" autocomplete="email" />',
      },
      { type: "h2", text: "Explain errors next to the field" },
      {
        type: "p",
        text: "When validation fails, say what went wrong and how to fix it, right below the field. Link the message to the input with `aria-describedby` so assistive technology reads it together with the label.",
      },
      {
        type: "table",
        head: ["Instead of", "Try"],
        rows: [
          ["Invalid input", "Enter an email address like name@example.com"],
          ["Required", "Add your name so we know how to greet you"],
          ["Error 422", "This username is taken. Try adding a number."],
        ],
      },
      { type: "h2", text: "Keep focus predictable" },
      {
        type: "ul",
        items: [
          "Follow the visual order in the DOM so the Tab key moves top to bottom.",
          "Never remove the focus outline without providing a clearer one.",
          "After a failed submit, move focus to the first field with an error.",
        ],
      },
      { type: "h2", text: "Frequently asked questions" },
      {
        type: "faq",
        items: [
          {
            question: "Should I disable the submit button until the form is valid?",
            answer:
              "Usually not. A disabled button gives no hint about what is missing. Let people submit, then point them to the fields that need attention.",
          },
          {
            question: "Are asterisks enough to mark required fields?",
            answer:
              "Add a short note at the top of the form that explains the asterisk, or write “required” in the label itself.",
          },
        ],
      },
    ],
  },
  {
    slug: "typescript-utility-types",
    title: "Five TypeScript Utility Types Worth Knowing",
    description:
      "Partial, Pick, Omit, Record, and ReturnType cover a surprising amount of everyday typing work. Here is when each one earns its place.",
    category: "TypeScript",
    tags: ["TypeScript", "Types"],
    date: "2026-10-29",
    body: [
      { type: "h2", text: "Summary" },
      {
        type: "p",
        text: "Utility types transform an existing type into a new one, so you describe a shape once and derive the variations you need from it.",
      },
      { type: "h2", text: "Partial and Pick" },
      {
        type: "p",
        text: "`Partial<T>` makes every property optional, which suits update payloads. `Pick<T, K>` keeps only the keys you list, which suits small view models.",
      },
      {
        type: "code",
        language: "ts",
        code: "type User = { id: string; name: string; email: string };\n\ntype UserUpdate = Partial<User>;\ntype UserPreview = Pick<User, \"id\" | \"name\">;",
      },
      { type: "h2", text: "Omit and Record" },
      {
        type: "p",
        text: "`Omit<T, K>` is the opposite of `Pick`. `Record<K, V>` describes an object whose keys come from a known set, such as a lookup table of labels.",
      },
      {
        type: "code",
        language: "ts",
        code: "type NewUser = Omit<User, \"id\">;\n\ntype Status = \"draft\" | \"published\";\nconst statusLabel: Record<Status, string> = {\n  draft: \"Draft\",\n  published: \"Published\",\n};",
      },
      { type: "h2", text: "ReturnType" },
      {
        type: "p",
        text: "`ReturnType<typeof fn>` reads the return type of a function, so a helper and the code that consumes it can never drift apart.",
      },
      {
        type: "quote",
        text: "If you find yourself copying a type and editing one field, there is probably a utility type that does it for you.",
      },
    ],
  },
  {
    slug: "css-container-queries-in-practice",
    title: "CSS Container Queries in Practice",
    description:
      "Media queries look at the viewport; container queries look at the box a component lives in. A practical introduction with a reusable card example.",
    category: "CSS",
    tags: ["CSS", "Responsive Design"],
    date: "2026-10-15",
    body: [
      { type: "h2", text: "Summary" },
      {
        type: "p",
        text: "A card might sit in a wide main column on one page and a narrow sidebar on another. Container queries let the card adapt to the space it actually has, without knowing where it was placed.",
      },
      { type: "h2", text: "Declare a container" },
      {
        type: "code",
        language: "css",
        code: ".card-slot {\n  container-type: inline-size;\n}\n\n@container (min-width: 28rem) {\n  .card {\n    display: grid;\n    grid-template-columns: 8rem 1fr;\n  }\n}",
      },
      {
        type: "p",
        text: "The parent opts in with `container-type`, and the rules inside `@container` apply when that parent is wide enough.",
      },
      { type: "h2", text: "When to reach for them" },
      {
        type: "ul",
        items: [
          "Reusable components that appear in layouts of different widths.",
          "Dashboards where panels can be resized or rearranged.",
          "Design systems that should not depend on page-level breakpoints.",
        ],
      },
      { type: "h2", text: "Browser support" },
      {
        type: "p",
        text: "Size container queries work in all current evergreen browsers. Keep a sensible single-column default so older browsers still get a readable layout.",
      },
    ],
  },
  {
    slug: "react-server-components-mental-model",
    title: "A Mental Model for React Server Components",
    description:
      "Think of server components as the part of the tree that is rendered once and sent as a description, and client components as the islands that stay alive in the browser.",
    category: "React",
    tags: ["React", "Server Components"],
    date: "2026-09-30",
    body: [
      { type: "h2", text: "Summary" },
      {
        type: "p",
        text: "Server components render ahead of time and send their result to the browser. Client components ship their JavaScript and keep running after the page loads. Most confusion disappears once you decide which side owns each piece of work.",
      },
      { type: "h2", text: "Two kinds of components" },
      {
        type: "table",
        head: ["", "Server component", "Client component"],
        rows: [
          ["Runs", "On the server", "In the browser (and once on the server for HTML)"],
          ["State and effects", "No", "Yes"],
          ["Ships JavaScript", "No", "Yes"],
          ["Good for", "Data, layout, content", "Interaction"],
        ],
      },
      { type: "h2", text: "Passing data across the boundary" },
      {
        type: "p",
        text: "Props that cross from a server component to a client component must be serialisable: strings, numbers, arrays, plain objects. Functions and class instances stay on the server.",
      },
      {
        type: "code",
        language: "tsx",
        code: '// page.tsx (server)\nimport { LikeButton } from "./like-button";\n\nexport default async function Page() {\n  const post = await getPost();\n  return <LikeButton postId={post.id} initialCount={post.likes} />;\n}',
      },
      { type: "h2", text: "A rule of thumb" },
      {
        type: "p",
        text: "Push the `\"use client\"` line as far down the tree as you can. The smaller the client island, the less JavaScript visitors download.",
      },
    ],
  },
  {
    slug: "improving-core-web-vitals",
    title: "A Practical Checklist for Better Core Web Vitals",
    description:
      "Loading, responsiveness, and visual stability: small, measurable changes that improve LCP, INP, and CLS on a typical content site.",
    category: "Performance",
    tags: ["Performance", "Core Web Vitals", "SEO"],
    date: "2026-09-12",
    body: [
      { type: "h2", text: "Summary" },
      {
        type: "p",
        text: "Core Web Vitals summarise how a page feels: how fast the main content appears, how quickly it reacts, and whether things jump around while loading.",
      },
      { type: "h2", text: "Largest Contentful Paint" },
      {
        type: "ul",
        items: [
          "Serve the hero image in a modern format and at the size it is displayed.",
          "Preload the font used by the main heading.",
          "Avoid hiding above-the-fold content behind client-side rendering.",
        ],
      },
      { type: "h2", text: "Interaction to Next Paint" },
      {
        type: "ul",
        items: [
          "Break long tasks into smaller pieces.",
          "Defer third-party scripts that are not needed for the first interaction.",
          "Keep event handlers light and move heavy work off the main thread.",
        ],
      },
      { type: "h2", text: "Cumulative Layout Shift" },
      {
        type: "p",
        text: "Reserve space for images, embeds, and banners with explicit `width` and `height` or an `aspect-ratio`. Layout shift is almost always caused by something arriving late into space that was not reserved for it.",
      },
      {
        type: "quote",
        text: "Measure first, change one thing, and measure again. Field data beats intuition.",
      },
    ],
  },
  {
    slug: "writing-useful-commit-messages",
    title: "Writing Commit Messages Your Team Will Thank You For",
    description:
      "A clear subject line, a short explanation of why, and a habit of small commits make project history something people actually read.",
    category: "Workflow",
    tags: ["Git", "Workflow", "Teamwork"],
    date: "2026-08-27",
    body: [
      { type: "h2", text: "Summary" },
      {
        type: "p",
        text: "A commit message is a note to a future reader, often yourself. The code shows what changed; the message should explain why.",
      },
      { type: "h2", text: "A simple structure" },
      {
        type: "code",
        language: "text",
        code: "Add retry to the newsletter signup request\n\nThe signup endpoint occasionally times out during deploys.\nRetry once after a short delay so visitors do not see an error\nfor a temporary problem.",
      },
      {
        type: "ol",
        items: [
          "A subject line of about 50 characters, written in the imperative mood.",
          "A blank line.",
          "A body that explains the reason for the change and any trade-offs.",
        ],
      },
      { type: "h2", text: "Small commits are easier to describe" },
      {
        type: "p",
        text: "If a message needs the word “and” several times, the commit probably does several things. Splitting it makes each change easier to review and to revert.",
      },
    ],
  },
  {
    slug: "internationalizing-a-nextjs-site",
    title: "Internationalizing a Small Next.js Site",
    description:
      "Locale segments, message files, right-to-left layouts, and formatted dates: the moving parts of a multilingual site, kept deliberately simple.",
    category: "Next.js",
    tags: ["Next.js", "Internationalization"],
    date: "2026-08-08",
    body: [
      { type: "h2", text: "Summary" },
      {
        type: "p",
        text: "A multilingual site needs four things: a way to pick the language from the URL, a place to keep translated text, layouts that work in both directions, and formatting that respects local conventions.",
      },
      { type: "h2", text: "Put the locale in the URL" },
      {
        type: "p",
        text: "A dynamic segment such as `app/[lang]/` gives every page a language-specific address that can be shared and indexed. A small proxy can redirect visitors without a locale to their preferred one.",
      },
      { type: "h2", text: "Keep messages in files" },
      {
        type: "code",
        language: "json",
        code: '{\n  "Blog": {\n    "title": "Blog",\n    "minRead": "min read"\n  }\n}',
      },
      { type: "h2", text: "Support right-to-left languages" },
      {
        type: "p",
        text: "Set `dir` on the `html` element and prefer logical CSS properties such as `margin-inline-start` over `margin-left`. Icons that point in a direction, like arrows, usually need to be mirrored.",
      },
      { type: "h2", text: "Format dates and numbers" },
      {
        type: "code",
        language: "ts",
        code: 'new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date("2026-08-08"));\n// "8 août 2026"',
      },
    ],
  },
];

/* ------------------------------------------------------------------ *
 * Helpers used by the blog pages.
 * ------------------------------------------------------------------ */

/** Newest first. */
export const sortedPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date));

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}

/** The post shown in the big "Featured" spread. */
export function featuredPost() {
  return sortedPosts.find((p) => p.featured) ?? sortedPosts[0];
}

function countBy(values: string[]) {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
}

/** Categories with their post counts, most used first. */
export const blogCategories = countBy(sortedPosts.map((p) => p.category));

/** Topics (tags) with their post counts, most used first. */
export const blogTopics = countBy(sortedPosts.flatMap((p) => p.tags));

/** Strip the inline syntax (**bold**, `code`, [text](url)) to plain text. */
export function plainText(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

/** All readable text of a body, block by block (used for reading time and "Listen to this article"). */
export function bodyText(blocks: BlogBlock[]) {
  const out: string[] = [];
  for (const b of blocks) {
    switch (b.type) {
      case "h1":
      case "h2":
      case "h3":
      case "p":
      case "quote":
        out.push(plainText(b.text));
        break;
      case "ul":
      case "ol":
        out.push(...b.items.map(plainText));
        break;
      case "table":
        out.push(b.head.join(", "), ...b.rows.map((r) => r.map(plainText).join(", ")));
        break;
      case "faq":
        for (const item of b.items) out.push(plainText(item.question), plainText(item.answer));
        break;
      case "code":
      case "image":
        break;
    }
  }
  return out;
}

export function postBody(post: BlogPost, locale: Locale) {
  return tr(post.body, locale);
}

/** Minutes to read (about 200 words a minute). */
export function readingTime(post: BlogPost, locale: Locale = "en") {
  if (post.readingTime) return post.readingTime;
  const blocks = postBody(post, locale);
  const words = bodyText(blocks).join(" ").split(/\s+/).filter(Boolean).length;
  const codeLines = blocks.reduce((n, b) => n + (b.type === "code" ? b.code.split("\n").length : 0), 0);
  return Math.max(1, Math.round(words / 200 + codeLines / 40));
}

/** Languages this post has its own text in (English is always one of them). */
export function postLocales(post: BlogPost): Locale[] {
  const body = post.body as unknown;
  if (Array.isArray(body)) return ["en"];
  return locales.filter((l) => l === "en" || (body as Partial<Record<Locale, unknown>>)[l] !== undefined);
}

/** Anything that is not a letter, mark, digit, space or hyphen (in any script). */
const NON_WORD = new RegExp("[^\\p{L}\\p{M}\\p{N}\\s-]", "gu");

/** Heading id used for #anchors and the "On this page" list: "Why it matters (now)" -> "why-it-matters-now". */
export function slugifyHeading(text: string) {
  return (
    plainText(text)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(NON_WORD, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section"
  );
}

/** Section headings for the table of contents, with unique ids. */
export function postHeadings(blocks: BlogBlock[]) {
  const seen = new Map<string, number>();
  const ids = new Map<BlogBlock, string>();
  const toc: { id: string; text: string }[] = [];
  for (const b of blocks) {
    if (b.type !== "h2" && b.type !== "h3") continue;
    const base = b.id ?? slugifyHeading(b.text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    const id = n ? `${base}-${n + 1}` : base;
    ids.set(b, id);
    if (b.type === "h2") toc.push({ id, text: plainText(b.text) });
  }
  return { ids, toc };
}

/** Up to `count` other posts, preferring the same category and shared topics. */
export function relatedPosts(post: BlogPost, count = 3) {
  return sortedPosts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      p,
      score: (p.category === post.category ? 2 : 0) + p.tags.filter((t) => post.tags.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score || b.p.date.localeCompare(a.p.date))
    .slice(0, count)
    .map(({ p }) => p);
}
