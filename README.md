# The Curve — Career Fit Assessment

A full-stack psychometric quiz that assesses a candidate and recommends a best-fit
engineering/design track — **Frontend Engineering**, **Backend Engineering**, or
**Product Design** — out of 24 questions, with server-side scoring, a resumable
one-question-at-a-time quiz UI, a results page with score breakdown and trait
insights, and a lightweight password-protected admin view.

Built with Next.js (App Router) + TypeScript (strict) + Tailwind CSS + MongoDB
(Mongoose) + Zod + Framer Motion, per `Flow.md`.

## Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
ADMIN_PASSCODE=choose-any-string
```

`MONGODB_URI` can point at a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
free-tier cluster or any reachable MongoDB replica set (submitting an assessment
uses a multi-document transaction, which requires a replica set — Atlas clusters,
including the free tier, are always provisioned as one).

Seed the question bank, then start the dev server:

```bash
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Visit `/admin` and enter the
`ADMIN_PASSCODE` you set above to see submitted results.

## Deploying

The app is a standard Next.js App Router project — `npm run build` / `npm run
start` — with no platform-specific config required. Set these environment
variables on your host:

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | Must point at a replica set — submitting an assessment uses a multi-document transaction. Atlas (including the free tier) is always provisioned as one. |
| `ADMIN_PASSCODE` | Yes | Gates `/admin` and `/api/admin/*` (see `proxy.ts`). |
| `SEED_TESTING_EMAIL` | No | Only read by `npm run seed`; not needed at runtime. |

Run `npm run seed` against the production database once (with `MONGODB_URI`
pointed at it) before the quiz is usable — it's the only source of questions.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Start the production server (after `build`) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` (strict mode) |
| `npm run test` | Run the Vitest suite (`lib/scoring.ts`) |
| `npm run seed` | Upsert the 24-question bank into MongoDB (idempotent — safe to re-run) |

## How scoring works

`lib/scoring.ts` exports a single pure function, `computeResult(questions, answers)`,
with no database or framework dependency (see `lib/scoring.test.ts` for its test
suite). The server calls it inside `POST /api/sessions/:id/submit` — the client
never sees question weights (`GET /api/questions` strips them before responding).

1. Each answer option carries a `{ frontend, backend, design }` weight vector
   (0–3 per axis).
2. `maxPossible[track]` = sum, over every question, of the **best** weight any
   single option of that question offers that track. This is what keeps a track
   from being penalized just because fewer questions map to it.
3. `totalScore[track]` = sum of the chosen option's weight for that track,
   across all answered questions.
4. `percentage[track] = totalScore[track] / maxPossible[track] * 100`, rounded
   to one decimal place.
5. `recommendedTrack` = the highest percentage. Exact ties are broken by a fixed
   priority order (`frontend` → `backend` → `design`) for determinism.
6. **Hybrid results**: if the top two tracks are within 5 percentage points
   (inclusive), the result is marked hybrid and `secondaryTrack` is set — the
   results page then reads "Frontend Engineering with strong Product Design
   instincts," etc.
7. If any question is unanswered (or references a stale/invalid option id), the
   function returns `{ ok: false, reason: 'incomplete', missingQuestionIds }`
   instead of a score — the submit route turns this into a `422`.

**Trait insights** (`lib/insights.ts`) are a separate, additive layer: each
question also carries one of 15 `dimension` tags (5 per track — see
`lib/dimensions.ts`), a field beyond the literal spec data model that exists
specifically so "trait insights" have something concrete to derive from. On
submit, the recommended track's 5 dimensions are ranked by how strongly the
candidate's chosen answers scored that track on questions tagged with each
dimension, and the top 4 become the results page's bullet insights.

## Editing or adding questions

The full bank lives in `scripts/question-bank.ts` as a plain, typed array —
there's no CMS. Each entry:

```ts
{
  order: 1,                       // sort key AND the seed script's upsert key
  type: "scenario",                // "scenario" | "likert" | "tradeoff"
  dimension: "systems-thinking",   // one of the 15 dimensions in lib/dimensions.ts
  text: "…",
  description: "…",                // optional one-line sub-copy
  options: [
    { id: "a", label: "…", weights: { backend: 3 } }, // omitted axes default to 0
    // 2–4 options for scenario/tradeoff, up to 5 for likert
  ],
}
```

To add or edit a question: edit `scripts/question-bank.ts`, then run
`npm run seed` — it upserts by `order`, so re-running is always safe and never
creates duplicates. Keep weights on a 0–3 scale (3 = best fit for that track,
1–2 = partial, 0 = no signal), and try not to let any track's `maxPossible`
end up resting on fewer than ~6 of the 24 questions, or a single answer will
swing that track's percentage disproportionately.

