import { connectToDatabase } from "@/lib/db";
import { Session } from "@/lib/models/Session";
import { jsonError, jsonOk } from "@/lib/api-response";
import { objectIdSchema } from "@/lib/validation";
import type { SessionDTO } from "@/types";

/**
 * Added beyond the spec's literal 7-route list: a read counterpart to the
 * PATCH answers endpoint. Necessary because "resume from the last
 * unanswered question" has no way to learn a session's existing answers
 * otherwise. Only ever exposes questionId/optionId pairs, never weights.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) {
    return jsonError(400, "VALIDATION_ERROR", "Invalid session id.");
  }

  await connectToDatabase();

  const session = await Session.findById(id).lean();
  if (!session) {
    return jsonError(404, "NOT_FOUND", "Session not found.");
  }

  const dto: SessionDTO = {
    id: session._id.toString(),
    status: session.status,
    answers: session.answers.map((a) => ({
      questionId: a.questionId.toString(),
      optionId: a.optionId,
    })),
    startedAt: session.startedAt.toISOString(),
  };

  return jsonOk(dto);
}
