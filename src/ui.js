// @ts-check
import { LANGUAGES, t, loc } from './i18n/index.js';
import { SUBJECTS, BOARDS, STATES, QUIZ_QUESTIONS } from './data.js';
import { TRAITS, VALID_WEEKLY_KEYS, traitLabel, getStateObj, getStreamObj } from './engine.js';

export const DEFAULT_LIVE_MARK = 65;
export const DEFAULT_SLIDER_MARK = 60;
export const MAX_CHAT_INPUT_CHARS = 500;

/**
 * Escapes HTML special characters to prevent markup injection inside rendered templates.
 * @param {*} str Value to escape.
 * @returns {string} HTML-escaped string.
 */
export function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Assigns pre-escaped template HTML to a container element.
 * All dynamic interpolations in callers must pass through `escapeHtml`.
 * @param {Element|null} el Target element.
 * @param {string} html Pre-escaped HTML string.
 */
export function setTrustedHtml(el, html) {
  if (!el) return;
  // eslint-disable-next-line no-unsanitized/property -- all UI renderers escape dynamic text via escapeHtml
  el.innerHTML = html;
}

/**
 * Appends pre-escaped template HTML to the end of a container element.
 * @param {Element|null} el Target element.
 * @param {string} html Pre-escaped HTML string.
 */
export function appendTrustedHtml(el, html) {
  if (!el) return;
  // eslint-disable-next-line no-unsanitized/method -- all UI renderers escape dynamic text via escapeHtml
  el.insertAdjacentHTML('beforeend', html);
}

/**
 * Maps a numeric percentage [0..100] to the nearest 5% width utility class (zero inline style attributes).
 * @param {number} pct Percentage value.
 * @returns {string} CSS width utility class (`w-0` .. `w-100`).
 */
export function pctWidthClass(pct) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  return 'w-' + Math.round(clamped / 5) * 5;
}

/**
 * Renders the navigation pill buttons for the fixed bottom tab bar.
 * @param {Array<object>} navItems Navigation metadata entries.
 * @param {string} activeView Active view ID.
 * @param {string} lang Active language code.
 * @returns {string} HTML markup for navigation buttons.
 */
export function renderNavHtml(navItems, activeView, lang) {
  return navItems
    .map(function (item) {
      const isCurrent = activeView === item.id;
      const active = isCurrent ? 'active' : '';
      return (
        '<button type="button" class="nav-pill ' +
        active +
        '" data-nav="' +
        item.id +
        '" aria-label="' +
        escapeHtml(t(lang, item.key)) +
        '"' +
        (isCurrent ? ' aria-current="page"' : '') +
        '>' +
        item.icon +
        '<span>' +
        escapeHtml(t(lang, item.key)) +
        '</span>' +
        '</button>'
      );
    })
    .join('');
}

/**
 * Renders the top example/custom/empty profile status banner.
 * @param {object} profile Student profile.
 * @param {object} c Memoized computed view model.
 * @returns {{className: string, html: string}} Banner class and inner markup.
 */
export function buildStatusBannerModel(profile, c) {
  const lang = c.lang;
  const stObj = getStateObj(profile.state);

  if (!c.matchResult.hasEnoughData) {
    return {
      className: 'status-banner empty',
      html:
        '<span>' +
        escapeHtml(t(lang, 'emptyBanner')) +
        '</span>' +
        '<button type="button" class="btn-ghost-sm" id="bannerLoadExampleBtn">' +
        escapeHtml(t(lang, 'loadExampleBtn')) +
        '</button>'
    };
  }
  if (profile.isExample) {
    const msg = t(lang, 'exampleBanner', {
      name: profile.name || 'Student',
      board: profile.board || 'CBSE',
      state: loc(stObj.name, lang)
    });
    return {
      className: 'status-banner',
      html:
        '<span><span class="badge">' +
        escapeHtml(t(lang, 'exampleBadge')) +
        '</span> ' +
        escapeHtml(msg) +
        '</span>'
    };
  }
  const labelName = profile.name && profile.name.trim() ? profile.name.trim() : t(lang, 'customBadge');
  return {
    className: 'status-banner',
    html:
      '<span><span class="badge secondary">' +
      escapeHtml(t(lang, 'customBadge')) +
      '</span> ' +
      escapeHtml(labelName + ' · ' + profile.board + ' · ' + loc(stObj.name, lang)) +
      '</span>' +
      '<span class="muted-xs">✓ ' +
      escapeHtml(t(lang, 'savedIndicator')) +
      '</span>'
  };
}

/**
 * Renders the Top 3 matches preview card inside the live dashboard sandbox.
 * @param {object} c Computed view model.
 * @returns {string} HTML markup for the live preview section.
 */
export function renderLivePreviewHtml(c) {
  const lang = c.lang;
  if (!c.matchResult.hasEnoughData) {
    return '<p class="muted-sm">' + escapeHtml(t(lang, 'noDataEmpty')) + '</p>';
  }
  const items = c.matchResult.matches
    .map(function (m, idx) {
      return (
        '<div class="preview-card">' +
        '<div class="row-between">' +
        '<strong>#' +
        (idx + 1) +
        ' ' +
        escapeHtml(loc(m.def.shortName, lang)) +
        '</strong>' +
        '<span class="badge secondary">' +
        escapeHtml(loc(m.fitLabel, lang)) +
        '</span>' +
        '</div>' +
        '<div class="preview-sub">' +
        escapeHtml(m.whyThis) +
        '</div>' +
        (m.conflict
          ? '<div class="preview-warn" role="alert">⚠ ' + escapeHtml(m.conflict.flag) + '</div>'
          : '') +
        '</div>'
      );
    })
    .join('');

  return (
    '<div>' +
    items +
    '<div class="preview-footer"><strong>' +
    escapeHtml(t(lang, 'activeStreamLabel')) +
    '</strong> ' +
    escapeHtml(c.roadmap.streamName) +
    ' · ' +
    escapeHtml(c.roadmap.exams.slice(0, 2).join(', ')) +
    '</div></div>'
  );
}

function localizedCompletedLabel(lang) {
  return loc({ en: 'Completed', hi: 'पूर्ण', te: 'పూర్తయినవి', ta: 'முடிந்தவை' }, lang);
}

function renderWeeklyStepRow(step, checked) {
  return (
    '<label class="check-item ' +
    (checked ? 'done' : '') +
    '">' +
    '<input type="checkbox" data-wp-step="' +
    step.id +
    '" ' +
    (checked ? 'checked' : '') +
    ' />' +
    '<span><span class="weekly-day-pill">' +
    escapeHtml(step.days) +
    '</span><strong>' +
    escapeHtml(step.focus) +
    ':</strong> ' +
    escapeHtml(step.action) +
    '</span>' +
    '</label>'
  );
}

function renderWeeklyStepsContainer(steps, checked, emptyMsg, hidden, listId) {
  const idAttr = listId ? ' id="' + listId + '"' : '';
  const body = steps.length
    ? steps
        .map(function (step) {
          return renderWeeklyStepRow(step, checked);
        })
        .join('')
    : '<p class="muted-sm">' + escapeHtml(emptyMsg) + '</p>';
  return '<div class="weekly-plan-list"' + idAttr + (hidden ? ' hidden' : '') + '>' + body + '</div>';
}

/**
 * Renders the inner HTML of the dashboard "This week's plan" 5-item card.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @param {boolean} isPlanBusy Whether Regenerate is currently running.
 * @param {boolean} [showCompletedWeekly] Whether completed steps are shown.
 * @returns {string} Inner HTML markup for `#weeklyPlanCard`.
 */
