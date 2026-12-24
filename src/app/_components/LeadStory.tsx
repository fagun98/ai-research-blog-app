import Link from "next/link";
import type { Article } from "@/interfaces/article";
import DateFormatter from "./date-formatter";

type LeadStoryProps = {
  article: Article;
};

export function LeadStory({ article }: LeadStoryProps) {
  const topic = article.topics?.[0];

  return (
    <article className="animate-lead-rise pr-0 lg:pr-8">
      {topic && (
        <p className="font-sans text-xs uppercase tracking-[0.2em] text-accent mb-3">
          {topic.name}
        </p>
      )}
      <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-ink">
        <Link href={`/posts/${article.slug}`} className="hover:text-accent transition-colors">
          {article.title}
        </Link>
      </h2>
      {article.excerpt && (
        <p className="mt-4 font-serif text-lg leading-relaxed text-ink-muted max-w-reading">
          {article.excerpt}
        </p>
      )}
      <p className="mt-4 font-sans text-xs uppercase tracking-wider text-ink-muted">
        <DateFormatter dateString={article.published_at} />
        <span className="mx-2 text-rule">·</span>
        {article.author_name}
      </p>
    </article>
  );
}
