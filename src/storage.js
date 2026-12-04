// @ts-check
import { LANGUAGES } from './i18n/index.js';
import { EXAMPLE_STUDENT, getEmptyProfile } from './data.js';
import {
  STATES_BY_ID,
  STREAMS_BY_ID,
  KNOWN_QUESTION_IDS,
  QUIZ_OPTION_LOOKUP,
  VALID_ROADMAP_KEYS,
  VALID_WEEKLY_KEYS,
  ALLOWED_BOARDS,
  ALLOWED_BUDGETS,
  ALLOWED_AWAY
} from './engine.js';

export const STORAGE_KEY = 'careeros_state_v1';
export const THEME_KEY = 'careeros_theme_v1';
export const GEMINI_CONSENT_KEY = 'careeros_gemini_consent_v1';

export const SAVE_DEBOUNCE_MS = 300;
export const MAX_CHAT_MESSAGES = 50;
export const MAX_CHAT_CHARS = 2000;
export const MAX_NAME_CHARS = 60;
const MAX_WEEKLY_ITEM_CHARS = 300;

const LANGUAGES_BY_CODE = new Set(
  LANGUAGES.map(function (l) {
    return l.code;
  })
);

function sanitizeMarks(rawMarks, targetMarks) {
  if (!rawMarks || typeof rawMarks !== 'object' || Array.isArray(rawMarks)) return;
  Object.keys(targetMarks).forEach(function (k) {
    const val = rawMarks[k];
    if (val === '' || val === null || val === undefined || typeof val === 'boolean') {
      targetMarks[k] = '';
    } else {
      const n = Number(val);
      targetMarks[k] = Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : '';
    }
  });
}

function sanitizeQuizAnswers(rawAnswers) {
  const out = {};
  if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) return out;
  Object.keys(rawAnswers).forEach(function (qId) {
    if (!KNOWN_QUESTION_IDS.has(qId)) return;
    const optId = rawAnswers[qId];
    const optMap = QUIZ_OPTION_LOOKUP.get(qId);
    if (typeof optId === 'string' && optMap && optMap.has(optId)) {
      out[qId] = optId;
    }
  });
  return out;
}

function sanitizeDoneMap(rawMap, validKeys) {
  const out = {};
  if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return out;
  Object.keys(rawMap).forEach(function (key) {
    if (validKeys.has(key) && rawMap[key] === true) {
      out[key] = true;
    }
  });
  return out;
}

function sanitizeWeeklyPlan(raw, base) {
  if (!Array.isArray(raw.weeklyPlanItems) || raw.weeklyPlanItems.length !== 5) return;
  const items = raw.weeklyPlanItems.map(function (item) {
    return typeof item === 'string' ? item.slice(0, MAX_WEEKLY_ITEM_CHARS) : '';
  });
  if (
    items.some(function (s) {
      return !s;
    })
  )
    return;
  base.weeklyPlanItems = items;
  base.weeklyPlanSource = raw.weeklyPlanSource === 'live' ? 'live' : 'offline';
}

function sanitizeChatMessage(m) {
  if (!m || (m.role !== 'user' && m.role !== 'ai') || typeof m.text !== 'string') return null;
  /** @type {{ role: string, text: string, videos?: Array<{ title: string, url: string }> }} */
  const cleanMsg = { role: m.role, text: m.text.slice(0, MAX_CHAT_CHARS) };
  if (Array.isArray(m.videos)) {
    cleanMsg.videos = m.videos
      .filter(function (v) {
        return (
          v &&
          typeof v.title === 'string' &&
          typeof v.url === 'string' &&
          v.url.indexOf('https://www.youtube.com/') === 0
        );
      })
      .slice(0, 3);
  }
  return cleanMsg;
}

function sanitizeChatHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const validMsgs = [];
  const startIdx = Math.max(0, rawHistory.length - MAX_CHAT_MESSAGES);
  for (let i = startIdx; i < rawHistory.length; i++) {
    const clean = sanitizeChatMessage(rawHistory[i]);
    if (clean) validMsgs.push(clean);
  }
  return validMsgs;
}

function pickAllowed(val, allowedSet, fallback) {
  return typeof val === 'string' && allowedSet.has(val) ? val : fallback;
}

