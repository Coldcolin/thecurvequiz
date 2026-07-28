"use client";

import { useMemo, useState } from "react";
import { TRACKS } from "@/lib/constants";
import type { AdminResultRow } from "@/types";

type SortKey = "candidateName" | "submittedAt" | "recommendedTrack";

export function ResultsTable({ rows }: { rows: AdminResultRow[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("submittedAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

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

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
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
        No completed assessments yet.
      </p>
    );
  }

  return (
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
          {sorted.map((row) => (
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
  );
}
