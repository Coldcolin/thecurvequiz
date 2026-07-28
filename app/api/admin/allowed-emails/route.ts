import ExcelJS from "exceljs";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { AllowedEmail } from "@/lib/models/AllowedEmail";
import { extractEmailColumn, normalizeAndDedupeEmails, type CellValue } from "@/lib/allowed-emails";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/admin-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import type { AllowedEmailUploadSummary } from "@/types";

export async function POST(request: Request) {
  // Defense in depth: proxy.ts is the primary gate for /api/admin/*, but
  // route handlers should never assume it's the only line of defense.
  const cookieStore = await cookies();
  if (!verifyAdminToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)) {
    return jsonError(401, "UNAUTHORIZED", "Admin authentication required.");
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!file || !(file instanceof File)) {
    return jsonError(400, "MISSING_FILE", 'Attach an .xlsx file under the "file" field.');
  }
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return jsonError(400, "INVALID_FILE_TYPE", "Only .xlsx files are supported.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = new ExcelJS.Workbook();
  try {
    // exceljs/index.d.ts declares its own global `Buffer extends ArrayBuffer`
    // shim that merges with (and is incompatible with) @types/node's real
    // Buffer, so no cast to "Buffer" can satisfy the checker here. The `any`
    // escape is deliberate — same object at runtime either way.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await workbook.xlsx.load(buffer as any);
  } catch {
    return jsonError(400, "PARSE_ERROR", "Couldn't read that file. Make sure it's a valid .xlsx file.");
  }

  // Only the first sheet is read; if admins maintain multi-sheet workbooks,
  // later sheets are silently skipped by design (documented on the upload page).
  const sheet = workbook.worksheets[0];
  if (!sheet) {
    return jsonError(400, "EMPTY_FILE", "That workbook doesn't have any sheets.");
  }

  const rows: CellValue[][] = [];
  sheet.eachRow({ includeEmpty: true }, (row) => {
    const values = row.values as CellValue[];
    rows.push(values.slice(1));
  });

  const rawEmails = extractEmailColumn(rows);
  if (rawEmails.length === 0) {
    return jsonError(
      400,
      "NO_EMAILS_FOUND",
      "Couldn't find an email column. Add a header cell containing \"email\", or put emails in the first column."
    );
  }

  const { valid, invalidCount, duplicatesInFile } = normalizeAndDedupeEmails(rawEmails);
  if (valid.length === 0) {
    return jsonError(400, "NO_VALID_EMAILS", "None of the values found looked like a valid email address.");
  }

  await connectToDatabase();

  // $setOnInsert only fires on the insert branch of the upsert, so
  // re-uploading a file containing an already-used or unlimited-use email
  // leaves its usedAt/unlimitedUse state untouched.
  const result = await AllowedEmail.bulkWrite(
    valid.map((email) => ({
      updateOne: {
        filter: { email },
        update: { $setOnInsert: { email, unlimitedUse: false, usedAt: null } },
        upsert: true,
      },
    })),
    { ordered: false }
  );

  const summary: AllowedEmailUploadSummary = {
    totalRows: rawEmails.length,
    added: result.upsertedCount,
    alreadyExisted: valid.length - result.upsertedCount,
    invalid: invalidCount,
    duplicatesInFile,
  };

  return jsonOk(summary);
}
