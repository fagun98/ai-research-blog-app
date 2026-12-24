/**
 * One-time migration: _articles/*.json -> Supabase.
 *
 * Usage:
 *   SUPABASE_SERVICE_ROLE_KEY=... NEXT_PUBLIC_SUPABASE_URL=... npx tsx scripts/migrate-articles-to-supabase.ts
 */
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import {
  ensureUniqueSlug,
  generateExcerpt,
  generateSlug,
  mapTags,
  normalizeSourceUrl,
  parseArxivId,
  stripPreambleAggressive,
  weekdayDispatchTitle,
  weekOfLabel,
  getTaxonomy,
} from "../src/lib/ingest/helpers";

type RawArticle = {
  articleName: string;
  articleText: string;
  articleTags?: string[];
  articleUrl?: string;
  date?: string;
  articleCoverPhoto?: string;
};

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "_articles");
const DEFAULT_COVER = "/assets/blog/default-cover.jpg";
const AUTHOR_NAME = "Fagun Raithatha";
const AUTHOR_IMAGE = "/assets/blog/authors/fagun-raithatha.jpg";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

async function main() {
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const taxonomy = getTaxonomy();
  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  type Prepared = {
    fileId: string;
    title: string;
    body: string;
    excerpt: string;
    sourceUrl: string | null;
    arxivId: string | null;
    date: string;
    tagSlugs: string[];
    stripped: boolean;
    unmapped: string[];
  };

  const prepared: Prepared[] = [];
  let strippedCount = 0;
  const allUnmapped = new Map<string, number>();

  for (const file of files) {
    const fileId = file.replace(/\.json$/, "");
    const raw = JSON.parse(
      fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"),
    ) as RawArticle;
    if (!raw.articleName || !raw.articleText) {
      console.warn(`Skipping invalid file ${file}`);
      continue;
    }

    const { text, stripped } = stripPreambleAggressive(raw.articleText);
    if (stripped) strippedCount += 1;

    const sourceUrl = normalizeSourceUrl(raw.articleUrl);
    const arxivId = parseArxivId(sourceUrl);
    const mapped = mapTags(raw.articleTags || []);
    for (const u of mapped.unmapped) {
      allUnmapped.set(u, (allUnmapped.get(u) || 0) + 1);
    }

    prepared.push({
      fileId,
      title: raw.articleName,
      body: text,
      excerpt: generateExcerpt(text),
      sourceUrl,
      arxivId,
      date: (raw.date || "2025-09-15").slice(0, 10),
      tagSlugs: mapped.slugs,
      stripped,
      unmapped: mapped.unmapped,
    });
  }

  // Dedupe by arxiv_id (prefer non-versioned source, longer body)
  const byArxiv = new Map<string, Prepared>();
  const withoutArxiv: Prepared[] = [];
  for (const item of prepared) {
    if (!item.arxivId) {
      withoutArxiv.push(item);
      continue;
    }
    const existing = byArxiv.get(item.arxivId);
    if (!existing || item.body.length > existing.body.length) {
      byArxiv.set(item.arxivId, item);
    }
  }
  const deduped = [...byArxiv.values(), ...withoutArxiv];
  const skippedDupes = prepared.length - deduped.length;

  // Unique slugs
  const usedSlugs = new Set<string>();
  const withSlugs = deduped.map((item) => ({
    ...item,
    slug: ensureUniqueSlug(
      generateSlug(item.title),
      usedSlugs,
      item.fileId,
    ),
  }));

  // Upsert canonical topics
  for (const topic of taxonomy.topics) {
    const { error } = await supabase.from("tags").upsert(
      {
        slug: topic.slug,
        name: topic.name,
        kind: "topic",
      },
      { onConflict: "slug" },
    );
    if (error) throw new Error(`tag upsert ${topic.slug}: ${error.message}`);
  }

  const { data: tagRows, error: tagErr } = await supabase
    .from("tags")
    .select("id, slug");
  if (tagErr) throw tagErr;
  const tagIdBySlug = new Map(
    (tagRows || []).map((t) => [t.slug, t.id] as const),
  );

  // Create editions for historical dates
  const dates = [...new Set(withSlugs.map((a) => a.date))].sort();
  const editionIdByDate = new Map<string, string>();

  for (const date of dates) {
    const { data, error } = await supabase
      .from("editions")
      .upsert(
        {
          edition_date: date,
          week_of: weekOfLabel(date),
          title: weekdayDispatchTitle(date),
          published: true,
        },
        { onConflict: "edition_date" },
      )
      .select("id")
      .single();
    if (error || !data) {
      throw new Error(`edition upsert ${date}: ${error?.message}`);
    }
    editionIdByDate.set(date, data.id);
  }

  let imported = 0;
  for (const item of withSlugs) {
    const editionId = editionIdByDate.get(item.date) || null;
    const payload = {
      slug: item.slug,
      title: item.title,
      excerpt: item.excerpt,
      body_markdown: item.body,
      cover_image_url: DEFAULT_COVER,
      author_name: AUTHOR_NAME,
      author_image_url: AUTHOR_IMAGE,
      source_url: item.sourceUrl,
      arxiv_id: item.arxivId,
      status: "published",
      edition_id: editionId,
      published_at: `${item.date}T12:00:00.000Z`,
    };

    let articleId: string | undefined;

    if (item.arxivId) {
      const { data, error } = await supabase
        .from("articles")
        .upsert(payload, { onConflict: "arxiv_id" })
        .select("id")
        .single();
      if (error) throw new Error(`article upsert ${item.slug}: ${error.message}`);
      articleId = data.id;
    } else {
      const { data: existing } = await supabase
        .from("articles")
        .select("id")
        .eq("slug", item.slug)
        .maybeSingle();
      if (existing) {
        const { data, error } = await supabase
          .from("articles")
          .update(payload)
          .eq("id", existing.id)
          .select("id")
          .single();
        if (error) throw new Error(`article update ${item.slug}: ${error.message}`);
        articleId = data.id;
      } else {
        const { data, error } = await supabase
          .from("articles")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw new Error(`article insert ${item.slug}: ${error.message}`);
        articleId = data.id;
      }
    }

    if (!articleId) continue;

    await supabase.from("article_tags").delete().eq("article_id", articleId);
    const rows = item.tagSlugs
      .map((slug) => tagIdBySlug.get(slug))
      .filter(Boolean)
      .map((tagId) => ({ article_id: articleId!, tag_id: tagId as string }));
    if (rows.length) {
      const { error } = await supabase.from("article_tags").insert(rows);
      if (error) throw new Error(`article_tags ${item.slug}: ${error.message}`);
    }

    imported += 1;
  }

  // Set lead article per edition (earliest title alphabetically for determinism: first by published order)
  for (const date of dates) {
    const editionId = editionIdByDate.get(date)!;
    const { data: leads } = await supabase
      .from("articles")
      .select("id")
      .eq("edition_id", editionId)
      .eq("status", "published")
      .order("published_at", { ascending: true })
      .order("title", { ascending: true })
      .limit(1);
    if (leads?.[0]) {
      await supabase
        .from("editions")
        .update({ lead_article_id: leads[0].id })
        .eq("id", editionId);
    }
  }

  // Seed a few top picks (latest 5)
  const { data: latest } = await supabase
    .from("articles")
    .select("id")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(5);

  if (latest?.length) {
    for (let i = 0; i < latest.length; i++) {
      await supabase
        .from("articles")
        .update({
          is_top_pick: true,
          top_pick_rank: i + 1,
          top_picked_at: new Date().toISOString(),
        })
        .eq("id", latest[i].id);
    }
  }

  console.log(
    JSON.stringify(
      {
        files: files.length,
        imported,
        skippedDupes,
        strippedCount,
        editions: dates.length,
        unmapped: [...allUnmapped.entries()].sort((a, b) => b[1] - a[1]),
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
