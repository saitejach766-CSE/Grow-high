# Contributing to CareerOS

Thank you for helping improve CareerOS!

## Development Principles
- **Zero-build ES modules**: Source lives in `index.html`, `styles.css`, and `src/`. Keep strict CSP (`script-src 'self'`, no inline `style=""` or inline scripts).
- **Privacy first**: Never log, store, or transmit API keys or student names to external AI endpoints.
- **4 Languages**: Every UI string in `src/i18n/en.js` must be translated in `hi.js`, `te.js`, and `ta.js`.
- **Accessibility**: Maintain WCAG AA contrast (`>= 4.5:1` text, `>= 3.0:1` UI borders), keyboard navigation, and `>= 44x44px` touch targets.

## Local Setup & Checks
1. Run `git config core.hooksPath .githooks` to enable the pre-commit hook.
2. Run `npm ci` (Node 22+) and `npm run check` (lint, format check, typecheck, and tests).
3. Run `npm run build` to generate the standalone demo in `dist/careeros-standalone.html`.
