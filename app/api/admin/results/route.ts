import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import "@/lib/models/Candidate";
import { Result } from "@/lib/models/Result";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import type { AdminResultRow, Track } from "@/types";

const VALID_TRACKS: Track[] = ["frontend", "backend", "design"];

function csvField(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function toCsv(rows: AdminResultRow[]): string {
  const header = [
    "Name",
    "Email",
    "Submitted At",
    "Recommended Track",
    "Secondary Track",
    "Frontend %",
    "Backend %",
    "Design %",
  ];
  const lines = [header.map(csvField).join(",")];
  for (const row of rows) {
    lines.push(
      [
        row.candidateName,
        row.candidateEmail,
        row.submittedAt,
        row.recommendedTrack,
        row.secondaryTrack ?? "",
        String(row.scores.frontend),
        String(row.scores.backend),
        String(row.scores.design),
      ]
        .map(csvField)
        .join(",")
    );
  }
  return lines.join("\r\n");
}

export async function GET(request: Request) {
  // Defense in depth: proxy.ts is the primary gate for /api/admin/*, but
  // route handlers should never assume it's the only line of defense.
  const cookieStore = await cookies();
  if (!verifyAdminToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)) {
    return jsonError(401, "UNAUTHORIZED", "Admin authentication required.");
  }

  const url = new URL(request.url);
  const trackParam = url.searchParams.get("track");
  const format = url.searchParams.get("format");

  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (trackParam && VALID_TRACKS.includes(trackParam as Track)) {
    filter.recommendedTrack = trackParam;
  }

  // Only candidates with a completed Result appear — every listed column
  // (recommended track, score breakdown) assumes one exists. Abandoned
  // sessions are a documented future enhancement, not silently missing.
  const results = await Result.find(filter)
    .populate("candidateId", "name email")
    .sort({ createdAt: -1 })
    .lean();

  const rows: AdminResultRow[] = results.map((r) => {
    const candidate = r.candidateId as unknown as {
      name?: string;
      email?: string;
    } | null;
    return {
      resultId: r._id.toString(),
      candidateName: candidate?.name ?? "",
      candidateEmail: candidate?.email ?? "",
      submittedAt: r.createdAt.toISOString(),
      recommendedTrack: r.recommendedTrack as Track,
      ...(r.secondaryTrack
        ? { secondaryTrack: r.secondaryTrack as Track }
        : {}),
      scores: r.scores,
    };
  });

  if (format === "csv") {
    return new Response(toCsv(rows), {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="results.csv"',
      },
    });
  }

  return jsonOk({ items: rows });
}
