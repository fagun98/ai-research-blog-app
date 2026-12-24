import taxonomy from "../../../scripts/taxonomy.json";

export type Taxonomy = {
  topics: { slug: string; name: string }[];
  aliases: Record<string, string>;
  drop: string[];
};

const TAXONOMY = taxonomy as Taxonomy;

export function stripPreamble(markdown: string): {
  text: string;
  stripped: boolean;
} {
  if (!markdown || typeof markdown !== "string") {
    return { text: "", stripped: false };
  }

  const firstHeading = markdown.search(/^##\s/m);
  if (firstHeading <= 0) {
    return { text: markdown.trim(), stripped: false };
  }

  const before = markdown.slice(0, firstHeading).trim();
  const looksLikePreamble =
    /polished|based on the provided|here is the|publication-ready|markdown blog article/i.test(
      before,
    );

  if (!looksLikePreamble && before.length > 0 && !before.includes("\n\n")) {
    // Short non-heading intro without LLM telltales: keep as-is
    return { text: markdown.trim(), stripped: false };
  }

  if (looksLikePreamble || before.length > 0) {
    // Always cut content before the first ## for known LLM preamble patterns;
    // also cut when there is leading prose before the first H2 (common LLM leftover).
    if (looksLikePreamble) {
      return { text: markdown.slice(firstHeading).trim(), stripped: true };
    }
  }

  return { text: markdown.trim(), stripped: false };
}

/** Force-strip everything before the first ## heading (migration path). */
export function stripPreambleAggressive(markdown: string): {
  text: string;
  stripped: boolean;
} {
  if (!markdown || typeof markdown !== "string") {
    return { text: "", stripped: false };
  }
  const firstHeading = markdown.search(/^##\s/m);
  if (firstHeading > 0) {
    const before = markdown.slice(0, firstHeading).trim();
    if (
      /polished|based on the provided|here is the|publication-ready|markdown blog article/i.test(
        before,
      )
    ) {
      return { text: markdown.slice(firstHeading).trim(), stripped: true };
    }
  }
  return { text: markdown.trim(), stripped: false };
}

export function generateSlug(title: string): string {
  if (!title || typeof title !== "string") {
    return "untitled-article";
  }
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ensureUniqueSlug(
  base: string,
  used: Set<string>,
  fallbackId?: string,
): string {
  let slug = base || "untitled-article";
  if (!used.has(slug)) {
    used.add(slug);
    return slug;
  }
  const short =
    (fallbackId || Math.random().toString(36).slice(2, 8))
      .replace(/[^a-z0-9]/gi, "")
      .slice(0, 8)
      .toLowerCase() || "dup";
  slug = `${base}-${short}`;
  let n = 2;
  while (used.has(slug)) {
    slug = `${base}-${short}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

export function generateExcerpt(
  content: string,
  maxLength: number = 160,
): string {
  if (!content || typeof content !== "string") {
    return "";
  }
  const plainText = content
    .replace(/[#*_`>~\[\]]/g, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plainText.length <= maxLength) return plainText;
  return `${plainText.slice(0, maxLength).trim()}...`;
}

export function normalizeSourceUrl(
  url: string | null | undefined,
): string | null {
  if (!url || url === "NONE" || url.trim() === "") return null;
  return url.trim();
}

export function parseArxivId(
  sourceUrl: string | null | undefined,
  explicitId?: string | null,
): string | null {
  if (explicitId && explicitId.trim()) {
    return normalizeArxivId(explicitId.trim());
  }
  if (!sourceUrl) return null;
  const match = sourceUrl.match(
    /arxiv\.org\/(?:abs|pdf|html)\/(\d{4}\.\d{4,5}(?:v\d+)?)/i,
  );
  if (!match) return null;
  return normalizeArxivId(match[1]);
}

/** Collapse versioned ids (2509.08825v1 -> 2509.08825) for dedupe. */
export function normalizeArxivId(id: string): string {
  return id.replace(/v\d+$/i, "");
}

export function mapTags(rawTags: string[] | null | undefined): {
  slugs: string[];
  unmapped: string[];
  dropped: string[];
} {
  const aliases = TAXONOMY.aliases;
  const dropSet = new Set(TAXONOMY.drop.map((d) => d.toUpperCase()));
  const validSlugs = new Set(TAXONOMY.topics.map((t) => t.slug));

  const slugs = new Set<string>();
  const unmapped: string[] = [];
  const dropped: string[] = [];

  for (const raw of rawTags || []) {
    if (!raw || typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (dropSet.has(trimmed.toUpperCase()) || dropSet.has(trimmed)) {
      dropped.push(trimmed);
      continue;
    }

    // Already a canonical slug
    if (validSlugs.has(trimmed)) {
      slugs.add(trimmed);
      continue;
    }

    const alias =
      aliases[trimmed] ||
      aliases[trimmed.toUpperCase()] ||
      aliases[trimmed.toLowerCase()];

    if (alias && validSlugs.has(alias)) {
      slugs.add(alias);
      continue;
    }

    unmapped.push(trimmed);
  }

  return { slugs: [...slugs], unmapped, dropped };
}

export function getTaxonomy(): Taxonomy {
  return TAXONOMY;
}

export function weekdayDispatchTitle(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  const weekday = d.toLocaleDateString("en-US", {
    weekday: "long",
    timeZone: "UTC",
  });
  return `${weekday} Dispatch`;
}

export function weekOfLabel(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  // Monday of that week (UTC)
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() + diff);
  return monday.toISOString().slice(0, 10);
}

export type IngestPaper = {
  title: string;
  source_url?: string | null;
  arxiv_id?: string | null;
  tags?: string[];
  summary_markdown: string;
  is_lead?: boolean;
};

export type IngestPayload = {
  edition_date: string;
  papers: IngestPaper[];
};

export function validateIngestPayload(body: unknown): {
  ok: true;
  data: IngestPayload;
} | {
  ok: false;
  status: number;
  error: string;
} {
  if (!body || typeof body !== "object") {
    return { ok: false, status: 400, error: "Request body must be a JSON object" };
  }
  const data = body as Record<string, unknown>;
  if (typeof data.edition_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.edition_date)) {
    return {
      ok: false,
      status: 400,
      error: "edition_date must be YYYY-MM-DD",
    };
  }
  if (!Array.isArray(data.papers)) {
    return { ok: false, status: 400, error: "papers must be an array" };
  }
  if (data.papers.length !== 3) {
    return {
      ok: false,
      status: 400,
      error: `papers.length must be 3 (got ${data.papers.length})`,
    };
  }
  for (let i = 0; i < data.papers.length; i++) {
    const p = data.papers[i] as Record<string, unknown>;
    if (!p || typeof p !== "object") {
      return { ok: false, status: 400, error: `papers[${i}] must be an object` };
    }
    if (typeof p.title !== "string" || !p.title.trim()) {
      return { ok: false, status: 400, error: `papers[${i}].title is required` };
    }
    if (typeof p.summary_markdown !== "string" || !p.summary_markdown.trim()) {
      return {
        ok: false,
        status: 400,
        error: `papers[${i}].summary_markdown is required`,
      };
    }
  }
  return { ok: true, data: data as unknown as IngestPayload };
}

export function authorizeIngestSecret(
  headerValue: string | null,
  expected: string | undefined,
): boolean {
  if (!expected) return false;
  if (!headerValue) return false;
  return headerValue === expected;
}
