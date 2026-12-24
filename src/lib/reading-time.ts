export function readingMinutesFromMarkdown(markdown: string | null | undefined): number {
  const words = (markdown || "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
