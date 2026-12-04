import { UI, loadLanguagePack, t } from '../src/i18n/index.js';
import { STATES, EXAMPLE_STUDENT, getEmptyProfile } from '../src/data.js';
import {
  VALID_WEEKLY_KEYS,
  MAX_HISTORY_TURNS,
  scoreQuiz,
  computeStreamMatches,
  getRoadmap,
  getDeadlines,
  getOpportunities,
  getNextSteps,
  getWeeklyPlan
} from '../src/engine.js';
import {
  buildStudentContext,
  buildGeminiSystemPrompt,
  buildGeminiContents,
  generateCompanionReply,
  askGeminiDefault,
  generateWeeklyPlanLive
} from '../src/ai.js';
import {
  MAX_CHAT_MESSAGES,
  MAX_CHAT_CHARS,
  sanitizeProfile
} from '../src/storage.js';
import { escapeHtml } from '../src/ui.js';

function cloneProfile(obj) {
  return JSON.parse(JSON.stringify(obj));
}

async function testCoreScoringAndSanitize(assert, ex) {
  // Lazy i18n check: en loaded, dynamic loadLanguagePack works for hi/te/ta
  assert(!!UI.en && typeof t('en', 'appName') === 'string', 'English i18n pack loaded eagerly');
  await loadLanguagePack('hi');
  assert(!!UI.hi && t('hi', 'weeklyPlanTitle').length > 3, 'Hindi i18n pack lazy-loaded cleanly');

  // scoreQuiz: empty, partial, full
  const qEmpty = scoreQuiz({});
  assert(qEmpty.answeredCount === 0 && !qEmpty.isComplete && qEmpty.pct.science === 0, 'scoreQuiz handles empty answers');

  const qPartial = scoreQuiz({ q1: 'a', q2: 'b', q3: 'a' });
  assert(qPartial.answeredCount === 3 && !qPartial.isComplete && qPartial.pct.technology > 0, 'scoreQuiz scores partial (3) answers');

  const qFull = scoreQuiz(ex.quizAnswers);
  assert(qFull.answeredCount === 12 && qFull.isComplete, 'scoreQuiz scores full (12/12) answers');

  // computeStreamMatches: missing marks, all 0, all 100, budget & away variants
  const missingP = getEmptyProfile('en');
  const rMissing = computeStreamMatches(missingP, 'en');
  assert(!rMissing.hasEnoughData && rMissing.matches.length === 0, 'computeStreamMatches handles missing marks gracefully');

  const zeroP = cloneProfile(ex);
  Object.keys(zeroP.marks).forEach(function (k) { zeroP.marks[k] = 0; });
  const rZero = computeStreamMatches(zeroP, 'en');
  assert(rZero.hasEnoughData && rZero.matches.length === 3, 'computeStreamMatches returns Top 3 when all marks are 0');

  const hundredP = cloneProfile(ex);
  Object.keys(hundredP.marks).forEach(function (k) { hundredP.marks[k] = 100; });
  const rHundred = computeStreamMatches(hundredP, 'en');
  assert(rHundred.hasEnoughData && rHundred.matches[0].id === 'pcm', 'computeStreamMatches ranks PCM #1 when all marks are 100 + tech quiz');

  ['low', 'medium', 'high'].forEach(function (b) {
    const bp = cloneProfile(ex);
    bp.budget = b;
    const rb = computeStreamMatches(bp, 'en');
    assert(rb.matches.length === 3 && rb.matches[0].whyThis.length > 10, 'computeStreamMatches handles budget=' + b);
  });

  ['yes', 'nearby', 'no'].forEach(function (a) {
    const ap = cloneProfile(ex);
    ap.awayFromHome = a;
    const ra = computeStreamMatches(ap, 'en');
    assert(ra.matches.length === 3, 'computeStreamMatches handles awayFromHome=' + a);
  });

  // sanitizeProfile: corrupted, out-of-range, unknown keys, wrong types, chatHistory cap
  const sNull = sanitizeProfile(null);
  assert(sNull.board === 'CBSE' && sNull.budget === 'medium', 'sanitizeProfile handles null/corrupted object');

  const longMsgs = [];
  for (let i = 0; i < 65; i++) {
    longMsgs.push({ role: 'user', text: 'x'.repeat(2500) });
  }
  const sDirty = sanitizeProfile({
    name: 12345,
    state: 'INVALID_ST',
    board: 'IB',
    budget: 'rich',
    awayFromHome: 'moon',
    marks: { maths: 150, science: -12, english: 'bad', social: true },
    quizAnswers: { q1: 'a', q999: 'z', q2: 'invalid_opt' },
    roadmapDone: { t1_0: true, hack_key: true, t2_0: 'yes' },
    weeklyPlanDone: { w_0: true, w_bad: true, w_1: 'yes' },
    chatHistory: longMsgs
  });
  assert(sDirty.name === '' && sDirty.state === 'MH' && sDirty.board === 'CBSE', 'sanitizeProfile rejects wrong types and unknown enums');
  assert(sDirty.marks.maths === 100 && sDirty.marks.science === 0 && sDirty.marks.english === '' && sDirty.marks.social === '', 'sanitizeProfile clamps out-of-range marks and clears invalid types');
  assert(sDirty.quizAnswers.q1 === 'a' && !sDirty.quizAnswers.q999 && !sDirty.quizAnswers.q2, 'sanitizeProfile validates quizAnswers keys and options');
  assert(sDirty.roadmapDone.t1_0 === true && !sDirty.roadmapDone.hack_key && !sDirty.roadmapDone.t2_0, 'sanitizeProfile validates roadmapDone keys and booleans');
  assert(sDirty.weeklyPlanDone.w_0 === true && !sDirty.weeklyPlanDone.w_bad && !sDirty.weeklyPlanDone.w_1, 'sanitizeProfile validates weeklyPlanDone keys and booleans');
  assert(sDirty.chatHistory.length === MAX_CHAT_MESSAGES && sDirty.chatHistory[0].text.length === MAX_CHAT_CHARS, 'sanitizeProfile caps chatHistory at 50 messages and 2000 chars');
}

