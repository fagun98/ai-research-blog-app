import Link from "next/link";
import { BRAND_NAME, TAGLINE } from "@/lib/constants";
import { Rule } from "./Rule";

export function Masthead() {
  return (
    <header className="pt-8 pb-4 text-center">
      <p className="font-sans text-[0.7rem] uppercase tracking-[0.28em] text-ink-muted mb-3">
        An independent AI research digest
      </p>
      <Rule double animated className="mb-4" />
      <Link href="/" className="group inline-block">
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-ink group-hover:text-accent transition-colors duration-300">
          {BRAND_NAME}
        </h1>
      </Link>
      <p className="mt-3 font-sans text-xs sm:text-sm font-smallcaps text-ink-muted">
        {TAGLINE}
      </p>
      <Rule double animated className="mt-4" />
    </header>
  );
}
