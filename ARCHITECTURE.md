# Architecture Overview

## 1. Project Overview & Tech Stack

**Cek Skor BahaGIA** is an interactive health and lifestyle screening web application by Healthy Go × dr. Gia Pratama. Users enter body composition data (height, weight, waist circumference, age, gender, activity level), receive immediate anthropometric calculations (IMT/BMI, BMR, TDEE), complete a 27-question assessment across 5 wellness pillars (*Nourish, Move, Recover, Hydrate, Balance*), view an animated 0–100 score breakdown, export a 9:16 Instagram Story image card, persist completed results to Google Sheets with Telegram alerts via Google Apps Script, and explore tailored nutrition programs.

### Tech Stack
- **Framework**: Next.js `16.4.6` (App Router, `cacheComponents`, `partialPrefetching`, `output: "standalone"`)
- **UI Library**: React `19.3.0` + TypeScript `^5`
- **Styling**: Tailwind CSS `4.3.3` (`app/globals.css`) + scoped feature stylesheet (`app/cek-skor-bahagia/style.css`)
- **Animations**: GSAP `^3.15.1` (`components/PageTransition.tsx`) + CSS/SVG transitions for score ring and pillar bars
- **Client Image Export**: `html2canvas@1.4.1` (loaded lazily on demand via CDN in `lib/bahagia-utils.ts`) + Web Share API / PNG download fallback
- **Persistence & Notifications**: Next.js Route Handler (`/api/save-result`) forwarding validated JSON payloads to a Google Apps Script webhook (`GOOGLE_SHEETS_WEBHOOK_URL`) that writes to Google Sheets and dispatches Telegram summaries.

---

## 2. Directory & File Structure

```text
/
├── app/
│   ├── api/
│   │   └── save-result/
│   │       └── route.ts        # Server POST endpoint validating & forwarding results to Google Sheets webhook
│   ├── cek-skor-bahagia/
│   │   ├── page.tsx            # Lean route entry point composing screen components & hooks
│   │   └── style.css           # Scoped styles for #bahagia-score-app, save status notice, and share card
│   ├── favicon.ico             # App icon
│   ├── globals.css             # Global Tailwind CSS v4 import and keyframe animations
│   └── layout.tsx              # Root layout: Google Fonts, metadata, PromoModal, PageTransition
├── components/
│   ├── bahagia/                # Single-responsibility UI modules for Cek Skor BahaGIA
│   │   ├── EnergyScreen.tsx    # BMR/TDEE summary, strengths, improvement insights, reset CTA
│   │   ├── LandingScreen.tsx   # Hero landing view with CTA and giveaway promo card
│   │   ├── ProfileFormScreen.tsx # Body composition & activity form with validation feedback
│   │   ├── ProgramScreen.tsx   # Healthy Go program recommendation cards with external CTAs
│   │   ├── ProgressHeader.tsx  # Sticky multi-step progress bar, step icon, and back button
│   │   ├── QuizScreen.tsx      # Pillar banner, optional plate guide image, and answer options
│   │   ├── ResultHero.tsx      # Shared animated SVG score ring and dr. Gia illustration
│   │   ├── ResultScreen.tsx    # Pillar score bars, save status notice, and Instagram Story share section
│   │   ├── SaveStatusNotice.tsx # Loading, saved, and retryable error feedback banner
│   │   ├── SnapshotScreen.tsx  # IMT, waist circumference, BMR, TDEE cards & educational notes
│   │   └── Topbar.tsx          # Partner branding header (logo-left & logo-right)
│   ├── icons.tsx               # Reusable SVG icon components
│   ├── PageTransition.tsx      # GSAP page enter transition wrapper
│   └── PromoModal.tsx          # Countdown promo modal (excluded on /cek-skor-bahagia)
├── hooks/
│   ├── useBahagiaQuiz.ts       # Screening state machine, navigation, form validation, scoring
│   ├── useResultAnimation.ts   # Count-up score ticker, ring arc, and bar fill animation timing
│   ├── useSaveResult.ts        # Auto-saves completed results (with stable submissionId) to /api/save-result
│   └── useShareScore.ts        # Offscreen story card generation, Web Share API, toast feedback
├── lib/
│   ├── bahagia-constants.ts    # Schema version ("v1"), image base, activity labels, 5 pillars, 27 questions, labels, tips, programs
│   └── bahagia-utils.ts        # IMT/BMR/TDEE math, scoring aggregation, submissionId & save payload builder, html2canvas helpers
├── scripts/
│   ├── google-apps-script.gs   # Google Apps Script (Code.gs) for 3-tab relational Sheets logging & Telegram Red Flags summary
│   └── SETUP_SHEETS_TELEGRAM.md # Step-by-step deployment & configuration guide
├── types/
│   └── bahagia.ts              # Shared TypeScript types & interfaces for screening, results, and save API
├── public/
│   └── bahagia-score/images/   # Static PNG/WebP illustrations, pillar icons, and program assets
├── .env.example                # Environment variable template (GOOGLE_SHEETS_WEBHOOK_URL)
├── next.config.ts              # Next.js config (redirects "/" -> "/cek-skor-bahagia", standalone, dev origins)
├── tsconfig.json               # TypeScript config with "@/*" path alias mapped to project root
├── ARCHITECTURE.md             # System architecture and module conventions
└── UPDATE.md                   # Project changelog
```