function testRoadmapsAndDeadlines(assert, ex) {
  // getDeadlines & getRoadmap across EVERY state
  STATES.forEach(function (st) {
    const sp = cloneProfile(ex);
    sp.state = st.id;
    const rm = getRoadmap(sp, 'pcm', 'en');
    const dl = getDeadlines(sp, 'pcm', 'en');
    assert(rm.terms.length === 4 && rm.exams.indexOf(st.engExam) !== -1, 'getRoadmap injects state exam for ' + st.id);
    assert(dl.length >= 6 && dl.some(function (d) { return d.title.indexOf(st.engExam) !== -1; }), 'getDeadlines returns state-filtered entries for ' + st.id);
  });

  // Proactive 5-item weekly plan & Opportunities screen checks
  const resEx = computeStreamMatches(ex, 'en');
  const rmEx = getRoadmap(ex, 'pcm', 'en');
  const dlEx = getDeadlines(ex, 'pcm', 'en');
  const wpEx = getWeeklyPlan(ex, resEx, rmEx, dlEx, 'en');
  assert(wpEx.length === VALID_WEEKLY_KEYS.size && wpEx[0].action.indexOf('57/100') !== -1, 'getWeeklyPlan builds 5 weekly action items targeting weakest mark');

  const oppsEx = getOpportunities(ex, 'pcm', 'en');
  assert(oppsEx.length === 5 && oppsEx.every(function (o) { return o.portal && o.title.indexOf('Example') !== -1; }), 'getOpportunities returns 5 clearly labelled Class 10 example opportunities');

  const nsEx = getNextSteps(ex, resEx, 'en');
  assert(nsEx.intern.toLowerCase().indexOf('hackathon') !== -1 && nsEx.intern.toLowerCase().indexOf('internship') !== -1, 'Next Steps intern card includes both hackathons and internships');

  return { resEx: resEx, rmEx: rmEx, dlEx: dlEx };
}

