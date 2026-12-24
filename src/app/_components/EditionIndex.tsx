import Link from "next/link";
import type { Article, Edition } from "@/interfaces/article";
import DateFormatter from "./date-formatter";
import { OriginalPaperLink } from "./OriginalPaperLink";
import { Rule } from "./Rule";

type EditionIndexProps = {
  editions: Edition[];
  articles: Article[];
  activeEdition?: string;
};

export function EditionIndex({
  editions,
  articles,
  activeEdition,
}: EditionIndexProps) {
  const grouped = editions.map((edition) => ({
    edition,
    articles: articles.filter((a) => a.edition_id === edition.id),
  }));

  const ungrouped = articles.filter((a) => !a.edition_id);

  return (
    <section className="py-8" aria-labelledby="edition-index-heading">
      <h2 id="edition-index-heading" className="font-display text-2xl mb-2">
        Latest Dispatches
      </h2>
      <p className="font-serif text-sm text-ink-muted mb-4">
        Browse by edition or skim the full archive below.
      </p>
      <Rule className="mb-6" />

      {editions.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-2 mb-8 font-sans text-xs uppercase tracking-[0.14em]">
          <Link
            href="/"
            className={
              !activeEdition
                ? "text-ink border-b border-ink pb-0.5"
                : "text-ink-muted hover:text-ink transition-colors duration-300"
            }
          >
            All
          </Link>
          {editions.map((ed) => (
            <Link
              key={ed.id}
              href={`/?edition=${ed.edition_date}`}
              className={
                activeEdition === ed.edition_date
                  ? "text-ink border-b border-ink pb-0.5"
                  : "text-ink-muted hover:text-ink transition-colors duration-300"
              }
            >
              {ed.edition_date}
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-0 gap-y-6 md:divide-x md:divide-rule">
        {(activeEdition
          ? grouped.filter((g) => g.edition.edition_date === activeEdition)
          : grouped
        )
          .flatMap((g) => g.articles)
          .concat(activeEdition ? [] : ungrouped)
          .slice(0, 30)
          .map((article) => (
            <article key={article.id} className="md:px-5 first:md:pl-0">
              <p className="font-sans text-[0.65rem] uppercase tracking-[0.16em] text-accent mb-1">
                {article.topics?.[0]?.name || "Research"}
              </p>
              <h3 className="font-serif text-base leading-snug">
                <Link href={`/posts/${article.slug}`} className="link-ink">
                  {article.title}
                </Link>
              </h3>
              <p className="mt-1 font-sans text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
                <DateFormatter dateString={article.published_at} />
                {article.source_url && (
                  <>
                    <span className="text-rule" aria-hidden>
                      ·
                    </span>
                    <OriginalPaperLink
                      article={article}
                      className="text-[0.65rem] normal-case tracking-[0.12em]"
                    />
                  </>
                )}
              </p>
            </article>
          ))}
      </div>
    </section>
  );
}