export function renderWeeklyPlanCardInner(profile, c, isPlanBusy, showCompletedWeekly) {
  if (!c.weeklyPlan || !c.weeklyPlan.length) return '';
  const lang = c.lang;
  const wpDone = profile.weeklyPlanDone || {};
  const activeSteps = [];
  const doneSteps = [];
  c.weeklyPlan.forEach(function (step) {
    if (wpDone[step.id]) doneSteps.push(step);
    else activeSteps.push(step);
  });
  const doneCount = doneSteps.length;
  const totalCount = VALID_WEEKLY_KEYS ? VALID_WEEKLY_KEYS.size : c.weeklyPlan.length;
  const showDone = !!showCompletedWeekly;

  const activeEmpty = loc(
    {
      en: 'All weekly steps completed!',
      hi: 'सभी साप्ताहिक कदम पूरे हो गए!',
      te: 'వారపు లక్ష్యాలన్నీ పూర్తయ్యాయి!',
      ta: 'இந்த வார இலக்குகள் அனைத்தும் முடிந்தன!'
    },
    lang
  );
  const doneEmpty = loc(
    {
      en: 'No completed tasks yet.',
      hi: 'अभी तक कोई पूर्ण कार्य नहीं।',
      te: 'ఇంకా పూర్తయిన పనులు లేవు.',
      ta: 'முடிந்த பணிகள் இன்னும் இல்லை.'
    },
    lang
  );

  return (
    '<div class="row-between section-intro">' +
    '<div>' +
    '<h2 class="card-title">' +
    escapeHtml(t(lang, 'weeklyPlanTitle')) +
    '</h2>' +
    '<p class="muted-xs field-flush">' +
    escapeHtml(t(lang, 'weeklyPlanSub')) +
    '</p>' +
    '</div>' +
    '<div class="row-gap-sm">' +
    '<button type="button" class="btn-ghost-sm' +
    (showDone ? ' active' : '') +
    '" id="toggleCompletedWeeklyBtn" data-action="toggleCompletedWeekly" aria-pressed="' +
    (showDone ? 'true' : 'false') +
    '">' +
    escapeHtml(localizedCompletedLabel(lang)) +
    ' (' +
    doneCount +
    ')' +
    '</button>' +
    '<span class="badge" id="weeklyPlanProgressBadge">' +
    escapeHtml(t(lang, 'weeklyPlanProgress', { done: doneCount, total: totalCount })) +
    '</span>' +
    '<button type="button" class="btn-ghost-sm" id="regenWeeklyPlanBtn" data-action="regenWeeklyPlan"' +
    (isPlanBusy ? ' disabled' : '') +
    '>' +
    escapeHtml(t(lang, 'weeklyPlanRegenerate')) +
    '</button>' +
    '</div>' +
    '</div>' +
    renderWeeklyStepsContainer(activeSteps, false, activeEmpty, showDone, '') +
    renderWeeklyStepsContainer(doneSteps, true, doneEmpty, !showDone, 'weeklyCompletedList')
  );
}

function renderLandingHeroHead(L) {
  return (
    '<div class="hero-center-head">' +
    '<div class="stamp-badge" aria-hidden="true">' +
    '<svg viewBox="0 0 120 120" width="84" height="84">' +
    '<defs><path id="stampCircle" d="M 60,60 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"/></defs>' +
    '<text font-size="9.2" font-weight="700" letter-spacing="2.3" fill="currentColor">' +
    '<textPath href="#stampCircle">MORE FOCUSED YOU • BRIGHTER FUTURE • </textPath>' +
    '</text>' +
    '<path d="M60 44 L63.5 56.5 L76 60 L63.5 63.5 L60 76 L56.5 63.5 L44 60 L56.5 56.5 Z" fill="currentColor"/>' +
    '</svg>' +
    '</div>' +
    '<h1 class="hero-serif-title" tabindex="-1">' +
    '<span>' +
    escapeHtml(L('A clearer path', 'स्पष्ट दिशा,', 'స్పష్టమైన దారి,', 'தெளிவான பாதை,')) +
    '</span>' +
    '<em>' +
    escapeHtml(
      L('for a brighter you.', 'उज्ज्वल भविष्य के लिए।', 'ఉజ్వల భవిష్యత్తు కోసం.', 'பிரகாசமான எதிர்காலத்திற்கு.')
    ) +
    '</em>' +
    '</h1>' +
    '<p class="hero-serif-lead">' +
    escapeHtml(
      L(
        'Grow high helps Class 10 students discover strengths, compare streams, and stay focused — all in one calm space.',
        'Grow high कक्षा 10 के छात्रों को अपनी ताकत पहचानने, स्ट्रीम तुलना करने और केंद्रित रहने में मदद करता है।',
        'Grow high 10వ తరగతి విద్యార్థులకు తమ బలాలను గుర్తించి, సరైన స్ట్రీమ్ ఎంచుకోవడానికి సహాయపడుతుంది.',
        'Grow high 10-ஆம் வகுப்பு மாணவர்கள் தங்கள் திறன்களை அறிந்து சரியான பிரிவைத் தேர்ந்தெடுக்க உதவுகிறது.'
      )
    ) +
    '</p>' +
    '<div class="hero-cta-center">' +
    '<button type="button" class="btn-primary btn-forest-pill" id="landingStartBtn" data-action="landingStart">' +
    escapeHtml(L('Get started free →', 'मुफ़्त शुरू करें →', 'ఉచితంగా ప్రారంభించండి →', 'இலவசமாகத் தொடங்குங்கள் →')) +
    '</button>' +
    '<button type="button" class="btn-watch-link" id="landingDemoBtn" data-action="landingDemo">' +
    '<span class="watch-dot" aria-hidden="true">▶</span>' +
    '<span>' +
    escapeHtml(L('Watch the demo', 'डेमो देखें', 'డెమో చూడండి', 'டெமோ பார்க்கவும்')) +
    '</span>' +
    '</button>' +
    '</div>' +
    '</div>'
  );
}

function renderLandingFloatCards(L) {
  return (
    '<div class="float-cards-wrap">' +
    '<button type="button" class="float-card fc-1" data-action="landingDemo">' +
    '<div class="kpi-label">' +
    escapeHtml(L('Stream match', 'स्ट्रीम मिलान', 'స్ట్రీమ్ మ్యాచ్', 'பிரிவு பொருத்தம்')) +
    '</div>' +
    '<div class="kpi-val">' +
    escapeHtml(
      L(
        'Science, Commerce or Humanities, ranked for you.',
        'विज्ञान, कॉमर्स या आर्ट्स — आपके अनुसार रैंक।',
        'సైన్స్, కామర్స్ లేదా ఆర్ట్స్ — మీ కోసం ర్యాంక్.',
        'அறிவியல், வணிகம் அல்லது கலை — உங்களுக்காக.'
      )
    ) +
    '</div>' +
    '<div class="kpi-bars" aria-hidden="true"><i class="kb-1"></i><i class="kb-2"></i><i class="kb-3"></i><i class="kb-4"></i></div>' +
    '</button>' +
    '<button type="button" class="float-card fc-2" data-action="landingDemo">' +
    '<div class="kpi-label">' +
    escapeHtml(L('Interest score', 'रुचि स्कोर', 'ఆసక్తి స్కోర్', 'ஆர்வ மதிப்பெண்')) +
    '</div>' +
    '<div class="kpi-val">' +
    escapeHtml(
      L(
        'See what you enjoy most, in one number.',
        'आपको क्या पसंद है, एक साफ स्कोर में देखें।',
        'మీకు ఏది ఇష్టమో ఒకే నంబర్‌లో చూడండి.',
        'உங்களுக்குப் பிடித்ததை ஒரே எண்ணில் பாருங்கள்.'
      )
    ) +
    '</div>' +
    '<svg class="kpi-deco" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 88C10 58 8 28 28 18c12-6 22 0 22 12 0-12 10-18 22-12 20 10 18 40-22 70z" fill="currentColor"/></svg>' +
    '</button>' +
    '<button type="button" class="float-card fc-3" data-action="landingDemo">' +
    '<div class="kpi-label">' +
    escapeHtml(L('Strengths', 'मजबूती', 'బలాలు', 'பலங்கள்')) +
    '</div>' +
    '<div class="kpi-val">' +
    escapeHtml(
      L(
        'Know where you shine before you decide.',
        'फैसला लेने से पहले अपनी ताकत जानें।',
        'నిర్ణయం తీసుకునే ముందు మీ బలం తెలుసుకోండి.',
        'முடிவெடுப்பதற்கு முன் உங்கள் திறனை அறியுங்கள்.'
      )
    ) +
    '</div>' +
    '<svg class="kpi-deco" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 10L95 90H5z" fill="currentColor"/></svg>' +
    '</button>' +
    '<button type="button" class="float-card fc-4" data-action="landingDemo">' +
    '<div class="kpi-label">' +
    escapeHtml(L('Next steps', 'अगले कदम', 'తదుపరి అడుగులు', 'அடுத்த படிகள்')) +
    '</div>' +
    '<div class="kpi-val">' +
    escapeHtml(
      L(
        'Courses, entrance exams and careers for your stream.',
        'कोर्स, प्रवेश परीक्षाएं और करियर रास्ते।',
        'కోర్సులు, ప్రవేశ పరీక్షలు మరియు కెరీర్లు.',
        'படிப்புகள், நுழைவுத் தேர்வுகள் மற்றும் தொழில்கள்.'
      )
    ) +
    '</div>' +
    '<svg class="kpi-deco" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5 L61 28 L86 20 L74 43 L96 58 L71 65 L75 91 L52 76 L34 95 L34 69 L8 68 L26 48 L12 26 L38 30 Z" fill="currentColor"/></svg>' +
    '</button>' +
    '</div>'
  );
}

/**
 * Renders the initial Black & Beige Get Started / Watch Demo landing page.
 * @param {string} lang Active language code.
 * @returns {string} HTML string for Landing view.
 */
