import { connectToDatabase } from "@/lib/db";
import { Candidate } from "@/lib/models/Candidate";
import { Result } from "@/lib/models/Result";
import { jsonError, jsonOk } from "@/lib/api-response";
import { objectIdSchema } from "@/lib/validation";
import type { ResultDTO, Track } from "@/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  if (!objectIdSchema.safeParse(sessionId).success) {
    return jsonError(400, "VALIDATION_ERROR", "Invalid session id.");
  }

  await connectToDatabase();

  const result = await Result.findOne({ sessionId }).lean();
  if (!result) {
    return jsonError(
      404,
      "RESULT_NOT_FOUND",
      "This session has not been submitted yet."
    );
  }

  const candidate = await Candidate.findById(result.candidateId).lean();

  const dto: ResultDTO = {
    id: result._id.toString(),
    sessionId: result.sessionId.toString(),
    candidateName: candidate?.name ?? "",
    scores: result.scores,
    recommendedTrack: result.recommendedTrack as Track,
    ...(result.secondaryTrack
      ? { secondaryTrack: result.secondaryTrack as Track }
      : {}),
    insights: result.insights,
    createdAt: result.createdAt.toISOString(),
  };

  return jsonOk(dto);
}
