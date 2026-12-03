// @ts-check
import { LANGUAGES, loadLanguagePack, t, loc } from './i18n/index.js';
import { QUIZ_QUESTIONS, EXAMPLE_STUDENT, getEmptyProfile } from './data.js';
import {
  VALID_WEEKLY_KEYS,
  MAX_CHAT_INPUT_CHARS,
  CHAT_COOLDOWN_MS,
  scoreQuiz,
  computeStreamMatches,
  getRoadmap,
  getDeadlines,
  getOpportunities,
  getNextSteps,
  getWeeklyPlan,
  getParentSummary,
  getStateObj
} from './engine.js';
import {
  SAVE_DEBOUNCE_MS,
  MAX_CHAT_MESSAGES,
  MAX_CHAT_CHARS,
  MAX_NAME_CHARS,
  sanitizeProfile,
  loadPersistedState,
  flushPersistedState,
  hasGeminiConsent,
  setGeminiConsent,
  clearAllPersistedData
} from './storage.js';
import {
  DEFAULT_SLIDER_MARK,
  escapeHtml,
  setTrustedHtml,
  appendTrustedHtml,
  renderNavHtml,
  buildStatusBannerModel,
  renderLandingHtml,
  renderLivePreviewHtml,
  renderWeeklyPlanCardInner,
  renderDashboardHtml,
  renderProfileHtml,
  renderQuizTraitBarsHtml,
  renderQuizHtml,
  renderMatchesHtml,
  renderRoadmapHtml,
  renderDeadlinesHtml,
  renderOpportunitiesHtml,
  renderBubbleHtml,
  renderAiStatusBarInner,
  renderChatHtml,
  renderParentHtml
} from './ui.js';

const TOAST_DURATION_MS = 2400;

const NAV_ITEMS = [
  {
    id: 'dashboard',
    key: 'navDashboard',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>'
  },
  {
    id: 'profile',
    key: 'navProfile',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.8 4.6-5.5 8-5.5s6.4 1.7 8 5.5"/></svg>'
  },
  {
    id: 'quiz',
    key: 'navMatches',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.3 6.7 19.1l1-5.8L3.5 9.2l5.9-.9L12 3z"/></svg>'
  },
  {
    id: 'roadmap',
    key: 'navRoadmap',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6h5a3.5 3.5 0 0 1 0 7h-3a3.5 3.5 0 0 0 0 7h5"/></svg>'
  },
  {
    id: 'deadlines',
    key: 'navOpportunities',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.7.5 1.2 1.3 1.3 2.1h4.4c.1-.8.6-1.6 1.3-2.1A6 6 0 0 0 12 3z"/></svg>'
  },
  {
    id: 'chat',
    key: 'navChat',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5A3.5 3.5 0 0 1 7.5 3h9A3.5 3.5 0 0 1 20 6.5v6A3.5 3.5 0 0 1 16.5 16H10l-4.5 4v-4A3.5 3.5 0 0 1 4 12.5v-6z"/></svg>'
  },
  {
    id: 'parent',
    key: 'navParent',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/><path d="M16.5 12a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z"/><path d="M2.5 20c1.2-3.2 3.8-4.6 6.5-4.6s5.3 1.4 6.5 4.6"/><path d="M15.5 15.6c2.2.3 4.3 1.6 5.2 4.4"/></svg>'
  }
];

const NAV_IDS_SET = new Set(
  NAV_ITEMS.map(function (n) {
    return n.id;
  })
);
/** @type {Record<string, string>} */
const LANG_NATIVE_MAP = {};
LANGUAGES.forEach(function (l) {
  LANG_NATIVE_MAP[l.code] = l.native;
});

const state = {
  view: 'dashboard',
  /** @type {'light'|'dark'} */
  theme: 'light',
  quizMatchesSubTab: 'quiz',
  opportunitiesSubTab: 'deadlines',
  showCompletedWeekly: false,
  showCompletedRoadmap: false,
  quizIndex: 0,
  quizShowAll: false,
  deadlineFilter: 'all',
  pendingConsentQuestion: null,
  isChatBusy: false,
  isPlanBusy: false,
  lastChatSendAt: 0,
  chatAlert: '',
  weeklyVariant: 0,
  profile: null
};

let toastTimer = null;
let saveTimer = null;
let hasPendingSave = false;
let computedMemo = { key: '', value: null };
let aiModuleCache = null;

async function loadAiModule() {
  if (!aiModuleCache) {
    aiModuleCache = await import('./ai.js');
  }
  return aiModuleCache;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    el.classList.remove('show');
  }, TOAST_DURATION_MS);
}

function flushSave() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (!state.profile) return;
  hasPendingSave = false;
  flushPersistedState(state.view, state.profile, state.theme);
}

function saveState(silent, immediate) {
  hasPendingSave = true;
  if (immediate) {
    flushSave();
    if (!silent) showToast(t(state.profile.language, 'savedIndicator'));
    return;
  }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function () {
    flushSave();
    if (!silent) showToast(t(state.profile.language, 'savedIndicator'));
  }, SAVE_DEBOUNCE_MS);
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const lang = state.profile ? state.profile.language : 'en';
  const label = document.getElementById('themeLabel');
  const icon = document.getElementById('themeIcon');
  if (label) label.textContent = state.theme === 'dark' ? t(lang, 'themeLight') : t(lang, 'themeDark');
  if (icon) icon.textContent = state.theme === 'dark' ? '☀' : '◐';
}

