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

const LANGUAGES_BY_CODE = new Set(LANGUAGES.map(function (l) { return l.code; }));

/**
 * Sanitizes a persisted or imported student profile against known schemas, IDs, and caps.
 * @param {object} raw Unvalidated profile payload.
 * @returns {object} Sanitized profile object safe for rendering and scoring.
 */
export function sanitizeProfile(raw) {
  const lang = raw && LANGUAGES_BY_CODE.has(raw.language) ? raw.language : 'en';
  const base = getEmptyProfile(lang);
  if (!raw || typeof raw !== 'object') return base;

  base.isExample = Boolean(raw.isExample);
  base.name = typeof raw.name === 'string' ? raw.name.slice(0, MAX_NAME_CHARS) : '';
  base.state = (typeof raw.state === 'string' && STATES_BY_ID.has(raw.state)) ? raw.state : 'MH';
  base.board = ALLOWED_BOARDS.has(raw.board) ? raw.board : 'CBSE';
  base.budget = ALLOWED_BUDGETS.has(raw.budget) ? raw.budget : 'medium';
  base.awayFromHome = ALLOWED_AWAY.has(raw.awayFromHome) ? raw.awayFromHome : 'nearby';
  base.chosenStream = (typeof raw.chosenStream === 'string' && STREAMS_BY_ID.has(raw.chosenStream))
    ? raw.chosenStream
    : null;

  if (raw.marks && typeof raw.marks === 'object' && !Array.isArray(raw.marks)) {
    Object.keys(base.marks).forEach(function (k) {
      const val = raw.marks[k];
      if (val === '' || val === null || val === undefined || typeof val === 'boolean') {
        base.marks[k] = '';
      } else {
        const n = Number(val);
        base.marks[k] = Number.isNaN(n) ? '' : Math.max(0, Math.min(100, Math.round(n)));
      }
    });
  }

  if (raw.quizAnswers && typeof raw.quizAnswers === 'object' && !Array.isArray(raw.quizAnswers)) {
    Object.keys(raw.quizAnswers).forEach(function (qId) {
      if (!KNOWN_QUESTION_IDS.has(qId)) return;
      const optId = raw.quizAnswers[qId];
      const optMap = QUIZ_OPTION_LOOKUP.get(qId);
      if (typeof optId === 'string' && optMap && optMap.has(optId)) {
        base.quizAnswers[qId] = optId;
      }
    });
  }

  if (raw.roadmapDone && typeof raw.roadmapDone === 'object' && !Array.isArray(raw.roadmapDone)) {
    Object.keys(raw.roadmapDone).forEach(function (stepKey) {
      if (VALID_ROADMAP_KEYS.has(stepKey) && raw.roadmapDone[stepKey] === true) {
        base.roadmapDone[stepKey] = true;
      }
    });
  }

  if (raw.weeklyPlanDone && typeof raw.weeklyPlanDone === 'object' && !Array.isArray(raw.weeklyPlanDone)) {
    Object.keys(raw.weeklyPlanDone).forEach(function (wKey) {
      if (VALID_WEEKLY_KEYS.has(wKey) && raw.weeklyPlanDone[wKey] === true) {
        base.weeklyPlanDone[wKey] = true;
      }
    });
  }

  if (Array.isArray(raw.weeklyPlanItems) && raw.weeklyPlanItems.length === 5) {
    base.weeklyPlanItems = raw.weeklyPlanItems.map(function (item) {
      return typeof item === 'string' ? item.slice(0, 300) : '';
    });
    if (base.weeklyPlanItems.some(function (s) { return !s; })) {
      base.weeklyPlanItems = null;
    } else {
      base.weeklyPlanSource = raw.weeklyPlanSource === 'live' ? 'live' : 'offline';
    }
  }

  if (Array.isArray(raw.chatHistory)) {
    const validMsgs = [];
    const startIdx = Math.max(0, raw.chatHistory.length - MAX_CHAT_MESSAGES);
    for (let i = startIdx; i < raw.chatHistory.length; i++) {
      const m = raw.chatHistory[i];
      if (!m || (m.role !== 'user' && m.role !== 'ai') || typeof m.text !== 'string') continue;
      const cleanMsg = {
        role: m.role,
        text: m.text.slice(0, MAX_CHAT_CHARS)
      };
      if (Array.isArray(m.videos)) {
        cleanMsg.videos = m.videos.filter(function (v) {
          return v && typeof v.title === 'string' && typeof v.url === 'string' &&
            v.url.indexOf('https://www.youtube.com/') === 0;
        }).slice(0, 3);
      }
      validMsgs.push(cleanMsg);
    }
    base.chatHistory = validMsgs;
  }

  return base;
}

/**
 * Detects the user's preferred color scheme via media query when available.
 * @returns {'light'|'dark'} System theme preference.
 */
export function detectSystemTheme() {
  try {
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch (e) {}
  return 'light';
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
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.profile && typeof parsed.profile === 'object') {
        profile = sanitizeProfile(parsed.profile);
        if (parsed.view && validViews && validViews.has(parsed.view)) {
          view = parsed.view;
        }
      }
    }
  } catch (e) {}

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
  } catch (e) {}
}

/**
 * Returns whether the user has explicitly granted one-time privacy consent for Live Gemini requests.
 * @returns {boolean} True when consent flag is set.
 */
export function hasGeminiConsent() {
  try {
    return localStorage.getItem(GEMINI_CONSENT_KEY) === '1';
  } catch (e) {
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
  } catch (e) {}
}

/**
 * Deletes all stored CareerOS profile, consent, and theme-independent session data from localStorage.
 */
export function clearAllPersistedData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(GEMINI_CONSENT_KEY);
  } catch (e) {}
}
