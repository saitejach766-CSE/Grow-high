# Security & Privacy Policy

## No Secrets in Repository
- This repository contains **zero hardcoded API keys, tokens, or credentials**.
- Never place Google Gemini API keys in `index.html`, `src/*.js`, `.github/`, or any tracked file.
- The user-entered browser API key path has been removed: live AI uses only on-device Gemini Nano, AI Studio runtime, or the consented `/api/chat` server proxy (`GEMINI_API_KEY` read strictly from the host environment variable).
- `.env` and local secret files are ignored via `.gitignore`.

## Data Sent to Gemini & When
- **Default offline-first storage**: All profile data, marks, quiz answers, weekly checklists, and chat history live locally in the browser's `localStorage`.
- **Consent gate**: Before sending any data to Gemini (chat question or live weekly plan regeneration), a one-time consent prompt stored in `localStorage` (`careeros_gemini_consent_v1`) must be accepted. Declining keeps all interactions 100% offline.
- **Data minimization & PII stripping**:
  - The student's **name is never sent** to Gemini.
  - Client-side `stripPiiFromText` redacts email addresses and phone-like digit runs before any AI/proxy call.
  - Numeric marks (`0–100`) are coarsened into 10-point privacy bands (e.g., `90-100`, `70-79`, `<50`).
  - At most the last 6 chat messages and a capped (`4000` char) anonymized context are sent.

## Client & Server Hardening
- Strict Content Security Policy (`script-src 'self'`, no `'unsafe-inline'`, zero inline `style=""` attributes).
- All dynamic template rendering escapes HTML special characters (`escapeHtml`) and sanitizes stored state (`sanitizeProfile`).
- `start-server.ps1` sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, path-traversal + extension allowlist, `Origin` (`403`) + `Content-Type` (`415`) checks, 20 KB body cap (`413`), per-IP 2s rate limit (`429`), role allowlist (`user`/`model` -> `400`), server-side safety rules, and generic `500` errors.

## Reporting a Vulnerability
If you discover a security or privacy issue, please open a private security advisory on GitHub or contact the repository maintainers before disclosing details publicly. Do not include real student data or API keys in bug reports.
