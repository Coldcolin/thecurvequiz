import type { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Question } from "@/lib/models/Question";
import { Session } from "@/lib/models/Session";
import { jsonError, jsonOk } from "@/lib/api-response";
import { objectIdSchema, patchAnswerSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) {
    return jsonError(400, "VALIDATION_ERROR", "Invalid session id.");
  }

  const body = await request.json().catch(() => null);
  const parsed = patchAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Invalid answer data.",
      parsed.error.flatten().fieldErrors
    );
  }
  const { questionId, optionId } = parsed.data;

  await connectToDatabase();

  const session = await Session.findById(id);
  if (!session) {
    return jsonError(404, "NOT_FOUND", "Session not found.");
  }
  if (session.status === "completed") {
    return jsonError(
      409,
      "CONFLICT",
      "This session has already been submitted and can no longer be edited."
    );
  }

  const question = await Question.findById(questionId).lean();
  const optionExists = question?.options.some((o) => o.id === optionId);
  if (!question || !optionExists) {
    return jsonError(
      400,
      "INVALID_ANSWER",
      "This question or option no longer exists."
    );
  }

  // "One answer per question": try updating an existing array element
  // first, then fall back to pushing a new one. Mongo has no operator for
  // a declarative "unique key within an array" upsert.
  const updated = await Session.findOneAndUpdate(
    { _id: id, "answers.questionId": questionId },
    {
      $set: {
        "answers.$.optionId": optionId,
        "answers.$.answeredAt": new Date(),
      },
    },
    { new: true }
  );

  const finalSession =
    updated ??
    (await Session.findOneAndUpdate(
      { _id: id },
      { $push: { answers: { questionId, optionId, answeredAt: new Date() } } },
      { new: true }
    ));

  return jsonOk({
    answeredQuestionIds:
      finalSession?.answers.map((a) => a.questionId.toString()) ?? [],
  });
}
