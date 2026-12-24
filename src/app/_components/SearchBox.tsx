type SearchBoxProps = {
  q?: string;
  topic?: string;
  edition?: string;
};

export function SearchBox({ q = "", topic, edition }: SearchBoxProps) {
  return (
    <form method="get" action="/" className="py-4">
      {topic ? <input type="hidden" name="topic" value={topic} /> : null}
      {edition ? <input type="hidden" name="edition" value={edition} /> : null}
      <label htmlFor="site-search" className="sr-only">
        Search articles
      </label>
      <div className="flex items-end gap-3 border-b border-rule focus-within:border-ink transition-colors duration-300">
        <input
          id="site-search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search the archive"
          className="w-full bg-transparent py-2.5 font-serif text-base text-ink placeholder:text-ink-muted/70 outline-none"
        />
        <button
          type="submit"
          className="shrink-0 pb-2.5 font-sans text-xs uppercase tracking-[0.18em] text-accent hover:text-ink transition-colors duration-300"
        >
          Search
        </button>
      </div>
    </form>
  );
}
