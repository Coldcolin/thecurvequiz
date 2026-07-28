import type { Track } from "@/types";

export const TRACKS: Record<
  Track,
  {
    label: string;
    shortLabel: string;
    bgClass: string;
    description: string;
  }
> = {
  frontend: {
    label: "Frontend Engineering",
    shortLabel: "Frontend",
    bgClass: "bg-track-frontend",
    description:
      "You gravitate toward the surface people actually touch — turning interaction, motion, and visual detail into something that feels considered.",
  },
  backend: {
    label: "Backend Engineering",
    shortLabel: "Backend",
    bgClass: "bg-track-backend",
    description:
      "You think in systems — data, reliability, and the invisible plumbing that makes everything else possible — before you think in pixels.",
  },
  design: {
    label: "Product Design",
    shortLabel: "Product Design",
    bgClass: "bg-track-design",
    description:
      "You start from the problem and the person experiencing it, framing and reframing before committing to a single solution.",
  },
};

export const TRACK_ORDER: Track[] = ["frontend", "backend", "design"];

export const HYBRID_THRESHOLD_POINTS = 5;

export const TOTAL_QUESTIONS = 24;
export const ESTIMATED_MINUTES = 8;

export const QUIZ_TIME_LIMIT_MINUTES = 10;
export const QUIZ_TIME_LIMIT_MS = QUIZ_TIME_LIMIT_MINUTES * 60_000;
export const TIMER_WARNING_THRESHOLD_MS = 60_000;

// Minimum time the results page stays on its reveal animation before
// showing the score breakdown, even if data loads instantly.
export const MIN_REVEAL_MS = 1500;

// Delay before auto-advancing to the next question after selecting an
// answer, so the selected-state animation has time to be seen.
export const AUTO_ADVANCE_DELAY_MS = 400;