export function renderLandingHtml(lang) {
  const L = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };
  return (
    '<section class="editorial-landing" id="landingHero">' +
    renderLandingHeroHead(L) +
    '<div class="hero-stage">' +
    '<svg class="hero-orbits" viewBox="0 0 960 460" fill="none" aria-hidden="true">' +
    '<ellipse cx="480" cy="230" rx="390" ry="118" stroke="currentColor" stroke-width="1.2" opacity="0.28"/>' +
    '<ellipse cx="480" cy="285" rx="430" ry="125" stroke="currentColor" stroke-width="1.1" opacity="0.22"/>' +
    '</svg>' +
    '<div class="float-note float-note--tl">' +
    '<span class="spark-star" aria-hidden="true">✦</span>' +
    '<strong>' +
    escapeHtml(
      L(
        'Turn thoughts into progress.',
        'सोच को प्रगति में बदलें।',
        'ఆలోచనలను ప్రగతిగా మార్చండి.',
        'எண்ணங்களை முன்னேற்றமாக மாற்றுங்கள்.'
      )
    ) +
    '</strong>' +
    '<span>' +
    escapeHtml(
      L(
        'Capture, organize and do more.',
        'समझें, व्यवस्थित करें और आगे बढ़ें।',
        'గుర్తించి, ప్రణాళిక చేసి ముందుకు సాగండి.',
        'திட்டமிட்டு மேலும் சாதிக்கவும்.'
      )
    ) +
    '</span>' +
    '</div>' +
    '<img class="hero-portrait" src="assets/hero-student.svg" alt="' +
    escapeHtml(
      L(
        'Class 10 student looking ahead',
        'भविष्य की ओर देखते हुए कक्षा 10 का छात्र',
        'భవిష్యత్తు వైపు చూస్తున్న విద్యార్థి',
        'எதிர்காலத்தை நோக்கும் மாணவர்'
      )
    ) +
    '" />' +
    renderLandingFloatCards(L) +
    '<div class="float-note float-note--br">' +
    '<span class="spark-star" aria-hidden="true">✦</span>' +
    '<strong>' +
    escapeHtml(L('Less chaos.', 'कम उलझन।', 'తక్కువ గందరగోళం.', 'குறைந்த குழப்பம்.')) +
    '</strong>' +
    '<span>' +
    escapeHtml(L('More clarity.', 'ज़्यादा स्पष्टता।', 'ఎక్కువ స్పష్టత.', 'அதிக தெளிவு.')) +
    '</span>' +
    '</div>' +
    '</div>' +
    '</section>'
  );
}

function resolveDashNextView(c, quiz, profile) {
  if (!c.matchResult.hasEnoughData) return 'profile';
  if (!quiz.isComplete) return 'quiz';
  return profile.chosenStream ? 'roadmap' : 'matches';
}

function liveMarkOrDefault(val) {
  return val === '' || val == null ? DEFAULT_LIVE_MARK : Number(val);
}

function renderDashKpiGrid(quiz, streamDisplay, c, lang) {
  return (
    '<div class="kpi-grid">' +
    '<button type="button" class="kpi-box" data-go="quiz">' +
    '<div class="kpi-label">' +
    escapeHtml(t(lang, 'stepQuiz')) +
    '</div>' +
    '<div class="kpi-val">' +
    quiz.answeredCount +
    ' / ' +
    quiz.total +
    ' ' +
    (quiz.isComplete ? '✓' : '') +
    '</div>' +
    '<div class="kpi-bars" aria-hidden="true"><i class="kb-1"></i><i class="kb-2"></i><i class="kb-3"></i><i class="kb-4"></i></div>' +
    '</button>' +
    '<button type="button" class="kpi-box" data-go="matches">' +
    '<div class="kpi-label">' +
    escapeHtml(t(lang, 'stepStream')) +
    '</div>' +
    '<div class="kpi-val">' +
    escapeHtml(streamDisplay) +
    '</div>' +
    '<svg class="kpi-deco" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 88C10 58 8 28 28 18c12-6 22 0 22 12 0-12 10-18 22-12 20 10 18 40-22 70z" fill="currentColor"/></svg>' +
    '</button>' +
    '<button type="button" class="kpi-box" data-go="roadmap">' +
    '<div class="kpi-label">' +
    escapeHtml(t(lang, 'stepRoadmap')) +
    '</div>' +
    '<div class="kpi-val">' +
    c.doneRoadmapSteps +
    ' / ' +
    c.totalRoadmapSteps +
    '</div>' +
    '<svg class="kpi-deco" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 10L95 90H5z" fill="currentColor"/></svg>' +
    '</button>' +
    '<button type="button" class="kpi-box" data-go="deadlines">' +
    '<div class="kpi-label">' +
    escapeHtml(t(lang, 'stepDeadlines')) +
    '</div>' +
    '<div class="kpi-val">' +
    c.deadlines.length +
    '</div>' +
    '<svg class="kpi-deco" viewBox="0 0 100 100" aria-hidden="true"><rect x="22" y="22" width="56" height="56" fill="currentColor"/><rect x="22" y="22" width="56" height="56" fill="currentColor" transform="rotate(45 50 50)"/></svg>' +
    '</button>' +
    '</div>'
  );
}

function renderDashSandboxCard(mathsVal, sciVal, q12Ans, c, lang) {
  return (
    '<section class="card" id="liveSandboxCard">' +
    '<h2 class="card-title">' +
    escapeHtml(t(lang, 'liveDemoTitle')) +
    '</h2>' +
    '<p class="muted-sm">' +
    escapeHtml(t(lang, 'liveDemoSub')) +
    '</p>' +
    '<div class="mark-row">' +
    '<div class="mark-top"><label for="liveMathsSlider" class="mark-label">' +
    escapeHtml(loc(SUBJECTS[0].label, lang)) +
    '</label>' +
    '<span id="liveMathsVal" class="badge secondary">' +
    mathsVal +
    '</span></div>' +
    '<div class="mark-controls">' +
    '<input type="number" min="0" max="100" inputmode="numeric" class="mark-num" value="' +
    mathsVal +
    '" placeholder="0–100" id="liveMathsSlider" />' +
    '</div>' +
    '</div>' +
    '<div class="mark-row">' +
    '<div class="mark-top"><label for="liveSciSlider" class="mark-label">' +
    escapeHtml(loc(SUBJECTS[1].label, lang)) +
    '</label>' +
    '<span id="liveSciVal" class="badge secondary">' +
    sciVal +
    '</span></div>' +
    '<div class="mark-controls">' +
    '<input type="number" min="0" max="100" inputmode="numeric" class="mark-num" value="' +
    sciVal +
    '" placeholder="0–100" id="liveSciSlider" />' +
    '</div>' +
    '</div>' +
    '<div class="field field-compact">' +
    '<label for="liveQ12Select">' +
    escapeHtml(loc(QUIZ_QUESTIONS[11].prompt, lang)) +
    '</label>' +
    '<select id="liveQ12Select" class="select">' +
    QUIZ_QUESTIONS[11].options
      .map(function (o) {
        return (
          '<option value="' +
          o.id +
          '" ' +
          (q12Ans === o.id ? 'selected' : '') +
          '>' +
          escapeHtml(loc(o.label, lang)) +
          '</option>'
        );
      })
      .join('') +
    '</select>' +
    '</div>' +
    '<div id="livePreviewArea">' +
    renderLivePreviewHtml(c) +
    '</div>' +
    '</section>'
  );
}

function renderDashNextStepsSection(nextSteps, lang) {
  if (!nextSteps) return '';
  return (
    '<section>' +
    '<div class="screen-head section-intro">' +
    '<h2 class="card-title">' +
    escapeHtml(t(lang, 'nextStepsTitle')) +
    '</h2>' +
    '<p>' +
    escapeHtml(t(lang, 'nextStepsSub')) +
    '</p>' +
    '</div>' +
    '<div class="next-steps-grid">' +
    '<div class="ns-card"><h3>' +
    escapeHtml(t(lang, 'nsLearn')) +
    '</h3><p>' +
    escapeHtml(nextSteps.learn) +
    '</p></div>' +
    '<div class="ns-card"><h3>' +
    escapeHtml(t(lang, 'nsBuild')) +
    '</h3><p>' +
    escapeHtml(nextSteps.build) +
    '</p></div>' +
    '<div class="ns-card"><h3>' +
    escapeHtml(t(lang, 'nsIdentity')) +
    '</h3><p>' +
    escapeHtml(nextSteps.identity) +
    '</p></div>' +
    '<div class="ns-card"><h3>' +
    escapeHtml(t(lang, 'nsIntern')) +
    '</h3><p>' +
    escapeHtml(nextSteps.intern) +
    '</p></div>' +
    '</div>' +
    '</section>'
  );
}

