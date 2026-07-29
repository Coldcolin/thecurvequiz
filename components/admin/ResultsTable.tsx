"use client";

import { useMemo, useState } from "react";
import { TRACKS } from "@/lib/constants";
import type { AdminResultRow } from "@/types";

type SortKey = "candidateName" | "submittedAt" | "recommendedTrack";

const PAGE_SIZE = 20;

export function ResultsTable({
  rows,
  emptyMessage = "No completed assessments yet.",
}: {
  rows: AdminResultRow[];
  emptyMessage?: string;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("submittedAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageRows = sorted.slice(pageStart, pageStart + PAGE_SIZE);
  const showPager = sorted.length > PAGE_SIZE;
  const rangeStart = sorted.length === 0 ? 0 : pageStart + 1;
  const rangeEnd = Math.min(pageStart + PAGE_SIZE, sorted.length);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  }

  function sortAriaValue(key: SortKey): "ascending" | "descending" | "none" {
    if (key !== sortKey) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  function headerButton(key: SortKey, label: string) {
    const active = key === sortKey;
    return (
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className="flex items-center gap-1 text-left font-medium text-foreground/70 hover:text-foreground"
      >
        {label}
        <span aria-hidden="true" className="text-xs">
          {active ? (sortDir === "asc" ? "▲" : "▼") : ""}
        </span>
      </button>
    );
  }

  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-border bg-surface px-6 py-10 text-center text-sm text-foreground/60">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th scope="col" aria-sort={sortAriaValue("candidateName")} className="px-4 py-3">
                {headerButton("candidateName", "Name")}
              </th>
              <th scope="col" className="px-4 py-3 text-left font-medium text-foreground/70">
                Email
              </th>
              <th scope="col" aria-sort={sortAriaValue("submittedAt")} className="px-4 py-3">
                {headerButton("submittedAt", "Date")}
              </th>
              <th scope="col" aria-sort={sortAriaValue("recommendedTrack")} className="px-4 py-3">
                {headerButton("recommendedTrack", "Recommended")}
              </th>
              <th scope="col" className="px-4 py-3 text-left font-medium text-foreground/70">
                Score breakdown
              </th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row) => (
              <tr key={row.resultId} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-foreground">{row.candidateName}</td>
                <td className="px-4 py-3 text-foreground/70">{row.candidateEmail}</td>
                <td className="px-4 py-3 text-foreground/70">
                  {new Date(row.submittedAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium text-white dark:text-brand-foreground ${TRACKS[row.recommendedTrack].bgClass}`}
                  >
                    {TRACKS[row.recommendedTrack].shortLabel}
                  </span>
                  {row.secondaryTrack && (
                    <span className="ml-1 text-xs text-foreground/50">
                      + {TRACKS[row.secondaryTrack].shortLabel}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-foreground/70">
                  F {row.scores.frontend}% · B {row.scores.backend}% · D {row.scores.design}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showPager && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-foreground/70">
          <p>
            Showing {rangeStart}–{rangeEnd} of {sorted.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-9 rounded-full border border-border bg-surface px-4 py-1.5 font-medium text-foreground transition-colors hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-9 rounded-full border border-border bg-surface px-4 py-1.5 font-medium text-foreground transition-colors hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