---

## 3. Component Hierarchy & Responsibilities

### Root Shell (`app/layout.tsx`)
- Loads typography via `next/font/google` (`Geist`, `Geist_Mono`, `Bebas_Neue`, `Poppins`, `Baloo_2`, `Plus_Jakarta_Sans`).
- Renders `<PromoModal />` (auto-hidden on `/cek-skor-bahagia`) and wraps route content in `<PageTransition>`.
- Root path `/` redirects to `/cek-skor-bahagia` at the Next.js router config level (`next.config.ts` `redirects()`).

### Route Composition (`app/cek-skor-bahagia/page.tsx`)
`CekSkorBahagiaPage` (`'use client'`) acts purely as the high-level orchestrator:
- Connects `useBahagiaQuiz`, `useResultAnimation`, `useShareScore`, and `useSaveResult`.
- Renders `<Topbar />`, `<ProgressHeader />`, the active screen based on `screen` state, and the `#shareToast` notification:
  1. `scr-landing` → `<LandingScreen />`
  2. `scr-data` → `<ProfileFormScreen />`
  3. `scr-snapshot` → `<SnapshotScreen />`
  4. `scr-quiz` → `<QuizScreen />`
  5. `scr-result` → `<ResultHero />` + `<ResultScreen />` (includes `<SaveStatusNotice />`)
  6. `scr-energy` → `<ResultHero />` + `<EnergyScreen />`
  7. `scr-program` → `<ProgramScreen />`

### Server API Route (`app/api/save-result/route.ts`)
- Accepts `POST` JSON payloads matching `SaveResultPayload`.
- Validates `process.env.GOOGLE_SHEETS_WEBHOOK_URL` (server-only, HTTPS, non-private host) and strictly validates `submissionId` (`BG-YYYYMMDD-XXXX`), `schemaVersion` (`v1`), all 27 question option indices (`answers`), plus profile, metric, score, and insight fields.
- Forwards the normalized JSON payload to Google Apps Script (`redirect: "follow"`, 12s timeout) and returns structured `{ ok, message | error }` responses.

---

## 4. Data Flow & State Management

1. **Form & Anthropometrics (`useBahagiaQuiz` → `validateAndComputeProfile`)**:
   - Controlled `UserProfile` fields update via `updateProfileField`.
   - On submit, `validateAndComputeProfile` validates required fields, name length, phone format, and age bounds (13–99), then computes:
     - **IMT** (`kg/m²`) and Kemenkes RI category/score (`1 | 3 | 5`) via `getImtCategory`.
     - **Waist Circumference** score (`5` if `<90 cm` male / `<80 cm` female, else `1`).
     - **BMR** (Mifflin-St Jeor equation) and **TDEE** (`BMR × activityMultiplier`).
   - Transitions to `scr-snapshot`.
2. **27-Question Assessment (`useBahagiaQuiz`)**:
   - `QUESTIONS` (27 items across 5 pillars) are stepped sequentially via `qIndex`.
   - Selecting an option records both the point value (`answers[id]`) and selected option index (`chosenOptions[id]`), then advances after a 220ms visual feedback delay.