function countDoneRoadmapSteps(roadmapDone) {
  if (!roadmapDone) return 0;
  let count = 0;
  const keys = Object.keys(roadmapDone);
  for (let i = 0; i < keys.length; i++) {
    if (roadmapDone[keys[i]]) count++;
  }
  return count;
}

function computeMemoKey(p, view) {
  return [
    view,
    p.language,
    p.state,
    p.board,
    p.budget,
    p.awayFromHome,
    p.chosenStream || '',
    p.name || '',
    JSON.stringify(p.marks),
    JSON.stringify(p.quizAnswers),
    view === 'dashboard'
      ? JSON.stringify(p.roadmapDone) +
        '|' +
        JSON.stringify(p.weeklyPlanDone) +
        '|' +
        JSON.stringify(p.weeklyPlanItems) +
        '|' +
        state.weeklyVariant
      : ''
  ].join('|');
}

const ROADMAP_VIEWS = new Set(['dashboard', 'roadmap', 'chat', 'parent']);
const DEADLINE_VIEWS = new Set(['dashboard', 'deadlines', 'chat']);

function buildComputedValue(p, view, matchResult, activeStreamId, lang) {
  const roadmap = ROADMAP_VIEWS.has(view) ? getRoadmap(p, activeStreamId, lang) : null;
  const deadlines = DEADLINE_VIEWS.has(view) ? getDeadlines(p, activeStreamId, lang) : null;
  const opportunities =
    view === 'deadlines' || view === 'opportunities' ? getOpportunities(p, activeStreamId, lang) : null;
  const isDashReady = view === 'dashboard' && matchResult.hasEnoughData;
  const weeklyPlan = isDashReady
    ? getWeeklyPlan(p, matchResult, roadmap, deadlines, lang, state.weeklyVariant)
    : null;
  const nextSteps = isDashReady ? getNextSteps(p, matchResult, lang) : null;
  const parentSummary =
    view === 'parent' && matchResult.hasEnoughData ? getParentSummary(p, matchResult, roadmap, lang) : null;
  const totalRoadmapSteps = roadmap ? roadmap.totalSteps : 0;
  const doneRoadmapSteps =
    view === 'dashboard' && roadmap ? Math.min(totalRoadmapSteps, countDoneRoadmapSteps(p.roadmapDone)) : 0;

  return {
    lang: lang,
    matchResult: matchResult,
    activeStreamId: activeStreamId,
    roadmap: roadmap,
    deadlines: deadlines,
    opportunities: opportunities,
    weeklyPlan: weeklyPlan,
    nextSteps: nextSteps,
    parentSummary: parentSummary,
    totalRoadmapSteps: totalRoadmapSteps,
    doneRoadmapSteps: doneRoadmapSteps
  };
}

function getComputed(viewOverride) {
  const p = state.profile;
  const view = viewOverride || state.view;
  const key = computeMemoKey(p, view);
  if (computedMemo.key === key && computedMemo.value) {
    return computedMemo.value;
  }

  const lang = p.language || 'en';
  const matchResult = computeStreamMatches(p, lang);
  const activeStreamId = p.chosenStream || (matchResult.matches[0] ? matchResult.matches[0].id : 'pcm');
  const value = buildComputedValue(p, view, matchResult, activeStreamId, lang);

  computedMemo = { key: key, value: value };
  return value;
}

function renderStatusBanner(c) {
  const banner = document.getElementById('statusBanner');
  if (!banner) return;
  const model = buildStatusBannerModel(state.profile, c);
  banner.className = model.className;
  setTrustedHtml(banner, model.html);

  const bannerBtn = document.getElementById('bannerLoadExampleBtn');
  if (bannerBtn) {
    bannerBtn.addEventListener('click', loadExampleProfile);
  }
}

function renderHeader(c) {
  const lang = c.lang;
  document.documentElement.lang = lang;

  const skipEl = document.getElementById('skipLink');
  if (skipEl) skipEl.textContent = t(lang, 'skipToMain');

  document.getElementById('brandTitle').textContent = t(lang, 'appName');
  document.getElementById('brandSub').textContent = t(lang, 'tagline');

  const langSelect = /** @type {HTMLSelectElement} */ (document.getElementById('langSelect'));
  if (langSelect.options.length === 0) {
    LANGUAGES.forEach(function (l) {
      const opt = document.createElement('option');
      opt.value = l.code;
      opt.textContent = l.native;
      langSelect.appendChild(opt);
    });
  }
  langSelect.value = lang;

  renderStatusBanner(c);

  const nav = document.getElementById('stepNav');
  setTrustedHtml(nav, renderNavHtml(NAV_ITEMS, state.view, lang));

  document.getElementById('counsellorFooter').textContent = t(lang, 'counsellorNote');
  document.getElementById('privacyText').textContent = t(lang, 'privacyNote');
  document.getElementById('loadExampleFooterBtn').textContent = t(lang, 'loadExampleBtn');
  document.getElementById('deleteDataBtn').textContent = t(lang, 'deleteDataBtn');

  applyTheme();
}