/**
 * Renders the Dashboard screen HTML.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @param {boolean} isPlanBusy Whether Regenerate is currently in flight.
 * @param {boolean} [showCompletedWeekly] Whether completed weekly items are shown.
 * @returns {string} HTML string for Dashboard view.
 */
export function renderDashboardHtml(profile, c, isPlanBusy, showCompletedWeekly) {
  const lang = c.lang;
  const quiz = c.matchResult.quiz;
  const chosenObj = profile.chosenStream ? getStreamObj(profile.chosenStream) : null;
  const topMatch = c.matchResult.matches[0];

  const streamDisplay = chosenObj
    ? loc(chosenObj.shortName, lang)
    : topMatch
      ? loc(topMatch.def.shortName, lang) + ' *'
      : t(lang, 'notChosenLabel');

  const nextView = resolveDashNextView(c, quiz, profile);
  const mathsVal = liveMarkOrDefault(profile.marks.maths);
  const sciVal = liveMarkOrDefault(profile.marks.science);
  const q12Ans = profile.quizAnswers.q12 || 'a';

  let html =
    '<section class="hero-landing">' +
    '<div class="hero-copy">' +
    '<h1 class="hero-title" tabindex="-1">' +
    escapeHtml(t(lang, 'dashTitle')) +
    '</h1>' +
    '<p class="hero-lead">' +
    escapeHtml(t(lang, 'dashSubtitle')) +
    '</p>' +
    '<div class="hero-cta">' +
    '<button type="button" class="btn-primary" id="dashContinueBtn" data-go="' +
    nextView +
    '">' +
    escapeHtml(t(lang, 'continueBtn')) +
    ' →</button>' +
    '<button type="button" class="btn-secondary" data-action="loadExample">' +
    escapeHtml(t(lang, 'loadExampleBtn')) +
    '</button>' +
    '</div>' +
    '</div>' +
    renderDashKpiGrid(quiz, streamDisplay, c, lang) +
    '</section>';

  if (c.weeklyPlan && c.weeklyPlan.length) {
    html +=
      '<section class="card" id="weeklyPlanCard">' +
      renderWeeklyPlanCardInner(profile, c, isPlanBusy, showCompletedWeekly) +
      '</section>';
  }

  html += renderDashSandboxCard(mathsVal, sciVal, q12Ans, c, lang);
  html += renderDashNextStepsSection(c.nextSteps, lang);
  return html;
}

function renderProfileBasicsCard(profile, lang) {
  return (
    '<section class="card">' +
    '<div class="field">' +
    '<label for="profName">' +
    escapeHtml(t(lang, 'nameLabel')) +
    '</label>' +
    '<input id="profName" class="input" type="text" value="' +
    escapeHtml(profile.name || '') +
    '" placeholder="' +
    escapeHtml(t(lang, 'namePlaceholder')) +
    '" />' +
    '</div>' +
    '<div class="field">' +
    '<label for="profState">' +
    escapeHtml(t(lang, 'stateLabel')) +
    '</label>' +
    '<select id="profState" class="select">' +
    STATES.map(function (st) {
      return (
        '<option value="' +
        st.id +
        '" ' +
        (profile.state === st.id ? 'selected' : '') +
        '>' +
        escapeHtml(loc(st.name, lang)) +
        '</option>'
      );
    }).join('') +
    '</select>' +
    '</div>' +
    '<div class="field">' +
    '<label for="profBoard">' +
    escapeHtml(t(lang, 'boardLabel')) +
    '</label>' +
    '<select id="profBoard" class="select">' +
    BOARDS.map(function (b) {
      return (
        '<option value="' +
        b.id +
        '" ' +
        (profile.board === b.id ? 'selected' : '') +
        '>' +
        escapeHtml(loc(b.label, lang)) +
        '</option>'
      );
    }).join('') +
    '</select>' +
    '</div>' +
    '<div class="field field-flush">' +
    '<label for="profLang">' +
    escapeHtml(t(lang, 'langLabel')) +
    '</label>' +
    '<select id="profLang" class="select">' +
    LANGUAGES.map(function (l) {
      return (
        '<option value="' +
        l.code +
        '" ' +
        (profile.language === l.code ? 'selected' : '') +
        '>' +
        escapeHtml(l.native + ' (' + l.label + ')') +
        '</option>'
      );
    }).join('') +
    '</select>' +
    '</div>' +
    '</section>'
  );
}

function renderProfileMarkRow(subj, val, lang) {
  const hasVal = val !== '' && val !== null && val !== undefined;
  return (
    '<div class="mark-row">' +
    '<div class="mark-top">' +
    '<label id="lbl_' +
    subj.id +
    '" class="mark-label" for="num_' +
    subj.id +
    '">' +
    escapeHtml(loc(subj.label, lang)) +
    '</label>' +
    '<button type="button" class="btn-ghost-sm" data-clear-mark="' +
    subj.id +
    '">' +
    escapeHtml(t(lang, 'clearMark')) +
    '</button>' +
    '</div>' +
    '<div class="mark-controls">' +
    '<input type="number" min="0" max="100" inputmode="numeric" class="mark-num" id="num_' +
    subj.id +
    '" value="' +
    (hasVal ? escapeHtml(val) : '') +
    '" placeholder="0–100" data-num-mark="' +
    subj.id +
    '" />' +
    '</div>' +
    '</div>'
  );
}

function renderProfileMarksCard(profile, c, lang) {
  const warn = !c.matchResult.hasEnoughData
    ? '<div class="conflict-box" role="alert">' + escapeHtml(t(lang, 'marksMissingWarn')) + '</div>'
    : '';
  const rows = SUBJECTS.map(function (subj) {
    return renderProfileMarkRow(subj, profile.marks[subj.id], lang);
  }).join('');
  return (
    '<section class="card">' +
    '<h2 class="card-title">' +
    escapeHtml(t(lang, 'marksTitle')) +
    '</h2>' +
    '<p class="muted-sm">' +
    escapeHtml(t(lang, 'marksHint')) +
    '</p>' +
    warn +
    rows +
    '</section>'
  );
}

function renderProfileSegGroup(labelId, labelKey, fieldClass, attrName, options, currentVal, lang) {
  return (
    '<div class="field' +
    fieldClass +
    '">' +
    '<label id="' +
    labelId +
    '">' +
    escapeHtml(t(lang, labelKey)) +
    '</label>' +
    '<div class="seg-group" role="group" aria-labelledby="' +
    labelId +
    '">' +
    options
      .map(function (opt) {
        const isSel = currentVal === opt.value;
        return (
          '<button type="button" class="seg-btn ' +
          (isSel ? 'active' : '') +
          '" ' +
          attrName +
          '="' +
          opt.value +
          '" aria-pressed="' +
          isSel +
          '">' +
          escapeHtml(t(lang, opt.key)) +
          '</button>'
        );
      })
      .join('') +
    '</div>' +
    '</div>'
  );
}

/**
 * Renders the Profile Setup screen HTML.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @returns {string} HTML string for Profile view.
 */
export function renderProfileHtml(profile, c) {
  const lang = c.lang;
  const budgetOpts = [
    { value: 'low', key: 'budgetLow' },
    { value: 'medium', key: 'budgetMedium' },
    { value: 'high', key: 'budgetHigh' }
  ];
  const awayOpts = [
    { value: 'yes', key: 'awayYes' },
    { value: 'nearby', key: 'awayNearby' },
    { value: 'no', key: 'awayNo' }
  ];
  return (
    '<div class="screen-head">' +
    '<h1 tabindex="-1">' +
    escapeHtml(t(lang, 'profileTitle')) +
    '</h1>' +
    '<p>' +
    escapeHtml(t(lang, 'profileSub')) +
    '</p>' +
    '</div>' +
    renderProfileBasicsCard(profile, lang) +
    renderProfileMarksCard(profile, c, lang) +
    '<section class="card">' +
    renderProfileSegGroup(
      'budgetGroupLbl',
      'budgetLabel',
      '',
      'data-budget',
      budgetOpts,
      profile.budget,
      lang
    ) +
    renderProfileSegGroup(
      'awayGroupLbl',
      'awayLabel',
      ' field-flush',
      'data-away',
      awayOpts,
      profile.awayFromHome,
      lang
    ) +
    '</section>' +
    '<button type="button" class="btn-primary btn-full" id="saveToQuizBtn" data-action="saveToQuiz">' +
    escapeHtml(t(lang, 'nextToQuiz')) +
    '</button>'
  );
}

/**
 * Renders the 5 quiz interest signal bars without any inline style attributes.
 * @param {object} quiz Quiz scoring result.
 * @param {string} lang Active language code.
 * @returns {string} HTML markup for trait bars.
 */