3. **Score Aggregation (`computeResultData`)**:
   - Combines `bodyScore` (max 10) + pillar totals (max 90) = 0–100 `total`.
   - Matches `LABELS` tier, builds `rows` for UI bars, ranks `strengths` (≥75%) and `improves` (<75%), and formats `shareRows` for the 9:16 story image.
4. **Result Persistence & Notifications (`useSaveResult` → `/api/save-result` → `google-apps-script.gs`)**:
   - Upon entering `scr-result`, `useSaveResult` generates a stable `submissionId` (`BG-YYYYMMDD-XXXX` via `generateSubmissionId`), attaches `schemaVersion: "v1"` and the 27-question option index map `answers` (`chosenOptions`), and posts once per unique profile/answer/score signature to `/api/save-result`.
   - `SaveStatusNotice` displays saving, saved, or retryable error states inside `ResultScreen`.
   - `/api/save-result` validates the payload server-side and forwards it to `GOOGLE_SHEETS_WEBHOOK_URL`.
   - `scripts/google-apps-script.gs` writes relationally across 3 auto-initialized Google Sheets tabs:
     - `Submissions`: 24 summary columns + `Submission_ID`, `Schema_Version`, and `Answer_Vector` (comma-separated Q1..Q27 indices).
     - `Master_Questions`: Auto-seeded 27-question catalog (`v1`) with option texts and scores.
     - `Submission_Answers`: 27 answer rows (`Submission_ID`, `Schema_Version`, `Question_ID`, `Option_Index`, `Score`) written in one batch `setValues()` call.
   - After releasing the spreadsheet lock, Apps Script sends a Telegram HTML summary (using `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID` from `ScriptProperties`) featuring `Submission_ID`, `Timestamp`, a clickable Indonesian WhatsApp link (`https://wa.me/62...`), full metrics/pillar scores, and `🚩 Red Flags — Kebiasaan Skor 0–2` grouped by pillar (sorted by lowest score first, with `🔴` bold highlight for score `0` vs. `🟠`/`🟡` for scores `1–2`, since Telegram HTML `parse_mode` does not support custom font color tags).
5. **Result Animations & Image Sharing (`useResultAnimation`, `useShareScore`)**:
   - `useResultAnimation` triggers the count-up ticker, SVG ring stroke offset transition, and bar width transition upon entering `scr-result`.
   - `useShareScore` pre-renders the offscreen `.share-card` DOM node via `generateShareImageBlob` (`html2canvas`) 1.5s after reaching `scr-result` and shares via `navigator.share` or triggers a PNG download with toast feedback.

---

## 5. Coding Conventions & Modification Rules

- **Keep `page.tsx` Lean**: `app/cek-skor-bahagia/page.tsx` should remain a thin composition layer. Do not add business calculations, large constant arrays, or multi-screen JSX inline in `page.tsx`.
- **Where to Place New Code**:
  - **Screen or UI sections**: `components/bahagia/<FeatureName>.tsx` (shared non-quiz UI belongs in `components/`).
  - **Stateful logic & side effects**: `hooks/use<Name>.ts` with `'use client'`.
  - **Pure domain helpers & calculations**: `lib/<domain>-utils.ts` (no React state/DOM JSX unless specifically encapsulating an imperative browser export like `html2canvas`).
  - **Static configuration & copy data**: `lib/<domain>-constants.ts`.
  - **TypeScript contracts**: `types/<domain>.ts`.
  - **Server endpoints & integrations**: `app/api/<route>/route.ts` and external deployment scripts under `scripts/`.
- **Secrets & Security**:
  - Never prefix server secrets (`GOOGLE_SHEETS_WEBHOOK_URL`) with `NEXT_PUBLIC_`.
  - Keep `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` strictly inside Google Apps Script `ScriptProperties`, never in Next.js client or server code.
- **Server vs. Client Boundaries**: Keep pure constants/utils/types framework-agnostic (no `'use client'` directive) so they can be imported by both Server and Client components. Add `'use client'` only to hooks and interactive components that use React hooks or browser APIs.
- **Styling Preservation**: All `#bahagia-score-app` selectors in `app/cek-skor-bahagia/style.css` rely on the root container ID (`id="bahagia-score-app"`), `.wrap`, and exact section/element IDs and classes. Preserve those identifiers when updating components.
