import Link from "next/link";
import type { Article } from "@/interfaces/article";
import { readingMinutesFromMarkdown } from "@/lib/reading-time";
import DateFormatter from "./date-formatter";
import { OriginalPaperLink } from "./OriginalPaperLink";
import { Rule } from "./Rule";

type FrontPageGridProps = {
  articles: Article[];
  title?: string;
};

export function FrontPageGrid({
  articles,
  title = "More from this edition",
}: FrontPageGridProps) {
  if (!articles.length) return null;

  return (
    <section className="py-2" aria-label={title}>
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        <span className="font-sans text-[0.62rem] uppercase tracking-[0.18em] text-ink-muted">
          Multi-column dispatches
        </span>
      </div>
      <Rule className="mb-5" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-0 gap-y-6 md:divide-x md:divide-rule">
        {articles.map((article) => {
          const minutes = readingMinutesFromMarkdown(article.body_markdown);
          return (
            <article key={article.id} className="md:px-5 first:md:pl-0 last:md:pr-0">
              <p className="font-sans text-[0.65rem] uppercase tracking-[0.18em] text-accent mb-2">
                {article.topics?.[0]?.name || "Dispatch"}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold leading-snug">
                <Link href={`/posts/${article.slug}`} className="link-ink">
                  {article.title}
                </Link>
              </h3>
              {article.excerpt && (
                <p className="mt-2 font-serif text-sm leading-relaxed text-ink-muted line-clamp-3">
                  {article.excerpt}
                </p>
              )}
              <p className="mt-3 font-sans text-[0.68rem] uppercase tracking-[0.14em] text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
                <DateFormatter dateString={article.published_at} />
                <span className="text-rule" aria-hidden>
                  ·
                </span>
                <span>{minutes} min</span>
                {article.source_url && (
                  <>
                    <span className="text-rule" aria-hidden>
                      ·
                    </span>
                    <OriginalPaperLink
                      article={article}
                      className="text-[0.65rem]"
                    />
                  </>
                )}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