/**
 * Sanitizes a persisted or imported student profile against known schemas, IDs, and caps.
 * @param {any} raw Unvalidated profile payload.
 * @returns {any} Sanitized profile object safe for rendering and scoring.
 */
export function sanitizeProfile(raw) {
  const lang = raw && LANGUAGES_BY_CODE.has(raw.language) ? raw.language : 'en';
  const base = getEmptyProfile(lang);
  if (!raw || typeof raw !== 'object') return base;

  base.isExample = Boolean(raw.isExample);
  base.name = typeof raw.name === 'string' ? raw.name.slice(0, MAX_NAME_CHARS) : '';
  base.state = typeof raw.state === 'string' && STATES_BY_ID.has(raw.state) ? raw.state : 'MH';
  base.board = pickAllowed(raw.board, ALLOWED_BOARDS, 'CBSE');
  base.budget = pickAllowed(raw.budget, ALLOWED_BUDGETS, 'medium');
  base.awayFromHome = pickAllowed(raw.awayFromHome, ALLOWED_AWAY, 'nearby');
  base.chosenStream =
    typeof raw.chosenStream === 'string' && STREAMS_BY_ID.has(raw.chosenStream) ? raw.chosenStream : null;

  sanitizeMarks(raw.marks, base.marks);
  base.quizAnswers = sanitizeQuizAnswers(raw.quizAnswers);
  base.roadmapDone = sanitizeDoneMap(raw.roadmapDone, VALID_ROADMAP_KEYS);
  base.weeklyPlanDone = sanitizeDoneMap(raw.weeklyPlanDone, VALID_WEEKLY_KEYS);
  sanitizeWeeklyPlan(raw, base);
  base.chatHistory = sanitizeChatHistory(raw.chatHistory);

  return base;
}

/**
 * Detects the user's preferred color scheme via media query when available.
 * @returns {'light'|'dark'} System theme preference.
 */
export function detectSystemTheme() {
  try {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    /* ignore storage error */
  }
  return 'light';
}

function restoreSavedProfileAndView(raw, validViews) {
  const parsed = raw ? JSON.parse(raw) : null;
  if (!parsed || !parsed.profile || typeof parsed.profile !== 'object') return null;
  const view = parsed.view && validViews && validViews.has(parsed.view) ? parsed.view : 'dashboard';
  return { view: view, profile: sanitizeProfile(parsed.profile) };
}

/**
 * Loads saved theme, view, and sanitized profile from localStorage (falling back to the example student).
 * @param {Set<string>} validViews Set of valid navigation view IDs.
 * @returns {{theme: 'light'|'dark', view: string, profile: object}} Restored application state.
 */
export function loadPersistedState(validViews) {
  let theme = detectSystemTheme();
  let view = 'dashboard';
  let profile = JSON.parse(JSON.stringify(EXAMPLE_STUDENT));

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      theme = savedTheme;
    }
    const restored = restoreSavedProfileAndView(localStorage.getItem(STORAGE_KEY), validViews);
    if (restored) {
      profile = restored.profile;
      view = restored.view;
    }
  } catch {
    /* ignore storage error */
  }

  return { theme: theme, view: view, profile: profile };
}

/**
 * Writes current view, profile, and theme immediately to localStorage.
 * @param {string} view Active route ID.
 * @param {object} profile Current student profile.
 * @param {'light'|'dark'} theme Active theme.
 */
export function flushPersistedState(view, profile, theme) {
  if (!profile) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ view: view, profile: profile }));
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore storage error */
  }
}

/**
 * Returns whether the user has explicitly granted one-time privacy consent for Live Gemini requests.
 * @returns {boolean} True when consent flag is set.
 */
export function hasGeminiConsent() {
  try {
    return localStorage.getItem(GEMINI_CONSENT_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Persists one-time privacy consent for Live Gemini requests in localStorage.
 * @param {boolean} granted Whether consent was granted.
 */
export function setGeminiConsent(granted) {
  try {
    if (granted) localStorage.setItem(GEMINI_CONSENT_KEY, '1');
    else localStorage.removeItem(GEMINI_CONSENT_KEY);
  } catch {
    /* ignore storage error */
  }
}

/**
 * Deletes all stored CareerOS profile, consent, and theme-independent session data from localStorage.
 */
export function clearAllPersistedData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(GEMINI_CONSENT_KEY);
  } catch {
    /* ignore storage error */
  }
}
