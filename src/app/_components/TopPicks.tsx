import Link from "next/link";
import type { Article } from "@/interfaces/article";
import { readingMinutesFromMarkdown } from "@/lib/reading-time";
import { OriginalPaperLink } from "./OriginalPaperLink";
import { Rule } from "./Rule";

type TopPicksProps = {
  picks: Article[];
};

export function TopPicks({ picks }: TopPicksProps) {
  if (!picks.length) return null;

  return (
    <section className="py-6" aria-labelledby="top-picks-heading">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h2 id="top-picks-heading" className="font-display text-2xl text-ink">
          Top Picks
        </h2>
        <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-highlight">
          Editor&apos;s selection
        </span>
      </div>
      <Rule className="mb-4" />
      <ol className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-5 md:overflow-visible md:pb-0 md:gap-0 md:divide-x md:divide-rule">
        {picks.map((pick, index) => {
          const minutes = readingMinutesFromMarkdown(pick.body_markdown);
          return (
            <li
              key={pick.id}
              className="min-w-[15rem] snap-start md:min-w-0 md:px-4 first:md:pl-0 last:md:pr-0 border-l border-rule pl-3 md:border-l-0"
            >
              <p className="font-sans text-[0.65rem] uppercase tracking-[0.18em] text-highlight mb-1.5">
                Pick {pick.top_pick_rank ?? index + 1}
              </p>
              <Link
                href={`/posts/${pick.slug}`}
                className="font-serif text-sm leading-snug text-ink link-ink"
              >
                {pick.title}
              </Link>
              <p className="mt-2 font-sans text-[0.62rem] uppercase tracking-[0.14em] text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{minutes} min read</span>
                {pick.source_url && (
                  <>
                    <span className="text-rule" aria-hidden>
                      ·
                    </span>
                    <OriginalPaperLink
                      article={pick}
                      variant="short"
                      className="text-[0.6rem]"
                    />
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
