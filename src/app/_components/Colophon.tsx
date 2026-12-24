import { BRAND_CONFIG, BRAND_NAME, TAGLINE } from "@/lib/constants";
import { Rule } from "./Rule";

export function Colophon() {
  return (
    <footer className="mt-16 bg-paper-deep border-t border-rule">
      <div className="max-w-6xl mx-auto px-5 py-10">
        <Rule double className="mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-display text-2xl text-ink">{BRAND_NAME}</p>
            <p className="mt-2 font-serif text-sm text-ink-muted">{TAGLINE}</p>
          </div>
          <div className="font-sans text-xs uppercase tracking-[0.14em] text-ink-muted space-y-2">
            <p>Edited by {BRAND_CONFIG.author.name}</p>
            <p>Printed on the open web</p>
            <p>
              <a
                href="/feed.xml"
                className="hover:text-accent transition-colors"
              >
                RSS feed
              </a>
            </p>
          </div>
          <div className="font-sans text-xs tracking-wide text-ink-muted space-y-2">
            {BRAND_CONFIG.author.social?.twitter && (
              <p>
                <a
                  href={BRAND_CONFIG.author.social.twitter}
                  className="hover:text-accent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  X / Twitter
                </a>
              </p>
            )}
            {BRAND_CONFIG.author.social?.linkedin && (
              <p>
                <a
                  href={BRAND_CONFIG.author.social.linkedin}
                  className="hover:text-accent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </p>
            )}
            {BRAND_CONFIG.author.social?.github && (
              <p>
                <a
                  href={BRAND_CONFIG.author.social.github}
                  className="hover:text-accent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </p>
            )}
          </div>
        </div>
        <p className="mt-8 font-sans text-[0.7rem] uppercase tracking-[0.16em] text-ink-muted">
          © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
