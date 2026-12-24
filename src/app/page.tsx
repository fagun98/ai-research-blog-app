import Link from "next/link";
import Container from "@/app/_components/container";
import { Masthead } from "@/app/_components/Masthead";
import { EditionHeader } from "@/app/_components/EditionHeader";
import { LeadStory } from "@/app/_components/LeadStory";
import { FrontPageGrid } from "@/app/_components/FrontPageGrid";
import { TopPicks } from "@/app/_components/TopPicks";
import { EditionIndex } from "@/app/_components/EditionIndex";
import { TopicRail } from "@/app/_components/TopicRail";
import { SearchBox } from "@/app/_components/SearchBox";
import { Rule } from "@/app/_components/Rule";
import {
  getEditions,
  getLatestEditionArticles,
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

export default async function Index({ searchParams }: HomeProps) {
  const params = await searchParams;
  const q = params.q?.trim() || undefined;
  const topic = params.topic?.trim() || undefined;
  const editionFilter = params.edition?.trim() || undefined;
  const filtering = Boolean(q || topic || editionFilter);

  const [topics, editions, topPicks, latest, filtered] = await Promise.all([
    getTopics(),
    getEditions(),
    getTopPicks(5),
    getLatestEditionArticles(),
    filtering
      ? searchArticles({ q, topic, edition: editionFilter })
      : Promise.resolve(null),
  ]);

  const lead = latest.lead;
  const secondary = latest.secondary;
  const indexArticles = filtering ? filtered || [] : latest.rest;

  return (
    <main>
      <Container>
        <Masthead />
        <EditionHeader
          edition={latest.edition}
          issue={editions.length || 1}
        />
        <SearchBox q={q} topic={topic} edition={editionFilter} />
        <TopicRail
          topics={topics}
          activeTopic={topic}
          q={q}
          edition={editionFilter}
        />

        {!filtering && lead && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-8">
              <div className="lg:col-span-8">
                <LeadStory article={lead} />
              </div>
              <div className="lg:col-span-4">
                <FrontPageGrid articles={secondary} />
              </div>
            </div>
            <Rule />
            <TopPicks picks={topPicks} />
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {indexArticles.map((article) => (
                <article key={article.id}>
                  <h3 className="font-serif text-lg leading-snug">
                    <Link
                      href={`/posts/${article.slug}`}
                      className="hover:text-accent"
                    >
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
