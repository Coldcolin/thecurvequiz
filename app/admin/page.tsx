"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState } from "@/components/ErrorState";
import { TrackFilter } from "@/components/admin/TrackFilter";
import { ExportButton } from "@/components/admin/ExportButton";
import { ResultsTable } from "@/components/admin/ResultsTable";
import type { AdminResultRow, Track } from "@/types";

export default function AdminPage() {
  const router = useRouter();
  const [track, setTrack] = useState<Track | "all">("all");
  const [rows, setRows] = useState<AdminResultRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (selectedTrack: Track | "all") => {
      setError(null);
      try {
        const query = selectedTrack === "all" ? "" : `?track=${selectedTrack}`;
        const res = await fetch(`/api/admin/results${query}`);
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        if (!res.ok) {
          setError("Couldn't load results.");
          return;
        }
        const data = (await res.json()) as { items: AdminResultRow[] };
        setRows(data.items);
      } catch {
        setError("Couldn't reach the server. Check your connection and try again.");
      }
    },
    [router]
  );

  useEffect(() => {
    // Deliberate: the results table must refetch from the server whenever
    // the track filter changes — there's no derived-data alternative.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(track);
  }, [track, load]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Candidate results
          </h1>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/emails"
              className="text-sm font-medium text-foreground/60 transition-colors hover:text-foreground"
            >
              Approved emails
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-medium text-foreground/60 transition-colors hover:text-foreground"
            >
              Log out
            </button>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <TrackFilter value={track} onChange={setTrack} />
          <ExportButton track={track} />
        </div>

        {error && <ErrorState message={error} onRetry={() => load(track)} />}
        {!error && rows === null && (
          <p className="text-sm text-foreground/60">Loading…</p>
        )}
        {!error && rows !== null && <ResultsTable rows={rows} />}
      </main>
    </div>
  );
}
