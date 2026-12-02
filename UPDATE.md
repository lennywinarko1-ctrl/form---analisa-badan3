# Changelog

All notable changes to this project will be documented in this file.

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
