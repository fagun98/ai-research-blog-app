import { unstable_cache } from "next/cache";
import type { Article, Edition, Topic } from "@/interfaces/article";
import { BRAND_CONFIG, DEFAULT_COVER } from "@/lib/constants";
import { createServerClient, hasSupabaseEnv } from "@/lib/supabase/server";

type ArticleRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body_markdown: string;
  cover_image_url: string | null;
  author_name: string;
  author_image_url: string | null;
  source_url: string | null;
  arxiv_id: string | null;
  status: Article["status"];
  is_top_pick: boolean;
  top_pick_rank: number | null;
  top_picked_at: string | null;
  edition_id: string | null;
  published_at: string;
  article_tags?: { tags: Topic | Topic[] | null }[] | null;
  editions?: Edition | Edition[] | null;
};

function mapTopics(
  articleTags: ArticleRow["article_tags"],
): Topic[] {
  if (!articleTags) return [];
  const topics: Topic[] = [];
  for (const row of articleTags) {
    const tag = Array.isArray(row.tags) ? row.tags[0] : row.tags;
    if (tag && typeof tag === "object" && "slug" in tag) {
      topics.push(tag as Topic);
    }
  }
  return topics;
}

function mapEdition(editions: ArticleRow["editions"]): Edition | null {
  if (!editions) return null;
  return Array.isArray(editions) ? editions[0] ?? null : editions;
}

function mapArticle(row: ArticleRow): Article {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body_markdown: row.body_markdown,
    cover_image_url: row.cover_image_url || DEFAULT_COVER,
    author_name: row.author_name || BRAND_CONFIG.author.name,
    author_image_url:
      row.author_image_url || BRAND_CONFIG.author.picture,
    source_url: row.source_url,
    arxiv_id: row.arxiv_id,
    status: row.status,
    is_top_pick: row.is_top_pick,
    top_pick_rank: row.top_pick_rank,
    top_picked_at: row.top_picked_at,
    edition_id: row.edition_id,
    published_at: row.published_at,
    topics: mapTopics(row.article_tags),
    edition: mapEdition(row.editions),
  };
}

const ARTICLE_SELECT = `
  id, slug, title, excerpt, body_markdown, cover_image_url,
  author_name, author_image_url, source_url, arxiv_id, status,
  is_top_pick, top_pick_rank, top_picked_at, edition_id, published_at,
  article_tags ( tags ( id, slug, name, kind, description ) ),
  editions!articles_edition_id_fkey ( id, edition_date, week_of, title, blurb, lead_article_id, published )
`;

async function fetchPublishedArticles(): Promise<Article[]> {
  const supabase = createServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("articles")
    .select(ARTICLE_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("getPublishedArticles:", error.message);
    return [];
  }
  return (data as ArticleRow[] | null)?.map(mapArticle) ?? [];
}

export async function getPublishedArticles(): Promise<Article[]> {
  if (!hasSupabaseEnv()) return [];
  return unstable_cache(fetchPublishedArticles, ["articles-all"], {
    revalidate: 3600,
    tags: ["articles"],
  })();
}

async function fetchBySlug(slug: string): Promise<Article | null> {
  const supabase = createServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("articles")
    .select(ARTICLE_SELECT)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("getBySlug:", error.message);
    return null;
  }
  return data ? mapArticle(data as ArticleRow) : null;
}

export async function getBySlug(slug: string): Promise<Article | null> {
  if (!hasSupabaseEnv()) return null;
  return unstable_cache(
    async () => fetchBySlug(slug),
    ["article", slug],
    { revalidate: 3600, tags: ["articles", `article:${slug}`] },
  )();
}

async function fetchTopPicks(limit: number): Promise<Article[]> {
  const supabase = createServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("articles")
    .select(ARTICLE_SELECT)
    .eq("status", "published")
    .eq("is_top_pick", true)
    .order("top_pick_rank", { ascending: true, nullsFirst: false })
    .limit(limit);

  if (error) {
    console.error("getTopPicks:", error.message);
    return [];
  }
  return (data as ArticleRow[] | null)?.map(mapArticle) ?? [];
}

export async function getTopPicks(limit = 5): Promise<Article[]> {
  if (!hasSupabaseEnv()) return [];
  return unstable_cache(
    async () => fetchTopPicks(limit),
    ["top-picks", String(limit)],
    { revalidate: 3600, tags: ["articles", "top-picks"] },
  )();
}

export type SearchFilters = {
  q?: string;
  topic?: string;
  edition?: string;
};