function focusAndAnnounceHeading() {
  const h1 = /** @type {HTMLElement|null} */ (document.querySelector('#mainContent h1'));
  const announcer = document.getElementById('viewAnnouncer');
  if (h1) {
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
    h1.focus({ preventScroll: true });
    if (announcer) announcer.textContent = h1.textContent;
  }
}

function prefersReducedMotion() {
  try {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {
    return false;
  }
}

/**
 * Navigates cleanly to another top-level screen, moving keyboard focus to the view heading.
 * @param {string} viewId Target view ID.
 */
export function navigateTo(viewId) {
  if (viewId === 'landing') {
    state.view = 'landing';
  } else if (viewId === 'matches') {
    state.view = 'quiz';
    state.quizMatchesSubTab = 'matches';
  } else if (viewId === 'opportunities') {
    state.view = 'deadlines';
    state.opportunitiesSubTab = 'opportunities';
  } else {
    state.view = NAV_IDS_SET.has(viewId) ? viewId : 'dashboard';
    if (viewId === 'quiz' && state.quizMatchesSubTab !== 'matches') {
      state.quizMatchesSubTab = 'quiz';
    }
    if (viewId === 'deadlines' && state.opportunitiesSubTab !== 'opportunities') {
      state.opportunitiesSubTab = 'deadlines';
    }
  }
  saveState(true, true);
  render({ focusHeading: true });
  if (typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
}

function markCustomEdited() {
  if (state.profile.isExample) {
    state.profile.isExample = false;
  }
}

async function setLanguage(newLang) {
  await loadLanguagePack(newLang);
  state.profile.language = newLang;
  saveState(true, true);
  render({ focusHeading: false });
}

function loadExampleProfile() {
  const keepLang = state.profile ? state.profile.language : 'en';
  state.profile = clone(EXAMPLE_STUDENT);
  state.profile.language = keepLang;
  state.quizIndex = 0;
  state.pendingConsentQuestion = null;
  saveState(true, true);
  showToast(t(keepLang, 'loadExampleBtn'));
  render({ focusHeading: true });
}

function deleteMyData() {
  const lang = state.profile ? state.profile.language : 'en';
  if (!window.confirm(t(lang, 'deleteConfirm'))) return;
  clearAllPersistedData();
  state.profile = getEmptyProfile(lang);
  state.view = 'profile';
  state.quizIndex = 0;
  state.pendingConsentQuestion = null;
  state.lastChatSendAt = 0;
  saveState(true, true);
  showToast(t(lang, 'deletedNotice'));
  render({ focusHeading: true });
}

function appendChatMessageNode(msg, lang) {
  const chatBox = document.getElementById('chatBox');
  if (!chatBox) return;
  appendTrustedHtml(chatBox, renderBubbleHtml(msg, lang));
  chatBox.scrollTop = chatBox.scrollHeight;
}

function showChatAlert(msg) {
  state.chatAlert = msg || '';
  const box = document.getElementById('chatAlertBox');
  const inp = document.getElementById('chatInput');
  const announcer = document.getElementById('viewAnnouncer');
  if (inp) {
    if (msg) {
      inp.setAttribute('aria-invalid', 'true');
      inp.setAttribute('aria-describedby', 'chatAlertBox');
    } else {
      inp.removeAttribute('aria-invalid');
      inp.removeAttribute('aria-describedby');
    }
  }
  if (!box) return;
  if (msg) {
    box.className = 'alert-box';
    box.textContent = msg;
    if (announcer) announcer.textContent = msg;
  } else {
    box.className = 'sr-only';
    box.textContent = '';
  }
}

function validateChatSend(trimmed, lang, now) {
  if (trimmed.length > MAX_CHAT_INPUT_CHARS) {
    showChatAlert(t(lang, 'chatTooLongMsg'));
    return false;
  }
  if (state.lastChatSendAt && now - state.lastChatSendAt < CHAT_COOLDOWN_MS) {
    showChatAlert(t(lang, 'chatCooldownMsg'));
    return false;
  }
  showChatAlert('');
  return true;
}

async function processChatQuestion(rawQuestion, forceOffline) {
  const trimmed = (rawQuestion || '').trim();
  if (!trimmed || state.isChatBusy) return;
  if (!state.profile.chatHistory) state.profile.chatHistory = [];

  const fresh = getComputed('chat');
  const lang = fresh.lang;
  const now = Date.now();
  if (!validateChatSend(trimmed, lang, now)) return;

  const clean = trimmed.slice(0, MAX_CHAT_INPUT_CHARS);

  if (!forceOffline && !hasGeminiConsent()) {
    state.pendingConsentQuestion = clean;
    render({ focusHeading: false });
    return;
  }

  state.lastChatSendAt = now;
  const priorHistory = state.profile.chatHistory.slice(-6);
  const userMsg = { role: 'user', text: clean };
  state.profile.chatHistory.push(userMsg);
  if (state.profile.chatHistory.length > MAX_CHAT_MESSAGES) {
    state.profile.chatHistory = state.profile.chatHistory.slice(-MAX_CHAT_MESSAGES);
  }

  function pushChatMessage(msg) {
    state.profile.chatHistory.push(msg);
    if (state.profile.chatHistory.length > MAX_CHAT_MESSAGES) {
      state.profile.chatHistory = state.profile.chatHistory.slice(-MAX_CHAT_MESSAGES);
    }
  }

  async function fetchAndAppendLiveReply(ai, clean, fresh, lang, priorHistory, videos) {
    state.isChatBusy = true;
    const sendBtn = /** @type {HTMLButtonElement|null} */ (document.getElementById('chatSendBtn'));
    if (sendBtn) sendBtn.disabled = true;

    const chatBox = document.getElementById('chatBox');
    let thinkingEl = null;
    if (chatBox) {
      thinkingEl = document.createElement('div');
      thinkingEl.className = 'bubble ai chat-thinking';
      thinkingEl.textContent = t(lang, 'chatThinking');
      chatBox.appendChild(thinkingEl);
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    let replyText = '';
    let usedOfflineFallback = false;
    try {
      replyText = await ai.askGeminiDefault(
        clean,
        state.profile,
        fresh.matchResult,
        fresh.roadmap,
        fresh.deadlines,
        lang,
        priorHistory
      );
    } catch (err) {
      usedOfflineFallback = true;
      const offlineAnswer = ai.generateCompanionReply(
        clean,
        state.profile,
        fresh.matchResult,
        fresh.roadmap,
        fresh.deadlines,
        lang,
        priorHistory
      );
      replyText = t(lang, 'chatFallbackNotice') + '\n\n' + offlineAnswer;
    }

    if (thinkingEl && thinkingEl.parentNode) thinkingEl.parentNode.removeChild(thinkingEl);
    state.isChatBusy = false;
    if (sendBtn) sendBtn.disabled = false;

    const statusBar = document.getElementById('aiStatusBar');
    if (statusBar)
      setTrustedHtml(
        statusBar,
        renderAiStatusBarInner(lang, state.profile.chatHistory.length + 1, usedOfflineFallback)
      );

    const aiMsg = { role: 'ai', text: replyText.slice(0, MAX_CHAT_CHARS), videos: videos };
    pushChatMessage(aiMsg);
    appendChatMessageNode(aiMsg, lang);
    saveState(true);
  }

  const inp = /** @type {HTMLInputElement|null} */ (document.getElementById('chatInput'));
  if (inp) inp.value = '';
  const counter = document.getElementById('chatCharCounter');
  if (counter) counter.textContent = t(lang, 'chatCharCount', { count: 0 });

  if (state.profile.chatHistory.length === 1) {
    const chatBox = document.getElementById('chatBox');
    if (chatBox) setTrustedHtml(chatBox, '');
  }
  appendChatMessageNode(userMsg, lang);

  const ai = await loadAiModule();
  const videos = ai.getYouTubeRecommendations(clean, state.profile, fresh.matchResult, lang);

  if (!forceOffline) {
    await fetchAndAppendLiveReply(ai, clean, fresh, lang, priorHistory, videos);
    return;
  }

  const reply = ai.generateCompanionReply(
    clean,
    state.profile,
    fresh.matchResult,
    fresh.roadmap,
    fresh.deadlines,
    lang,
    priorHistory
  );
  const aiMsg = { role: 'ai', text: reply.slice(0, MAX_CHAT_CHARS), videos: videos };
  pushChatMessage(aiMsg);
  appendChatMessageNode(aiMsg, lang);
  const statusBar = document.getElementById('aiStatusBar');
  if (statusBar)
    setTrustedHtml(statusBar, renderAiStatusBarInner(lang, state.profile.chatHistory.length, true));
  saveState(true);
}

async function regenerateWeeklyPlan() {
  if (state.isPlanBusy) return;
  const c = getComputed('dashboard');
  const lang = c.lang;
  state.isPlanBusy = true;
  const btn = /** @type {HTMLButtonElement|null} */ (document.getElementById('regenWeeklyPlanBtn'));
  if (btn) btn.disabled = true;

  try {
    if (hasGeminiConsent()) {
      const ai = await loadAiModule();
      const res = await ai.generateWeeklyPlanLive(state.profile, c.matchResult, c.roadmap, c.deadlines, lang);
      state.profile.weeklyPlanItems = res.items;
      state.profile.weeklyPlanSource = 'live';
    } else {
      throw new Error('Consent not granted');
    }
  } catch (err) {
    state.weeklyVariant = (state.weeklyVariant + 1) % 2;
    state.profile.weeklyPlanItems = null;
    state.profile.weeklyPlanSource = 'offline';
    showToast(t(lang, 'weeklyPlanOfflineBadge'));
  }

  state.isPlanBusy = false;
  saveState(true, true);
  const refreshed = getComputed('dashboard');
  const card = document.getElementById('weeklyPlanCard');
  if (card)
    setTrustedHtml(
      card,
      renderWeeklyPlanCardInner(state.profile, refreshed, state.isPlanBusy, state.showCompletedWeekly)
    );
}

function render(options) {
  const c = getComputed();
  renderHeader(c);
  if (document.body) {
    document.body.classList.toggle('is-landing', state.view === 'landing');
  }

  const mainEl = document.getElementById('mainContent');
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('test') === '1') {
    if (document.body) document.body.classList.remove('is-landing');
    import('../tests/self-tests.js')
      .then(async function (mod) {
        setTrustedHtml(mainEl, await mod.runSelfTests());
        if (options && options.focusHeading) focusAndAnnounceHeading();
      })
      .catch(function (err) {
        setTrustedHtml(
          mainEl,
          '<div class="card"><pre class="test-fail">' +
            escapeHtml(err && err.stack ? err.stack : String(err)) +
            '</pre></div>'
        );
      });
    return;
  }

  function renderChatView(mainEl, c) {
    const initChatData = aiModuleCache
      ? {
          starters: aiModuleCache.getStarterQuestions(c.lang),
          initialReply: aiModuleCache.generateCompanionReply(
            'overview',
            state.profile,
            c.matchResult,
            c.roadmap,
            c.deadlines,
            c.lang,
            []
          ),
          initialVideos: aiModuleCache.getYouTubeRecommendations(
            'overview',
            state.profile,
            c.matchResult,
            c.lang
          )
        }
      : { starters: [], initialReply: '', initialVideos: [] };
    setTrustedHtml(
      mainEl,
      renderChatHtml(
        state.profile,
        c,
        state.pendingConsentQuestion,
        state.chatAlert,
        LANG_NATIVE_MAP,
        initChatData
      )
    );
    const chatBox = document.getElementById('chatBox');
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
    if (!aiModuleCache) {
      loadAiModule()
        .then(function () {
          if (state.view === 'chat') render({ focusHeading: false });
        })
        .catch(function () {});
    }
  }

  const VIEW_RENDERERS = {
    landing: function (mainEl, c) {
      setTrustedHtml(mainEl, renderLandingHtml(c.lang));
    },
    profile: function (mainEl, c) {
      setTrustedHtml(mainEl, renderProfileHtml(state.profile, c));
    },
    quiz: function (mainEl, c) {
      setTrustedHtml(
        mainEl,
        state.quizMatchesSubTab === 'matches'
          ? renderMatchesHtml(state.profile, c)
          : renderQuizHtml(state.profile, c, state.quizIndex, state.quizShowAll)
      );
    },
    matches: function (mainEl, c) {
      setTrustedHtml(mainEl, renderMatchesHtml(state.profile, c));
    },
    roadmap: function (mainEl, c) {
      setTrustedHtml(mainEl, renderRoadmapHtml(state.profile, c, state.showCompletedRoadmap));
    },
    deadlines: function (mainEl, c) {
      setTrustedHtml(
        mainEl,
        state.opportunitiesSubTab === 'opportunities'
          ? renderOpportunitiesHtml(c)
          : renderDeadlinesHtml(state.profile, c, state.deadlineFilter)
      );
    },
    opportunities: function (mainEl, c) {
      setTrustedHtml(mainEl, renderOpportunitiesHtml(c));
    },
    chat: renderChatView,
    parent: function (mainEl, c) {
      setTrustedHtml(mainEl, renderParentHtml(state.profile, c));
    },
    dashboard: function (mainEl, c) {
      setTrustedHtml(
        mainEl,
        renderDashboardHtml(state.profile, c, state.isPlanBusy, state.showCompletedWeekly)
      );
    }
  };

  const renderer = VIEW_RENDERERS[state.view] || VIEW_RENDERERS.dashboard;
  renderer(mainEl, c);

  if (options && options.focusHeading) {
    focusAndAnnounceHeading();
  }
}

function updateQuizNodesInPlace() {
  const c = getComputed('quiz');
  const lang = c.lang;
  const quiz = c.matchResult.quiz;
  const total = quiz.total;
  const pctDone = Math.round((quiz.answeredCount / total) * 100);

  const badge = document.getElementById('quizCountBadge');
  if (badge)
    badge.textContent = t(lang, 'quizCompletedBadge', { answered: quiz.answeredCount, total: total });
  const track = document.getElementById('quizProgressTrack');
  if (track) track.setAttribute('aria-valuenow', String(quiz.answeredCount));
  const fill = document.getElementById('quizProgressFill');
  if (fill) fill.className = 'progress-fill ' + ('w-' + Math.round(pctDone / 5) * 5);

  const traitsArea = document.getElementById('quizTraitsArea');
  if (traitsArea) setTrustedHtml(traitsArea, renderQuizTraitBarsHtml(quiz, lang));
}

function handleLiveSandboxSlider(slider) {
  const isMaths = slider.id === 'liveMathsSlider';
  const wasExample = state.profile.isExample;
  markCustomEdited();
  const raw = String(slider.value || '').trim();
  const num = raw === '' ? 0 : Math.max(0, Math.min(100, Math.round(Number(raw))));
  if (!Number.isFinite(num)) return;
  if (isMaths) {
    state.profile.marks.maths = num;
    const badge = document.getElementById('liveMathsVal');
    if (badge) badge.textContent = String(num);
  } else {
    state.profile.marks.science = num;
    const badge = document.getElementById('liveSciVal');
    if (badge) badge.textContent = String(num);
  }
  saveState(true, false);
  const updated = getComputed('dashboard');
  const area = document.getElementById('livePreviewArea');
  if (area) {
    setTrustedHtml(area, renderLivePreviewHtml(updated));
    area.classList.remove('live-pulse');
    void area.offsetWidth;
    area.classList.add('live-pulse');
  }
  const wpCard = document.getElementById('weeklyPlanCard');
  if (wpCard)
    setTrustedHtml(
      wpCard,
      renderWeeklyPlanCardInner(state.profile, updated, state.isPlanBusy, state.showCompletedWeekly)
    );
  if (wasExample) renderStatusBanner(updated);
}

function selectQuizOption(quizOpt, shouldAdvance) {
  const qId = quizOpt.getAttribute('data-q');
  const optId = quizOpt.getAttribute('data-opt');
  markCustomEdited();
  state.profile.quizAnswers[qId] = optId;
  saveState(true, false);

  if (shouldAdvance && !state.quizShowAll && state.quizIndex < QUIZ_QUESTIONS.length - 1) {
    state.quizIndex++;
    render({ focusHeading: false });
    const nextGroup = document.querySelector('#mainContent [role="radiogroup"]');
    if (nextGroup) {
      const targetRadio = /** @type {HTMLElement|null} */ (
        nextGroup.querySelector('[role="radio"][aria-checked="true"]') ||
          nextGroup.querySelector('[role="radio"]')
      );
      if (targetRadio && typeof targetRadio.focus === 'function') targetRadio.focus();
    }
    return;
  }

  const group = quizOpt.closest('[role="radiogroup"]');
  if (group) {
    group.querySelectorAll('[role="radio"]').forEach(function (rb) {
      const isSel = rb === quizOpt;
      rb.classList.toggle('selected', isSel);
      rb.setAttribute('aria-checked', String(isSel));
      rb.setAttribute('tabindex', isSel ? '0' : '-1');
    });
  }
  updateQuizNodesInPlace();
}

const ACTION_HANDLERS = {
  loadExample: function () {
    loadExampleProfile();
  },
  landingStart: function () {
    navigateTo('profile');
  },
  landingDemo: function () {
    state.view = 'dashboard';
    loadExampleProfile();
  },
  saveToQuiz: function () {
    saveState(false, true);
    navigateTo('quiz');
  },
  regenWeeklyPlan: function () {
    regenerateWeeklyPlan();
  },
  toggleCompletedWeekly: function () {
    state.showCompletedWeekly = !state.showCompletedWeekly;
    const wpCard = document.getElementById('weeklyPlanCard');
    if (wpCard)
      setTrustedHtml(
        wpCard,
        renderWeeklyPlanCardInner(
          state.profile,
          getComputed('dashboard'),
          state.isPlanBusy,
          state.showCompletedWeekly
        )
      );
  },
  toggleCompletedRoadmap: function () {
    state.showCompletedRoadmap = !state.showCompletedRoadmap;
    render({ focusHeading: false });
  }
};

function handleActionClick(target) {
  const actionBtn = target.closest('[data-action]');
  if (!actionBtn) return false;
  const act = actionBtn.getAttribute('data-action');
  if (act && ACTION_HANDLERS[act]) ACTION_HANDLERS[act]();
  return true;
}

function handleProfileControlClick(main, target) {
  const clearBtn = target.closest('[data-clear-mark]');
  if (clearBtn) {
    const id = clearBtn.getAttribute('data-clear-mark');
    markCustomEdited();
    state.profile.marks[id] = '';
    saveState(true, false);
    const numInp = /** @type {HTMLInputElement|null} */ (document.getElementById('num_' + id));
    if (numInp) numInp.value = '';
    const rngInp = /** @type {HTMLInputElement|null} */ (
      main.querySelector('[data-range-mark="' + id + '"]')
    );
    if (rngInp) rngInp.value = String(DEFAULT_SLIDER_MARK);
    return true;
  }
  const budgetBtn = target.closest('[data-budget]');
  if (budgetBtn) {
    markCustomEdited();
    state.profile.budget = budgetBtn.getAttribute('data-budget');
    saveState(true, false);
    main.querySelectorAll('[data-budget]').forEach(function (b) {
      const sel = b === budgetBtn;
      b.classList.toggle('active', sel);
      b.setAttribute('aria-pressed', String(sel));
    });
    return true;
  }
  const awayBtn = target.closest('[data-away]');
  if (awayBtn) {
    markCustomEdited();
    state.profile.awayFromHome = awayBtn.getAttribute('data-away');
    saveState(true, false);
    main.querySelectorAll('[data-away]').forEach(function (b) {
      const sel = b === awayBtn;
      b.classList.toggle('active', sel);
      b.setAttribute('aria-pressed', String(sel));
    });
    return true;
  }
  return false;
}

function handleQuizAndMatchClick(target) {
  const quizOpt = target.closest('[data-q]');
  if (quizOpt) {
    selectQuizOption(quizOpt, true);
    return true;
  }
  if (target.closest('#toggleQuizModeBtn')) {
    state.quizShowAll = !state.quizShowAll;
    render({ focusHeading: false });
    return true;
  }
  if (target.closest('#resetQuizBtn')) {
    markCustomEdited();
    state.profile.quizAnswers = {};
    state.quizIndex = 0;
    saveState(true, true);
    render({ focusHeading: false });
    return true;
  }
  if (target.closest('#quizPrevBtn')) {
    if (state.quizIndex > 0) {
      state.quizIndex--;
      render({ focusHeading: false });
    }
    return true;
  }
  if (target.closest('#quizNextBtn')) {
    if (state.quizIndex < QUIZ_QUESTIONS.length - 1) {
      state.quizIndex++;
      render({ focusHeading: false });
    }
    return true;
  }
  const chooseStreamBtn = target.closest('[data-choose-stream]');
  if (chooseStreamBtn) {
    state.profile.chosenStream = chooseStreamBtn.getAttribute('data-choose-stream');
    saveState(false, true);
    render({ focusHeading: false });
    return true;
  }
  const openRoadmapBtn = target.closest('[data-open-roadmap]');
  if (openRoadmapBtn) {
    state.profile.chosenStream = openRoadmapBtn.getAttribute('data-open-roadmap');
    saveState(true, true);
    navigateTo('roadmap');
    return true;
  }
  return false;
}

function handleChatAndMiscClick(target) {
  const dlFilterBtn = target.closest('[data-dl-filter]');
  if (dlFilterBtn) {
    state.deadlineFilter = dlFilterBtn.getAttribute('data-dl-filter');
    render({ focusHeading: false });
    return;
  }
  const starterBtn = target.closest('[data-starter]');
  if (starterBtn) {
    processChatQuestion(starterBtn.getAttribute('data-starter'), false);
    return;
  }
  if (target.closest('#consentAllowBtn')) {
    setGeminiConsent(true);
    const pending = state.pendingConsentQuestion;
    state.pendingConsentQuestion = null;
    render({ focusHeading: false });
    if (pending) processChatQuestion(pending, false);
    return;
  }
  if (target.closest('#consentCancelBtn')) {
    const pending = state.pendingConsentQuestion;
    state.pendingConsentQuestion = null;
    render({ focusHeading: false });
    if (pending) processChatQuestion(pending, true);
    return;
  }
  if (target.closest('#clearChatBtn')) {
    state.profile.chatHistory = [];
    state.pendingConsentQuestion = null;
    state.lastChatSendAt = 0;
    showChatAlert('');
    saveState(true, true);
    render({ focusHeading: false });
    return;
  }
  if (target.closest('#printSummaryBtn')) window.print();
}

function handleMarkNumberInput(main, target) {
  const id = target.getAttribute('data-num-mark');
  const raw = target.value.trim();
  const wasExample = state.profile.isExample;
  markCustomEdited();
  if (raw === '') {
    state.profile.marks[id] = '';
  } else {
    const clamped = Math.max(0, Math.min(100, Number(raw)));
    state.profile.marks[id] = Number.isNaN(clamped) ? '' : Math.round(clamped);
    const slider = /** @type {HTMLInputElement|null} */ (
      main.querySelector('[data-range-mark="' + id + '"]')
    );
    if (slider && state.profile.marks[id] !== '') slider.value = String(state.profile.marks[id]);
  }
  saveState(true, false);
  if (wasExample) renderStatusBanner(getComputed('profile'));
}

function handleMainInput(main, target) {
  if (target.id === 'liveMathsSlider' || target.id === 'liveSciSlider') {
    handleLiveSandboxSlider(target);
    return;
  }
  if (target.id === 'chatInput') {
    const cntEl = document.getElementById('chatCharCounter');
    const len = target.value.length;
    if (cntEl) cntEl.textContent = t(state.profile.language, 'chatCharCount', { count: len });
    if (state.chatAlert && len <= MAX_CHAT_INPUT_CHARS) showChatAlert('');
    return;
  }
  if (target.id === 'profName') {
    markCustomEdited();
    state.profile.name = target.value.slice(0, MAX_NAME_CHARS);
    saveState(true, false);
    return;
  }
  if (target.hasAttribute('data-range-mark')) {
    const id = target.getAttribute('data-range-mark');
    const numInput = /** @type {HTMLInputElement|null} */ (document.getElementById('num_' + id));
    if (numInput) numInput.value = target.value;
    const wasExample = state.profile.isExample;
    markCustomEdited();
    state.profile.marks[id] = Number(target.value);
    saveState(true, false);
    if (wasExample) renderStatusBanner(getComputed('profile'));
    return;
  }
  if (target.hasAttribute('data-num-mark')) {
    handleMarkNumberInput(main, target);
  }
}

function handleMainChange(target) {
  if (target.id === 'liveQ12Select') {
    markCustomEdited();
    state.profile.quizAnswers.q12 = target.value;
    saveState(true, false);
    const updated = getComputed('dashboard');
    const area = document.getElementById('livePreviewArea');
    if (area) {
      setTrustedHtml(area, renderLivePreviewHtml(updated));
      area.classList.remove('live-pulse');
      void area.offsetWidth;
      area.classList.add('live-pulse');
    }
    const wpCard = document.getElementById('weeklyPlanCard');
    if (wpCard)
      setTrustedHtml(
        wpCard,
        renderWeeklyPlanCardInner(state.profile, updated, state.isPlanBusy, state.showCompletedWeekly)
      );
    return;
  }
  if (target.id === 'profState' || target.id === 'profBoard') {
    markCustomEdited();
    state.profile[target.id === 'profState' ? 'state' : 'board'] = target.value;
    saveState(false, true);
    renderStatusBanner(getComputed('profile'));
    return;
  }
  if (target.id === 'profLang') {
    setLanguage(target.value);
    return;
  }
  if (target.hasAttribute('data-rm-step')) {
    const key = target.getAttribute('data-rm-step');
    if (!state.profile.roadmapDone) state.profile.roadmapDone = {};
    if (/** @type {HTMLInputElement} */ (target).checked) state.profile.roadmapDone[key] = true;
    else delete state.profile.roadmapDone[key];
    saveState(true, false);
    render({ focusHeading: false });
    return;
  }
  if (target.hasAttribute('data-wp-step')) {
    const key = target.getAttribute('data-wp-step');
    if (!state.profile.weeklyPlanDone) state.profile.weeklyPlanDone = {};
    if (/** @type {HTMLInputElement} */ (target).checked) state.profile.weeklyPlanDone[key] = true;
    else delete state.profile.weeklyPlanDone[key];
    saveState(true, false);
    const wpCard = document.getElementById('weeklyPlanCard');
    if (wpCard)
      setTrustedHtml(
        wpCard,
        renderWeeklyPlanCardInner(
          state.profile,
          getComputed('dashboard'),
          state.isPlanBusy,
          state.showCompletedWeekly
        )
      );
  }
}

function handleQuizRadioKeydown(e) {
  const radio = e.target.closest('[role="radio"]');
  if (!radio) return;
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft') return;
  const group = radio.closest('[role="radiogroup"]');
  if (!group) return;
  const radios = Array.prototype.slice.call(group.querySelectorAll('[role="radio"]'));
  const curIdx = radios.indexOf(radio);
  if (curIdx === -1) return;
  e.preventDefault();
  const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
  const nextRadio = radios[(curIdx + delta + radios.length) % radios.length];
  nextRadio.focus();
  selectQuizOption(nextRadio, false);
}
function bindDelegatedEvents() {
  const main = document.getElementById('mainContent');

  main.addEventListener('click', function (e) {
    const target = /** @type {Element|null} */ (e.target);
    if (!target) return;

    const goBtn = target.closest('[data-go]');
    if (goBtn) {
      const goTarget = goBtn.getAttribute('data-go');
      if (goTarget === 'quiz') state.quizMatchesSubTab = 'quiz';
      if (goTarget === 'deadlines') state.opportunitiesSubTab = 'deadlines';
      navigateTo(goTarget);
      return;
    }

    const qmTab = target.closest('[data-qm-tab]');
    if (qmTab) {
      state.quizMatchesSubTab = qmTab.getAttribute('data-qm-tab') === 'matches' ? 'matches' : 'quiz';
      render({ focusHeading: false });
      return;
    }

    const doTab = target.closest('[data-do-tab]');
    if (doTab) {
      state.opportunitiesSubTab =
        doTab.getAttribute('data-do-tab') === 'opportunities' ? 'opportunities' : 'deadlines';
      render({ focusHeading: false });
      return;
    }

    if (handleActionClick(target)) return;
    if (handleProfileControlClick(main, target)) return;
    if (handleQuizAndMatchClick(target)) return;
    handleChatAndMiscClick(target);
  });

  main.addEventListener('input', function (e) {
    handleMainInput(main, /** @type {HTMLInputElement} */ (e.target));
  });

  main.addEventListener('change', function (e) {
    handleMainChange(/** @type {HTMLInputElement|HTMLSelectElement} */ (e.target));
  });

  main.addEventListener('keydown', handleQuizRadioKeydown);
  main.addEventListener('submit', function (e) {
    const formTarget = /** @type {Element|null} */ (e.target);
    if (formTarget && formTarget.id === 'chatForm') {
      e.preventDefault();
      const inp = /** @type {HTMLInputElement|null} */ (document.getElementById('chatInput'));
      if (inp) processChatQuestion(inp.value, false);
    }
  });
}

/**
 * Bootstraps CareerOS: loads persisted state, lazy-loads active language pack, binds listeners, and renders initial view.
 * @returns {Promise<void>} Completion promise once initial UI renders.
 */
export async function init() {
  const loaded = loadPersistedState(NAV_IDS_SET);
  state.theme = loaded.theme;
  state.view = 'landing';
  state.profile = loaded.profile;

  await loadLanguagePack(state.profile.language || 'en');

  document.getElementById('stepNav').addEventListener('click', function (e) {
    const target = /** @type {Element|null} */ (e.target);
    const btn = target && target.closest('[data-nav]');
    if (btn) navigateTo(btn.getAttribute('data-nav'));
  });

  document.getElementById('brandHomeBtn').addEventListener('click', function () {
    navigateTo('landing');
  });

  document.getElementById('langSelect').addEventListener('change', function (e) {
    const sel = /** @type {HTMLSelectElement|null} */ (e.target);
    if (sel) setLanguage(sel.value);
  });

  document.getElementById('themeToggleBtn').addEventListener('click', function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState(true, true);
    applyTheme();
  });

  document.getElementById('loadExampleFooterBtn').addEventListener('click', loadExampleProfile);
  document.getElementById('deleteDataBtn').addEventListener('click', deleteMyData);

  window.addEventListener('pagehide', function () {
    if (hasPendingSave) flushSave();
  });

  bindDelegatedEvents();
  render({ focusHeading: false });

  if (
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator &&
    typeof window !== 'undefined' &&
    window.location &&
    window.location.protocol !== 'file:'
  ) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
}

if (typeof document !== 'undefined' && !document.getElementById('results')) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
