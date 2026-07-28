"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ApiErrorBody, QuestionDTO, SessionDTO } from "@/types";
import { AUTO_ADVANCE_DELAY_MS, QUIZ_TIME_LIMIT_MS } from "@/lib/constants";
import { useCountdown } from "@/hooks/useCountdown";

const STORAGE_KEY = "curvequiz_session_id";

interface QuizState {
  loading: boolean;
  error: string | null;
  questions: QuestionDTO[];
  currentIndex: number;
  answers: Map<string, string>;
  submitting: boolean;
  saveError: boolean;
  deadline: number | null;
}

const INITIAL_STATE: QuizState = {
  loading: true,
  error: null,
  questions: [],
  currentIndex: 0,
  answers: new Map(),
  submitting: false,
  saveError: false,
  deadline: null,
};

export function useQuizSession() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session");

  const [state, setState] = useState<QuizState>(INITIAL_STATE);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Resolve the session id: URL is authoritative (survives a cleared
  // localStorage / bookmarked link), localStorage is a convenience fallback
  // that gets promoted back into the URL. Neither React state nor setState
  // is involved here — `sessionId` above is derived straight from
  // useSearchParams, so once router.replace() lands, this component
  // naturally re-renders with the new value. ---
  useEffect(() => {
    if (sessionId) {
      window.localStorage.setItem(STORAGE_KEY, sessionId);
      return;
    }

    const fromStorage = window.localStorage.getItem(STORAGE_KEY);
    if (fromStorage) {
      router.replace(`/quiz?session=${fromStorage}`);
      return;
    }

    router.replace("/");
  }, [sessionId, router]);

  const load = useCallback(
    async (id: string) => {
      try {
        const [questionsRes, sessionRes] = await Promise.all([
          fetch("/api/questions"),
          fetch(`/api/sessions/${id}`),
        ]);

        if (!sessionRes.ok) {
          if (sessionRes.status === 404) {
            window.localStorage.removeItem(STORAGE_KEY);
            router.replace("/");
            return;
          }
          throw new Error("Failed to load session.");
        }
        if (!questionsRes.ok) {
          throw new Error("Failed to load questions.");
        }

        const { questions } = (await questionsRes.json()) as {
          questions: QuestionDTO[];
        };
        const session = (await sessionRes.json()) as SessionDTO;

        if (session.status === "completed") {
          router.replace(`/results/${id}`);
          return;
        }

        const answers = new Map(
          session.answers.map((a) => [a.questionId, a.optionId])
        );
        const firstUnanswered = questions.findIndex((q) => !answers.has(q.id));
        const currentIndex =
          firstUnanswered === -1
            ? Math.max(questions.length - 1, 0)
            : firstUnanswered;
        const deadline =
          new Date(session.startedAt).getTime() + QUIZ_TIME_LIMIT_MS;

        setState({
          loading: false,
          error: null,
          questions,
          currentIndex,
          answers,
          submitting: false,
          saveError: false,
          deadline,
        });
      } catch {
        setState((s) => ({
          ...s,
          loading: false,
          error: "We couldn't load your assessment.",
        }));
      }
    },
    [router]
  );

  useEffect(() => {
    if (sessionId) {
      // Deliberate: this is a resumable, client-driven session that must
      // fetch its state from the server on mount (and whenever sessionId
      // changes) before anything can render. There's no derived-data or
      // external-store alternative here, unlike the cases this rule
      // targets — see https://react.dev/learn/you-might-not-need-an-effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void load(sessionId);
    }
  }, [sessionId, load]);

  const retry = useCallback(() => {
    if (!sessionId) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    void load(sessionId);
  }, [sessionId, load]);

  const currentQuestion = state.questions[state.currentIndex] ?? null;
  const selectedOptionId = currentQuestion
    ? state.answers.get(currentQuestion.id) ?? null
    : null;
  const isLastQuestion = state.currentIndex === state.questions.length - 1;

  const { remainingMs, isExpired } = useCountdown(state.deadline);
  const autoSubmitTriggered = useRef(false);

  const saveAnswer = useCallback(
    async (questionId: string, optionId: string) => {
      if (!sessionId) return;
      // One automatic retry on failure, then surface a manual-retry state.
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch(`/api/sessions/${sessionId}/answers`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ questionId, optionId }),
          });
          if (!res.ok) throw new Error("save failed");
          setState((s) => ({ ...s, saveError: false }));
          return;
        } catch {
          if (attempt === 1) {
            setState((s) => ({ ...s, saveError: true }));
          }
        }
      }
    },
    [sessionId]
  );

  const submitInternal = useCallback(
    async (navigateOnSuccess: boolean, allowPartial: boolean) => {
      if (!sessionId) return;
      setState((s) => ({ ...s, submitting: true, error: null }));
      try {
        const res = await fetch(`/api/sessions/${sessionId}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ allowPartial }),
        });
        if (!res.ok) {
          const body: ApiErrorBody = await res.json().catch(() => ({
            error: { code: "UNKNOWN", message: "Submission failed." },
          }));
          setState((s) => ({
            ...s,
            submitting: false,
            error: body.error.message,
          }));
          return;
        }
        setState((s) => ({ ...s, submitting: false }));
        if (navigateOnSuccess) router.push(`/results/${sessionId}`);
      } catch {
        setState((s) => ({
          ...s,
          submitting: false,
          error: "Couldn't submit your assessment. Check your connection and try again.",
        }));
      }
    },
    [sessionId, router]
  );

  const submit = useCallback(
    () => submitInternal(true, false),
    [submitInternal]
  );

  const retryAutoSubmit = useCallback(() => {
    void submitInternal(false, true);
  }, [submitInternal]);

  const goToResults = useCallback(() => {
    if (sessionId) router.push(`/results/${sessionId}`);
  }, [sessionId, router]);

  const goNext = useCallback(() => {
    if (isExpired) return;
    setState((s) => {
      if (s.currentIndex >= s.questions.length - 1) return s;
      return { ...s, currentIndex: s.currentIndex + 1 };
    });
  }, [isExpired]);

  const goBack = useCallback(() => {
    if (isExpired) return;
    setState((s) => ({ ...s, currentIndex: Math.max(0, s.currentIndex - 1) }));
  }, [isExpired]);

  const selectAnswer = useCallback(
    (optionId: string) => {
      if (isExpired || !currentQuestion) return;
      const questionId = currentQuestion.id;
      const wasLast = isLastQuestion;

      setState((s) => {
        const answers = new Map(s.answers);
        answers.set(questionId, optionId);
        return { ...s, answers };
      });

      if (advanceTimer.current) clearTimeout(advanceTimer.current);

      if (wasLast) {
        // submit() re-reads answers from the DB, so — unlike mid-quiz
        // navigation, which can advance optimistically — it must not fire
        // until this save has actually finished persisting.
        const savePromise = saveAnswer(questionId, optionId);
        const delayPromise = new Promise<void>((resolve) => {
          advanceTimer.current = setTimeout(resolve, AUTO_ADVANCE_DELAY_MS);
        });
        void Promise.all([savePromise, delayPromise]).then(() => submit());
      } else {
        void saveAnswer(questionId, optionId);
        advanceTimer.current = setTimeout(goNext, AUTO_ADVANCE_DELAY_MS);
      }
    },
    [isExpired, currentQuestion, isLastQuestion, saveAnswer, submit, goNext]
  );

  useEffect(() => {
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!isExpired || autoSubmitTriggered.current) return;
    autoSubmitTriggered.current = true;
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    void submitInternal(false, true);
  }, [isExpired, submitInternal]);

  const canGoNext = currentQuestion ? state.answers.has(currentQuestion.id) : false;

  return useMemo(
    () => ({
      loading: state.loading,
      error: state.error,
      currentQuestion,
      currentIndex: state.currentIndex,
      total: state.questions.length,
      selectedOptionId,
      isLastQuestion,
      canGoNext,
      submitting: state.submitting,
      saveError: state.saveError,
      remainingMs,
      timeUp: isExpired,
      selectAnswer,
      goNext: isLastQuestion ? submit : goNext,
      goBack,
      retry,
      retryAutoSubmit,
      goToResults,
    }),
    [
      state.loading,
      state.error,
      state.questions.length,
      currentQuestion,
      state.currentIndex,
      selectedOptionId,
      isLastQuestion,
      canGoNext,
      state.submitting,
      state.saveError,
      remainingMs,
      isExpired,
      selectAnswer,
      submit,
      goNext,
      goBack,
      retry,
      retryAutoSubmit,
      goToResults,
    ]
  );
}
