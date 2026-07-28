import type { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Candidate } from "@/lib/models/Candidate";
import { Session } from "@/lib/models/Session";
import { jsonError, jsonOk } from "@/lib/api-response";
import { createSessionSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createSessionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Invalid session data.",
      parsed.error.flatten().fieldErrors
    );
  }

  await connectToDatabase();

  const candidate = await Candidate.findById(parsed.data.candidateId);
  if (!candidate) {
    return jsonError(404, "NOT_FOUND", "Candidate not found.");
  }

  const session = await Session.create({ candidateId: candidate._id });

  return jsonOk({ id: session._id.toString(), status: session.status }, 201);
}
