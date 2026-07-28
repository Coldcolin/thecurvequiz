import { HYBRID_THRESHOLD_POINTS, TRACK_ORDER } from "@/lib/constants";
import type {
  ScoringAnswer,
  ScoringQuestion,
  ScoringResult,
  Track,
  Weights,
} from "@/types";

function emptyWeights(): Weights {
  return { frontend: 0, backend: 0, design: 0 };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Pure, DB-agnostic scoring function. Computes each track's normalized
 * percentage from a question set and the answers given, and derives the
 * recommended (and optional secondary/hybrid) track.
 *
 * maxPossible[track] is defined as the sum, over every *scored* question, of
 * the best weight any single option of that question offers that track.
 * This is the only definition that both matches the spec's stated intent
 * ("normalize per-track so tracks with fewer mapped questions aren't
 * penalized") and keeps every percentage well-defined in [0, 100].
 *
 * By default every question must be answered, or scoring is rejected as
 * "incomplete" (used for a normal manual submit). Passing
 * `allowPartial: true` (used for auto-submit when a timer expires) instead
 * scores only the questions that were actually answered, normalizing over
 * just that answered subset so an early cutoff doesn't unfairly deflate
 * every track's percentage.
 */
export function computeResult(
  questions: ScoringQuestion[],
  answers: ScoringAnswer[],
  options?: { allowPartial?: boolean }
): ScoringResult {
  const allowPartial = options?.allowPartial ?? false;
  const answerByQuestionId = new Map(answers.map((a) => [a.questionId, a]));

  const missingQuestionIds: string[] = [];
  const scoredQuestions: ScoringQuestion[] = [];
  for (const question of questions) {
    const answer = answerByQuestionId.get(question.id);
    const option = answer
      ? question.options.find((o) => o.id === answer.optionId)
      : undefined;
    if (!option) {
      missingQuestionIds.push(question.id);
    } else {
      scoredQuestions.push(question);
    }
  }

  if (missingQuestionIds.length > 0 && !allowPartial) {
    return { ok: false, reason: "incomplete", missingQuestionIds };
  }

  const maxPossible = emptyWeights();
  const totalScore = emptyWeights();

  for (const question of scoredQuestions) {
    for (const track of TRACK_ORDER) {
      const bestForTrack = Math.max(
        0,
        ...question.options.map((o) => o.weights[track])
      );
      maxPossible[track] += bestForTrack;
    }

    const answer = answerByQuestionId.get(question.id)!;
    const chosenOption = question.options.find(
      (o) => o.id === answer.optionId
    )!;
    for (const track of TRACK_ORDER) {
      totalScore[track] += chosenOption.weights[track];
    }
  }

  const scores = emptyWeights();
  for (const track of TRACK_ORDER) {
    scores[track] =
      maxPossible[track] > 0
        ? round1((totalScore[track] / maxPossible[track]) * 100)
        : 0;
  }

  const [recommendedTrack, secondaryTrack] = pickTracks(scores);

  return {
    ok: true,
    scores,
    recommendedTrack,
    ...(secondaryTrack ? { secondaryTrack } : {}),
  };
}

function pickTracks(scores: Weights): [Track, Track | undefined] {
  const ranked = [...TRACK_ORDER].sort((a, b) => {
    const diff = scores[b] - scores[a];
    if (diff !== 0) return diff;
    // Exact ties broken by fixed priority order (TRACK_ORDER itself),
    // which is already the array's original relative order — Array.sort
    // is stable, so no further comparator logic is needed for ties.
    return 0;
  });

  const [top, runnerUp] = ranked;
  const gap = scores[top] - scores[runnerUp];
  const secondaryTrack = gap <= HYBRID_THRESHOLD_POINTS ? runnerUp : undefined;

  return [top, secondaryTrack];
}
