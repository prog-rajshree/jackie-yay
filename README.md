# Jackie Jeans — Smart Fit Onboarding

A premium, mobile-first onboarding experience for the Jackie Jeans Fit Quiz, with two
parallel flows that collect identical data:

1. **Manual Onboarding** — a guided, one-question-at-a-time flow with animated transitions
2. **AI Voice Onboarding** — a voice-to-voice conversation using the Web Speech API

Both flows write to the same Zustand store (persisted to Local Storage) and end on a
shared completion screen that redirects to `https://jackie-jeans.vercel.app/` with the
fit profile passed as query parameters.

---

## Tech Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui-style primitives
- Framer Motion for animation
- Zustand (with `persist` middleware) for state
- Web Speech API (`SpeechRecognition` + `SpeechSynthesis`) — no paid API keys required

---

## Folder Structure

```
jackie-jeans-onboarding/
├── app/
│   ├── layout.tsx              Root layout, mobile-constrained shell
│   ├── globals.css
│   ├── page.tsx                 Screen 1: Welcome
│   ├── manual/page.tsx          Screen 2: Manual Onboarding
│   ├── voice/page.tsx           Screen 3: Voice Onboarding
│   └── complete/page.tsx        Completion + redirect
├── components/
│   ├── ui/                      button, card, progress, badge, input-base
│   ├── inputs/                  Dropdown, SingleSelect, MultiSelect, Numeric, Text, BrandSizeList
│   ├── voice/                   VoiceOrb, LiveCaption, CollectedAnswersPanel, VoiceQuestionDisplay
│   ├── ProgressBar.tsx
│   ├── QuestionCard.tsx
│   └── FitSummaryCard.tsx
├── hooks/
│   └── useVoiceConversation.ts  Core voice conversation engine
├── lib/
│   ├── types.ts                 All shared types + constants (questions, options, brands)
│   ├── quizConfig.ts             Question order, copy, navigation helpers
│   ├── optionLists.ts            Maps optionsKey -> option arrays
│   ├── validation.ts             Field + profile-level validation
│   ├── store.ts                  Zustand store, persisted to Local Storage
│   ├── voiceParser.ts            Offline NLU: maps speech -> structured answers
│   ├── speechEngine.ts           Web Speech API wrapper (recognition + synthesis)
│   └── utils.ts                  cn() helper
└── README.md
```

---

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No environment variables and no API keys are required — voice recognition and speech
synthesis run entirely in the browser via the Web Speech API.

### Browser support note

`SpeechRecognition` has the broadest support in **Chrome** (desktop and Android). Safari
and Firefox have partial or no support. The Voice Onboarding screen detects this at
runtime and falls back to a "Switch to Manual Quiz" prompt if the browser doesn't
support it — the app never crashes or dead-ends.

---

## How the two flows stay in sync

Both flows share:

- The same `QUIZ_QUESTIONS` config (`lib/quizConfig.ts`) for question order and copy
- The same Zustand store and `FitProfile` shape (`lib/store.ts`, `lib/types.ts`)
- The same validation rules (`lib/validation.ts`)
- The same skip logic for Q9 (brand sizes): both flows only ask for sizes per brand
  actually selected in Q8, and skip the question entirely if zero brands were chosen.

The voice flow additionally uses `lib/voiceParser.ts` to convert spoken natural language
("around thirty inches", "five foot six", "Levi's and Wrangler") into the same typed
values the manual dropdowns produce, so by the time an answer lands in the store, the
two flows are indistinguishable.

---

## Persistence & Resume

The Zustand store uses the `persist` middleware, writing to
`localStorage["jackie-jeans-onboarding-storage"]` on every change. Refreshing mid-quiz
resumes exactly where the user left off — current question, all answers, and quiz mode
are all restored automatically.

---

## Deployment (Vercel)

1. Push this project to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Framework preset: Vercel will auto-detect **Next.js** — no configuration needed.
4. No environment variables are required.
5. Click **Deploy**.

Vercel will run `npm install` and `npm run build` automatically. Once deployed, the app
is immediately usable — including the voice flow, since the Web Speech API runs
client-side in the visitor's own browser.

---

## Redirect Behavior

On the completion screen, clicking **Continue To Jackie Jeans**:

1. Saves the full fit profile to `localStorage["jackie-jeans-fit-profile"]`
2. Redirects to `https://jackie-jeans.vercel.app/` with the profile encoded as query
   parameters, e.g.:

```
https://jackie-jeans.vercel.app/?height=5-6&weight=150&waist=30&hip=40&waistFit=Slightly%20Relaxed&rise=Mid%20Rise&thighFit=Relaxed&brands=Levi%27s%2CWrangler&frustration=Waist%20Gap
```

---

## Verification

This project was verified with a full production build (`next build`) covering type
checking, linting, and static generation across all routes — zero errors. The voice NLU
parser (`lib/voiceParser.ts`) was unit-tested against the natural-language examples in
the spec (heights, measurements, colloquial numbers, multi-brand utterances, skip
commands) with all assertions passing.
