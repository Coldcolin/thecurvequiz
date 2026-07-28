"use client";

import { ErrorState } from "@/components/ErrorState";

export function TimeUpScreen({
  submitting,
  error,
  onRetry,
  onNext,
}: {
  submitting: boolean;
  error: string | null;
  onRetry: () => void;
  onNext: () => void;
}) {
  if (error) {
    return (
      <ErrorState
        title="Couldn't submit your assessment"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center">
      <h1 className="text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
        Time&rsquo;s up
      </h1>
      <p className="max-w-sm text-base text-foreground/70">
        {submitting
          ? "Submitting your answers…"
          : "Your answers have been submitted."}
      </p>
      <button
        type="button"
        onClick={onNext}
        disabled={submitting}
        className="min-h-11 rounded-full bg-brand px-6 py-2.5 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Next
      </button>
    </div>
  );
}
