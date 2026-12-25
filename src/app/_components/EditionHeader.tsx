import type { Edition } from "@/interfaces/article";
import { AddToHomeScreen } from "@/app/_components/AddToHomeScreen";

type EditionHeaderProps = {
  edition: Edition | null;
  volume?: number;
  issue?: number;
  location?: string;
};

function formatWeekOf(edition: Edition): string {
  const raw = edition.week_of || edition.edition_date;
  const d = new Date(`${raw}T12:00:00Z`);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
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
  location = "New York",
}: EditionHeaderProps) {
  const issueNumber =
    issue ??
    (edition
      ? Number(edition.edition_date.replace(/-/g, "").slice(-4)) % 100 || 1
      : 1);
  const title = edition?.title || "Latest Dispatch";
  const weekLabel = edition ? formatWeekOf(edition) : "This week";

  return (
    <div className="mt-3 border-y border-ink py-[0.35rem]">
      <div className="border-y border-rule py-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 font-sans text-[0.68rem] sm:text-xs tracking-[0.12em] uppercase text-ink-muted">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-accent font-semibold tracking-[0.18em]">
              Vol. {toRoman(volume)}
            </span>
            <span className="text-rule" aria-hidden>
              |
            </span>
            <span>No. {issueNumber}</span>
            <span className="text-rule" aria-hidden>
              |
            </span>
            <span>{weekLabel}</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 lg:justify-end">
            <span className="normal-case tracking-normal font-serif text-sm text-ink">
              {title}
            </span>
            <span className="text-rule" aria-hidden>
              |
            </span>
            <span>{location}</span>
            <AddToHomeScreen />
          </p>
        </div>
      </div>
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
