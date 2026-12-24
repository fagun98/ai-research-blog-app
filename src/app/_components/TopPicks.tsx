import Link from "next/link";
import type { Article } from "@/interfaces/article";
import { Rule } from "./Rule";

type TopPicksProps = {
  picks: Article[];
};

export function TopPicks({ picks }: TopPicksProps) {
  if (!picks.length) return null;

  return (
    <section className="py-6" aria-labelledby="top-picks-heading">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h2
          id="top-picks-heading"
          className="font-display text-2xl text-ink"
        >
          Top Picks
        </h2>
        <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-highlight">
          Editor&apos;s selection
        </span>
      </div>
      <Rule className="mb-4" />
      <ol className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-5 md:overflow-visible md:pb-0">
        {picks.map((pick, index) => (
          <li
            key={pick.id}
            className="min-w-[14rem] snap-start md:min-w-0 border-l border-rule pl-3"
          >
            <p className="font-sans text-[0.65rem] uppercase tracking-[0.18em] text-highlight mb-1">
              Pick {pick.top_pick_rank ?? index + 1}
            </p>
            <Link
              href={`/posts/${pick.slug}`}
              className="font-serif text-sm leading-snug text-ink hover:text-accent transition-colors"
            >
              {pick.title}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
