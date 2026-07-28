"use client";

export function LikertScale({
  options,
  selectedOptionId,
  onSelect,
}: {
  options: { id: string; label: string }[];
  selectedOptionId: string | null;
  onSelect: (optionId: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        {options.map((option, index) => {
          const selected = option.id === selectedOptionId;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelect(option.id)}
              aria-pressed={selected}
              aria-label={option.label}
              className={`flex size-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-full border-2 text-sm font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:size-16 ${
                selected
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-surface text-foreground/70 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md"
              }`}
            >
              {selected ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                <span aria-hidden="true">{index + 1}</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex items-start justify-between gap-2 text-xs text-foreground/60">
        <span className="max-w-20">{options[0]?.label}</span>
        <span className="max-w-20 text-right">
          {options[options.length - 1]?.label}
        </span>
      </div>
    </div>
  );
}
