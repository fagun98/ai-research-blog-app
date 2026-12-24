import type { MetadataRoute } from "next";
import { getPublishedArticles } from "@/lib/articles";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getPublishedArticles();

  const postEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: absoluteUrl(`/posts/${article.slug}`),
    lastModified: new Date(article.published_at),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...postEntries,
  ];
}
