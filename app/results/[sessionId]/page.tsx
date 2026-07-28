"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState } from "@/components/ErrorState";
import { RevealAnimation } from "@/components/RevealAnimation";
import { ResultChart } from "@/components/ResultChart";
import { TrackIcon } from "@/components/TrackIcon";
import { MIN_REVEAL_MS, TRACKS } from "@/lib/constants";
import type { ResultDTO } from "@/types";

function minDelay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function ResultsPage() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params.sessionId;

  const [result, setResult] = useState<ResultDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [res] = await Promise.all([
        fetch(`/api/results/${sessionId}`),
        minDelay(MIN_REVEAL_MS),
      ]);
      if (!res.ok) {
        setError(
          res.status === 404
            ? "This assessment hasn't been submitted yet."
            : "We couldn't load your results."
        );
        return;
      }
      const data = (await res.json()) as ResultDTO;
      setResult(data);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    // Deliberate: results must be fetched from the server on mount, gated
    // behind a minimum reveal delay — there's no derived-data alternative.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    void load();
  }, [load]);

  return (
    <div className="flex flex-1 flex-col">
      <div className="no-print">
        <PageHeader />
      </div>
      <main className="mx-auto w-full max-w-[640px] flex-1 px-6 py-8 print:max-w-full print:px-0">
        {loading && <RevealAnimation />}
        {!loading && error && <ErrorState message={error} onRetry={retry} />}
        {!loading && !error && result && <ResultsContent result={result} />}
      </main>
    </div>
  );
}

function ResultsContent({ result }: { result: ResultDTO }) {
  const primary = TRACKS[result.recommendedTrack];
  const secondary = result.secondaryTrack ? TRACKS[result.secondaryTrack] : null;

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col items-center gap-4 text-center">
        <div
          className={`flex size-16 items-center justify-center rounded-2xl text-white dark:text-brand-foreground ${primary.bgClass}`}
        >
          <TrackIcon track={result.recommendedTrack} className="size-8" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground/60">Your best-fit track</p>
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
            {primary.label}
            {secondary && (
              <span className="block text-lg font-normal text-foreground/60">
                with strong {secondary.label} instincts
              </span>
            )}
          </h1>
        </div>
        <p className="max-w-md text-base text-foreground/70">
          {primary.description}
          {secondary &&
            ` You also showed real strength in ${secondary.label.toLowerCase()}, which makes you a flexible fit across both.`}
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Score breakdown</h2>
        <ResultChart scores={result.scores} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">What stood out</h2>
        <ul className="space-y-2">
          {result.insights.map((insight) => (
            <li key={insight} className="flex items-start gap-3 text-base text-foreground/80">
              <span
                className={`mt-1.5 size-1.5 shrink-0 rounded-full ${primary.bgClass}`}
                aria-hidden="true"
              />
              {insight}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold text-foreground">What&rsquo;s next</h2>
        <p className="text-sm text-foreground/70">
          Interested in exploring a {primary.label} role? Share these results
          with your recruiter or hiring contact — they&rsquo;ll use them to point
          you toward the track that fits best.
        </p>
      </section>

      <div className="no-print flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-brand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Download / Print
        </button>
        <Link
          href="/"
          className="min-h-11 rounded-full px-6 py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground"
        >
          Back to start
        </Link>
      </div>
    </div>
  );
}
