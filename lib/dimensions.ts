import type { Track } from "@/types";

/**
 * The 15 sub-dimensions named in the spec (5 per track). Every question is
 * tagged with exactly one of these — it's what "trait insights" are derived
 * from, since the 3-axis {frontend,backend,design} weight vector alone
 * carries no sub-dimension information.
 */
export type Dimension =
  | "visual-aesthetic-sensitivity"
  | "user-empathy-through-code"
  | "interactivity-feedback"
  | "detail-orientation-interfaces"
  | "rapid-iteration-comfort"
  | "systems-thinking"
  | "data-modeling"
  | "performance-reliability-mindset"
  | "abstraction-logic"
  | "infrastructure-comfort"
  | "user-research-curiosity"
  | "communication-storytelling"
  | "problem-framing"
  | "prototyping-ideation"
  | "cross-functional-empathy";

export const DIMENSIONS: Record<
  Dimension,
  { track: Track; insight: string }
> = {
  "visual-aesthetic-sensitivity": {
    track: "frontend",
    insight: "Strong visual and aesthetic instincts",
  },
  "user-empathy-through-code": {
    track: "frontend",
    insight: "Translates user needs directly into interface decisions",
  },
  "interactivity-feedback": {
    track: "frontend",
    insight: "Drawn to interactivity and responsive feedback",
  },
  "detail-orientation-interfaces": {
    track: "frontend",
    insight: "Sharp eye for interface detail and polish",
  },
  "rapid-iteration-comfort": {
    track: "frontend",
    insight: "Comfortable iterating quickly on visible work",
  },
  "systems-thinking": {
    track: "backend",
    insight: "Systems-first problem solving",
  },
  "data-modeling": {
    track: "backend",
    insight: "Natural instinct for structuring and modeling data",
  },
  "performance-reliability-mindset": {
    track: "backend",
    insight: "Performance- and reliability-minded",
  },
  "abstraction-logic": {
    track: "backend",
    insight: "Strong abstraction and logical reasoning",
  },
  "infrastructure-comfort": {
    track: "backend",
    insight: "Comfortable working on invisible, infrastructural problems",
  },
  "user-research-curiosity": {
    track: "design",
    insight: "Genuine curiosity about how people actually work",
  },
  "communication-storytelling": {
    track: "design",
    insight: "Communicates and frames ideas through storytelling",
  },
  "problem-framing": {
    track: "design",
    insight: "Frames the problem carefully before jumping to solutions",
  },
  "prototyping-ideation": {
    track: "design",
    insight: "Thrives on prototyping and rapid ideation",
  },
  "cross-functional-empathy": {
    track: "design",
    insight: "Cross-functional empathy across engineering and business",
  },
};
