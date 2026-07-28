import type { Dimension } from "@/lib/dimensions";
import type { QuestionType, Weights } from "@/types";

export interface QuestionSeed {
  order: number;
  type: QuestionType;
  dimension: Dimension;
  text: string;
  description?: string;
  options: { id: string; label: string; weights: Partial<Weights> }[];
}

function w(overrides: Partial<Weights>): Partial<Weights> {
  return overrides;
}

/**
 * 24 questions: 14 scenario / 6 likert / 4 trade-off. 8 questions are
 * primarily tagged to each track, covering all 5 of that track's
 * dimensions at least once (3 of the 5 get a reinforcing second question).
 * "Primarily tagged" only sets `dimension` for insight grouping — most
 * options still award partial credit to other tracks so every question
 * differentiates across all three, not just its tagged track.
 */
export const QUESTION_BANK: QuestionSeed[] = [
  // 1 — backend / systems-thinking
  {
    order: 1,
    type: "scenario",
    dimension: "systems-thinking",
    text: "You're joining a brand-new project. What excites you most?",
    options: [
      {
        id: "a",
        label: "Understanding how all the pieces fit together and where data flows",
        weights: w({ backend: 3 }),
      },
      {
        id: "b",
        label: "Seeing what the interface looks like and how it feels to use",
        weights: w({ frontend: 3 }),
      },
      {
        id: "c",
        label: "Understanding who it's for and what problem it actually solves",
        weights: w({ design: 3 }),
      },
    ],
  },
  // 2 — frontend / visual-aesthetic-sensitivity
  {
    order: 2,
    type: "scenario",
    dimension: "visual-aesthetic-sensitivity",
    text: "You're handed a feature that works correctly but looks rough. What's your instinct?",
    description: "Think about what genuinely bothers you first.",
    options: [
      {
        id: "a",
        label: "Polish the spacing, type, and color until it feels considered",
        weights: w({ frontend: 3, design: 1 }),
      },
      {
        id: "b",
        label: "Leave it for now — check that the logic handles edge cases first",
        weights: w({ backend: 3 }),
      },
      {
        id: "c",
        label: "Ask a few users whether the rough look actually bothers them",
        weights: w({ design: 3 }),
      },
    ],
  },
  // 3 — design / user-research-curiosity
  {
    order: 3,
    type: "scenario",
    dimension: "user-research-curiosity",
    text: "You're kicking off a new project with almost no spec. What do you reach for first?",
    options: [
      {
        id: "a",
        label: "Talk to a few target users about how they currently solve this",
        weights: w({ design: 3 }),
      },
      {
        id: "b",
        label: "Sketch the interface and click through a few quick ideas",
        weights: w({ frontend: 2, design: 1 }),
      },
      {
        id: "c",
        label: "Map out the data model and what the system needs to support",
        weights: w({ backend: 3 }),
      },
    ],
  },
  // 4 — backend / data-modeling
  {
    order: 4,
    type: "scenario",
    dimension: "data-modeling",
    text: "You're starting a brand-new feature. What do you want to nail down first?",
    options: [
      {
        id: "a",
        label: "How the underlying data is structured and how it will scale",
        weights: w({ backend: 3 }),
      },
      {
        id: "b",
        label: "What it should look and feel like on screen",
        weights: w({ frontend: 3 }),
      },
      {
        id: "c",
        label: "What the user is actually trying to accomplish",
        weights: w({ design: 2, backend: 1 }),
      },
    ],
  },
  // 5 — frontend / user-empathy-through-code
  {
    order: 5,
    type: "scenario",
    dimension: "user-empathy-through-code",
    text: "A user reports that a button on your app \"feels slow.\" What do you do first?",
    options: [
      {
        id: "a",
        label: "Add a loading state and instant visual feedback the moment it's clicked",
        weights: w({ frontend: 3, design: 1 }),
      },
      {
        id: "b",
        label: "Profile the actual response time and fix the real bottleneck",
        weights: w({ backend: 3 }),
      },
      {
        id: "c",
        label: "Talk to the user to understand exactly what \"slow\" means to them",
        weights: w({ design: 2, frontend: 1 }),
      },
    ],
  },
  // 6 — design / communication-storytelling
  {
    order: 6,
    type: "scenario",
    dimension: "communication-storytelling",
    text: "You've landed on a strong idea for a new feature. What's your next move?",
    options: [
      {
        id: "a",
        label: "Put together a simple story for the team on why it matters",
        weights: w({ design: 3 }),
      },
      {
        id: "b",
        label: "Start building a working version of it right away",
        weights: w({ frontend: 2, backend: 1 }),
      },
      {
        id: "c",
        label: "Write up the technical plan for how it would be built",
        weights: w({ backend: 3 }),
      },
    ],
  },
  // 7 — backend / performance-reliability-mindset
  {
    order: 7,
    type: "scenario",
    dimension: "performance-reliability-mindset",
    text: "The app works, but something feels \"off\" once traffic picks up. What draws your attention?",
    options: [
      {
        id: "a",
        label: "Finding and fixing the real bottleneck before it becomes an outage",
        weights: w({ backend: 3 }),
      },
      {
        id: "b",
        label: "Making sure the loading state still feels smooth to the user",
        weights: w({ frontend: 2, design: 1 }),
      },
      {
        id: "c",
        label: "Checking whether users even hit this case often enough to matter",
        weights: w({ design: 2 }),
      },
    ],
  },
  // 8 — frontend / interactivity-feedback
  {
    order: 8,
    type: "scenario",
    dimension: "interactivity-feedback",
    text: "You're designing how a form responds as someone fills it out. What matters most to you?",
    options: [
      {
        id: "a",
        label: "Instant inline feedback so mistakes are caught immediately",
        weights: w({ frontend: 3 }),
      },
      {
        id: "b",
        label: "A robust validation layer on the server that can't be bypassed",
        weights: w({ backend: 3 }),
      },
      {
        id: "c",
        label: "A shorter flow that only asks what's truly necessary, step by step",
        weights: w({ design: 2, frontend: 1 }),
      },
    ],
  },
  // 9 — design / problem-framing
  {
    order: 9,
    type: "scenario",
    dimension: "problem-framing",
    text: "A stakeholder asks you to \"add a filter feature.\" What's your first reaction?",
    options: [
      {
        id: "a",
        label: "Ask what problem they're actually trying to solve before designing anything",
        weights: w({ design: 3 }),
      },
      {
        id: "b",
        label: "Start sketching what the filter UI could look like",
        weights: w({ frontend: 2 }),
      },
      {
        id: "c",
        label: "Think through how filtering would work against the underlying data",
        weights: w({ backend: 2 }),
      },
    ],
  },
  // 10 — backend / abstraction-logic
  {
    order: 10,
    type: "scenario",
    dimension: "abstraction-logic",
    text: "You notice you keep writing similar-looking code across a few features. What's your instinct?",
    options: [
      {
        id: "a",
        label: "Pull out a shared abstraction that handles the pattern once, correctly",
        weights: w({ backend: 3 }),
      },
      {
        id: "b",
        label: "Leave them separate — each screen can look slightly different anyway",
        weights: w({ frontend: 1 }),
      },
      {
        id: "c",
        label: "Check whether users actually experience these features as related",
        weights: w({ design: 1 }),
      },
    ],
  },
  // 11 — frontend / detail-orientation-interfaces
  {
    order: 11,
    type: "scenario",
    dimension: "detail-orientation-interfaces",
    text: "Right before shipping, you notice a one-pixel misalignment nobody else flagged. What do you do?",
    options: [
      {
        id: "a",
        label: "Fix it — small inconsistencies add up to something feeling \"off\"",
        weights: w({ frontend: 3 }),
      },
      {
        id: "b",
        label: "Leave it, ship on time, and note it for later",
        weights: w({ backend: 1 }),
      },
      {
        id: "c",
        label: "Flag it to whoever owns the visual design and ask if it's intentional",
        weights: w({ design: 2 }),
      },
    ],
  },
  // 12 — design / prototyping-ideation
  {
    order: 12,
    type: "scenario",
    dimension: "prototyping-ideation",
    text: "You have a rough idea. How do you like to test whether it actually works?",
    options: [
      {
        id: "a",
        label: "Put together a quick, low-fidelity prototype people can react to",
        weights: w({ design: 3 }),
      },
      {
        id: "b",
        label: "Build a small working version in code to try it for real",
        weights: w({ frontend: 2, backend: 1 }),
      },
      {
        id: "c",
        label: "Think it through carefully on paper before showing anyone",
        weights: w({ backend: 1 }),
      },
    ],
  },
  // 13 — backend / infrastructure-comfort
  {
    order: 13,
    type: "scenario",
    dimension: "infrastructure-comfort",
    text: "Pick a project you'd genuinely enjoy owning from start to finish.",
    options: [
      {
        id: "a",
        label: "The system that keeps everything running reliably behind the scenes",
        weights: w({ backend: 3 }),
      },
      {
        id: "b",
        label: "The redesign of the app's single most-used screen",
        weights: w({ frontend: 3 }),
      },
      {
        id: "c",
        label: "The research that figures out what to build next",
        weights: w({ design: 3 }),
      },
    ],
  },
  // 14 — frontend / rapid-iteration-comfort
  {
    order: 14,
    type: "scenario",
    dimension: "rapid-iteration-comfort",
    text: "A stakeholder wants to see three different visual directions by tomorrow. How do you feel?",
    options: [
      {
        id: "a",
        label: "Energized — I'll mock up quick, rough versions fast",
        weights: w({ frontend: 3 }),
      },
      {
        id: "b",
        label: "Cautious — I'd rather build one solid version than three rough ones",
        weights: w({ backend: 2 }),
      },
      {
        id: "c",
        label: "Curious what problem they're actually trying to solve first",
        weights: w({ design: 3 }),
      },
    ],
  },
  // 15 — design / user-research-curiosity (2nd, likert)
  {
    order: 15,
    type: "likert",
    dimension: "user-research-curiosity",
    text: "I'm genuinely curious about how people work, even outside of a specific project.",
    description: "How much do you agree with this statement?",
    options: [
      { id: "1", label: "Strongly disagree", weights: w({ backend: 3 }) },
      { id: "2", label: "Disagree", weights: w({ backend: 1 }) },
      { id: "3", label: "Neutral", weights: w({}) },
      { id: "4", label: "Agree", weights: w({ design: 2 }) },
      { id: "5", label: "Strongly agree", weights: w({ design: 3 }) },
    ],
  },
  // 16 — backend / systems-thinking (2nd, likert)
  {
    order: 16,
    type: "likert",
    dimension: "systems-thinking",
    text: "I'd rather understand how a whole system fits together than perfect one piece of it.",
    description: "How much do you agree with this statement?",
    options: [
      { id: "1", label: "Strongly disagree", weights: w({ frontend: 3 }) },
      { id: "2", label: "Disagree", weights: w({ frontend: 1 }) },
      { id: "3", label: "Neutral", weights: w({}) },
      { id: "4", label: "Agree", weights: w({ backend: 2 }) },
      { id: "5", label: "Strongly agree", weights: w({ backend: 3 }) },
    ],
  },
  // 17 — frontend / visual-aesthetic-sensitivity (2nd, likert)
  {
    order: 17,
    type: "likert",
    dimension: "visual-aesthetic-sensitivity",
    text: "I enjoy making things visually beautiful, even when it's not strictly required.",
    description: "How much do you agree with this statement?",
    options: [
      { id: "1", label: "Strongly disagree", weights: w({ backend: 3 }) },
      { id: "2", label: "Disagree", weights: w({ backend: 1 }) },
      { id: "3", label: "Neutral", weights: w({}) },
      { id: "4", label: "Agree", weights: w({ frontend: 2 }) },
      { id: "5", label: "Strongly agree", weights: w({ frontend: 3 }) },
    ],
  },
  // 18 — design / communication-storytelling (2nd, likert)
  {
    order: 18,
    type: "likert",
    dimension: "communication-storytelling",
    text: "I enjoy explaining why a decision was made almost as much as making the decision itself.",
    description: "How much do you agree with this statement?",
    options: [
      { id: "1", label: "Strongly disagree", weights: w({ backend: 3 }) },
      { id: "2", label: "Disagree", weights: w({ backend: 1 }) },
      { id: "3", label: "Neutral", weights: w({}) },
      { id: "4", label: "Agree", weights: w({ design: 2 }) },
      { id: "5", label: "Strongly agree", weights: w({ design: 3 }) },
    ],
  },
  // 19 — backend / data-modeling (2nd, likert)
  {
    order: 19,
    type: "likert",
    dimension: "data-modeling",
    text: "Before writing any code, I want to know exactly how the data is structured.",
    description: "How much do you agree with this statement?",
    options: [
      { id: "1", label: "Strongly disagree", weights: w({ design: 3 }) },
      { id: "2", label: "Disagree", weights: w({ design: 1 }) },
      { id: "3", label: "Neutral", weights: w({}) },
      { id: "4", label: "Agree", weights: w({ backend: 2 }) },
      { id: "5", label: "Strongly agree", weights: w({ backend: 3 }) },
    ],
  },
  // 20 — frontend / user-empathy-through-code (2nd, likert)
  {
    order: 20,
    type: "likert",
    dimension: "user-empathy-through-code",
    text: "When I build something, I instinctively think about how it will feel to use, not just whether it works.",
    description: "How much do you agree with this statement?",
    options: [
      { id: "1", label: "Strongly disagree", weights: w({ backend: 3 }) },
      { id: "2", label: "Disagree", weights: w({ backend: 1 }) },
      { id: "3", label: "Neutral", weights: w({}) },
      { id: "4", label: "Agree", weights: w({ frontend: 2 }) },
      { id: "5", label: "Strongly agree", weights: w({ frontend: 3 }) },
    ],
  },
  // 21 — design / problem-framing (2nd, tradeoff vs frontend)
  {
    order: 21,
    type: "tradeoff",
    dimension: "problem-framing",
    text: "Which of these two moments do you find more satisfying?",
    options: [
      {
        id: "a",
        label: "The moment a fuzzy, ambiguous problem finally becomes clear",
        weights: w({ design: 3 }),
      },
      {
        id: "b",
        label: "The moment a tricky interface finally feels right",
        weights: w({ frontend: 3 }),
      },
    ],
  },
  // 22 — backend / performance-reliability-mindset (2nd, tradeoff vs design)
  {
    order: 22,
    type: "tradeoff",
    dimension: "performance-reliability-mindset",
    text: "Which of these two projects would you rather take on?",
    options: [
      {
        id: "a",
        label: "Making the system meaningfully faster and more reliable under load",
        weights: w({ backend: 3 }),
      },
      {
        id: "b",
        label: "Running research to understand why users are dropping off",
        weights: w({ design: 3 }),
      },
    ],
  },
  // 23 — frontend / interactivity-feedback (2nd, tradeoff vs backend)
  {
    order: 23,
    type: "tradeoff",
    dimension: "interactivity-feedback",
    text: "Given the choice, which project excites you more?",
    options: [
      {
        id: "a",
        label: "Redesigning checkout so it feels faster and more responsive",
        weights: w({ frontend: 3 }),
      },
      {
        id: "b",
        label: "Rebuilding the payment pipeline underneath it for reliability at scale",
        weights: w({ backend: 3 }),
      },
    ],
  },
  // 24 — design / cross-functional-empathy (2nd, tradeoff vs frontend — repeat pairing)
  {
    order: 24,
    type: "tradeoff",
    dimension: "cross-functional-empathy",
    text: "You're invited to sit in on a meeting outside your usual role. Which would you rather join?",
    options: [
      {
        id: "a",
        label: "A conversation between engineering, sales, and support about a recurring complaint",
        weights: w({ design: 3 }),
      },
      {
        id: "b",
        label: "A design review focused purely on visual details and micro-interactions",
        weights: w({ frontend: 3 }),
      },
    ],
  },
];
