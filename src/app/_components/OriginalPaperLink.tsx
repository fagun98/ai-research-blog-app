import type { Article } from "@/interfaces/article";
import cn from "classnames";

type OriginalPaperLinkProps = {
  article: Pick<Article, "source_url" | "arxiv_id">;
  /** full = "Original Paper ↗" / "arXiv ↗"; short = "Paper ↗"; arxivId = "arXiv: <id> ↗" */
  variant?: "full" | "short" | "arxivId";
  className?: string;
};

export function paperLinkLabel(
  article: Pick<Article, "source_url" | "arxiv_id">,
  variant: "full" | "short" | "arxivId" = "full",
): string | null {
  if (!article.source_url) return null;
  if (variant === "short") return "Paper ↗";
  if (variant === "arxivId" && article.arxiv_id) {
    return `arXiv: ${article.arxiv_id} ↗`;
  }
  if (article.arxiv_id) return "arXiv ↗";
  return "Original Paper ↗";
}

export function OriginalPaperLink({
  article,
  variant = "full",
  className,
}: OriginalPaperLinkProps) {
  const label = paperLinkLabel(article, variant);
  if (!article.source_url || !label) return null;

  return (
    <a
      href={article.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "font-sans uppercase tracking-[0.14em] text-accent link-ink",
        className,
      )}
    >
      {label}
    </a>
  );
}
