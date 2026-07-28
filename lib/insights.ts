import { DIMENSIONS, type Dimension } from "@/lib/dimensions";
import type { ScoringAnswer, Track, Weights } from "@/types";

interface InsightQuestion {
  id: string;
  dimension: Dimension;
  options: { id: string; weights: Weights }[];
}

/**
 * Ranks the recommended track's 5 dimensions by how strongly the
 * candidate's chosen answers scored that track on questions tagged with
 * each dimension, and returns the top 4 as templated bullet insights.
 * Always returns exactly 4 (well within the spec's "3-4" range) since
 * every dimension starts at a 0 baseline — there's no fallback branch to
 * get wrong when signal is thin.
 */
export function deriveInsights(
  recommendedTrack: Track,
  questions: InsightQuestion[],
  answers: ScoringAnswer[]
): string[] {
  const trackDimensions = (Object.keys(DIMENSIONS) as Dimension[]).filter(
    (d) => DIMENSIONS[d].track === recommendedTrack
  );

  const scoreByDimension = new Map<Dimension, number>(
    trackDimensions.map((d) => [d, 0])
  );

  const answerByQuestionId = new Map(answers.map((a) => [a.questionId, a]));

  for (const question of questions) {
    if (!scoreByDimension.has(question.dimension)) continue;
    const answer = answerByQuestionId.get(question.id);
    if (!answer) continue;
    const option = question.options.find((o) => o.id === answer.optionId);
    if (!option) continue;
    const current = scoreByDimension.get(question.dimension) ?? 0;
    scoreByDimension.set(
      question.dimension,
      current + option.weights[recommendedTrack]
    );
  }

  return [...scoreByDimension.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([dimension]) => DIMENSIONS[dimension].insight);
}
