import Link from "next/link";
import type { Topic } from "@/interfaces/article";

type TopicRailProps = {
  topics: Topic[];
  activeTopic?: string;
  q?: string;
  edition?: string;
};

function hrefFor(slug: string | null, q?: string, edition?: string) {
  const params = new URLSearchParams();
  if (slug) params.set("topic", slug);
  if (q) params.set("q", q);
  if (edition) params.set("edition", edition);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

export function TopicRail({
  topics,
  activeTopic,
  q,
  edition,
}: TopicRailProps) {
  if (!topics.length) return null;

  return (
    <nav
      aria-label="Topics"
      className="flex gap-5 overflow-x-auto py-3 font-sans text-[0.68rem] sm:text-xs uppercase tracking-[0.16em] border-y border-rule"
    >
      <Link
        href={hrefFor(null, q, edition)}
        className={
          !activeTopic
            ? "shrink-0 text-ink border-b border-ink pb-0.5"
            : "shrink-0 text-ink-muted hover:text-ink transition-colors duration-300"
        }
      >
        All topics
      </Link>
      {topics.map((topic) => (
        <Link
          key={topic.id}
          href={hrefFor(topic.slug, q, edition)}
          className={
            activeTopic === topic.slug
              ? "shrink-0 text-ink border-b border-ink pb-0.5"
              : "shrink-0 text-ink-muted hover:text-ink transition-colors duration-300"
          }
        >
          {topic.name}
        </Link>
      ))}
    </nav>
  );
}
