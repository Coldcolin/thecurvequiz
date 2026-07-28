"use client";

const KEY_LABELS = ["A", "B", "C", "D"];

export function AnswerOption({
  label,
  index,
  selected,
  onSelect,
}: {
  label: string;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group flex min-h-[44px] w-full items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        selected
          ? "border-brand bg-brand/10"
          : "border-border bg-surface hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
          selected
            ? "bg-brand text-brand-foreground"
            : "bg-surface-muted text-foreground/60 group-hover:text-foreground"
        }`}
      >
        {KEY_LABELS[index] ?? index + 1}
      </span>
      <span className="flex-1 text-base text-foreground">{label}</span>
      <span
        className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          selected ? "border-brand bg-brand text-brand-foreground" : "border-border text-transparent"
        }`}
        aria-hidden="true"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3.5"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
    </button>
  );
}
