import type { Track } from "@/types";

const PATHS: Record<Track, string> = {
  // window / layout
  frontend:
    "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5ZM3 9h18M8 9v12",
  // server / database
  backend:
    "M4 5h16v4H4V5ZM4 15h16v4H4v-4ZM7.5 7h.01M7.5 17h.01",
  // pen / compass
  design:
    "m14 4 6 6-9 9H5v-6l9-9ZM12.5 6.5 17.5 11.5",
};

export function TrackIcon({ track, className }: { track: Track; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={PATHS[track]} />
    </svg>
  );
}
