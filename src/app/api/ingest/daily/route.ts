import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { BRAND_CONFIG, DEFAULT_COVER } from "@/lib/constants";
import {
  authorizeIngestSecret,
  ensureUniqueSlug,
  generateExcerpt,
  generateSlug,
  mapTags,
  normalizeSourceUrl,
  parseArxivId,
  stripPreambleAggressive,
  validateIngestPayload,
  weekdayDispatchTitle,
  weekOfLabel,
} from "@/lib/ingest/helpers";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = request.headers.get("x-ingest-secret");
  if (!authorizeIngestSecret(secret, process.env.INGEST_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const validated = validateIngestPayload(body);
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error },
      { status: validated.status },
    );
  }

  const { edition_date, papers } = validated.data;

  try {
    const supabase = createAdminClient();
    const usedSlugs = new Set<string>();

    // Seed existing slugs to avoid collisions
    const { data: existingSlugs } = await supabase
      .from("articles")
      .select("slug");
    for (const row of existingSlugs || []) {
      if (row.slug) usedSlugs.add(row.slug);
    }

    const weekOf = weekOfLabel(edition_date);
    const { data: edition, error: editionError } = await supabase
      .from("editions")
      .upsert(
        {
          edition_date,
          week_of: weekOf,
          title: weekdayDispatchTitle(edition_date),
          published: true,
        },
        { onConflict: "edition_date" },
      )
      .select("id, edition_date")
      .single();

    if (editionError || !edition) {
      return NextResponse.json(
        { error: editionError?.message || "Failed to upsert edition" },
        { status: 500 },
      );
    }

    // Ensure topic tags exist
    const allTagSlugs = new Set<string>();
    const prepared = papers.map((paper, index) => {
      const { text } = stripPreambleAggressive(paper.summary_markdown);
      const sourceUrl = normalizeSourceUrl(paper.source_url);
      const arxivId = parseArxivId(sourceUrl, paper.arxiv_id);
      const mapped = mapTags(paper.tags || []);
      mapped.slugs.forEach((s) => allTagSlugs.add(s));
      const baseSlug = generateSlug(paper.title);
      const slug = ensureUniqueSlug(baseSlug, usedSlugs, arxivId || `p${index}`);
      return {
        paper,
        text,
        sourceUrl,
        arxivId,
        tagSlugs: mapped.slugs,
        slug,
        isLead: Boolean(paper.is_lead) || index === 0,
      };
    });

    const taxonomy = (await import("../../../../../scripts/taxonomy.json"))
      .default as {
      topics: { slug: string; name: string }[];
    };

    for (const topic of taxonomy.topics) {
      if (!allTagSlugs.has(topic.slug)) continue;
      await supabase.from("tags").upsert(
        {
          slug: topic.slug,
          name: topic.name,
          kind: "topic",
        },
        { onConflict: "slug" },
      );
    }

    const { data: tagRows } = await supabase
      .from("tags")
      .select("id, slug")
      .in("slug", [...allTagSlugs]);
    const tagIdBySlug = new Map(
      (tagRows || []).map((t) => [t.slug, t.id] as const),
    );

    const upsertedSlugs: string[] = [];
    let leadArticleId: string | null = null;

    for (const item of prepared) {
      const publishedAt = `${edition_date}T12:00:00.000Z`;
      const payload = {
        slug: item.slug,
        title: item.paper.title.trim(),
        excerpt: generateExcerpt(item.text),
        body_markdown: item.text,
        cover_image_url: DEFAULT_COVER,
        author_name: BRAND_CONFIG.author.name,
        author_image_url: BRAND_CONFIG.author.picture,
        source_url: item.sourceUrl,
        arxiv_id: item.arxivId,
        status: "published" as const,
        edition_id: edition.id,
        published_at: publishedAt,
      };

      let articleId: string | undefined;

      if (item.arxivId) {
        const { data, error } = await supabase
          .from("articles")
          .upsert(payload, { onConflict: "arxiv_id" })
          .select("id, slug")
          .single();
        if (error) {
          return NextResponse.json(
            { error: error.message },
            { status: 500 },
          );
        }
        articleId = data.id;
        upsertedSlugs.push(data.slug);
      } else {
        const { data: existing } = await supabase
          .from("articles")
          .select("id, slug")
          .eq("slug", item.slug)
          .maybeSingle();

        if (existing) {
          const { data, error } = await supabase
            .from("articles")
            .update(payload)
            .eq("id", existing.id)
            .select("id, slug")
            .single();
          if (error) {
            return NextResponse.json(
              { error: error.message },
              { status: 500 },
            );
          }
          articleId = data.id;
          upsertedSlugs.push(data.slug);
        } else {
          const { data, error } = await supabase
            .from("articles")
            .insert(payload)
            .select("id, slug")
            .single();
          if (error) {
            return NextResponse.json(
              { error: error.message },
              { status: 500 },
            );
          }
          articleId = data.id;
          upsertedSlugs.push(data.slug);
        }
      }

      if (!articleId) continue;

      if (item.isLead) {
        leadArticleId = articleId;
      }

      await supabase.from("article_tags").delete().eq("article_id", articleId);
      const rows = item.tagSlugs
        .map((slug) => tagIdBySlug.get(slug))
        .filter(Boolean)
        .map((tagId) => ({ article_id: articleId!, tag_id: tagId as string }));
      if (rows.length) {
        await supabase.from("article_tags").insert(rows);
      }
    }

    if (leadArticleId) {
      await supabase
        .from("editions")
        .update({ lead_article_id: leadArticleId })
        .eq("id", edition.id);
    }

    revalidatePath("/");
    revalidateTag("articles");
    revalidateTag("feed");
    revalidateTag("top-picks");
    revalidateTag("topics");
    revalidateTag(`edition:${edition_date}`);
    for (const slug of upsertedSlugs) {
      revalidatePath(`/posts/${slug}`);
      revalidateTag(`article:${slug}`);
    }

    return NextResponse.json({
      ok: true,
      edition_date,
      upserted: upsertedSlugs.length,
      slugs: upsertedSlugs,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Ingest failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
