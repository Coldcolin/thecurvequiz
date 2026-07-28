import type { Track } from "@/types";

export function ExportButton({ track }: { track: Track | "all" }) {
  const query = track === "all" ? "" : `&track=${track}`;

  return (
    <a
      href={`/api/admin/results?format=csv${query}`}
      className="flex min-h-9 items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-brand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
      >
        <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
      </svg>
      Export CSV
    </a>
  );
}
