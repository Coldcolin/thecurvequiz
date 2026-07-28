export type Track = "frontend" | "backend" | "design";

export type QuestionType = "scenario" | "likert" | "tradeoff";

export interface Weights {
  frontend: number;
  backend: number;
  design: number;
}

/** Question shape returned to the client — weights are never included. */
export interface QuestionOptionDTO {
  id: string;
  label: string;
}

export interface QuestionDTO {
  id: string;
  order: number;
  type: QuestionType;
  text: string;
  description?: string;
  options: QuestionOptionDTO[];
}

/** Question shape used internally for scoring — includes weights. */
export interface ScoringQuestion {
  id: string;
  options: {
    id: string;
    weights: Weights;
  }[];
}

export interface ScoringAnswer {
  questionId: string;
  optionId: string;
}

export type ScoringResult =
  | {
      ok: true;
      scores: Weights;
      recommendedTrack: Track;
      secondaryTrack?: Track;
    }
  | {
      ok: false;
      reason: "incomplete";
      missingQuestionIds: string[];
    };

export interface SessionAnswerDTO {
  questionId: string;
  optionId: string;
}

export interface SessionDTO {
  id: string;
  status: "in_progress" | "completed";
  answers: SessionAnswerDTO[];
  startedAt: string;
}

export interface ResultDTO {
  id: string;
  sessionId: string;
  candidateName: string;
  scores: Weights;
  recommendedTrack: Track;
  secondaryTrack?: Track;
  insights: string[];
  createdAt: string;
}

export interface AdminResultRow {
  resultId: string;
  candidateName: string;
  candidateEmail: string;
  submittedAt: string;
  recommendedTrack: Track;
  secondaryTrack?: Track;
  scores: Weights;
}

export interface AllowedEmailUploadSummary {
  totalRows: number;
  added: number;
  alreadyExisted: number;
  invalid: number;
  duplicatesInFile: number;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