export function renderQuizTraitBarsHtml(quiz, lang) {
  return TRAITS.map(function (tr) {
    const val = quiz.pct[tr];
    const lbl = traitLabel(tr, lang);
    return (
      '<div class="trait-row">' +
      '<span>' +
      escapeHtml(lbl) +
      '</span>' +
      '<div class="trait-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      val +
      '" aria-label="' +
      escapeHtml(lbl) +
      '">' +
      '<div class="trait-fill ' +
      pctWidthClass(val) +
      '"></div>' +
      '</div>' +
      '<strong class="trait-pct">' +
      val +
      '%</strong>' +
      '</div>'
    );
  }).join('');
}

function renderQuizMatchesTabsHtml(lang, activeSub) {
  return (
    '' +
    '<div class="seg-group" role="tablist" aria-label="' +
    escapeHtml(t(lang, 'navQuizMatches')) +
    '">' +
    '<button type="button" role="tab" class="seg-btn ' +
    (activeSub === 'quiz' ? 'active' : '') +
    '" data-qm-tab="quiz" aria-selected="' +
    (activeSub === 'quiz' ? 'true' : 'false') +
    '">' +
    escapeHtml(t(lang, 'navQuiz')) +
    '</button>' +
    '<button type="button" role="tab" class="seg-btn ' +
    (activeSub === 'matches' ? 'active' : '') +
    '" data-qm-tab="matches" aria-selected="' +
    (activeSub === 'matches' ? 'true' : 'false') +
    '">' +
    escapeHtml(t(lang, 'navMatches')) +
    '</button>' +
    '</div>'
  );
}

function renderQuizQuestionCard(q, idx, total, selected, quizShowAll, lang) {
  const titleId = 'qtitle_' + q.id;
  const optionsHtml = q.options
    .map(function (opt, oIdx) {
      const isSel = selected === opt.id;
      const tabIdx = isSel || (!selected && oIdx === 0) ? '0' : '-1';
      return (
        '<button type="button" role="radio" aria-checked="' +
        isSel +
        '" tabindex="' +
        tabIdx +
        '" class="quiz-option ' +
        (isSel ? 'selected' : '') +
        '" data-q="' +
        q.id +
        '" data-opt="' +
        opt.id +
        '">' +
        '<span class="opt-letter" aria-hidden="true">' +
        String.fromCharCode(65 + oIdx) +
        '</span>' +
        '<span>' +
        escapeHtml(loc(opt.label, lang)) +
        '</span>' +
        '</button>'
      );
    })
    .join('');

  const navFooter = quizShowAll
    ? ''
    : '<div class="btn-row row-between btn-row-mt">' +
      '<button type="button" class="btn-secondary" id="quizPrevBtn" ' +
      (idx === 0 ? 'disabled' : '') +
      '>' +
      escapeHtml(t(lang, 'quizPrev')) +
      '</button>' +
      (idx < total - 1
        ? '<button type="button" class="btn-primary" id="quizNextBtn">' +
          escapeHtml(t(lang, 'quizNext')) +
          '</button>'
        : '<button type="button" class="btn-primary" id="quizFinishBtn" data-go="matches">' +
          escapeHtml(t(lang, 'quizSeeMatches')) +
          '</button>') +
      '</div>';

  return (
    '<section class="card">' +
    '<div class="progress-kicker">' +
    escapeHtml(t(lang, 'quizProgress', { n: idx + 1, total: total })) +
    '</div>' +
    '<h2 id="' +
    titleId +
    '" class="card-title">' +
    escapeHtml(loc(q.prompt, lang)) +
    '</h2>' +
    '<div role="radiogroup" aria-labelledby="' +
    titleId +
    '">' +
    optionsHtml +
    '</div>' +
    navFooter +
    '</section>'
  );
}

/**
 * Renders the 12-question Interest Quiz screen HTML.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @param {number} quizIndex Current active question index.
 * @param {boolean} quizShowAll Whether all 12 questions are expanded.
 * @returns {string} HTML string for Quiz view.
 */
export function renderQuizHtml(profile, c, quizIndex, quizShowAll) {
  const lang = c.lang;
  const quiz = c.matchResult.quiz;
  const total = QUIZ_QUESTIONS.length;
  const pctDone = Math.round((quiz.answeredCount / total) * 100);
  const listToShow = quizShowAll
    ? QUIZ_QUESTIONS.map(function (q, i) {
        return { q: q, idx: i };
      })
    : [{ q: QUIZ_QUESTIONS[quizIndex], idx: quizIndex }];

  const questionCards = listToShow
    .map(function (item) {
      return renderQuizQuestionCard(
        item.q,
        item.idx,
        total,
        profile.quizAnswers[item.q.id],
        quizShowAll,
        lang
      );
    })
    .join('');

  return (
    '<div class="screen-head">' +
    '<h1 tabindex="-1">' +
    escapeHtml(t(lang, 'quizTitle')) +
    '</h1>' +
    '<p>' +
    escapeHtml(t(lang, 'quizSub')) +
    '</p>' +
    '</div>' +
    renderQuizMatchesTabsHtml(lang, 'quiz') +
    '<section class="card">' +
    '<div class="row-between">' +
    '<span id="quizCountBadge" class="badge">' +
    escapeHtml(t(lang, 'quizCompletedBadge', { answered: quiz.answeredCount, total: total })) +
    '</span>' +
    '<div class="row-gap-sm">' +
    '<button type="button" class="btn-ghost-sm" id="toggleQuizModeBtn">' +
    escapeHtml(t(lang, quizShowAll ? 'quizViewOne' : 'quizViewAll')) +
    '</button>' +
    '<button type="button" class="btn-ghost-sm" id="resetQuizBtn">' +
    escapeHtml(t(lang, 'quizReset')) +
    '</button>' +
    '</div>' +
    '</div>' +
    '<div id="quizProgressTrack" class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="' +
    total +
    '" aria-valuenow="' +
    quiz.answeredCount +
    '" aria-label="' +
    escapeHtml(t(lang, 'quizProgressBarLabel')) +
    '">' +
    '<div id="quizProgressFill" class="progress-fill ' +
    pctWidthClass(pctDone) +
    '"></div>' +
    '</div>' +
    '</section>' +
    questionCards +
    '<section class="card">' +
    '<h3 class="card-title">' +
    escapeHtml(t(lang, 'traitsTitle')) +
    '</h3>' +
    '<div id="quizTraitsArea">' +
    renderQuizTraitBarsHtml(quiz, lang) +
    '</div>' +
    '<p class="muted-xs btn-row-mt">' +
    escapeHtml(t(lang, 'counsellorNote')) +
    '</p>' +
    '</section>' +
    '<button type="button" class="btn-primary btn-full" id="quizGoMatchesBtn" data-go="matches">' +
    escapeHtml(t(lang, 'quizSeeMatches')) +
    '</button>'
  );
}

function renderMatchConflictHtml(conflict, lang) {
  if (!conflict) return '';
  return (
    '<div class="conflict-box" role="alert">' +
    '<strong>⚠ ' +
    escapeHtml(t(lang, 'conflictTitle')) +
    ':</strong> ' +
    escapeHtml(conflict.flag) +
    '<div class="conflict-action"><strong>' +
    escapeHtml(t(lang, 'whatToDoLabel')) +
    ':</strong> ' +
    escapeHtml(conflict.action) +
    '</div>' +
    '</div>'
  );
}

function renderMatchCard(m, idx, isChosen, lang) {
  return (
    '<article class="card match-card pin-card ' +
    (isChosen ? 'chosen' : '') +
    '">' +
    '<div class="match-head">' +
    '<div>' +
    '<div class="match-badges">' +
    '<span class="badge">#' +
    (idx + 1) +
    ' ' +
    escapeHtml(loc(m.fitLabel, lang)) +
    '</span>' +
    (m.def.isVocational
      ? '<span class="badge vocational">' + escapeHtml(t(lang, 'vocationalTag')) + '</span>'
      : '') +
    '</div>' +
    '<h2 class="card-title match-title">' +
    escapeHtml(loc(m.def.name, lang)) +
    '</h2>' +
    '</div>' +
    '</div>' +
    '<div class="why-box">' +
    '<strong>' +
    escapeHtml(t(lang, 'whyThisLabel')) +
    '</strong> ' +
    escapeHtml(m.whyThis) +
    '</div>' +
    '<p class="match-text"><strong>' +
    escapeHtml(t(lang, 'whyFitsLabel')) +
    ':</strong> ' +
    escapeHtml(m.whyFits) +
    '</p>' +
    '<p class="match-careers"><strong>' +
    escapeHtml(t(lang, 'careersLabel')) +
    ':</strong> ' +
    escapeHtml(loc(m.def.careers, lang)) +
    '</p>' +
    '<div class="pros-cons">' +
    '<div class="pc-box"><strong>' +
    escapeHtml(t(lang, 'prosLabel')) +
    ':</strong><br>' +
    escapeHtml(loc(m.def.pros, lang)) +
    '</div>' +
    '<div class="pc-box"><strong>' +
    escapeHtml(t(lang, 'consLabel')) +
    ':</strong><br>' +
    escapeHtml(loc(m.def.cons, lang)) +
    '</div>' +
    '</div>' +
    renderMatchConflictHtml(m.conflict, lang) +
    '<div class="btn-row btn-row-mt">' +
    '<button type="button" class="' +
    (isChosen ? 'btn-secondary' : 'btn-primary') +
    '" data-choose-stream="' +
    m.id +
    '" aria-pressed="' +
    isChosen +
    '">' +
    escapeHtml(t(lang, isChosen ? 'selectedStreamBtn' : 'selectStreamBtn')) +
    '</button>' +
    '<button type="button" class="btn-secondary" data-open-roadmap="' +
    m.id +
    '">' +
    escapeHtml(t(lang, 'goRoadmapBtn')) +
    '</button>' +
    '</div>' +
    '</article>'
  );
}

