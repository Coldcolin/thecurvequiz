import { allowedEmailSchema } from "@/lib/validation";

export const EMAIL_NOT_ALLOWED_MESSAGE =
  "That email isn't recognized. Double-check for typos, or reach out if you think this is a mistake.";

/** A single cell value as read from an uploaded worksheet row. */
export type CellValue = unknown;

function cellToString(value: CellValue): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (Array.isArray(obj.richText)) {
      return obj.richText
        .map((part) =>
          typeof part === "object" && part !== null && "text" in part
            ? String((part as { text: unknown }).text)
            : ""
        )
        .join("")
        .trim();
    }
    if (typeof obj.text === "string") return obj.text.trim();
    if ("result" in obj) return cellToString(obj.result);
  }
  return "";
}

function looksLikeEmail(value: string): boolean {
  return allowedEmailSchema.safeParse(value).success;
}

function normalizeHeader(value: CellValue): string {
  return cellToString(value).toLowerCase().replace(/[^a-z]/g, "");
}

/**
 * Finds the column whose header mentions "email" (tolerant of punctuation,
 * e.g. "E-mail Address") and returns every raw cell value beneath it. Falls
 * back to column 0 for headerless, data-only sheets — in that case only
 * cells that already look like an email are kept, so a stray title row
 * doesn't get treated as data.
 */
export function extractEmailColumn(rows: CellValue[][]): string[] {
  if (rows.length === 0) return [];

  const headerRow = rows[0];
  const emailColumnIndex = headerRow.findIndex((cell) => normalizeHeader(cell).includes("email"));

  if (emailColumnIndex !== -1) {
    return rows
      .slice(1)
      .map((row) => cellToString(row[emailColumnIndex]))
      .filter((value) => value.length > 0);
  }

  return rows.map((row) => cellToString(row[0])).filter((value) => looksLikeEmail(value));
}

export interface NormalizedEmails {
  valid: string[];
  invalidCount: number;
  duplicatesInFile: number;
}

/** Trims, lowercases, validates, and dedupes a raw list of extracted cell values. */
export function normalizeAndDedupeEmails(raw: string[]): NormalizedEmails {
  const seen = new Set<string>();
  const valid: string[] = [];
  let invalidCount = 0;
  let duplicatesInFile = 0;

  for (const rawValue of raw) {
    const email = rawValue.trim().toLowerCase();
    if (!looksLikeEmail(email)) {
      invalidCount += 1;
      continue;
    }
    if (seen.has(email)) {
      duplicatesInFile += 1;
      continue;
    }
    seen.add(email);
    valid.push(email);
  }

  return { valid, invalidCount, duplicatesInFile };
}
