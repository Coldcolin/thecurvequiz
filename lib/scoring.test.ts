import { describe, expect, it } from "vitest";
import { computeResult } from "@/lib/scoring";
import type { ScoringAnswer, ScoringQuestion, Track, Weights } from "@/types";

function weights(overrides: Partial<Weights> = {}): Weights {
  return { frontend: 0, backend: 0, design: 0, ...overrides };
}

/**
 * A minimal two-option question: choosing "yes" awards `weight` points to
 * `track`, choosing "no" awards nothing. Its maxPossible contribution to
 * `track` is always `weight` regardless of which option is chosen, since
 * maxPossible is defined off the best-available option, not the chosen one.
 * This makes it easy to hand-construct fixtures with exact, predictable
 * totals and percentages.
 */
function creditQuestion(
  id: string,
  track: Track,
  weight: number
): ScoringQuestion {
  return {
    id,
    options: [
      { id: "yes", weights: weights({ [track]: weight }) },
      { id: "no", weights: weights() },
    ],
  };
}

function answer(questionId: string, optionId: string): ScoringAnswer {
  return { questionId, optionId };
}

describe("computeResult", () => {
  it("normal case: recommends the clear-margin winner with no secondary track", () => {
    const frontendQs = [
      creditQuestion("f1", "frontend", 3),
      creditQuestion("f2", "frontend", 3),
      creditQuestion("f3", "frontend", 3),
    ];
    const backendQs = [
      creditQuestion("b1", "backend", 3),
      creditQuestion("b2", "backend", 3),
    ];
    const designQs = [creditQuestion("d1", "design", 3)];
    const questions = [...frontendQs, ...backendQs, ...designQs];

    const answers = [
      ...frontendQs.map((q) => answer(q.id, "yes")), // 9/9 -> 100%
      answer("b1", "yes"),
      answer("b2", "no"), // 3/6 -> 50%
      answer("d1", "no"), // 0/3 -> 0%
    ];

    const result = computeResult(questions, answers);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.scores).toEqual({ frontend: 100, backend: 50, design: 0 });
    expect(result.recommendedTrack).toBe("frontend");
    expect(result.secondaryTrack).toBeUndefined();
  });

  it("hybrid case: within the 5-point threshold surfaces a secondary track", () => {
    const frontendQs = Array.from({ length: 25 }, (_, i) =>
      creditQuestion(`f${i}`, "frontend", 1)
    );
    const backendQs = Array.from({ length: 25 }, (_, i) =>
      creditQuestion(`b${i}`, "backend", 1)
    );
    const questions = [...frontendQs, ...backendQs];

    const answers = [
      ...frontendQs.slice(0, 20).map((q) => answer(q.id, "yes")), // 20/25 -> 80%
      ...frontendQs.slice(20).map((q) => answer(q.id, "no")),
      ...backendQs.slice(0, 19).map((q) => answer(q.id, "yes")), // 19/25 -> 76%
      ...backendQs.slice(19).map((q) => answer(q.id, "no")),
    ];

    const result = computeResult(questions, answers);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.scores.frontend).toBe(80);
    expect(result.scores.backend).toBe(76);
    expect(result.recommendedTrack).toBe("frontend");
    expect(result.secondaryTrack).toBe("backend");
  });

  it("hybrid boundary: an exact 5.0-point gap is treated as inclusive (hybrid)", () => {
    const frontendQs = Array.from({ length: 20 }, (_, i) =>
      creditQuestion(`f${i}`, "frontend", 1)
    );
    const backendQs = Array.from({ length: 20 }, (_, i) =>
      creditQuestion(`b${i}`, "backend", 1)
    );
    const questions = [...frontendQs, ...backendQs];

    const answers = [
      ...frontendQs.slice(0, 16).map((q) => answer(q.id, "yes")), // 16/20 -> 80%
      ...frontendQs.slice(16).map((q) => answer(q.id, "no")),
      ...backendQs.slice(0, 15).map((q) => answer(q.id, "yes")), // 15/20 -> 75%
      ...backendQs.slice(15).map((q) => answer(q.id, "no")),
    ];

    const result = computeResult(questions, answers);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.scores.frontend).toBe(80);
    expect(result.scores.backend).toBe(75);
    expect(result.recommendedTrack).toBe("frontend");
    expect(result.secondaryTrack).toBe("backend");
  });

  it("incomplete session: rejects with the exact set of missing question ids", () => {
    const questions = [
      creditQuestion("q1", "frontend", 3),
      creditQuestion("q2", "backend", 3),
      creditQuestion("q3", "design", 3),
      creditQuestion("q4", "frontend", 2),
      creditQuestion("q5", "backend", 2),
    ];
    const answers = [
      answer("q1", "yes"),
      answer("q2", "no"),
      answer("q3", "yes"),
      answer("q4", "does-not-exist"), // stale/invalid optionId -> counts as missing
      // q5 has no answer at all
    ];

    const result = computeResult(questions, answers);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("incomplete");
    expect(result.missingQuestionIds).toEqual(["q4", "q5"]);
  });

  it("exact ties at the top are broken deterministically by track priority", () => {
    const frontendQs = Array.from({ length: 10 }, (_, i) =>
      creditQuestion(`f${i}`, "frontend", 1)
    );
    const backendQs = Array.from({ length: 10 }, (_, i) =>
      creditQuestion(`b${i}`, "backend", 1)
    );
    const questions = [...frontendQs, ...backendQs];

    const answers = [
      ...frontendQs.slice(0, 7).map((q) => answer(q.id, "yes")), // 70%
      ...frontendQs.slice(7).map((q) => answer(q.id, "no")),
      ...backendQs.slice(0, 7).map((q) => answer(q.id, "yes")), // 70%
      ...backendQs.slice(7).map((q) => answer(q.id, "no")),
    ];

    const result = computeResult(questions, answers);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.scores.frontend).toBe(70);
    expect(result.scores.backend).toBe(70);
    expect(result.recommendedTrack).toBe("frontend");
    expect(result.secondaryTrack).toBe("backend");
  });

  it("a track with zero mapped questions is guarded against divide-by-zero", () => {
    const questions = [creditQuestion("q1", "frontend", 3)];
    const answers = [answer("q1", "yes")];

    const result = computeResult(questions, answers);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.scores).toEqual({ frontend: 100, backend: 0, design: 0 });
  });

  it("allowPartial: scores only the answered subset instead of rejecting as incomplete", () => {
    const questions = [
      creditQuestion("q1", "frontend", 3),
      creditQuestion("q2", "backend", 3),
      creditQuestion("q3", "design", 3),
      creditQuestion("q4", "frontend", 2),
      creditQuestion("q5", "backend", 2), // left unanswered, e.g. timer expired
    ];
    const answers = [
      answer("q1", "yes"), // frontend 3/3
      answer("q2", "no"), // backend 0/3
      answer("q3", "yes"), // design 3/3
      answer("q4", "no"), // frontend 0/2
    ];

    const result = computeResult(questions, answers, { allowPartial: true });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // Normalized over only the 4 answered questions (q5 excluded entirely
    // from both totalScore and maxPossible), not all 5.
    expect(result.scores).toEqual({ frontend: 60, backend: 0, design: 100 });
    expect(result.recommendedTrack).toBe("design");
  });

  it("allowPartial: zero answered questions doesn't throw, scores everything 0", () => {
    const questions = [
      creditQuestion("q1", "frontend", 3),
      creditQuestion("q2", "backend", 3),
    ];

    const result = computeResult(questions, [], { allowPartial: true });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.scores).toEqual({ frontend: 0, backend: 0, design: 0 });
  });
});
