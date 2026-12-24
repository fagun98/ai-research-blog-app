import { describe, expect, it } from "vitest";
import {
  authorizeIngestSecret,
  ensureUniqueSlug,
  generateSlug,
  mapTags,
  normalizeSourceUrl,
  parseArxivId,
  stripPreambleAggressive,
  validateIngestPayload,
} from "./helpers";

describe("stripPreambleAggressive", () => {
  it("strips polished Markdown preamble before first H2", () => {
    const input =
      "Here is the polished Markdown blog article:\n\n## Real Title\n\nBody text.";
    const { text, stripped } = stripPreambleAggressive(input);
    expect(stripped).toBe(true);
    expect(text.startsWith("## Real Title")).toBe(true);
  });

  it("strips based-on-provided preamble", () => {
    const input =
      "Based on the provided input and rules, here is the polished Markdown article:\n\n## Hed\n\nOk.";
    const { text, stripped } = stripPreambleAggressive(input);
    expect(stripped).toBe(true);
    expect(text).toContain("## Hed");
  });

  it("leaves clean markdown untouched", () => {
    const input = "## Clean\n\nNo preamble here.";
    const { text, stripped } = stripPreambleAggressive(input);
    expect(stripped).toBe(false);
    expect(text).toBe(input);
  });
});

describe("mapTags", () => {
  it("maps aliases to canonical slugs", () => {
    const { slugs } = mapTags([
      "MACHINE LEARNING",
      "NATURAL LANGUAGES PROCESSING",
      "AI SAFETY",
    ]);
    expect(slugs).toContain("machine-learning");
    expect(slugs).toContain("natural-language-processing");
    expect(slugs).toContain("ai-safety-alignment");
  });

  it("drops noise tags", () => {
    const { slugs, dropped } = mapTags([
      "AI",
      "RESEARCH",
      "OpenAI",
      "DEEP LEARNING",
    ]);
    expect(slugs).toEqual(["deep-learning"]);
    expect(dropped).toEqual(expect.arrayContaining(["AI", "RESEARCH", "OpenAI"]));
  });
});

describe("slug deduplication", () => {
  it("generates stable slugs", () => {
    expect(generateSlug("Hello World!")).toBe("hello-world");
  });

  it("appends short id on collision", () => {
    const used = new Set<string>(["same-title"]);
    const second = ensureUniqueSlug("same-title", used, "abcd1234");
    expect(second).toBe("same-title-abcd1234");
    expect(used.has(second)).toBe(true);
  });
});

describe("source helpers", () => {
  it("normalizes NONE to null", () => {
    expect(normalizeSourceUrl("NONE")).toBeNull();
  });

  it("parses and collapses arxiv versions", () => {
    expect(
      parseArxivId("https://arxiv.org/abs/2509.08825v1"),
    ).toBe("2509.08825");
  });
});

describe("ingest auth and validation", () => {
  it("rejects missing or wrong secret", () => {
    expect(authorizeIngestSecret(null, "secret")).toBe(false);
    expect(authorizeIngestSecret("wrong", "secret")).toBe(false);
    expect(authorizeIngestSecret("secret", "secret")).toBe(true);
    expect(authorizeIngestSecret("secret", undefined)).toBe(false);
  });

  it("requires exactly three papers", () => {
    const bad = validateIngestPayload({
      edition_date: "2025-12-01",
      papers: [{ title: "A", summary_markdown: "## A" }],
    });
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.status).toBe(400);
      expect(bad.error).toMatch(/must be 3/);
    }
  });

  it("accepts a valid three-paper payload", () => {
    const paper = {
      title: "Paper",
      summary_markdown: "## Paper\n\nBody",
      source_url: "https://arxiv.org/abs/2501.00001",
      tags: ["large-language-models"],
    };
    const good = validateIngestPayload({
      edition_date: "2025-12-01",
      papers: [paper, { ...paper, title: "B" }, { ...paper, title: "C" }],
    });
    expect(good.ok).toBe(true);
  });
});
