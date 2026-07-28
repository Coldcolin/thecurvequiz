"use client";

import { TIMER_WARNING_THRESHOLD_MS } from "@/lib/constants";

export function CountdownTimer({ remainingMs }: { remainingMs: number }) {
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const isLow = remainingMs <= TIMER_WARNING_THRESHOLD_MS;

  return (
    <div
      role="timer"
      aria-label="Time remaining"
      className={`tabular-nums text-sm font-medium ${
        isLow ? "text-red-600 dark:text-red-400" : "text-foreground/60"
      }`}
    >
      {minutes}:{String(seconds).padStart(2, "0")}
    </div>
  );
}
