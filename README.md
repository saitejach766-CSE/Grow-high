# CareerOS — Class 10 Stream & Career Companion

[![CareerOS CI](https://github.com/saitejach766-CSE/Grow-high/actions/workflows/test.yml/badge.svg)](https://github.com/saitejach766-CSE/Grow-high/actions/workflows/test.yml)

An offline-first, multilingual (English, हिन्दी, తెలుగు, தமிழ்) AI career companion helping Indian Class 10 students move thoughtfully from board exam results into the right academic, vocational, or technical stream.

## The Problem
After Class 10, millions of Indian students choose among PCM (Science/Maths), PCB (Biology/Medical), Commerce, Humanities/Arts, Polytechnic Diploma, and ITI/Vocational tracks under peer and parental pressure—often with limited access to unbiased counselling, without checking foundation mark gaps, and without clear awareness of state exams, scholarships, or early practical exposure.

## Target Student
A 15-year-old student in India completing Class 10 (CBSE, ICSE, or State Board) across urban or semi-urban contexts—including students who need low-cost government options, prefer staying in their hometown, or learn best in Hindi, Telugu, Tamil, or English.

## Features Mapped to the 8 Building Blocks
1. **Discover (`Profile` + `12-Question Quiz` + `Top 3 Stream Matches`)**: Captures subject marks (0–100), state/UT, board, family budget, and stay-at-home preference alongside a 12-question scenario interest quiz across 5 traits (`science`, `technology`, `business`, `creative`, `handsOn`). Ranks top 3 streams with transparent *"Why this?"* evidence and conflict checks.
2. **Roadmap (`2-Year Roadmap` + `This week's plan`)**: Generates 4-term Class 11–12 / Diploma / ITI milestones, injects state-specific exams (e.g. `TG EAPCET`, `MHT-CET`, `TNEA`, `KCET`, `WBJEE`, polytechnic CETs), provides a safe backup route, and renders an interactive 5-item **`This week's plan`** card on the Home dashboard with saved checkboxes, AI regeneration, and an offline fallback plan.
3. **Agent (`Ask AI` Companion)**: Defaults to live Gemini integration via AI Studio / Chrome On-Device Gemini Nano / `/api/chat` proxy (zero user-entered API key required), passes the last 6 chat messages + anonymized profile bands after explicit user consent, caps input at 500 chars with a 2s cooldown, and gracefully shows `"Live AI unavailable, showing offline answer."` with a multi-turn profile-grounded fallback plus YouTube lesson links.
4. **Opportunities (`Deadlines` + `Opportunities` Screen)**: Filters state/national entrance exam and scholarship reminders (`verify on official site`), plus a dedicated **Opportunities** view highlighting 5 clearly labelled Class 10 example opportunities (Science/Maths Olympiads, NTSE/Talent Search, ATL/INSPIRE Hackathons, IIT/IISER Summer Workshops, Skill India/NAPS Youth Workshops) with zero invented dates.
5. **Light Learn (`Next Steps — Learn & Upskill` + Foundation Bridges)**: Detects weakest core subjects and embeds targeted NCERT/DIKSHA micro-practice habits inside Dashboard Next Steps and Weekly Plan.
6. **Light Build (`Next Steps — Build & Showcase`)**: Recommends weekend mini-projects tailored to the student's strongest quiz trait (e.g., HTML/Python tools, energy audits, UI explainers).
7. **Profile & Identity (`Student Identity Card` + `Saved Progress`)**: Synthesizes board, state, top interest signal, and active target stream into a shareable student summary card persisted automatically in `localStorage`.
8. **Family Alignment (`Parents` One-Page Summary)**: Produces a calm, printable 1-page brief translating marks, strengths, family budget practicality, and safety nets for home discussions.

## Architecture Overview
Zero-build vanilla ES modules served directly over HTTP:
- `index.html`: App shell with strict CSP (`default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'`, no `'unsafe-inline'`), skip link, `aria-live` view announcer, and `<script type="module" src="src/app.js">`.
- `styles.css` & `assets/fonts/`: Self-hosted `Inter`, `Instrument Serif`, and `Manrope` WOFF2 fonts (`font-display: swap`), light/dark themes meeting WCAG AA (`>= 4.5:1`), responsive masonry layout, fixed bottom tab bar (`>= 44x44px` targets, `>= 0.75rem` typography), `@media (prefers-reduced-motion: reduce)`, and `@media (forced-colors: active)` support.
- `sw.js`: Versioned precaching service worker (`careeros-v2`) using network-first with cache fallback for HTML/JS and cache-first for static fonts/CSS/SVG.
- `scripts/build.mjs`: Optional `esbuild` bundler producing a minified standalone build in `dist/` (gitignored).
- `src/data.js`: States/UTs, boards, subjects, 12 quiz scenarios, 6 stream definitions, deadline definitions, and 5 example opportunities.
- `src/i18n/`: Lazy-loaded ES translation modules (`index.js`, `en.js`, plus dynamically imported `hi.js`, `te.js`, `ta.js` loaded only when selected).
- `src/engine.js`: `scoreQuiz`, `computeStreamMatches`, `CONFLICT_CHECKERS`, `getRoadmap`, `getDeadlines`, `getOpportunities`, `getWeeklyPlan`, `getNextSteps`, and `getParentSummary`.
- `src/ai.js`: Prompt builder (strips name, rounds marks to 10-point bands, caps context to last 6 turns), `askGeminiDefault`, `generateWeeklyPlanLive`, multi-turn `generateCompanionReply` offline fallback, and `getYouTubeRecommendations`.
- `src/storage.js`: Schema validation (`sanitizeProfile`), debounced `localStorage` persistence (`300ms` + `pagehide` flush), consent state, and delete-all-data wipe.
- `src/ui.js` & `src/app.js`: Pure template builders (zero inline `style=""` attributes), memoized `getComputed()`, delegated event handlers, incremental DOM updates, keyboard heading focus management, and `?test=1` dynamic test runner.
- `assets/hero-student.svg`: Editorial monochrome/sage hero illustration for the landing screen.
- `tests/self-tests.js`, `tests/test-suite.html`, `tests/unit.test.mjs`, `tests/dom.test.mjs`: In-browser and Node (`node:test` + `jsdom`) test suites.
- `start-server.ps1`: Local static HTTP server (`localhost:8080`) with hardened `GET /api/status` and `POST /api/chat` Gemini proxy (20 KB body limit, 2s IP rate limit, server-side safety prompt, role validation, security headers).

## Setup & Run Steps
1. Clone or open the `CareerOS` directory.
2. Start the local server (PowerShell on Windows):
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File .\start-server.ps1 -Port 8080
   ```
   *(Or serve with any static server such as `npx serve .` or VS Code Live Server — ES modules require `http://localhost` rather than `file://`.)*
3. *(Optional)* To enable server-proxied live Gemini outside AI Studio / Chrome On-Device AI, set `$env:GEMINI_API_KEY="your-key"` before starting `start-server.ps1`. **Never commit API keys into source files.**
4. Open `http://localhost:8080/` in your browser.

## How to Test
- **In-Browser Self-Test Runner**: Open `http://localhost:8080/?test=1` (powered by `tests/self-tests.js`, 72 assertions) or `http://localhost:8080/tests/test-suite.html` (backed by `tests/test-suite-runner.js`, 99 assertions) in a browser.
- **Node Test Runner + jsdom (CI / Local Node 22+)**:
  ```bash
  npm ci
  npm run check
  npm run test:cov
  npm run build
  ```
  Runs `tests/unit.test.mjs` (20 tests covering scoring, matching, all 6 `CONFLICT_CHECKERS` fire/non-fire & null-mark cases, all states × streams × 4 languages matrix, i18n completeness, edge cases, WCAG AA contrast, PII stripping, sanitization, mocked Gemini/Chrome AI, `sw.js` precache verification, build parity, and `start-server.ps1` HTTP 403/415/413/429/400 checks) and `tests/dom.test.mjs` (1 end-to-end jsdom + `axe-core` test covering landing view, 7-tab navigation, `html[lang]`, focus management to `<h1>` and quiz radiogroup, `#chatBox` log role, Gemini consent flow, interactive controls, and `axe-core` across all 7 views × 4 languages).

## Privacy Notes
- All student marks, quiz answers, checklists, and chat history stay on-device in `localStorage` by default.
- A one-time explicit consent notice appears before the first Live AI request.
- Student `name` is **never** sent to Gemini; marks are generalized into bands (e.g. `70-79`, `<50`) and only the last 6 chat messages are included.
- Clicking **Delete my data** permanently clears saved state and consent flags on the device.

## Known Limitations
- Offline stream scoring uses transparent rule weights rather than predictive psychometric models; results are a conversation starter, not a clinical diagnosis.
- Entrance exam and scholarship windows change annually by board and state—always confirm exact dates on official portals.
- Without AI Studio's built-in Gemini access, Chrome's on-device `LanguageModel`, or a configured server `GEMINI_API_KEY`, AI chat automatically falls back to deterministic multilingual profile reasoning.
- On machines without Node.js/npm installed locally, `npm test` must be executed in CI (`.github/workflows/test.yml`) or an environment with Node 22+.
