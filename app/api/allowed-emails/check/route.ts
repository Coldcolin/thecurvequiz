import type { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { AllowedEmail } from "@/lib/models/AllowedEmail";
import { EMAIL_NOT_ALLOWED_MESSAGE } from "@/lib/allowed-emails";
import { jsonError, jsonOk } from "@/lib/api-response";
import { checkAllowedEmailSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = checkAllowedEmailSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Invalid email.",
      parsed.error.flatten().fieldErrors
    );
  }

  await connectToDatabase();
  const email = parsed.data.email.trim().toLowerCase();

  // Non-mutating: only a quick UX check before the rest of the form is
  // revealed. The real, race-safe claim happens in POST /api/candidates.
  const allowed = await AllowedEmail.findOne({
    email,
    $or: [{ usedAt: null }, { unlimitedUse: true }],
  }).lean();

  if (!allowed) {
    return jsonError(403, "EMAIL_NOT_ALLOWED", EMAIL_NOT_ALLOWED_MESSAGE);
  }

  return jsonOk({ ok: true });
}