async function testCompanionAndI18n(assert, ex, resEx, rmEx, dlEx) {
  assert(MAX_HISTORY_TURNS === 6, 'MAX_HISTORY_TURNS equals 6');
  const eightMsgs = [];
  for (let i = 0; i < 8; i++) {
    eightMsgs.push({ role: i % 2 === 0 ? 'user' : 'ai', text: 'Turn ' + i });
  }
  const gemContents6 = buildGeminiContents('How do I start?', eightMsgs);
  assert(gemContents6.length === 7 && gemContents6[0].parts[0].text === 'Turn 2', 'buildGeminiContents sends last 6 chat messages + current question');

  const memHistory = [
    { role: 'user', text: 'Which hackathons & internships match my profile?' },
    { role: 'ai', text: 'You can explore ATL Marathon and High-School Internships.' }
  ];
  const followUpReply = generateCompanionReply('How do I start?', ex, resEx, rmEx, dlEx, 'en', memHistory);
  assert(followUpReply.indexOf('ATL Marathon') !== -1 && followUpReply.indexOf('Follow-up connected') !== -1, 'generateCompanionReply uses conversation memory to resolve follow-up questions');

  const docReply = generateCompanionReply('what is the scope for doctor', ex, resEx, rmEx, dlEx, 'en');
  assert(docReply.indexOf('PCB / NEET') !== -1 && docReply.indexOf('Side-by-side comparison') === -1, '"what is the scope for doctor" routes to Medical/PCB, NOT comparison');

  const cmpReply = generateCompanionReply('PCM or Commerce which is better?', ex, resEx, rmEx, dlEx, 'en');
  assert(cmpReply.indexOf('Side-by-side comparison') !== -1, '"PCM or Commerce" routes to comparison');

  const mpcReply = generateCompanionReply('Everyone says take MPC, is that right for me?', ex, resEx, rmEx, dlEx, 'en');
  assert(mpcReply.indexOf('MPC/PCM') !== -1, 'MPC question triggers MPC intent');

  // Phase 1 regression tests: null marks never trigger false foundation-gap warning; Gujarat Telugu uses Telugu script
  const nullSciProfile = cloneProfile(ex);
  nullSciProfile.marks.science = '';
  const resNullSci = computeStreamMatches(nullSciProfile, 'en');
  const nullSciPcm = resNullSci.matchById.get('pcm');
  assert(!nullSciPcm.conflict || nullSciPcm.conflict.flag.indexOf('Science') === -1, 'Null science mark does not trigger false Science foundation-gap warning');
  const nullMpcReply = generateCompanionReply('Everyone says take MPC, is that right for me?', nullSciProfile, resNullSci, rmEx, dlEx, 'en');
  assert(nullMpcReply.indexOf('Science (-) has a foundation gap') === -1, 'Null science mark does not trigger false AI foundation-gap text');
  const gjState = STATES.find(function (s) { return s.id === 'GJ'; });
  assert(gjState && !/[\u0B80-\u0BFF]/.test(gjState.name.te) && gjState.name.te === 'గుజరాత్', 'Gujarat Telugu state name uses Telugu script without Tamil characters');

  // Phase 4: i18n completeness across all 4 languages
  await loadLanguagePack('te');
  await loadLanguagePack('ta');
  const enKeys = Object.keys(UI.en);
  const missingKeys = [];
  ['hi', 'te', 'ta'].forEach(function (lng) {
    enKeys.forEach(function (k) {
      if (typeof UI[lng][k] !== 'string') missingKeys.push(lng + '.' + k);
    });
  });
  assert(missingKeys.length === 0, 'All UI.en keys exist in hi, te, and ta');

  // Edge cases: equal marks, single mark, unknown stream
  const eqP = cloneProfile(ex);
  eqP.marks = { maths: 70, science: 70, english: 70, social: 70, lang2: 70, computer: 70 };
  assert(computeStreamMatches(eqP, 'en').matches.length === 3, 'Equal marks edge case returns Top 3');
  const singleP = getEmptyProfile('en');
  singleP.marks.maths = 80;
  assert(computeStreamMatches(singleP, 'en').hasEnoughData === false, 'Single mark handled gracefully');
  assert(getRoadmap(eqP, 'unknown_stream_id', 'en').terms.length === 4, 'Unknown chosenStream falls back safely');

  const planReply = generateCompanionReply('Give me a weekly plan', ex, resEx, rmEx, dlEx, 'en');
  assert(planReply.indexOf('proactive 7-day micro-plan') !== -1, 'Weekly plan question triggers plan intent');

  const oppReply = generateCompanionReply('Tell me about hackathons and internships', ex, resEx, rmEx, dlEx, 'en');
  assert(oppReply.indexOf('Hackathons & Internships') !== -1, 'Hackathon/internship question triggers opportunity intent');

  const parentReply = generateCompanionReply('How do I convince my parents?', ex, resEx, rmEx, dlEx, 'en');
  assert(parentReply.indexOf('Parents usually push') !== -1, 'Parent question triggers parent intent');
  return memHistory;
}

