# Psychometric Quiz App — Implementation Guide

> **For: Claude Code Agent**
> Build this application end-to-end. Follow the spec closely; where a detail is unspecified, make a sensible, production-quality decision and document it in the README.

---

## 1. Overview

Build a **full-stack psychometric quiz application** that assesses a candidate and determines their best-fit career track out of three options:

1. **Frontend Engineering**
2. **Backend Engineering**
3. **Product Design**

The app must feel like a modern, polished assessment product (think Typeform-quality experience), not a generic form.

## 2. Tech Stack (non-negotiable)

| Layer | Technology |
|---|---|
| Framework | **Next.js 14+ (App Router)** — frontend AND backend logic in one app |
| Language | **TypeScript** (strict mode) |
| Styling | **Tailwind CSS** |
| Database | **MongoDB** (via Mongoose or the official `mongodb` driver — prefer Mongoose for schema validation) |
| Backend | Next.js **API Route Handlers** (`app/api/**/route.ts`) and/or Server Actions |
| Validation | Zod for all API inputs |
| Animation | Framer Motion (question transitions, results reveal) |

Environment variable: `MONGODB_URI` (read from `.env.local`, provide `.env.example`).

## 3. Core User Flow

```
Landing / Welcome → Candidate Info → Quiz (one question per screen) → Submitting → Results
```

### 3.1 Landing / Welcome screen
- Company logo placeholder at top (see §8 — Logo).
- Headline explaining the assessment: what it is, ~how long it takes (e.g., "24 questions · ~8 minutes"), and that there are no right or wrong answers.
- Prominent "Start Assessment" CTA.
- The welcome screen sets expectations and builds motivation — keep copy short and clear.

### 3.2 Candidate info screen
- Collect: Full Name, Email (validated), optional: current role/background.
- Store the candidate record before the quiz starts; use its ID for the session.

### 3.3 Quiz experience — **one question at a time**
This is the single most important UX decision. Research on assessment/quiz UX strongly favors the conversational, one-question-per-screen format — it maintains focus and reduces fatigue, works well on mobile, and produces higher completion rates.

