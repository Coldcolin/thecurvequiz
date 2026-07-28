"use client";

import { motion } from "framer-motion";
import { AnswerOption } from "@/components/AnswerOption";
import { LikertScale } from "@/components/LikertScale";
import type { QuestionDTO } from "@/types";

/**
 * Rendered inside an <AnimatePresence mode="wait"> in the quiz page, keyed
 * on question.id, so swapping questions slides/fades rather than jumping.
 */
export function QuestionCard({
  question,
  selectedOptionId,
  onSelect,
}: {
  question: QuestionDTO;
  selectedOptionId: string | null;
  onSelect: (optionId: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="flex flex-col gap-8"
    >
      <div className="space-y-2 text-center">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-balance text-foreground sm:text-[32px]">
          {question.text}
        </h1>
        {question.description && (
          <p className="text-base text-foreground/60">{question.description}</p>
        )}
      </div>

      {question.type === "likert" ? (
        <LikertScale
          options={question.options}
          selectedOptionId={selectedOptionId}
          onSelect={onSelect}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {question.options.map((option, index) => (
            <AnswerOption
              key={option.id}
              label={option.label}
              index={index}
              selected={option.id === selectedOptionId}
              onSelect={() => onSelect(option.id)}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
