import Link from "next/link";
import { BRAND_NAME, TAGLINE } from "@/lib/constants";
import { Rule } from "./Rule";

type MastheadProps = {
  dispatchCount?: number;
};

export function Masthead({ dispatchCount }: MastheadProps) {
  const countLabel =
    typeof dispatchCount === "number" && dispatchCount > 0
      ? `${dispatchCount} Dispatches Indexed`
      : "AI Research Archive";

  return (
    <header className="pt-6 sm:pt-8 pb-2">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)_minmax(0,1fr)] gap-3 md:gap-4 items-stretch">
        <aside className="hidden md:flex flex-col justify-center border border-rule bg-paper-deep/55 px-3 py-3 text-left">
          <p className="font-sans text-[0.62rem] uppercase tracking-[0.22em] text-accent mb-1">
            Edition ear
          </p>
          <p className="font-serif text-sm leading-snug text-ink">
            Daily AI Research Edition
          </p>
          <p className="mt-1 font-sans text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">
            Curated papers, plainly told
          </p>
        </aside>

        <div className="text-center px-1">
          <p className="font-sans text-[0.65rem] sm:text-[0.7rem] uppercase tracking-[0.28em] text-ink-muted mb-3">
            An independent AI research digest
          </p>
          <Rule double animated className="mb-4" />
          <Link href="/" className="group inline-block">
            <h1 className="font-display text-[2.35rem] sm:text-5xl md:text-6xl lg:text-[4.35rem] font-bold tracking-tight leading-[0.95] text-ink transition-colors duration-300 group-hover:text-accent">
              {BRAND_NAME}
            </h1>
          </Link>
          <p className="mt-3 font-sans text-xs sm:text-sm font-smallcaps text-ink-muted">
            {TAGLINE}
          </p>
          <Rule double animated className="mt-4" />
        </div>

        <aside className="hidden md:flex flex-col justify-center border border-rule bg-paper-deep/55 px-3 py-3 text-right">
          <p className="font-sans text-[0.62rem] uppercase tracking-[0.22em] text-accent mb-1">
            Archive ear
          </p>
          <p className="font-serif text-sm leading-snug text-ink">{countLabel}</p>
          <p className="mt-1 font-sans text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">
            New York · Open Web
          </p>
        </aside>
      </div>

      <div className="md:hidden mt-4 grid grid-cols-2 gap-2">
        <div className="border border-rule bg-paper-deep/55 px-3 py-2">
          <p className="font-sans text-[0.58rem] uppercase tracking-[0.18em] text-accent">
            Daily AI Research Edition
          </p>
        </div>
        <div className="border border-rule bg-paper-deep/55 px-3 py-2 text-right">
          <p className="font-sans text-[0.58rem] uppercase tracking-[0.18em] text-accent">
            {countLabel}
          </p>
        </div>
      </div>
    </header>
  );
}
