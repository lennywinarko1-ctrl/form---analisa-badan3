# Changelog

All notable changes to this project will be documented in this file.

## [2026-12-02] - Expand Telegram Red Flags to Scores 0–2 with Score-0 Highlight

### Changed
- **Google Apps Script (`scripts/google-apps-script.gs`)**:
  - Expanded Telegram Red Flags section from `Kebiasaan Skor 0` to `Kebiasaan Skor 0–2`, adding contextual `flagLabels` for every `0–2` answer option across all 27 questions in `MASTER_QUESTIONS_V1`.
  - Sorted flagged items within each pillar by ascending score (`0`, `1`, `2`) and formatted `score === 0` with `🔴 <b>... (Skor 0)</b>` vs. `🟠` (`Skor 1`) and `🟡` (`Skor 2`) for clear visual contrast within Telegram's supported HTML tags.
- **Documentation (`ARCHITECTURE.md`, `UPDATE.md`, `scripts/SETUP_SHEETS_TELEGRAM.md`)**:
  - Documented the expanded `Kebiasaan Skor 0–2` Telegram summary and visual severity markers.

## [2026-12-02] - Relational 3-Tab Google Sheets Schema & Telegram Red Flags

### Changed
- **Submission Payload & Validation (`types/bahagia.ts`, `lib/bahagia-constants.ts`, `lib/bahagia-utils.ts`, `hooks/useSaveResult.ts`, `app/api/save-result/route.ts`, `app/cek-skor-bahagia/page.tsx`)**:
  - Added `SCHEMA_VERSION = "v1"`, `generateSubmissionId()` (`BG-YYYYMMDD-XXXX`), and compact `answers: Record<number, number>` (mapping Question ID `1..27` to selected option index `0..3`) to `SaveResultPayload`.
  - Updated `useSaveResult` to pass `chosenOptions`, maintain a stable `submissionId` per screening result across retries, and safely parse non-JSON error responses.
  - Updated `POST /api/save-result` to validate `submissionId`, `schemaVersion`, and all 27 question option indices within valid option bounds before forwarding to `GOOGLE_SHEETS_WEBHOOK_URL`.
- **Google Apps Script 3-Tab Relational Storage & Telegram Alerts (`scripts/google-apps-script.gs`)**:
  - Upgraded `Submissions` tab (24 existing summary columns + `Submission_ID`, `Schema_Version`, and `Answer_Vector` plain-text Q1..Q27 vector).
  - Added `Master_Questions` tab auto-created and seeded with the 27-question `v1` catalog (texts and option scores).
  - Added `Submission_Answers` tab auto-created and populated via a single batch `getRange(...).setValues(...)` write of all 27 answer rows per submission.
  - Upgraded Telegram HTML notification (`disable_web_page_preview: true`) with `Submission_ID`, `Timestamp`, clickable Indonesian WhatsApp link (`https://wa.me/62...`), waist-circumference `⚠️` indicator, and `🚩 Red Flags — Kebiasaan Skor 0` grouped by pillar (`Nourish`, `Move`, `Recover`, `Hydrate`, `Balance`).
- **Documentation (`ARCHITECTURE.md`, `scripts/SETUP_SHEETS_TELEGRAM.md`)**:
  - Updated architecture overview, data flow, and setup instructions for the 3-tab relational schema and new payload fields.

## [2026-12-02] - Save Results to Google Sheets & Telegram Notification

### Added
- **Server API Route (`app/api/save-result/route.ts`)**:
  - Added `POST /api/save-result` endpoint to validate completed screening payloads and forward them server-side to `process.env.GOOGLE_SHEETS_WEBHOOK_URL` with clear success/error responses and missing-config handling.
- **Environment Configuration (`.env.example`)**:
  - Declared `GOOGLE_SHEETS_WEBHOOK_URL=` placeholder for server-side webhook configuration.
- **Types, Constants & Payload Builder**:
  - `types/bahagia.ts`: Added `SaveStatus`, `SaveResultPayload`, and `SaveResultResponse`.
  - `lib/bahagia-constants.ts`: Added `ACTIVITY_LABELS` lookup map.
  - `lib/bahagia-utils.ts`: Added `buildSaveResultPayload` to serialize profile, metrics, pillar scores, and insights.
