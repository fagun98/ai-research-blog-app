import Link from "next/link";
import type { Article } from "@/interfaces/article";
import DateFormatter from "./date-formatter";
import { Rule } from "./Rule";

type FrontPageGridProps = {
  articles: Article[];
};

export function FrontPageGrid({ articles }: FrontPageGridProps) {
  if (!articles.length) return null;

  return (
    <div className="space-y-6 lg:pl-8 lg:border-l lg:border-rule">
      {articles.map((article, index) => (
        <article key={article.id}>
          {index > 0 && <Rule className="mb-6" />}
          <p className="font-sans text-[0.65rem] uppercase tracking-[0.18em] text-ink-muted mb-2">
            {article.topics?.[0]?.name || "Dispatch"}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold leading-snug">
            <Link
              href={`/posts/${article.slug}`}
              className="hover:text-accent transition-colors"
            >
              {article.title}
            </Link>
          </h3>
          {article.excerpt && (
            <p className="mt-2 font-serif text-sm leading-relaxed text-ink-muted line-clamp-3">
              {article.excerpt}
            </p>
          )}
          <p className="mt-2 font-sans text-[0.7rem] uppercase tracking-wider text-ink-muted">
            <DateFormatter dateString={article.published_at} />
          </p>
        </article>
      ))}
    </div>
  );
}
