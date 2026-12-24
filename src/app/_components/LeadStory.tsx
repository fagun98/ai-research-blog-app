import Link from "next/link";
import type { Article } from "@/interfaces/article";
import { readingMinutesFromMarkdown } from "@/lib/reading-time";
import DateFormatter from "./date-formatter";
import { OriginalPaperLink } from "./OriginalPaperLink";
import { Rule } from "./Rule";

type LeadStoryProps = {
  article: Article;
};

function whyItMatters(excerpt: string | null): string | null {
  if (!excerpt) return null;
  const cleaned = excerpt.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  const sentence = cleaned.split(/(?<=[.!?])\s+/)[0] || cleaned;
  return sentence.length > 220 ? `${sentence.slice(0, 217).trim()}…` : sentence;
}

export function LeadStory({ article }: LeadStoryProps) {
  const topic = article.topics?.[0];
  const excerpt = article.excerpt?.trim() || "";
  const takeaway = whyItMatters(excerpt);
  const minutes = readingMinutesFromMarkdown(article.body_markdown);

  return (
    <article className="animate-lead-rise pr-0 lg:pr-8">
      {topic && (
        <p className="font-sans text-[0.7rem] uppercase tracking-[0.22em] text-accent mb-3">
          {topic.name}
          <span className="mx-2 text-rule" aria-hidden>
            ·
          </span>
          Lead Dispatch
        </p>
      )}

      <h2 className="font-display text-[2.1rem] sm:text-4xl md:text-5xl lg:text-[3.35rem] font-bold leading-[1.05] tracking-tight text-ink">
        <Link href={`/posts/${article.slug}`} className="link-ink">
          {article.title}
        </Link>
      </h2>

      {excerpt && (
        <p className="mt-4 sm:mt-5 font-serif text-base sm:text-lg md:text-xl leading-relaxed text-ink max-w-reading drop-cap">
          {excerpt}
        </p>
      )}

      {takeaway && (
        <aside className="mt-5 sm:mt-6 max-w-reading">
          <Rule className="mb-3" />
          <p className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-accent mb-2">
            Why it matters
          </p>
          <p className="font-serif text-sm sm:text-base leading-relaxed text-ink-muted italic">
            {takeaway}
          </p>
          <Rule className="mt-3" />
        </aside>
      )}

      <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <p className="font-sans text-[0.7rem] uppercase tracking-[0.16em] text-ink-muted">
          <DateFormatter dateString={article.published_at} />
          <span className="mx-2 text-rule" aria-hidden>
            ·
          </span>
          {article.author_name}
          <span className="mx-2 text-rule" aria-hidden>
            ·
          </span>
          {minutes} min read
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href={`/posts/${article.slug}`}
            className="inline-flex w-fit items-center gap-2 font-sans text-[0.72rem] uppercase tracking-[0.2em] text-accent border-b border-accent/40 pb-0.5 hover:border-accent hover:text-ink transition-colors duration-300"
          >
            Read Full Dispatch
            <span aria-hidden>→</span>
          </Link>
          {article.source_url && (
            <OriginalPaperLink
              article={article}
              className="text-[0.72rem] tracking-[0.18em]"
            />
          )}
        </div>
      </div>
    </article>
  );
}