- **Frontend Save Flow**:
  - `hooks/useSaveResult.ts`: Added auto-save hook on result completion (`scr-result`) with payload deduplication, loading/saved/error state tracking, and manual retry.
  - `components/bahagia/SaveStatusNotice.tsx`: Added UI status notice for saving, success, and retryable error feedback.
  - `app/cek-skor-bahagia/style.css`: Added scoped `.save-status` styles inside `#bahagia-score-app`.
- **Google Apps Script & Setup Guide**:
  - `scripts/google-apps-script.gs`: Complete `Code.gs` script with `doPost(e)`, auto-creation and formatting of the `Results` sheet headers + frozen row 1, formula-injection-safe row appending, and Telegram HTML summary via `PropertiesService.getScriptProperties()`.
  - `scripts/SETUP_SHEETS_TELEGRAM.md`: Step-by-step instructions for Telegram bot setup, Script Properties, Web App deployment, and Next.js env configuration.

### Changed
- `components/bahagia/ResultScreen.tsx`: Integrated `<SaveStatusNotice />` inside the result breakdown card.
- `app/cek-skor-bahagia/page.tsx`: Wired `useSaveResult` and passed save state/retry props to `ResultScreen`.
- `ARCHITECTURE.md`: Documented the `/api/save-result` endpoint, `useSaveResult` data flow, `.env.example`, and `scripts/` integration.

## [2026-12-01] - Modularize `cek-skor-bahagia` Page & Add Documentation

### Refactored
- **`app/cek-skor-bahagia/page.tsx`**: Reduced from a 1,814-line monolith to a lean composition entry point wiring custom hooks and screen components while preserving all UI, styling, IDs, and behavior.

### Added
- **Types (`types/bahagia.ts`)**:
  - Extracted `ScreenId`, `Gender`, `PillarKey`, `StepIconType`, `PillarConfig`, `Question`, `UserProfile`, `ComputedMetrics`, `ShareRow`, `ResultRow`, `RankedPillar`, `ResultLabel`, `ResultData`, `ProgramItem`, and `ProgressMeta`.
- **Constants & Utilities (`lib/`)**:
  - `lib/bahagia-constants.ts`: Extracted `IMG_BASE`, `STORY_W`, `CARD_W`, `CARD_H`, `PILLARS`, `QUESTIONS`, `TOTAL_STEPS`, `LABELS`, `PILLAR_TIPS`, and `PROGRAMS`.
  - `lib/bahagia-utils.ts`: Extracted `getImtCategory`, `validateAndComputeProfile`, `computeResultData`, `loadHtml2Canvas`, `shareRingSVG`, and `generateShareImageBlob`.
- **Custom Hooks (`hooks/`)**:
  - `hooks/useBahagiaQuiz.ts`: Extracted screen navigation, `progressMeta`, back handling, profile state/validation, quiz progression, and `resultData` memoization.
  - `hooks/useResultAnimation.ts`: Extracted score count-up, ring arc, and pillar bar animation state/effects.
  - `hooks/useShareScore.ts`: Extracted delayed story card pre-rendering, Web Share API / PNG download fallback, and share toast notifications.
- **UI Components (`components/bahagia/`)**:
  - `components/bahagia/Topbar.tsx`: Extracted top partner logo header.
  - `components/bahagia/ProgressHeader.tsx`: Extracted sticky progress bar and step header.
  - `components/bahagia/LandingScreen.tsx`: Extracted `#scr-landing` hero, promo banner, and disclaimers.
  - `components/bahagia/ProfileFormScreen.tsx`: Extracted `#scr-data` body composition form and error display.
  - `components/bahagia/SnapshotScreen.tsx`: Extracted `#scr-snapshot` IMT, waist, BMR, and TDEE summary cards.
  - `components/bahagia/QuizScreen.tsx`: Extracted `#scr-quiz` pillar banner, plate guide image, and answer choices.
  - `components/bahagia/ResultHero.tsx`: Extracted `#resultHero` animated SVG score ring and character pose.
  - `components/bahagia/ResultScreen.tsx`: Extracted `#scr-result` score breakdown bars and Instagram Story share section.
  - `components/bahagia/EnergyScreen.tsx`: Extracted `#scr-energy` BMR/TDEE cards, strengths, and improvement tips.
  - `components/bahagia/ProgramScreen.tsx`: Extracted `#scr-program` Healthy Go program recommendation cards.
- **Documentation**:
  - `ARCHITECTURE.md`: Added architecture, directory structure, component hierarchy, data flow, and modification rules.
  - `UPDATE.md`: Created project changelog.
