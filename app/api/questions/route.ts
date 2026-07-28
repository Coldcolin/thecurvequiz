import { connectToDatabase } from "@/lib/db";
import { Question } from "@/lib/models/Question";
import { jsonOk } from "@/lib/api-response";
import type { QuestionDTO } from "@/types";

export async function GET() {
  await connectToDatabase();

  const questions = await Question.find().sort({ order: 1 }).lean();

  // Explicit allowlist mapping (never a spread) so weights can never leak
  // to the client, even if the schema grows fields later.
  const dtos: QuestionDTO[] = questions.map((q) => ({
    id: q._id.toString(),
    order: q.order,
    type: q.type,
    text: q.text,
    ...(q.description ? { description: q.description } : {}),
    options: q.options.map((o) => ({ id: o.id, label: o.label })),
  }));

  return jsonOk({ questions: dtos });
}