async function testPrivacyAndMockedGemini(assert, ex, resEx, rmEx, dlEx, memHistory) {
  const sysPrompt = buildGeminiSystemPrompt(ex, resEx, rmEx, dlEx, 'en');
  assert(sysPrompt.indexOf('Ananya') === -1 && sysPrompt.indexOf('"maths":"70-79"') !== -1 && sysPrompt.indexOf('"science":"50-59"') !== -1, 'Gemini prompt omits student name and uses mark bands');
  const redactedContents = buildGeminiContents('Email me at ananya@example.com or call +91 98765 43210', []);
  const redactedText = redactedContents[0].parts[0].text;
  assert(redactedText.indexOf('ananya@example.com') === -1 && redactedText.indexOf('98765') === -1 && redactedText.indexOf('[email]') !== -1 && redactedText.indexOf('[phone]') !== -1, 'stripPiiFromText strips emails and phone-like digit runs before AI/proxy calls');
  const ctxStr = buildStudentContext(ex, resEx, rmEx, dlEx, 'en');
  assert(ctxStr.length <= 4000 && ctxStr.indexOf('Ananya') === -1, 'buildStudentContext caps length at 4000 and omits student name');

  const okText = await askGeminiDefault('Test question', ex, resEx, rmEx, dlEx, 'en', memHistory, {
    fetchFn: async function () {
      return { ok: true, json: async function () { return { text: 'Mocked Gemini live reply' }; } };
    }
  });
  assert(okText === 'Mocked Gemini live reply', 'askGeminiDefault handles mocked live Gemini success');

  let failedCaught = false;
  try {
    await askGeminiDefault('Test question', ex, resEx, rmEx, dlEx, 'en', [], {
      fetchFn: async function () { return { ok: false, status: 503 }; }
    });
  } catch {
    failedCaught = true;
  }
  assert(failedCaught, 'askGeminiDefault rejects cleanly on mocked Gemini failure for offline fallback');

  const livePlan = await generateWeeklyPlanLive(ex, resEx, rmEx, dlEx, 'en', {
    fetchFn: async function () {
      return {
        ok: true,
        json: async function () { return { text: JSON.stringify(['Step A', 'Step B', 'Step C', 'Step D', 'Step E']) }; }
      };
    }
  });
  assert(livePlan.source === 'live' && livePlan.items.length === 5 && livePlan.items[0] === 'Step A', 'generateWeeklyPlanLive parses 5 Gemini action items');
}

/**
 * Runs built-in CareerOS assertions for `?test=1` and renders the pass/fail checklist HTML.
 * @returns {Promise<string>} Rendered test results HTML.
 */
export async function runSelfTests() {
  const results = [];
  let failures = 0;

  function assert(cond, label) {
    if (!cond) {
      failures++;
      results.push({ ok: false, label: 'FAIL: ' + label });
    } else {
      results.push({ ok: true, label: 'PASS: ' + label });
    }
  }

  try {
    const ex = cloneProfile(EXAMPLE_STUDENT);
    await testCoreScoringAndSanitize(assert, ex);
    const ctx = testRoadmapsAndDeadlines(assert, ex);
    const memHistory = await testCompanionAndI18n(assert, ex, ctx.resEx, ctx.rmEx, ctx.dlEx);
    await testPrivacyAndMockedGemini(assert, ex, ctx.resEx, ctx.rmEx, ctx.dlEx, memHistory);
  } catch (err) {
    failures++;
    results.push({ ok: false, label: 'EXCEPTION: ' + (err && err.message ? err.message : String(err)) });
  }

  const total = results.length;
  const passed = total - failures;
  return '' +
    '<div class="screen-head">' +
      '<h1 tabindex="-1">CareerOS Self-Test Runner (?test=1)</h1>' +
      '<p>' + passed + ' / ' + total + ' assertions passed' + (failures ? ' (' + failures + ' failed)' : ' — ALL PASSED') + '</p>' +
    '</div>' +
    '<section class="card">' +
      '<span class="badge">' + (failures === 0 ? 'ALL PASSED' : failures + ' FAILED') + '</span>' +
      '<div class="test-list" id="testResultsList">' +
        results.map(function (r) {
          return '<div class="' + (r.ok ? 'test-pass' : 'test-fail') + '">' + escapeHtml(r.label) + '</div>';
        }).join('') +
      '</div>' +
    '</section>';
}