/**
 * Renders the Top 3 Stream Matches screen HTML.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @returns {string} HTML string for Matches view.
 */
export function renderMatchesHtml(profile, c) {
  const lang = c.lang;
  const header =
    '<div class="screen-head">' +
    '<h1 tabindex="-1">' +
    escapeHtml(t(lang, 'matchesTitle')) +
    '</h1>' +
    '<p>' +
    escapeHtml(t(lang, 'matchesSub')) +
    '</p>' +
    '</div>' +
    renderQuizMatchesTabsHtml(lang, 'matches');

  if (!c.matchResult.hasEnoughData) {
    return (
      header +
      '<div class="card"><p role="alert">' +
      escapeHtml(t(lang, 'noDataEmpty')) +
      '</p>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn-primary" id="emptyToProfileBtn" data-go="profile">' +
      escapeHtml(t(lang, 'navProfile')) +
      '</button>' +
      '<button type="button" class="btn-secondary" id="emptyLoadExBtn" data-action="loadExample">' +
      escapeHtml(t(lang, 'loadExampleBtn')) +
      '</button>' +
      '</div></div>'
    );
  }

  return (
    header +
    '<div class="pin-masonry">' +
    c.matchResult.matches
      .map(function (m, idx) {
        return renderMatchCard(m, idx, profile.chosenStream === m.id, lang);
      })
      .join('') +
    '</div>'
  );
}

function renderRoadmapCompletedList(completedSteps, lang) {
  const emptyText = loc(
    {
      en: 'No completed milestones yet.',
      hi: 'अभी तक कोई पूर्ण मील का पत्थर नहीं।',
      te: 'ఇంకా పూర్తయిన మైలురాళ్ళు లేవు.',
      ta: 'முடிந்த மைல்கற்கள் இன்னும் இல்லை.'
    },
    lang
  );
  const body = completedSteps.length
    ? completedSteps
        .map(function (item) {
          return (
            '<label class="check-item done">' +
            '<input type="checkbox" data-rm-step="' +
            item.key +
            '" checked />' +
            '<span><strong>' +
            escapeHtml(item.termTitle) +
            ':</strong> ' +
            escapeHtml(item.stepText) +
            '</span>' +
            '</label>'
          );
        })
        .join('')
    : '<p class="muted-sm">' + escapeHtml(emptyText) + '</p>';
  return '<div class="weekly-plan-list" id="roadmapCompletedList">' + body + '</div>';
}

function renderRoadmapTermCard(term, roadmapDone, lang) {
  const activeTermSteps = [];
  term.steps.forEach(function (stepText, idx) {
    const key = term.id + '_' + idx;
    if (!(roadmapDone && roadmapDone[key])) {
      activeTermSteps.push(
        '<label class="check-item">' +
          '<input type="checkbox" data-rm-step="' +
          key +
          '" />' +
          '<span>' +
          escapeHtml(stepText) +
          '</span>' +
          '</label>'
      );
    }
  });
  const termDoneText = loc(
    {
      en: 'All steps in this term completed.',
      hi: 'इस चरण के सभी कदम पूरे हो गए।',
      te: 'ఈ టర్మ్‌లో అన్ని దశలు పూర్తయ్యాయి.',
      ta: 'இந்தப் பருவத்தின் அனைத்து படிகளும் முடிந்தன.'
    },
    lang
  );
  return (
    '<div class="pin-subcard">' +
    '<h3 class="term-title">' +
    escapeHtml(term.title) +
    '</h3>' +
    (activeTermSteps.length
      ? activeTermSteps.join('')
      : '<p class="muted-xs">' + escapeHtml(termDoneText) + '</p>') +
    '</div>'
  );
}

function renderRoadmapMetaCards(rm, stName, lang) {
  return (
    '<section class="card row-between">' +
    '<div>' +
    '<div class="muted-xs">' +
    escapeHtml(t(lang, 'activeStreamLabel')) +
    '</div>' +
    '<strong>' +
    escapeHtml(rm.streamName) +
    '</strong>' +
    '</div>' +
    '<button type="button" class="btn-ghost-sm" id="rmChangeStreamBtn" data-go="matches">' +
    escapeHtml(t(lang, 'changeStreamHint')) +
    '</button>' +
    '</section>' +
    '<section class="card">' +
    '<h2 class="card-title">' +
    escapeHtml(t(lang, 'examsHeading', { state: stName })) +
    '</h2>' +
    '<div class="chip-list">' +
    rm.exams
      .map(function (ex) {
        return '<span class="chip">' + escapeHtml(ex) + '</span>';
      })
      .join('') +
    '</div>' +
    '</section>' +
    '<section class="card subtle">' +
    '<h2 class="card-title">' +
    escapeHtml(t(lang, 'backupHeading')) +
    '</h2>' +
    '<p class="match-text field-flush">' +
    escapeHtml(rm.backup) +
    '</p>' +
    '</section>'
  );
}

/**
 * Renders the 2-Year Roadmap screen HTML.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @param {boolean} [showCompletedRoadmap] Whether completed milestones are shown.
 * @returns {string} HTML string for Roadmap view.
 */
export function renderRoadmapHtml(profile, c, showCompletedRoadmap) {
  const lang = c.lang;
  const stName = loc(getStateObj(profile.state).name, lang);
  const rm = c.roadmap;
  const showDone = !!showCompletedRoadmap;

  const completedSteps = [];
  rm.terms.forEach(function (term) {
    term.steps.forEach(function (stepText, idx) {
      const key = term.id + '_' + idx;
      if (profile.roadmapDone && profile.roadmapDone[key]) {
        completedSteps.push({ key: key, termTitle: term.title, stepText: stepText });
      }
    });
  });

  const body = showDone
    ? renderRoadmapCompletedList(completedSteps, lang)
    : '<div class="pin-masonry">' +
      rm.terms
        .map(function (term) {
          return renderRoadmapTermCard(term, profile.roadmapDone, lang);
        })
        .join('') +
      '</div>';

  return (
    '<div class="screen-head">' +
    '<h1 tabindex="-1">' +
    escapeHtml(t(lang, 'roadmapTitle')) +
    '</h1>' +
    '<p>' +
    escapeHtml(t(lang, 'roadmapSub', { state: stName })) +
    '</p>' +
    '</div>' +
    renderRoadmapMetaCards(rm, stName, lang) +
    '<section class="card">' +
    '<div class="row-between section-intro">' +
    '<h2 class="card-title">' +
    escapeHtml(t(lang, 'milestonesHeading')) +
    '</h2>' +
    '<div class="row-gap-sm">' +
    '<button type="button" class="btn-ghost-sm' +
    (showDone ? ' active' : '') +
    '" id="toggleCompletedRoadmapBtn" data-action="toggleCompletedRoadmap" aria-pressed="' +
    (showDone ? 'true' : 'false') +
    '">' +
    escapeHtml(localizedCompletedLabel(lang)) +
    ' (' +
    completedSteps.length +
    ')' +
    '</button>' +
    '<span class="muted-xs">' +
    escapeHtml(t(lang, 'tickHint')) +
    '</span>' +
    '</div>' +
    '</div>' +
    body +
    '</section>'
  );
}

function renderOpportunitiesDeadlinesTabsHtml(lang, activeSub) {
  return (
    '' +
    '<div class="seg-group" role="tablist" aria-label="' +
    escapeHtml(t(lang, 'navOpportunities')) +
    '">' +
    '<button type="button" role="tab" class="seg-btn ' +
    (activeSub === 'deadlines' ? 'active' : '') +
    '" data-do-tab="deadlines" aria-selected="' +
    (activeSub === 'deadlines' ? 'true' : 'false') +
    '">' +
    escapeHtml(t(lang, 'navDeadlines')) +
    '</button>' +
    '<button type="button" role="tab" class="seg-btn ' +
    (activeSub === 'opportunities' ? 'active' : '') +
    '" data-do-tab="opportunities" aria-selected="' +
    (activeSub === 'opportunities' ? 'true' : 'false') +
    '">' +
    escapeHtml(t(lang, 'navOpportunities')) +
    '</button>' +
    '</div>'
  );
}

