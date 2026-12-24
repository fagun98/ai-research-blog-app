import cn from "classnames";

type RuleProps = {
  className?: string;
  double?: boolean;
  animated?: boolean;
};

export function Rule({ className, double = false, animated = false }: RuleProps) {
  if (double) {
    return (
      <div className={cn("py-1", className)} aria-hidden>
        <div
          className={cn(
            "h-px w-full bg-rule",
            animated && "animate-rule-draw",
          )}
        />
        <div
          className={cn(
            "mt-1 h-[2px] w-full bg-ink",
            animated && "animate-rule-draw",
          )}
        />
      </div>
    );
  }

  return (
    <hr
      className={cn(
        "border-0 h-px w-full bg-rule",
        animated && "animate-rule-draw",
        className,
      )}
      aria-hidden
    />
  );
}