export async function searchArticles(
  filters: SearchFilters = {},
): Promise<Article[]> {
  if (!hasSupabaseEnv()) return [];
  const supabase = createServerClient();
  if (!supabase) return [];

  const q = filters.q?.trim();
  const topic = filters.topic?.trim();
  const edition = filters.edition?.trim();

  let query = supabase
    .from("articles")
    .select(ARTICLE_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (q) {
    // Prefer full-text search; fall back to ilike if textSearch fails at runtime
    query = query.textSearch("search_vector", q, {
      type: "websearch",
      config: "english",
    });
  }

  if (edition) {
    const { data: ed } = await supabase
      .from("editions")
      .select("id")
      .eq("edition_date", edition)
      .eq("published", true)
      .maybeSingle();
    if (!ed) return [];
    query = query.eq("edition_id", ed.id);
  }

  const { data, error } = await query;

  if (error) {
    console.error("searchArticles:", error.message);
    // Fallback: plain list then filter in memory for build resilience
    const all = await getPublishedArticles();
    return filterInMemory(all, filters);
  }

  let articles = (data as ArticleRow[] | null)?.map(mapArticle) ?? [];

  if (topic) {
    articles = articles.filter((a) =>
      a.topics?.some((t) => t.slug === topic),
    );
  }

  return articles;
}

function filterInMemory(
  articles: Article[],
  filters: SearchFilters,
): Article[] {
  let result = articles;
  const q = filters.q?.trim().toLowerCase();
  const topic = filters.topic?.trim();
  const edition = filters.edition?.trim();

  if (q) {
    result = result.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.excerpt || "").toLowerCase().includes(q) ||
        a.body_markdown.toLowerCase().includes(q),
    );
  }
  if (topic) {
    result = result.filter((a) => a.topics?.some((t) => t.slug === topic));
  }
  if (edition) {
    result = result.filter((a) => a.edition?.edition_date === edition);
  }
  return result;
}

export async function getEdition(
  editionDate: string,
): Promise<Edition | null> {
  if (!hasSupabaseEnv()) return null;
  const supabase = createServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("editions")
    .select(
      "id, edition_date, week_of, title, blurb, lead_article_id, published",
    )
    .eq("edition_date", editionDate)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    console.error("getEdition:", error.message);
    return null;
  }
  return (data as Edition) ?? null;
}

export async function getEditions(): Promise<Edition[]> {
  if (!hasSupabaseEnv()) return [];
  const supabase = createServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("editions")
    .select(
      "id, edition_date, week_of, title, blurb, lead_article_id, published",
    )
    .eq("published", true)
    .order("edition_date", { ascending: false });

  if (error) {
    console.error("getEditions:", error.message);
    return [];
  }
  return (data as Edition[]) ?? [];
}

export async function getTopics(): Promise<Topic[]> {
  if (!hasSupabaseEnv()) return [];
  return unstable_cache(
    async () => {
      const supabase = createServerClient();
      if (!supabase) return [];
      const { data, error } = await supabase
        .from("tags")
        .select("id, slug, name, kind, description")
        .eq("kind", "topic")
        .order("name", { ascending: true });
      if (error) {
        console.error("getTopics:", error.message);
        return [];
      }
      return (data as Topic[]) ?? [];
    },
    ["topics"],
    { revalidate: 3600, tags: ["topics", "articles"] },
  )();
}

export async function getRelatedArticles(
  article: Article,
  limit = 3,
): Promise<Article[]> {
  const all = await getPublishedArticles();
  const topicSlugs = new Set((article.topics || []).map((t) => t.slug));
  return all
    .filter((p) => p.slug !== article.slug)
    .filter((p) => p.topics?.some((t) => topicSlugs.has(t.slug)))
    .slice(0, limit);
}

export async function getAllSlugs(): Promise<string[]> {
  if (!hasSupabaseEnv()) return [];
  const supabase = createServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("articles")
    .select("slug")
    .eq("status", "published");

  if (error) {
    console.error("getAllSlugs:", error.message);
    return [];
  }
  return (data || []).map((r: { slug: string }) => r.slug);
}

export async function getLatestEditionArticles(): Promise<{
  edition: Edition | null;
  lead: Article | null;
  secondary: Article[];
  rest: Article[];
}> {
  const editions = await getEditions();
  const edition = editions[0] ?? null;
  const articles = await getPublishedArticles();

  if (!edition) {
    const [lead, ...others] = articles;
    return {
      edition: null,
      lead: lead ?? null,
      secondary: others.slice(0, 2),
      rest: others.slice(2),
    };
  }

  const inEdition = articles.filter((a) => a.edition_id === edition.id);
  const lead =
    inEdition.find((a) => a.id === edition.lead_article_id) ||
    inEdition[0] ||
    articles[0] ||
    null;
  const secondary = inEdition
    .filter((a) => a.id !== lead?.id)
    .slice(0, 2);
  const rest = articles.filter((a) => a.id !== lead?.id && !secondary.some((s) => s.id === a.id));

  return { edition, lead, secondary, rest };
}