const DEADLINE_TAG_BY_TYPE = {
  scholarship: 'filterScholarships',
  hackathon: 'tagHackathon',
  internship: 'tagInternship',
  exam: 'filterExams'
};

const DEADLINE_FILTERS = [
  { id: 'all', key: 'filterAll' },
  { id: 'exams', key: 'filterExams' },
  { id: 'scholarships', key: 'filterScholarships' },
  { id: 'opportunities', key: 'filterOpportunities' }
];

function matchesDeadlineFilter(type, filter) {
  if (filter === 'exams') return type === 'exam';
  if (filter === 'scholarships') return type === 'scholarship';
  if (filter === 'opportunities') return type === 'hackathon' || type === 'internship';
  return true;
}

function renderDeadlineCard(d, lang) {
  const isOpp = d.type === 'hackathon' || d.type === 'internship';
  const tagKey = DEADLINE_TAG_BY_TYPE[d.type] || 'filterExams';
  return (
    '<article class="card deadline-card pin-card' +
    (isOpp ? ' opportunity' : '') +
    '">' +
    '<div class="row-between-top">' +
    '<h2 class="card-title match-title">' +
    escapeHtml(d.title) +
    '</h2>' +
    '<span class="badge ' +
    (isOpp ? 'opportunity-tag' : 'secondary') +
    '">' +
    escapeHtml(t(lang, tagKey)) +
    '</span>' +
    '</div>' +
    '<p class="deadline-prep"><strong>' +
    escapeHtml(t(lang, 'startPrepBy')) +
    ':</strong> ' +
    escapeHtml(d.prepBy) +
    '</p>' +
    '<p class="deadline-window"><strong>' +
    escapeHtml(t(lang, 'typicalWindow')) +
    ':</strong> ' +
    escapeHtml(d.window) +
    '</p>' +
    '<div class="deadline-meta">' +
    '<span class="confirm-pill">' +
    escapeHtml(t(lang, 'confirmNotice')) +
    '</span>' +
    '<span>' +
    escapeHtml(t(lang, 'lastChecked')) +
    '</span>' +
    '<span>' +
    escapeHtml(d.portal) +
    '</span>' +
    '</div>' +
    '</article>'
  );
}

/**
 * Renders the Deadlines, Scholarships & Hackathons/Internships screen HTML.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @param {string} filter Active deadline filter key.
 * @returns {string} HTML string for Deadlines view.
 */
export function renderDeadlinesHtml(profile, c, filter) {
  const lang = c.lang;
  const stName = loc(getStateObj(profile.state).name, lang);
  const cards = c.deadlines
    .filter(function (d) {
      return matchesDeadlineFilter(d.type, filter);
    })
    .map(function (d) {
      return renderDeadlineCard(d, lang);
    })
    .join('');

  const filterButtons = DEADLINE_FILTERS.map(function (f) {
    const isSel = filter === f.id;
    return (
      '<button type="button" class="' +
      (isSel ? 'btn-primary' : 'btn-secondary') +
      '" data-dl-filter="' +
      f.id +
      '" aria-pressed="' +
      isSel +
      '">' +
      escapeHtml(t(lang, f.key)) +
      '</button>'
    );
  }).join('');

  return (
    '<div class="screen-head">' +
    '<h1 tabindex="-1">' +
    escapeHtml(t(lang, 'deadlinesTitle')) +
    '</h1>' +
    '<p>' +
    escapeHtml(t(lang, 'deadlinesSub', { state: stName, board: profile.board })) +
    '</p>' +
    '</div>' +
    renderOpportunitiesDeadlinesTabsHtml(lang, 'deadlines') +
    '<div class="btn-row">' +
    filterButtons +
    '</div>' +
    '<div class="pin-masonry">' +
    cards +
    '</div>'
  );
}

/**
 * Renders the dedicated Student Opportunities screen HTML.
 * @param {object} c Computed view model.
 * @returns {string} HTML string for Opportunities view.
 */
export function renderOpportunitiesHtml(c) {
  const lang = c.lang;
  const opps = c.opportunities || [];

  const cards = opps
    .map(function (opp) {
      return (
        '<article class="card opportunity-card pin-card">' +
        '<div class="row-between-top">' +
        '<span class="badge opportunity-tag">' +
        escapeHtml(t(lang, 'exampleOpportunityTag')) +
        '</span>' +
        '<span class="badge secondary">' +
        escapeHtml(opp.category) +
        '</span>' +
        '</div>' +
        '<h2 class="card-title match-title">' +
        escapeHtml(opp.title) +
        '</h2>' +
        '<p class="match-text">' +
        escapeHtml(opp.description) +
        '</p>' +
        '<p class="deadline-prep"><strong>' +
        escapeHtml(t(lang, 'opportunityEligibility')) +
        ':</strong> ' +
        escapeHtml(opp.eligibility) +
        '</p>' +
        '<p class="deadline-window"><strong>' +
        escapeHtml(t(lang, 'opportunityFormat')) +
        ':</strong> ' +
        escapeHtml(opp.format) +
        '</p>' +
        '<div class="deadline-meta">' +
        '<span class="confirm-pill">' +
        escapeHtml(t(lang, 'verifyOfficialSite')) +
        '</span>' +
        '<span>' +
        escapeHtml(opp.portal) +
        '</span>' +
        '</div>' +
        '</article>'
      );
    })
    .join('');

  return (
    '' +
    '<div class="screen-head">' +
    '<h1 tabindex="-1">' +
    escapeHtml(t(lang, 'opportunitiesTitle')) +
    '</h1>' +
    '<p>' +
    escapeHtml(t(lang, 'opportunitiesSub')) +
    '</p>' +
    '</div>' +
    renderOpportunitiesDeadlinesTabsHtml(lang, 'opportunities') +
    '<div class="pin-masonry">' +
    cards +
    '</div>'
  );
}

function isSafeYouTubeUrl(url) {
  return (
    typeof url === 'string' &&
    (url.indexOf('https://www.youtube.com/') === 0 || url.indexOf('https://youtu.be/') === 0)
  );
}

/**
 * Renders recommended YouTube cards inside AI chat responses.
 * @param {Array<object>} videos Video link objects.
 * @param {string} lang Active language code.
 * @returns {string} HTML string for video referrals.
 */
export function renderYoutubeCardsHtml(videos, lang) {
  const safeVideos = Array.isArray(videos)
    ? videos.filter(function (v) {
        return v && isSafeYouTubeUrl(v.url);
      })
    : [];
  if (!safeVideos.length) return '';
  return (
    '<div class="yt-box">' +
    '<div class="yt-heading">' +
    escapeHtml(t(lang, 'chatYoutubeLabel')) +
    '</div>' +
    safeVideos
      .map(function (v) {
        return (
          '<a class="yt-link" href="' +
          escapeHtml(v.url) +
          '" target="_blank" rel="noopener noreferrer">' +
          '<span class="yt-play" aria-hidden="true">▶</span>' +
          '<span><strong>' +
          escapeHtml(v.title) +
          '</strong><br><small>' +
          escapeHtml(v.channelHint || 'YouTube') +
          '</small></span>' +
          '</a>'
        );
      })
      .join('') +
    '</div>'
  );
}

/**
 * Renders one user or AI chat bubble.
 * @param {object} msg Chat history entry (`role`, `text`, optional `videos`).
 * @param {string} lang Active language code.
 * @returns {string} HTML markup for a single chat bubble.
 */
export function renderBubbleHtml(msg, lang) {
  if (msg.role === 'user') {
    return '<div class="bubble user">' + escapeHtml(msg.text) + '</div>';
  }
  return (
    '<div class="bubble ai">' + escapeHtml(msg.text) + renderYoutubeCardsHtml(msg.videos, lang) + '</div>'
  );
}

/**
 * Renders the AI Engine and Conversation Memory status strip inside Chat.
 * @param {string} lang Active language code.
 * @param {number} historyLen Number of stored chat messages.
 * @param {boolean} isOfflineMode Whether offline companion mode was used.
 * @returns {string} Inner HTML markup for `#aiStatusBar`.
 */
