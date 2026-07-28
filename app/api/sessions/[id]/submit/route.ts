import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { Question } from "@/lib/models/Question";
import { Result } from "@/lib/models/Result";
import { Session } from "@/lib/models/Session";
import { jsonError, jsonOk } from "@/lib/api-response";
import { objectIdSchema } from "@/lib/validation";
import { computeResult } from "@/lib/scoring";
import { deriveInsights } from "@/lib/insights";
import type { Dimension } from "@/lib/dimensions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) {
    return jsonError(400, "VALIDATION_ERROR", "Invalid session id.");
  }

  // Optional body: { allowPartial: true } is sent only by the timer's
  // auto-submit-on-expiry path, so a candidate who runs out of time before
  // answering everything still gets scored on what they did answer, instead
  // of a hard rejection. A normal manual submit sends no body (or `{}`) and
  // keeps the strict "every question must be answered" behavior.
  const body = await request.json().catch(() => ({}));
  const allowPartial = (body as { allowPartial?: boolean })?.allowPartial === true;

  await connectToDatabase();

  const session = await Session.findById(id);
  if (!session) {
    return jsonError(404, "NOT_FOUND", "Session not found.");
  }

  if (session.status === "completed") {
    // Idempotent: retrying a submit after a network blip should not error.
    const existing = await Result.findOne({ sessionId: id });
    if (existing) {
      return jsonOk(
        { id: existing._id.toString(), sessionId: id },
        200
      );
    }
  }

  const questions = await Question.find().lean();

  const scoringResult = computeResult(
    questions.map((q) => ({
      id: q._id.toString(),
      options: q.options.map((o) => ({ id: o.id, weights: o.weights })),
    })),
    session.answers.map((a) => ({
      questionId: a.questionId.toString(),
      optionId: a.optionId,
    })),
    { allowPartial }
  );

  if (!scoringResult.ok) {
    return jsonError(422, "INCOMPLETE_SESSION", "Not all questions have been answered.", {
      missingQuestionIds: scoringResult.missingQuestionIds,
    });
  }

  const insights = deriveInsights(
    scoringResult.recommendedTrack,
    questions.map((q) => ({
      id: q._id.toString(),
      dimension: q.dimension as Dimension,
      options: q.options.map((o) => ({ id: o.id, weights: o.weights })),
    })),
    session.answers.map((a) => ({
      questionId: a.questionId.toString(),
      optionId: a.optionId,
    }))
  );

  const dbSession = await mongoose.startSession();
  let resultId: string;
  try {
    await dbSession.withTransaction(async () => {
      const [created] = await Result.create(
        [
          {
            sessionId: session._id,
            candidateId: session.candidateId,
            scores: scoringResult.scores,
            recommendedTrack: scoringResult.recommendedTrack,
            ...(scoringResult.secondaryTrack
              ? { secondaryTrack: scoringResult.secondaryTrack }
              : {}),
            insights,
          },
        ],
        { session: dbSession }
      );
      resultId = created._id.toString();

      session.status = "completed";
      session.completedAt = new Date();
      await session.save({ session: dbSession });
    });
  } finally {
    await dbSession.endSession();
  }

  return jsonOk({ id: resultId!, sessionId: id }, 201);
}
