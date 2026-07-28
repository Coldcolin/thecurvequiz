import { TRACKS, TRACK_ORDER } from "@/lib/constants";
import type { Track } from "@/types";

export function TrackFilter({
  value,
  onChange,
}: {
  value: Track | "all";
  onChange: (value: Track | "all") => void;
}) {
  const options: { value: Track | "all"; label: string }[] = [
    { value: "all", label: "All tracks" },
    ...TRACK_ORDER.map((track) => ({ value: track, label: TRACKS[track].shortLabel })),
  ];

  return (
    <div role="group" aria-label="Filter by recommended track" className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`min-h-9 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              selected
                ? "border-brand bg-brand text-brand-foreground"
                : "border-border bg-surface text-foreground/70 hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