export function renderAiStatusBarInner(lang, historyLen, isOfflineMode) {
  const modeText = t(lang, isOfflineMode ? 'chatModeOffline' : 'chatModeGemini');
  const contextCount = Math.min(6, historyLen);
  return (
    '<span><span class="ai-status-dot" aria-hidden="true"></span><strong>' +
    escapeHtml(t(lang, 'chatEngineLabel')) +
    '</strong> ' +
    escapeHtml(modeText) +
    '</span>' +
    '<span class="badge secondary" id="chatMemoryBadge">' +
    escapeHtml(t(lang, 'chatMemoryBadge', { n: contextCount })) +
    '</span>'
  );
}

function renderConsentBoxHtml(pendingConsentQuestion, lang) {
  if (!pendingConsentQuestion) return '';
  return (
    '<div class="consent-box" id="geminiConsentBox" role="dialog" aria-labelledby="consentTitle">' +
    '<strong id="consentTitle">' +
    escapeHtml(t(lang, 'chatConsentTitle')) +
    '</strong>' +
    '<p>' +
    escapeHtml(t(lang, 'chatConsentBody')) +
    '</p>' +
    '<div class="btn-row">' +
    '<button type="button" class="btn-primary" id="consentAllowBtn">' +
    escapeHtml(t(lang, 'chatConsentAllow')) +
    '</button>' +
    '<button type="button" class="btn-secondary" id="consentCancelBtn">' +
    escapeHtml(t(lang, 'chatConsentCancel')) +
    '</button>' +
    '</div>' +
    '</div>'
  );
}

function renderChatBoxInner(history, initialReply, initialVideos, lang) {
  if (history.length === 0) {
    return (
      '<div class="bubble ai">' +
      escapeHtml(initialReply) +
      renderYoutubeCardsHtml(initialVideos, lang) +
      '</div>'
    );
  }
  return history
    .map(function (msg) {
      return renderBubbleHtml(msg, lang);
    })
    .join('');
}

/**
 * Renders the AI Career Companion Chat screen HTML.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @param {string|null} pendingConsentQuestion Pending user question awaiting consent.
 * @param {string} chatAlert Current chat alert/validation string.
 * @param {Record<string, string>} langNativeMap Native language labels keyed by code.
 * @param {object} [chatInitData] Optional preloaded AI starter/greeting payload.
 * @returns {string} HTML string for Chat view.
 */
export function renderChatHtml(profile, c, pendingConsentQuestion, chatAlert, langNativeMap, chatInitData) {
  const lang = c.lang;
  const initData = chatInitData || {};
  const starters = initData.starters || [];
  const history = profile.chatHistory || [];

  return (
    '<div class="screen-head">' +
    '<h1 tabindex="-1">' +
    escapeHtml(t(lang, 'chatTitle')) +
    '</h1>' +
    '<p>' +
    escapeHtml(t(lang, 'chatSub', { lang: langNativeMap[lang] || 'English' })) +
    '</p>' +
    '</div>' +
    '<section class="card">' +
    '<div class="ai-status-bar" id="aiStatusBar">' +
    renderAiStatusBarInner(lang, history.length, false) +
    '</div>' +
    '<div class="row-between section-intro">' +
    '<span class="chat-starter-label">' +
    escapeHtml(t(lang, 'chatStarterLabel')) +
    '</span>' +
    '<div class="row-gap-sm">' +
    (history.length
      ? '<button type="button" class="btn-ghost-sm" id="clearChatBtn">' +
        escapeHtml(t(lang, 'chatClear')) +
        '</button>'
      : '') +
    '</div>' +
    '</div>' +
    renderConsentBoxHtml(pendingConsentQuestion, lang) +
    '<div class="chip-list chat-chips-mb">' +
    starters
      .map(function (st) {
        return (
          '<button type="button" class="starter-chip" data-starter="' +
          escapeHtml(st) +
          '">' +
          escapeHtml(st) +
          '</button>'
        );
      })
      .join('') +
    '</div>' +
    '<div class="chat-box" id="chatBox" role="log" aria-live="polite">' +
    renderChatBoxInner(history, initData.initialReply || '', initData.initialVideos || [], lang) +
    '</div>' +
    '<form class="chat-form" id="chatForm">' +
    '<label class="sr-only" for="chatInput">' +
    escapeHtml(t(lang, 'chatPlaceholder')) +
    '</label>' +
    '<input id="chatInput" class="input" type="text" maxlength="' +
    MAX_CHAT_INPUT_CHARS +
    '" placeholder="' +
    escapeHtml(t(lang, 'chatPlaceholder')) +
    '" required />' +
    '<button type="submit" id="chatSendBtn" class="btn-primary">' +
    escapeHtml(t(lang, 'chatSend')) +
    '</button>' +
    '</form>' +
    '<div class="chat-meta-row">' +
    '<span id="chatCharCounter">' +
    escapeHtml(t(lang, 'chatCharCount', { count: 0 })) +
    '</span>' +
    '</div>' +
    '<div id="chatAlertBox" role="alert"' +
    (chatAlert ? ' class="alert-box"' : ' class="sr-only"') +
    '>' +
    escapeHtml(chatAlert || '') +
    '</div>' +
    '</section>'
  );
}

function renderParentSnapshotCard(ps, quiz, lang) {
  const marksText = SUBJECTS.map(function (s) {
    const v = ps.marksSummary[s.id];
    return v !== null && v !== undefined ? loc(s.label, lang) + ': ' + v : null;
  })
    .filter(Boolean)
    .join(' · ');

  const top2Signals =
    traitLabel(quiz.sortedTraits[0], lang) +
    ' (' +
    quiz.pct[quiz.sortedTraits[0]] +
    '%), ' +
    traitLabel(quiz.sortedTraits[1], lang) +
    ' (' +
    quiz.pct[quiz.sortedTraits[1]] +
    '%)';

  return (
    '<div class="card subtle parent-snapshot">' +
    '<strong class="parent-snapshot-label">' +
    escapeHtml(t(lang, 'parentSnapshot')) +
    '</strong>' +
    '<p class="parent-snapshot-marks">' +
    escapeHtml(marksText) +
    '</p>' +
    '<p class="parent-snapshot-traits">' +
    escapeHtml(t(lang, 'traitsTitle') + ': ' + top2Signals) +
    '</p>' +
    '</div>'
  );
}

/**
 * Renders the One-Page Parent Summary screen HTML.
 * @param {object} profile Student profile.
 * @param {object} c Computed view model.
 * @returns {string} HTML string for Parent Summary view.
 */
export function renderParentHtml(profile, c) {
  const lang = c.lang;
  const stObj = getStateObj(profile.state);
  const head =
    '<div class="screen-head no-print">' +
    '<h1 tabindex="-1">' +
    escapeHtml(t(lang, 'parentTitle')) +
    '</h1>' +
    '<p>' +
    escapeHtml(t(lang, 'parentSub')) +
    '</p>' +
    '</div>';

  if (!c.parentSummary || !c.parentSummary.activeMatch) {
    return head + '<div class="card"><p role="alert">' + escapeHtml(t(lang, 'noDataEmpty')) + '</p></div>';
  }

  const ps = c.parentSummary;
  const studentName = profile.name && profile.name.trim() ? profile.name.trim() : t(lang, 'customBadge');

  return (
    head +
    '<div class="btn-row no-print">' +
    '<button type="button" class="btn-primary" id="printSummaryBtn">🖨 ' +
    escapeHtml(t(lang, 'printBtn')) +
    '</button>' +
    '</div>' +
    '<article class="card parent-card">' +
    '<h2 class="card-title parent-title">' +
    escapeHtml(t(lang, 'parentSummaryHeader')) +
    '</h2>' +
    '<p class="parent-meta"><strong>' +
    escapeHtml(t(lang, 'parentStudentLine')) +
    ':</strong> ' +
    escapeHtml(studentName + ' · Class 10 ' + profile.board + ' · ' + loc(stObj.name, lang)) +
    '</p>' +
    '<p class="parent-rec"><strong>' +
    escapeHtml(t(lang, 'parentRecLine')) +
    ':</strong> ' +
    '<span class="parent-rec-val">' +
    escapeHtml(loc(ps.activeMatch.def.name, lang)) +
    '</span></p>' +
    renderParentSnapshotCard(ps, c.matchResult.quiz, lang) +
    '<h3 class="card-title parent-points-title">' +
    escapeHtml(t(lang, 'parentTalkingPoints')) +
    '</h3>' +
    '<div class="parent-points">' +
    ps.points
      .map(function (pt) {
        return '<div class="parent-point">' + escapeHtml(pt) + '</div>';
      })
      .join('') +
    '</div>' +
    '<div class="why-box">' +
    '<strong>' +
    escapeHtml(t(lang, 'parentBackupNote')) +
    ':</strong> ' +
    escapeHtml(c.roadmap.backup) +
    '</div>' +
    '<p class="parent-disclaimer">' +
    escapeHtml(t(lang, 'parentDisclaimer')) +
    '</p>' +
    '</article>'
  );
}
