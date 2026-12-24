import type { Edition } from "@/interfaces/article";

type EditionHeaderProps = {
  edition: Edition | null;
  volume?: number;
  issue?: number;
};

function formatWeekOf(edition: Edition): string {
  const raw = edition.week_of || edition.edition_date;
  const d = new Date(`${raw}T12:00:00Z`);
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function EditionHeader({
  edition,
  volume = 1,
  issue,
}: EditionHeaderProps) {
  const issueNumber =
    issue ??
    (edition
      ? Number(edition.edition_date.replace(/-/g, "").slice(-4)) % 100 || 1
      : 1);
  const title = edition?.title || "Latest Dispatch";
  const weekLabel = edition ? formatWeekOf(edition) : "This week";

  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 py-3 font-sans text-xs sm:text-sm tracking-wide text-ink-muted">
      <p>
        <span className="text-accent font-semibold uppercase tracking-[0.18em]">
          Vol. {toRoman(volume)}
        </span>
        <span className="mx-2 text-rule">·</span>
        <span>No. {issueNumber}</span>
        <span className="mx-2 text-rule">·</span>
        <span>Week of {weekLabel}</span>
      </p>
      <p className="font-serif text-base text-ink">{title}</p>
    </div>
  );
}

function toRoman(n: number): string {
  const map: [number, string][] = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let num = n;
  let out = "";
  for (const [value, glyph] of map) {
    while (num >= value) {
      out += glyph;
      num -= value;
    }
  }
  return out || "I";
}