## Replacing the logo and brand color

- **Logo**: drop your file in at `public/logo.svg` (or update the `src` in
  `components/CompanyLogo.tsx` if you'd rather use a raster format). The
  component takes a `height` prop and needs no other changes — it's rendered
  in the header of every screen via `components/PageHeader.tsx`.
- **Brand color**: change the single `--brand` (and `--brand-foreground`)
  CSS variable in `app/globals.css` — there's a light-mode value under `:root`
  and a dark-mode value under `.dark`. Every button, link, focus ring, and
  selected-state uses `bg-brand` / `text-brand` / `border-brand`, so this one
  edit re-themes the whole app. Track accent colors (frontend = violet,
  backend = emerald, design = amber, used only on the results/admin pages) live
  right next to it as `--track-frontend` / `--track-backend` / `--track-design`.

## Architecture notes / where things live

```
app/
  page.tsx                       Welcome
  candidate/page.tsx             Candidate info form
  quiz/page.tsx                  Quiz engine (client component + useQuizSession)
  results/[sessionId]/page.tsx   Results reveal + breakdown
  admin/, admin/login/           Passcode-gated results table
  api/**/route.ts                Route handlers (see table below)
components/, hooks/              UI + the useQuizSession resume/session hook
lib/
  db.ts            Lazy Mongo connection (never connects at import time)
  models/           Mongoose schemas (Candidate, Question, Session, Result)
  scoring.ts         Pure scoring function + lib/scoring.test.ts
  insights.ts, dimensions.ts   Trait-insight derivation
  validation.ts      Zod schemas for every API input
  admin-auth.ts       HMAC passcode-cookie helpers, shared with proxy.ts
scripts/
  question-bank.ts   The 24 questions
  seed.ts            Upsert-by-order seed script
proxy.ts             Next.js 16's renamed `middleware.ts` — gates /admin and
                      /api/admin/*
```

**API routes**: the spec's 7 routes, plus one addition — `GET /api/sessions/:id`,
a read counterpart to the `PATCH` answers endpoint. It's not in the spec's
literal list, but "resume from the last unanswered question" has no way to
learn a session's existing answers without it; it only ever returns
`questionId`/`optionId` pairs, never weights.

| Route | Purpose |
|---|---|
| `POST /api/candidates` | Create candidate |
| `POST /api/sessions` | Start a session |
| `GET /api/questions` | Questions, weights stripped |
| `GET /api/sessions/:id` | Session status + existing answers (for resume) |
| `PATCH /api/sessions/:id/answers` | Upsert one answer |
| `POST /api/sessions/:id/submit` | Score + create the Result (idempotent) |
| `GET /api/results/:sessionId` | Fetch a computed result |
| `GET /api/admin/results` | Admin: list + filter + `?format=csv` export |

**Quiz session persistence**: the session id lives in the URL
(`/quiz?session=<id>`), mirrored into `localStorage` as a convenience — the URL
is authoritative so a hard refresh or a bookmarked link always resolves, even
if `localStorage` was cleared. On mount, the quiz page fetches the question
list and the session's existing answers, then resumes at the first unanswered
question.

**Admin auth**: `ADMIN_PASSCODE` is compared with a constant-time comparison;
the cookie stores an HMAC of a fixed payload keyed by the passcode, never the
passcode itself. `proxy.ts` (Next.js 16 renamed `middleware.ts` → `proxy.ts`)
verifies that cookie on every `/admin/*` and `/api/admin/*` request. This is
intentionally lightweight, as called out in the spec — swap in a real auth
provider before this goes anywhere near production.

## Known limitations / what I'd verify next

- **Lighthouse**: I couldn't run a real Lighthouse audit in this environment
  (no live database to render the quiz against), but the quiz page follows the
  checklist directly — semantic headings, `role="progressbar"` with
  `aria-value*`, focus-visible rings on every interactive element, ≥44px touch
  targets, keyboard support (1–4/A–D + Enter), and `prefers-reduced-motion`
  respected both globally (CSS) and in Framer Motion (`MotionConfig
  reducedMotion="user"`). Worth a real audit once you have a URL to point it at.
- `npm audit` currently reports vulnerabilities in transitive **dev/build-time**
  dependencies pulled in by `create-next-app` itself (eslint tooling, postcss,
  next's bundled sharp) — `npm audit fix --force` would downgrade Next.js
  itself, which isn't the right fix. Worth revisiting as upstream patches land.
- The admin results table only lists candidates with a **completed** result
  (abandoned/in-progress sessions aren't shown) — a reasonable v1 scope
  boundary, but a documented gap if you need visibility into drop-off.
