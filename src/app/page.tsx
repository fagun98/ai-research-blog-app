import Link from "next/link";
import Container from "@/app/_components/container";
import { Masthead } from "@/app/_components/Masthead";
import { EditionHeader } from "@/app/_components/EditionHeader";
import { LeadStory } from "@/app/_components/LeadStory";
import { FrontPageIndex } from "@/app/_components/FrontPageIndex";
import { FrontPageGrid } from "@/app/_components/FrontPageGrid";
import { TopPicks } from "@/app/_components/TopPicks";
import { EditionIndex } from "@/app/_components/EditionIndex";
import { TopicRail } from "@/app/_components/TopicRail";
import { SearchBox } from "@/app/_components/SearchBox";
import { Rule } from "@/app/_components/Rule";
import {
  getEditions,
  getLatestEditionArticles,
  getPublishedArticles,
  getTopPicks,
  getTopics,
  searchArticles,
} from "@/lib/articles";

export const revalidate = 3600;

type HomeProps = {
  searchParams: Promise<{
    q?: string;
    topic?: string;
    edition?: string;
  }>;
};

function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export default async function Index({ searchParams }: HomeProps) {
  const params = await searchParams;
  const q = params.q?.trim() || undefined;
  const topic = params.topic?.trim() || undefined;
  const editionFilter = params.edition?.trim() || undefined;
  const filtering = Boolean(q || topic || editionFilter);

  const [topics, editions, topPicks, latest, allArticles, filtered] =
    await Promise.all([
      getTopics(),
      getEditions(),
      getTopPicks(5),
      getLatestEditionArticles(),
      getPublishedArticles(),
      filtering
        ? searchArticles({ q, topic, edition: editionFilter })
        : Promise.resolve(null),
    ]);

  const lead = latest.lead;
  const secondary = latest.secondary;
  const indexArticles = filtering ? filtered || [] : latest.rest;

  const frontPageTop3 = uniqueById([
    ...topPicks.filter((pick) => pick.id !== lead?.id),
    ...secondary,
    ...latest.rest,
  ]).slice(0, 3);

  const remainingTopPicks = topPicks.filter(
    (pick) =>
      pick.id !== lead?.id && !frontPageTop3.some((item) => item.id === pick.id),
  );

  const moreDispatches = uniqueById([
    ...secondary.filter((article) => !frontPageTop3.some((t) => t.id === article.id)),
    ...latest.rest.filter(
      (article) =>
        article.id !== lead?.id &&
        !frontPageTop3.some((t) => t.id === article.id),
    ),
  ]).slice(0, 6);

  return (
    <main>
      <Container>
        <Masthead dispatchCount={allArticles.length || undefined} />
        <EditionHeader
          edition={latest.edition}
          issue={editions.length || 1}
        />

        {!filtering && lead && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 py-6 sm:py-8">
            <div className="lg:col-span-8 lg:pr-8 lg:border-r lg:border-rule">
              <LeadStory article={lead} />
            </div>
            <div className="lg:col-span-4 lg:pl-0">
              <FrontPageIndex articles={frontPageTop3} />
            </div>
          </div>
        )}

        <SearchBox q={q} topic={topic} edition={editionFilter} />
        <TopicRail
          topics={topics}
          activeTopic={topic}
          q={q}
          edition={editionFilter}
        />

        {!filtering && lead && (
          <>
            <Rule className="mt-2" />
            {remainingTopPicks.length > 0 && (
              <TopPicks picks={remainingTopPicks} />
            )}
            {remainingTopPicks.length === 0 && topPicks.length > 0 && (
              <TopPicks picks={topPicks} />
            )}
            {moreDispatches.length > 0 && (
              <>
                <Rule className="my-2" />
                <FrontPageGrid articles={moreDispatches} />
              </>
            )}
          </>
        )}

        {filtering && (
          <section className="py-8">
            <h2 className="font-display text-2xl mb-2">Search results</h2>
            <p className="font-serif text-sm text-ink-muted mb-6">
              {indexArticles.length} article
              {indexArticles.length === 1 ? "" : "s"}
              {q ? ` matching “${q}”` : ""}
              {topic ? ` in ${topic}` : ""}
              {editionFilter ? ` for edition ${editionFilter}` : ""}
            </p>
            <Rule className="mb-6" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-0 gap-y-6 md:divide-x md:divide-rule">
              {indexArticles.map((article) => (
                <article key={article.id} className="md:px-5 first:md:pl-0">
                  <p className="font-sans text-[0.65rem] uppercase tracking-[0.16em] text-accent mb-1">
                    {article.topics?.[0]?.name || "Research"}
                  </p>
                  <h3 className="font-serif text-lg leading-snug">
                    <Link href={`/posts/${article.slug}`} className="link-ink">
                      {article.title}
                    </Link>
                  </h3>
                  {article.excerpt && (
                    <p className="mt-2 text-sm text-ink-muted line-clamp-3">
                      {article.excerpt}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {!filtering && (
          <EditionIndex
            editions={editions}
            articles={indexArticles}
            activeEdition={editionFilter}
          />
        )}
      </Container>
    </main>
  );
}
