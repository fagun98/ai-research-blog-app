export type ArticleStatus = "draft" | "published" | "archived";

export type Topic = {
  id: string;
  slug: string;
  name: string;
  kind: "topic" | "meta";
  description?: string | null;
};

export type Edition = {
  id: string;
  edition_date: string;
  week_of: string | null;
  title: string;
  blurb: string | null;
  lead_article_id: string | null;
  published: boolean;
};

export type Article = {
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
  status: ArticleStatus;
  is_top_pick: boolean;
  top_pick_rank: number | null;
  top_picked_at: string | null;
  edition_id: string | null;
  published_at: string;
  topics?: Topic[];
  edition?: Edition | null;
};

/** Legacy JSON article shape kept for migration scripts. */
export type ArticleData = {
  articleName: string;
  articleText: string;
  articleTags: string[];
  articleUrl: string;
  date: string;
  articleCoverPhoto?: string;
  author?: string;
  authorImage?: string;
};
