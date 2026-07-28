import { describe, expect, it } from "vitest";
import { extractEmailColumn, normalizeAndDedupeEmails } from "@/lib/allowed-emails";

describe("extractEmailColumn", () => {
  it("detects a header cell mentioning email, tolerant of punctuation", () => {
    const rows = [
      ["Name", "E-mail Address", "Role"],
      ["Ada", "ada@example.com", "Engineer"],
      ["Grace", "grace@example.com", "Engineer"],
    ];
    expect(extractEmailColumn(rows)).toEqual(["ada@example.com", "grace@example.com"]);
  });

  it("falls back to column 0 when no header cell mentions email", () => {
    const rows = [["ada@example.com"], ["grace@example.com"]];
    expect(extractEmailColumn(rows)).toEqual(["ada@example.com", "grace@example.com"]);
  });

  it("skips a non-email title row when falling back to column 0", () => {
    const rows = [["Approved candidates"], ["ada@example.com"]];
    expect(extractEmailColumn(rows)).toEqual(["ada@example.com"]);
  });

  it("filters out blank cells under a detected header", () => {
    const rows = [["Email"], ["ada@example.com"], [""], [null], ["grace@example.com"]];
    expect(extractEmailColumn(rows)).toEqual(["ada@example.com", "grace@example.com"]);
  });

  it("returns an empty list for an empty sheet", () => {
    expect(extractEmailColumn([])).toEqual([]);
  });
});

describe("normalizeAndDedupeEmails", () => {
  it("trims, lowercases, and passes through valid emails", () => {
    const result = normalizeAndDedupeEmails(["  Ada@Example.com  "]);
    expect(result).toEqual({ valid: ["ada@example.com"], invalidCount: 0, duplicatesInFile: 0 });
  });

  it("counts case-insensitive duplicates within the same file separately from valid emails", () => {
    const result = normalizeAndDedupeEmails(["ada@example.com", "ADA@EXAMPLE.COM"]);
    expect(result).toEqual({ valid: ["ada@example.com"], invalidCount: 0, duplicatesInFile: 1 });
  });

  it("counts malformed values as invalid rather than throwing", () => {
    const result = normalizeAndDedupeEmails(["not-an-email", "ada@example.com"]);
    expect(result).toEqual({ valid: ["ada@example.com"], invalidCount: 1, duplicatesInFile: 0 });
  });
});
