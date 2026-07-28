"use client";

import { Suspense, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/PageHeader";
import { ProgressBar } from "@/components/ProgressBar";
import { QuestionCard } from "@/components/QuestionCard";
import { ErrorState } from "@/components/ErrorState";
import { CountdownTimer } from "@/components/CountdownTimer";
import { TimeUpScreen } from "@/components/TimeUpScreen";
import { useQuizSession } from "@/hooks/useQuizSession";

function QuizContent() {
  const {
    loading,
    error,
    currentQuestion,
    currentIndex,
    total,
    selectedOptionId,
    isLastQuestion,
    canGoNext,
    submitting,
    saveError,
    remainingMs,
    timeUp,
    selectAnswer,
    goNext,
    goBack,
    retry,
    retryAutoSubmit,
    goToResults,
  } = useQuizSession();

  // Keyboard support: 1-4/A-D select an option, Enter advances.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!currentQuestion) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const options = currentQuestion.options;
      const key = event.key;

      const numericIndex = Number(key) - 1;
      if (Number.isInteger(numericIndex) && numericIndex >= 0 && numericIndex < options.length) {
        selectAnswer(options[numericIndex].id);
        return;
      }

      if (currentQuestion.type !== "likert" && key.length === 1) {
        const letterIndex = key.toLowerCase().charCodeAt(0) - "a".charCodeAt(0);
        if (letterIndex >= 0 && letterIndex < options.length) {
          selectAnswer(options[letterIndex].id);
          return;
        }
      }

      if (key === "Enter" && canGoNext) {
        goNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentQuestion, selectAnswer, canGoNext, goNext]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-foreground/60">
        Loading your assessment…
      </div>
    );
  }

  if (error && !timeUp) {
    return (
      <div className="px-2 py-16">
        <ErrorState message={error} onRetry={retry} />
      </div>
    );
  }

  if (timeUp) {
    return (
      <TimeUpScreen
        submitting={submitting}
        error={error}
        onRetry={retryAutoSubmit}
        onNext={goToResults}
      />
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <ProgressBar current={currentIndex + 1} total={total} />
        </div>
        <CountdownTimer remainingMs={remainingMs} />
      </div>

      <AnimatePresence mode="wait">
        <QuestionCard
          key={currentQuestion.id}
          question={currentQuestion}
          selectedOptionId={selectedOptionId}
          onSelect={selectAnswer}
        />
      </AnimatePresence>

      {saveError && (
        <p role="alert" className="text-center text-sm text-red-600 dark:text-red-400">
          Couldn&rsquo;t save your last answer — retrying. Check your connection.
        </p>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          disabled={currentIndex === 0}
          className="min-h-11 rounded-full px-5 py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Back
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={!canGoNext || submitting}
          className="min-h-11 rounded-full bg-brand px-6 py-2.5 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {submitting ? "Submitting…" : isLastQuestion ? "Submit" : "Next"}
        </button>
      </div>
    </div>
  );
}

export default function QuizPage() {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center px-6 py-8">
        <Suspense
          fallback={
            <div className="py-24 text-center text-foreground/60">Loading…</div>
          }
        >
          <QuizContent />
        </Suspense>
      </main>
    </div>
  );
}
