// @ts-check
import uiEn from './en.js';

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' }
];

/** Loaded UI translation packs keyed by language code (en loaded upfront; hi/te/ta lazy-loaded on demand). */
export const UI = {
  en: uiEn
};

/**
 * Lazy-loads the requested language pack using dynamic ES import so unused languages are not loaded upfront.
 * @param {string} lang Language code ('en' | 'hi' | 'te' | 'ta').
 * @returns {Promise<object>} Loaded dictionary object.
 */
export async function loadLanguagePack(lang) {
  const code = typeof lang === 'string' ? lang : 'en';
  if (UI[code]) return UI[code];

  const loaders = {
    hi: function () {
      return import('./hi.js');
    },
    te: function () {
      return import('./te.js');
    },
    ta: function () {
      return import('./ta.js');
    }
  };
  const loader = loaders[code];
  if (!loader) return UI.en;

  const mod = await loader();
  UI[code] = mod.default;
  return UI[code];
}

/**
 * Translates a UI message key for the selected language with optional placeholder interpolation.
 * @param {string} lang Active language code.
 * @param {string} key Translation key.
 * @param {Record<string, string|number>=} vars Template variables inside `{var}`.
 * @returns {string} Localized string.
 */
export function t(lang, key, vars) {
  const dict = UI[lang] || UI.en;
  let str = dict[key] !== undefined ? dict[key] : UI.en[key] !== undefined ? UI.en[key] : key;
  if (vars) {
    Object.keys(vars).forEach(function (k) {
      str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
    });
  }
  return str;
}

/**
 * Selects a localized string from a multilingual map or returns the plain string.
 * @param {string|Record<string, string>} obj Localized text object or string.
 * @param {string} lang Language code.
 * @returns {string} Localized value with English fallback.
 */
export function loc(obj, lang) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj.en || '';
}