Requirements:
- **One question per screen**, centered, generous whitespace.
- **Progress indicator**: show both a progress bar AND "Question X of Y". Users must always know where they are in the process.
- **Concise question copy**: a clear heading per screen describing exactly what is being asked, with an optional one-line description underneath. No filler text (Hick's Law — fewer, clearer options = faster decisions).
- **4 answer options max per question**, rendered as large tappable/clickable cards (not radio dots). Keyboard support: options selectable with keys `1–4` or `A–D`, `Enter` to advance.
- **Back / Next navigation** — candidates can revise previous answers. Auto-advance ~400ms after selecting an option (with a subtle selected state animation), but keep the Back button.
- Smooth slide/fade transition between questions (Framer Motion).
- **Session persistence**: save answers to the DB (or localStorage fallback) after each answer so a refresh doesn't lose progress. Resume from last unanswered question.
- Fully responsive; mobile-first. Touch targets ≥ 44px.

### 3.4 Results screen
- Brief calculated "reveal" moment (short loading animation, ~1.5s) before showing results.
- **Primary result**: the best-fit track, displayed with a distinct icon, color, and a 2–3 sentence personalized description of why this track fits.
- **Score breakdown**: horizontal bar chart or radial chart showing the candidate's percentage affinity for ALL three tracks (e.g., Frontend 62% · Backend 21% · Product Design 17%). Candidates should see their relative strengths, not just a single label.
- **Trait insights**: 3–4 bullet insights derived from their strongest answer dimensions (e.g., "Strong visual thinking", "Systems-first problem solving").
- CTA section: "What's next" copy block (configurable), e.g., invitation to apply for the recommended track.
- Option to download/print results (simple print stylesheet is fine).

## 4. Psychometric Model & Scoring

### 4.1 Question design
Create a bank of **24 questions**, mixing these formats:

1. **Scenario questions** (majority): "You're given a new project. What excites you most?" with each option mapping to a track.
2. **Preference/Likert questions**: "I enjoy making things visually beautiful" — Strongly disagree → Strongly agree (5-point), scored toward one or more tracks.
3. **Trade-off questions**: force a choice between two appealing options to differentiate borderline candidates.

Dimensions to probe (map each question to at least one):
- **Frontend**: visual/aesthetic sensitivity, user empathy applied through code, interactivity & feedback, detail orientation on interfaces, comfort with rapid iteration.
- **Backend**: systems thinking, data modeling, performance/reliability mindset, abstraction & logic, comfort with invisible/infrastructure work.
- **Product Design**: user research curiosity, communication & storytelling, problem framing before solutions, prototyping/ideation, cross-functional empathy.

Write all 24 questions yourself with well-balanced options. Avoid jargon a non-technical candidate wouldn't know. Avoid culturally biased or trick questions — every question must map to a job-relevant signal.

### 4.2 Scoring algorithm (server-side)
- Each answer option carries a weight vector: `{ frontend: number, backend: number, design: number }` (0–3 per axis; an option may award points to more than one track).
- On submission, the **server** (never the client) computes:
  - `totalScore[track] = Σ weights` across all answers
  - `percentage[track] = totalScore[track] / maxPossible[track] * 100` (normalize per-track so tracks with fewer mapped questions aren't penalized)
- **Result** = track with highest normalized percentage.
- **Tie-breaking**: if top two tracks are within 5 percentage points, mark the result as "hybrid" and mention the secondary track in the results copy (e.g., "Frontend Engineering with strong Product Design instincts").
- Store the full computed result in MongoDB.
- Question weights must live server-side only. The API that serves questions to the client must **strip the weight vectors** so candidates can't inspect scoring in the network tab.

## 5. Data Model (MongoDB)

```ts
// candidates
{
  _id, name, email, background?, createdAt
}

// questions
{
  _id,
  order: number,
  type: 'scenario' | 'likert' | 'tradeoff',
  text: string,
  description?: string,
  options: [{ id, label, weights: { frontend, backend, design } }]
}

// sessions
{
  _id, candidateId, status: 'in_progress' | 'completed',
  answers: [{ questionId, optionId, answeredAt }],
  startedAt, completedAt?
}

// results
{
  _id, sessionId, candidateId,
  scores: { frontend: number, backend: number, design: number },   // normalized %
  recommendedTrack: 'frontend' | 'backend' | 'design',
  secondaryTrack?: string,
  insights: string[],
  createdAt
}
```

Seed script: `npm run seed` inserts the 24 questions. Idempotent (upsert by `order`).

## 6. API Routes

| Method & Route | Purpose |
|---|---|
| `POST /api/candidates` | Create candidate, return id |
| `POST /api/sessions` | Start a session for a candidate |
| `GET /api/questions` | Return questions **without weights**, sorted by `order` |
| `PATCH /api/sessions/:id/answers` | Upsert a single answer (called per question for persistence) |
| `POST /api/sessions/:id/submit` | Validate completeness, compute scores server-side, create result |
| `GET /api/results/:sessionId` | Fetch computed result for the results page |
| `GET /api/admin/results` | (Admin) list all candidates + results, sortable |

All inputs validated with Zod; return proper status codes and typed error shapes.

## 7. Admin View (lightweight)

- Route: `/admin` protected by a simple env-based passcode (`ADMIN_PASSCODE`) entered once and stored in an httpOnly cookie. (Note in README that real auth should replace this later.)
- Table of all candidates: name, email, date, recommended track, score breakdown.
- Filter by recommended track; CSV export button.

## 8. UI / UX Specification

Design language: **clean, minimal, confident** — a professional assessment tool, optimized for readability, with design that supports rather than distracts from the content.

- **Logo**: render a logo slot component `<CompanyLogo />` in the header of every screen. Use a neutral placeholder (`/public/logo.svg` with a "YOUR LOGO" placeholder). I will replace the file myself — make the component accept height via prop and require no other changes.
- **Layout**: max-width ~640px centered column for the quiz; full-bleed subtle gradient or soft-tinted background.
- **Typography**: Inter (or Geist) via `next/font`. Large question headings (28–32px desktop), high contrast.
- **Color system** (Tailwind config):
  - Neutral base (slate/zinc)
  - One primary brand color (easily swappable via CSS variable / tailwind theme token — assume brand color will change when logo is added)
  - Track accent colors: Frontend = violet, Backend = emerald, Design = amber (used on results page only)
- **Answer cards**: bordered cards with hover lift, selected state = primary border + tinted background + check icon. Never rely on color alone (add icon/border for accessibility).
- **Motion**: 200–300ms ease transitions; slide-in questions; animated progress bar; count-up animation on result percentages. Respect `prefers-reduced-motion`.
- **Accessibility**: semantic HTML, focus-visible rings, ARIA for progress (`role="progressbar"`), full keyboard navigation, WCAG AA contrast.
- **Empty/error states**: friendly error screen with retry if API fails; guard against double submission.
- **Dark mode**: optional; if trivial with Tailwind `dark:`, include it.

## 9. Project Structure (suggested)

```
app/
  page.tsx                 // Welcome
  candidate/page.tsx       // Candidate info form
  quiz/page.tsx            // Quiz engine (client component)
  results/[sessionId]/page.tsx
  admin/page.tsx
  api/...                  // Route handlers per §6
components/
  CompanyLogo.tsx, ProgressBar.tsx, QuestionCard.tsx,
  AnswerOption.tsx, ResultChart.tsx, ...
lib/
  db.ts (Mongo connection w/ global caching for dev),
  scoring.ts (pure, unit-testable),
  validation.ts (Zod schemas)
scripts/seed.ts
types/index.ts
```

## 10. Quality Bar & Deliverables

1. `npm run dev` works after `npm install` + setting `MONGODB_URI`.
2. TypeScript strict, no `any` in app code, ESLint passing.
3. `lib/scoring.ts` is a pure function with **unit tests** (Vitest or Jest) covering: normal case, tie/hybrid case, incomplete session rejection.
4. Seed script with the full 24-question bank.
5. README covering: setup, env vars, seeding, how scoring works, how to edit/add questions, how to replace the logo and brand color.
6. No question weights ever exposed to the client. Score computation only on the server.
7. Lighthouse: aim ≥ 90 for accessibility and best practices on the quiz page.

---

**Build order suggestion**: DB connection + models → seed script → scoring lib + tests → API routes → quiz UI → results UI → admin → polish (motion, a11y, responsive QA).