import mongoose from "mongoose";
import type { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Candidate } from "@/lib/models/Candidate";
import { AllowedEmail } from "@/lib/models/AllowedEmail";
import { EMAIL_NOT_ALLOWED_MESSAGE } from "@/lib/allowed-emails";
import { jsonError, jsonOk } from "@/lib/api-response";
import { createCandidateSchema } from "@/lib/validation";

class EmailNotAllowedError extends Error {}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createCandidateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Invalid candidate data.",
      parsed.error.flatten().fieldErrors
    );
  }

  await connectToDatabase();
  const email = parsed.data.email.trim().toLowerCase();

  // Claiming the allowlist slot and creating the candidate must succeed or
  // fail together — otherwise a failed Candidate.create() after a
  // successful claim would burn the email's one-time use with no candidate
  // to show for it. Same transaction shape as submit/route.ts.
  const dbSession = await mongoose.startSession();
  let candidateId: string;
  try {
    await dbSession.withTransaction(async () => {
      // Atomically claims the allowlist slot in one round-trip: matches only
      // if the email exists and is either unused or marked unlimitedUse, so
      // "not found", "already used", and "unlimited" are all handled without
      // a race window between two concurrent requests for the same email.
      // For unlimitedUse docs this keeps matching on every attempt, so
      // usedAt ends up meaning "last used at" rather than "consumed at" for
      // those rows.
      const allowed = await AllowedEmail.findOneAndUpdate(
        { email, $or: [{ usedAt: null }, { unlimitedUse: true }] },
        { $set: { usedAt: new Date() } },
        { new: true, session: dbSession }
      );
      if (!allowed) {
        throw new EmailNotAllowedError();
      }

      const [candidate] = await Candidate.create(
        [{ ...parsed.data, email }],
        { session: dbSession }
      );
      candidateId = candidate._id.toString();
    });
  } catch (err) {
    if (err instanceof EmailNotAllowedError) {
      return jsonError(403, "EMAIL_NOT_ALLOWED", EMAIL_NOT_ALLOWED_MESSAGE);
    }
    throw err;
  } finally {
    await dbSession.endSession();
  }

  return jsonOk({ id: candidateId! }, 201);
}
