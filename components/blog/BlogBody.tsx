import Image from "next/image";
import { plainText, type BlogBlock } from "@/content/blog";
import { renderInline } from "./inline";

/** Renders a post body (content/blog.ts blocks) with the original blog-* classes. `ids` comes from postHeadings(). */
export function BlogBody({ blocks, ids }: { blocks: BlogBlock[]; ids: Map<BlogBlock, string> }) {
  return (
    <div className="blog-prose">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h1":
            return (
              <h1 key={i} className="blog-h1">
                {renderInline(b.text)}
              </h1>
            );
          case "h2":
          case "h3": {
            const id = ids.get(b);
            const Tag = b.type;
            return (
              <Tag key={i} id={id} className={`${b.type === "h2" ? "blog-h2" : "blog-h3"} scroll-mt-28`}>
                <a href={`#${id}`} aria-label={plainText(b.text)} className="blog-anchor">
                  {renderInline(b.text)}
                </a>
              </Tag>
            );
          }
          case "p":
            return (
              <p key={i} className="blog-p">
                {renderInline(b.text)}
              </p>
            );
          case "ul":
          case "ol": {
            const List = b.type;
            return (
              <List key={i} className={b.type === "ul" ? "blog-ul" : "blog-ol"}>
                {b.items.map((item, j) => (
                  <li key={j} className="blog-li">
                    {renderInline(item)}
                  </li>
                ))}
              </List>
            );
          }
          case "quote":
            return (
              <blockquote key={i} className="blog-quote">
                {renderInline(b.text)}
              </blockquote>
            );
          case "code":
            return (
              <pre key={i} className="blog-pre" dir="ltr" data-language={b.language}>
                <code className="blog-code-block">{b.code}</code>
              </pre>
            );
          case "table":
            return (
              <div key={i} className="blog-table-wrap">
                <table className="blog-table">
                  <thead>
                    <tr>
                      {b.head.map((h, j) => (
                        <th key={j}>{renderInline(h)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, j) => (
                          <td key={j}>{renderInline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "image":
            return (
              <Image
                key={i}
                src={b.src}
                alt={b.alt}
                width={b.width}
                height={b.height}
                sizes="(min-width: 768px) 68ch, 100vw"
                className="blog-img"
              />
            );
          case "faq":
            return (
              <div key={i} className="blog-faq-list">
                {b.items.map((item, j) => (
                  <details key={j} className="blog-faq-item">
                    <summary className="blog-faq-question">{renderInline(item.question)}</summary>
                    <p className="blog-faq-answer">{renderInline(item.answer)}</p>
                  </details>
                ))}
              </div>
            );
        }
      })}
    </div>
  );
}
