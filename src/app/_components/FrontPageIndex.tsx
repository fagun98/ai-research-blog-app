import Link from "next/link";
import type { Article } from "@/interfaces/article";
import { readingMinutesFromMarkdown } from "@/lib/reading-time";
import { OriginalPaperLink } from "./OriginalPaperLink";
import { Rule } from "./Rule";

type FrontPageIndexProps = {
  articles: Article[];
};

function padIndex(n: number): string {
  return String(n).padStart(2, "0");
}

export function FrontPageIndex({ articles }: FrontPageIndexProps) {
  if (!articles.length) return null;

  return (
    <section
      aria-labelledby="front-page-index-heading"
      className="animate-index-fade lg:pl-8 lg:border-l lg:border-rule"
    >
      <div className="mb-4">
        <p className="font-sans text-[0.62rem] uppercase tracking-[0.22em] text-accent mb-1">
          Broadsheet index
        </p>
        <h2
          id="front-page-index-heading"
          className="font-display text-2xl sm:text-[1.65rem] leading-tight text-ink"
        >
          Front Page Index · Top 3
        </h2>
        <Rule className="mt-3" />
      </div>

      <ol className="space-y-0">
        {articles.slice(0, 3).map((article, index) => {
          const topic = article.topics?.[0]?.name || "Dispatch";
          const minutes = readingMinutesFromMarkdown(article.body_markdown);

          return (
            <li
              key={article.id}
              className="py-4 first:pt-1"
              style={{ animationDelay: `${0.08 * (index + 1)}s` }}
            >
              {index > 0 && <Rule className="mb-4" />}
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 items-start">
                <span className="font-display text-2xl sm:text-3xl font-bold leading-none text-accent tabular-nums">
                  {padIndex(index + 1)}
                </span>
                <div>
                  <p className="font-sans text-[0.62rem] uppercase tracking-[0.18em] text-accent mb-1.5">
                    {topic}
                  </p>
                  <h3 className="font-display text-xl sm:text-[1.35rem] font-semibold leading-snug text-ink">
                    <Link href={`/posts/${article.slug}`} className="link-ink">
                      {article.title}
                    </Link>
                  </h3>
                  {article.excerpt && (
                    <p className="mt-2 font-serif text-sm leading-relaxed text-ink-muted line-clamp-3">
                      {article.excerpt}
                    </p>
                  )}
                  <p className="mt-2 font-sans text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{minutes} min read</span>
                    {article.source_url && (
                      <>
                        <span className="text-rule" aria-hidden>
                          ·
                        </span>
                        <OriginalPaperLink
                          article={article}
                          variant="short"
                          className="text-[0.62rem]"
                        />
                      </>
                    )}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
