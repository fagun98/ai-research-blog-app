import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllSlugs,
  getBySlug,
  getRelatedArticles,
} from "@/lib/articles";
import { BRAND_NAME, DEFAULT_COVER } from "@/lib/constants";
import { absoluteUrl } from "@/lib/site";
import { readingMinutesFromMarkdown } from "@/lib/reading-time";
import markdownToHtml from "@/lib/markdownToHtml";
import Container from "@/app/_components/container";
import { PostBody } from "@/app/_components/post-body";
import { ShareButtons } from "@/app/_components/share-buttons";
import {
  OriginalPaperLink,
  paperLinkLabel,
} from "@/app/_components/OriginalPaperLink";
import { Rule } from "@/app/_components/Rule";
import DateFormatter from "@/app/_components/date-formatter";

export const revalidate = 3600;

type Params = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function PostPage(props: Params) {
  const params = await props.params;
  const post = await getBySlug(params.slug);

  if (!post) {
    return notFound();
  }

  const content = await markdownToHtml(post.body_markdown || "");
  const related = await getRelatedArticles(post, 3);
  const readingMinutes = readingMinutesFromMarkdown(post.body_markdown);
  const topic = post.topics?.[0];
  const shareUrl = absoluteUrl(`/posts/${post.slug}`);

  return (
    <main>
      <Container>
        <div className="pt-8 pb-4">
          <Link
            href="/"
            className="font-sans text-xs uppercase tracking-[0.18em] text-ink-muted link-ink"
          >
            {BRAND_NAME}
          </Link>
        </div>

        <article className="pb-16">
          <header className="max-w-reading mx-auto">
            {topic && (
              <p className="font-sans text-xs uppercase tracking-[0.2em] text-accent mb-3">
                {topic.name}
              </p>
            )}
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-ink animate-lead-rise">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-5 font-serif text-xl leading-relaxed text-ink-muted">
                {post.excerpt}
              </p>
            )}
            <Rule double className="my-6" />
            <p className="font-sans text-xs uppercase tracking-[0.14em] text-ink-muted flex flex-wrap gap-x-3 gap-y-1">
              <DateFormatter dateString={post.published_at} />
              <span aria-hidden className="text-rule">
                ·
              </span>
              <span>{readingMinutes} min read</span>
              {topic && (
                <>
                  <span aria-hidden className="text-rule">
                    ·
                  </span>
                  <Link href={`/?topic=${topic.slug}`} className="link-ink">
                    {topic.name}
                  </Link>
                </>
              )}
              {post.source_url && (
                <>
                  <span aria-hidden className="text-rule">
                    ·
                  </span>
                  <OriginalPaperLink
                    article={post}
                    variant={post.arxiv_id ? "arxivId" : "full"}
                    className="text-[0.7rem] tracking-[0.14em]"
                  />
                </>
              )}
            </p>
          </header>

          <div className="max-w-reading mx-auto mt-10">
            <PostBody content={content} />
          </div>

          {post.source_url && (
            <aside className="max-w-reading mx-auto mt-12">
              <Rule className="mb-4" />
              <p className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-accent mb-2">
                Original Paper
              </p>
              <p className="font-serif text-base leading-relaxed text-ink-muted">
                Read the underlying research
                {post.arxiv_id ? ` (arXiv:${post.arxiv_id})` : ""}.
              </p>
              <a
                href={post.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 font-sans text-[0.72rem] uppercase tracking-[0.18em] text-accent border-b border-accent/40 pb-0.5 hover:border-accent hover:text-ink transition-colors duration-300"
              >
                {paperLinkLabel(post, post.arxiv_id ? "arxivId" : "full")}
              </a>
              <Rule className="mt-4" />
            </aside>
          )}

          <div className="max-w-reading mx-auto mt-8">
            {!post.source_url && <Rule className="mb-4" />}
            <ShareButtons title={post.title} url={shareUrl} />
          </div>
        </article>

        {related.length > 0 && (
          <section className="max-w-reading mx-auto pb-16">
            <h2 className="font-display text-2xl mb-3">Related</h2>
            <Rule className="mb-4" />
            <ul className="divide-y divide-rule">
              {related.map((item) => (
                <li key={item.id} className="py-3">
                  <Link
                    href={`/posts/${item.slug}`}
                    className="font-serif text-lg link-ink"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </main>
  );
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const params = await props.params;
  const post = await getBySlug(params.slug);

  if (!post) {
    return { title: "Not found" };
  }

  const title = post.title;
  const description = post.excerpt || SITE_FALLBACK_DESCRIPTION;
  const image = absoluteUrl(post.cover_image_url || DEFAULT_COVER);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      url: absoluteUrl(`/posts/${post.slug}`),
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

const SITE_FALLBACK_DESCRIPTION =
  "Clear explainers of AI research from AI Démêlé Studio.";

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}
