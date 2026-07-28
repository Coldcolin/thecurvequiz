"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ErrorState } from "@/components/ErrorState";
import type { AllowedEmailUploadSummary, ApiErrorBody } from "@/types";

export function EmailUploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<AllowedEmailUploadSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (uploading || !file) return;
    setUploading(true);
    setError(null);
    setSummary(null);

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/admin/allowed-emails", {
        method: "POST",
        body: formData,
      });

      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!res.ok) {
        const body: ApiErrorBody = await res.json();
        setError(body.error.message);
        return;
      }

      const data = (await res.json()) as AllowedEmailUploadSummary;
      setSummary(data);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="allowed-emails-file" className="text-sm font-medium text-foreground">
            Approved emails (.xlsx)
          </label>
          <input
            id="allowed-emails-file"
            type="file"
            accept=".xlsx"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="min-h-11 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground file:mr-4 file:rounded-full file:border-0 file:bg-brand file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-brand-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand"
          />
        </div>

        <button
          type="submit"
          disabled={uploading || !file}
          className="min-h-11 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {uploading ? "Uploading…" : "Upload"}
        </button>
      </form>

      {error && <ErrorState message={error} onRetry={() => setError(null)} />}

      {summary && (
        <div className="rounded-2xl border border-border bg-surface px-6 py-5 text-sm text-foreground">
          <p className="font-medium">Upload complete</p>
          <ul className="mt-2 space-y-1 text-foreground/70">
            <li>{summary.totalRows} email value(s) found</li>
            <li>{summary.added} added</li>
            <li>{summary.alreadyExisted} already on the list</li>
            {summary.duplicatesInFile > 0 && <li>{summary.duplicatesInFile} duplicate(s) in the file</li>}
            {summary.invalid > 0 && <li>{summary.invalid} invalid row(s) skipped</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
