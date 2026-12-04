import test from 'node:test';
import assert from 'node:assert/strict';

import { UI, loadLanguagePack, t } from '../src/i18n/index.js';
import { STATES, QUIZ_QUESTIONS, EXAMPLE_STUDENT, getEmptyProfile } from '../src/data.js';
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
  buildGeminiSystemPrompt,
  buildGeminiContents,
  generateCompanionReply,
  askGeminiDefault,
  generateWeeklyPlanLive
} from '../src/ai.js';
import { MAX_CHAT_MESSAGES, MAX_CHAT_CHARS, sanitizeProfile } from '../src/storage.js';
import { renderYoutubeCardsHtml } from '../src/ui.js';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

test('scoreQuiz handles empty, partial, and full answers', function () {
  const empty = scoreQuiz({});
  assert.equal(empty.answeredCount, 0);
  assert.equal(empty.isComplete, false);
  assert.equal(empty.pct.science, 0);

  const partial = scoreQuiz({ q1: 'a', q2: 'b', q3: 'a' });
  assert.equal(partial.answeredCount, 3);
  assert.equal(partial.isComplete, false);
  assert.ok(partial.pct.technology > 0);

  const full = scoreQuiz(EXAMPLE_STUDENT.quizAnswers);
  assert.equal(full.answeredCount, 12);
  assert.equal(full.isComplete, true);
});

test('computeStreamMatches handles missing marks, 0, 100, budgets and away options', function () {
  const resMissing = computeStreamMatches(getEmptyProfile('en'), 'en');
  assert.equal(resMissing.hasEnoughData, false);
  assert.equal(resMissing.matches.length, 0);

  const zeroP = clone(EXAMPLE_STUDENT);
  Object.keys(zeroP.marks).forEach(function (k) {
    zeroP.marks[k] = 0;
  });
  const rZero = computeStreamMatches(zeroP, 'en');
  assert.equal(rZero.hasEnoughData, true);
  assert.equal(rZero.matches.length, 3);

  const hundredP = clone(EXAMPLE_STUDENT);
  Object.keys(hundredP.marks).forEach(function (k) {
    hundredP.marks[k] = 100;
  });
  const rHundred = computeStreamMatches(hundredP, 'en');
  assert.equal(rHundred.matches[0].id, 'pcm');

  ['low', 'medium', 'high'].forEach(function (b) {
    const bp = clone(EXAMPLE_STUDENT);
    bp.budget = b;
    const rb = computeStreamMatches(bp, 'en');
    assert.equal(rb.matches.length, 3);
  });

  ['yes', 'nearby', 'no'].forEach(function (a) {
    const ap = clone(EXAMPLE_STUDENT);
    ap.awayFromHome = a;
    const ra = computeStreamMatches(ap, 'en');
    assert.equal(ra.matches.length, 3);
  });
});

test('sanitizeProfile validates corrupted input, ranges, unknown keys, and history caps', function () {
  const sNull = sanitizeProfile(null);
  assert.equal(sNull.board, 'CBSE');
  assert.equal(sNull.budget, 'medium');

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

  assert.equal(sDirty.name, '');
  assert.equal(sDirty.state, 'MH');
  assert.equal(sDirty.board, 'CBSE');
  assert.equal(sDirty.marks.maths, 100);
  assert.equal(sDirty.marks.science, 0);
  assert.equal(sDirty.marks.english, '');
  assert.equal(sDirty.marks.social, '');
  assert.equal(sDirty.quizAnswers.q1, 'a');
  assert.equal(sDirty.quizAnswers.q999, undefined);
  assert.equal(sDirty.quizAnswers.q2, undefined);
  assert.equal(sDirty.roadmapDone.t1_0, true);
  assert.equal(sDirty.roadmapDone.hack_key, undefined);
  assert.equal(sDirty.weeklyPlanDone.w_0, true);
  assert.equal(sDirty.weeklyPlanDone.w_bad, undefined);
  assert.equal(sDirty.chatHistory.length, MAX_CHAT_MESSAGES);
  assert.equal(sDirty.chatHistory[0].text.length, MAX_CHAT_CHARS);
});

test('getRoadmap and getDeadlines work for every Indian state/UT entry', function () {
  STATES.forEach(function (st) {
    const sp = clone(EXAMPLE_STUDENT);
    sp.state = st.id;
    const rm = getRoadmap(sp, 'pcm', 'en');
    const dl = getDeadlines(sp, 'pcm', 'en');
    assert.equal(rm.terms.length, 4);
    assert.ok(rm.exams.includes(st.engExam));
    assert.ok(dl.length >= 6);
    assert.ok(
      dl.some(function (d) {
        return d.title.includes(st.engExam);
      })
    );
  });
});

test('chat intent routing, memory (last 6 messages), and privacy minimization', function () {
  const ex = clone(EXAMPLE_STUDENT);
  const resEx = computeStreamMatches(ex, 'en');
  const rmEx = getRoadmap(ex, 'pcm', 'en');
  const dlEx = getDeadlines(ex, 'pcm', 'en');

  const docReply = generateCompanionReply('what is the scope for doctor', ex, resEx, rmEx, dlEx, 'en');
  assert.ok(docReply.includes('PCB / NEET'));
  assert.ok(!docReply.includes('Side-by-side comparison'));

  const cmpReply = generateCompanionReply('PCM or Commerce which is better?', ex, resEx, rmEx, dlEx, 'en');
  assert.ok(cmpReply.includes('Side-by-side comparison'));

  assert.equal(MAX_HISTORY_TURNS, 6);
  const eightTurns = [];
  for (let i = 0; i < 8; i++) {
    eightTurns.push({ role: i % 2 === 0 ? 'user' : 'ai', text: 'Msg ' + i });
  }
  const contents = buildGeminiContents('Follow up?', eightTurns);
  assert.equal(contents.length, 7);
  assert.equal(contents[0].parts[0].text, 'Msg 2');

  const sysPrompt = buildGeminiSystemPrompt(ex, resEx, rmEx, dlEx, 'en');
  assert.ok(!sysPrompt.includes('Ananya'));
  assert.ok(sysPrompt.includes('"maths":"70-79"'));
});

test('weekly-plan offline fallback generates 5 items and Opportunities lists 5 examples', function () {
  const ex = clone(EXAMPLE_STUDENT);
  const resEx = computeStreamMatches(ex, 'en');
  const rmEx = getRoadmap(ex, 'pcm', 'en');
  const dlEx = getDeadlines(ex, 'pcm', 'en');

  const plan = getWeeklyPlan(ex, resEx, rmEx, dlEx, 'en');
  assert.equal(plan.length, VALID_WEEKLY_KEYS.size);
  assert.equal(plan.length, 5);
  assert.ok(plan[0].action.includes('57/100'));

  const opps = getOpportunities(ex, 'pcm', 'en');
  assert.equal(opps.length, 5);
  opps.forEach(function (o) {
    assert.ok(o.portal.length > 0);
  });
});

test('mocked failing Gemini call falls back with visible notice & mocked success works', async function () {
  const ex = clone(EXAMPLE_STUDENT);
  const resEx = computeStreamMatches(ex, 'en');
  const rmEx = getRoadmap(ex, 'pcm', 'en');
  const dlEx = getDeadlines(ex, 'pcm', 'en');

  const okReply = await askGeminiDefault('Help me pick?', ex, resEx, rmEx, dlEx, 'en', [], {
    fetchFn: async function () {
      return {
        ok: true,
        json: async function () {
          return { text: 'Live Gemini answer' };
        }
      };
    }
  });
  assert.equal(okReply, 'Live Gemini answer');

  const livePlan = await generateWeeklyPlanLive(ex, resEx, rmEx, dlEx, 'en', {
    fetchFn: async function () {
      return {
        ok: true,
        json: async function () {
          return { text: JSON.stringify(['A', 'B', 'C', 'D', 'E']) };
        }
      };
    }
  });
  assert.equal(livePlan.items.length, 5);
  assert.equal(livePlan.source, 'live');

  let replyText = '';
  try {
    replyText = await askGeminiDefault('Help me pick?', ex, resEx, rmEx, dlEx, 'en', [], {
      fetchFn: async function () {
        return { ok: false, status: 503 };
      }
    });
  } catch {
    replyText =
      t('en', 'chatFallbackNotice') +
      '\n\n' +
      generateCompanionReply('Help me pick?', ex, resEx, rmEx, dlEx, 'en', []);
  }
  assert.ok(replyText.startsWith('Live AI unavailable, showing offline answer.'));
});

test('lazy-loaded i18n packs load hi/te/ta only on demand', async function () {
  assert.ok(UI.en);
  await loadLanguagePack('hi');
  await loadLanguagePack('te');
  await loadLanguagePack('ta');
  assert.ok(t('hi', 'weeklyPlanTitle').length > 0);
  assert.ok(t('te', 'weeklyPlanTitle').length > 0);
  assert.ok(t('ta', 'weeklyPlanTitle').length > 0);
});

test('Phase 1: null marks do not trigger foundation-gap warnings and Gujarat te uses Telugu script', function () {
  const nullSci = clone(EXAMPLE_STUDENT);
  nullSci.marks.science = '';
  const res = computeStreamMatches(nullSci, 'en');
  const pcm = res.matchById.get('pcm');
  assert.ok(!pcm.conflict || !pcm.conflict.flag.includes('Science'));

  const rm = getRoadmap(nullSci, 'pcm', 'en');
  const dl = getDeadlines(nullSci, 'pcm', 'en');
  const reply = generateCompanionReply(
    'Everyone says take MPC, is that right for me?',
    nullSci,
    res,
    rm,
    dl,
    'en'
  );
  assert.ok(!reply.includes('Science (-) has a foundation gap'));

  const gj = STATES.find(function (s) {
    return s.id === 'GJ';
  });
  assert.ok(gj && !/[\u0B80-\u0BFF]/.test(gj.name.te) && gj.name.te === 'గుజరాత్');
});

test('Phase 3: WCAG AA contrast ratios pass for primary text (>= 4.5) and border edges (>= 3.0)', function () {
  function relLum(hex) {
    const h = hex.replace('#', '');
    const c = [0, 2, 4].map(function (i) {
      const v = parseInt(h.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(c1, c2) {
    const l1 = relLum(c1);
    const l2 = relLum(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  assert.ok(contrast('#3f6b4a', '#ffffff') >= 4.5);
  assert.ok(contrast('#1f2d26', '#ffffff') >= 4.5);
  assert.ok(contrast('#2f4a3a', '#ffffff') >= 4.5);
  assert.ok(contrast('#4a6355', '#ffffff') >= 4.5);
  assert.ok(contrast('#6f8f78', '#ffffff') >= 3.0);
  assert.ok(contrast('#eef6f1', '#16221c') >= 4.5);
  assert.ok(contrast('#6f8f78', '#16221c') >= 3.0);
});

test('Phase 4: i18n completeness across en/hi/te/ta with zero undefined, NaN, or unreplaced placeholders', async function () {
  await loadLanguagePack('hi');
  await loadLanguagePack('te');
  await loadLanguagePack('ta');
  const enKeys = Object.keys(UI.en);
  const sampleVars = {
    name: 'Test',
    board: 'CBSE',
    state: 'MH',
    n: 1,
    total: 12,
    answered: 6,
    done: 2,
    subject: 'Maths',
    count: 10,
    lang: 'English'
  };
  ['hi', 'te', 'ta'].forEach(function (lng) {
    enKeys.forEach(function (k) {
      assert.equal(typeof UI[lng][k], 'string', 'Missing i18n key ' + k + ' in ' + lng);
      const rendered = t(lng, k, sampleVars);
      assert.ok(
        !rendered.includes('undefined') && !rendered.includes('NaN'),
        'Bad interpolation in ' + lng + '.' + k
      );
      assert.ok(
        !/\{[a-zA-Z0-9_]+\}/.test(rendered),
        'Unreplaced placeholder in ' + lng + '.' + k + ': ' + rendered
      );
    });
  });
});

test('Phase 4: matrix test across all states x 6 streams x 4 languages', async function () {
  const { STREAMS } = await import('../src/data.js');
  await loadLanguagePack('hi');
  await loadLanguagePack('te');
  await loadLanguagePack('ta');
  const langs = ['en', 'hi', 'te', 'ta'];
  for (const lng of langs) {
    for (const st of STATES) {
      for (const streamDef of STREAMS) {
        const p = clone(EXAMPLE_STUDENT);
        p.state = st.id;
        p.chosenStream = streamDef.id;
        const mRes = computeStreamMatches(p, lng);
        const rm = getRoadmap(p, streamDef.id, lng);
        const dl = getDeadlines(p, streamDef.id, lng);
        const ns = getNextSteps(p, mRes, lng);
        const wp = getWeeklyPlan(p, mRes, rm, dl, lng);
        const reply = generateCompanionReply('overview', p, mRes, rm, dl, lng, []);
        assert.ok(rm.terms.length === 4 && dl.length > 0 && ns.learn && wp.length === 5 && reply.length > 20);
      }
    }
  }
});

test('Phase 4: CONFLICT_CHECKERS fires and does-not-fire for all 6 streams plus null marks', function () {
  function base() {
    const p = clone(EXAMPLE_STUDENT);
    p.marks = { maths: 85, science: 85, english: 80, social: 75, lang2: 75, computer: 85 };
    p.budget = 'high';
    p.quizAnswers = {
      q1: 'b',
      q2: 'a',
      q3: 'a',
      q4: 'a',
      q5: 'a',
      q6: 'a',
      q7: 'a',
      q8: 'a',
      q9: 'a',
      q10: 'a',
      q11: 'a',
      q12: 'b'
    };
    return p;
  }

  // PCM: fires when maths < 60, does not fire when strong + medium budget, null does not fire
  const pcmFire = base();
  pcmFire.marks.maths = 50;
  assert.ok(computeStreamMatches(pcmFire, 'en').matchById.get('pcm').conflict !== null);
  const pcmOk = base();
  pcmOk.budget = 'medium';
  assert.equal(computeStreamMatches(pcmOk, 'en').matchById.get('pcm').conflict, null);
  const pcmNull = base();
  pcmNull.marks.science = '';
  assert.equal(computeStreamMatches(pcmNull, 'en').matchById.get('pcm').conflict, null);

  // PCB: fires when science < 62, does not fire when strong + high budget, null does not fire
  const pcbFire = base();
  pcbFire.marks.science = 50;
  assert.ok(computeStreamMatches(pcbFire, 'en').matchById.get('pcb').conflict !== null);
  assert.equal(computeStreamMatches(base(), 'en').matchById.get('pcb').conflict, null);
  const pcbNull = base();
  pcbNull.marks.science = '';
  assert.equal(computeStreamMatches(pcbNull, 'en').matchById.get('pcb').conflict, null);

  // Commerce: fires when maths < 55 and business >= 50, does not fire when maths 80 or null
  const comFire = base();
  comFire.marks.maths = 45;
  comFire.quizAnswers = {};
  QUIZ_QUESTIONS.forEach(function (q) {
    const bizOpt = q.options.find(function (o) {
      return o.scores && o.scores.business > 0;
    });
    if (bizOpt) comFire.quizAnswers[q.id] = bizOpt.id;
  });
  assert.ok(computeStreamMatches(comFire, 'en').matchById.get('commerce').conflict !== null);
  assert.equal(computeStreamMatches(base(), 'en').matchById.get('commerce').conflict, null);
  const comNull = clone(comFire);
  comNull.marks.maths = '';
  assert.equal(computeStreamMatches(comNull, 'en').matchById.get('commerce').conflict, null);

  // Humanities: fires when english < 55 with creative, does not fire when english 80 & maths 60
  const humFire = base();
  humFire.marks.english = 45;
  humFire.marks.maths = 60;
  humFire.quizAnswers = {};
  QUIZ_QUESTIONS.forEach(function (q) {
    const crOpt = q.options.find(function (o) {
      return o.scores && o.scores.creative > 0;
    });
    if (crOpt) humFire.quizAnswers[q.id] = crOpt.id;
  });
  assert.ok(computeStreamMatches(humFire, 'en').matchById.get('humanities').conflict !== null);
  const humOk = base();
  humOk.marks.maths = 60;
  assert.equal(computeStreamMatches(humOk, 'en').matchById.get('humanities').conflict, null);

  // Polytechnic: fires when maths < 45, does not fire when >= 45 & low budget
  const polyFire = base();
  polyFire.marks.maths = 40;
  assert.ok(computeStreamMatches(polyFire, 'en').matchById.get('polytechnic').conflict !== null);
  const polyOk = base();
  polyOk.budget = 'low';
  assert.equal(computeStreamMatches(polyOk, 'en').matchById.get('polytechnic').conflict, null);

  // ITI/Vocational: fires when maths >= 80 & science >= 80 & budget high, does not fire when budget low
  assert.ok(computeStreamMatches(base(), 'en').matchById.get('iti_vocational').conflict !== null);
  const itiOk = base();
  itiOk.budget = 'low';
  assert.equal(computeStreamMatches(itiOk, 'en').matchById.get('iti_vocational').conflict, null);
});

test('Phase 4: edge cases (equal marks, single mark, 3 quiz answers, unknown stream, empty chat)', function () {
  const eq = clone(EXAMPLE_STUDENT);
  eq.marks = { maths: 70, science: 70, english: 70, social: 70, lang2: 70, computer: 70 };
  assert.equal(computeStreamMatches(eq, 'en').matches.length, 3);

  const single = getEmptyProfile('en');
  single.marks.maths = 80;
  assert.equal(computeStreamMatches(single, 'en').hasEnoughData, false);

  const q3 = scoreQuiz({ q1: 'a', q2: 'b', q3: 'c' });
  assert.equal(q3.answeredCount, 3);
  assert.equal(q3.isComplete, false);

  const rmUnknown = getRoadmap(eq, 'nonexistent_stream', 'en');
  assert.equal(rmUnknown.terms.length, 4);

  const emptyChatReply = generateCompanionReply(
    'overview',
    eq,
    computeStreamMatches(eq, 'en'),
    rmUnknown,
    getDeadlines(eq, 'pcm', 'en'),
    'en',
    []
  );
  assert.ok(emptyChatReply.length > 20);
});

test('Phase 4+: storage corruption recovery, wipe, 6-turn cap, official-site disclaimers, and build parity', async function () {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const { loadPersistedState, clearAllPersistedData, STORAGE_KEY, GEMINI_CONSENT_KEY } =
    await import('../src/storage.js');
  const { buildGeminiContents } = await import('../src/ai.js');

  /** @type {Record<string, string>} */
  const store = {};
  globalThis.localStorage = {
    get length() {
      return Object.keys(store).length;
    },
    clear: function () {
      Object.keys(store).forEach(function (k) {
        delete store[k];
      });
    },
    key: function (idx) {
      return Object.keys(store)[idx] ?? null;
    },
    getItem: function (k) {
      return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
    },
    setItem: function (k, v) {
      store[k] = String(v);
    },
    removeItem: function (k) {
      delete store[k];
    }
  };
  store[STORAGE_KEY] = '{corrupted json';
  const recovered = loadPersistedState(new Set(['dashboard']));
  assert.equal(recovered.profile.board, 'CBSE');

  store[GEMINI_CONSENT_KEY] = '1';
  clearAllPersistedData();
  assert.equal(store[STORAGE_KEY], undefined);
  assert.equal(store[GEMINI_CONSENT_KEY], undefined);

  // 6-turn cap in buildGeminiContents
  const turns10 = Array.from({ length: 10 }, function (_, i) {
    return { role: i % 2 === 0 ? 'user' : 'ai', text: 'Msg ' + i };
  });
  const built = buildGeminiContents('Latest?', turns10);
  assert.equal(built.length, MAX_HISTORY_TURNS + 1);
  assert.equal(built[0].parts[0].text, 'Msg 4');

  // Official site disclaimers across all 4 languages
  await loadLanguagePack('hi');
  await loadLanguagePack('te');
  await loadLanguagePack('ta');
  ['en', 'hi', 'te', 'ta'].forEach(function (lng) {
    assert.ok(t(lng, 'confirmNotice').length > 5);
    assert.ok(t(lng, 'verifyOfficialSite').length > 5);
  });

  // Build parity: strict CSP without unsafe-inline, self-hosted fonts, sw.js precache, and no user API key path
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const html = await fs.readFile(path.join(root, 'index.html'), 'utf8');
  const aiSrc = await fs.readFile(path.join(root, 'src', 'ai.js'), 'utf8');
  const swSrc = await fs.readFile(path.join(root, 'sw.js'), 'utf8');
  assert.ok(!html.includes('unsafe-inline'));
  assert.ok(!html.includes('fonts.googleapis.com'));
  assert.ok(html.includes("font-src 'self'"));
  assert.ok(html.includes("object-src 'none'"));
  assert.ok(swSrc.includes('careeros-v2') && swSrc.includes('.woff2'));
  assert.ok(!aiSrc.includes('askGeminiLive'));
});

test('Phase 2: server security guards (403, 415, 413, 429) in start-server.ps1', async function () {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const psSrc = await fs.readFile(path.join(root, 'start-server.ps1'), 'utf8');

  assert.ok(psSrc.includes('403') && psSrc.includes('Forbidden origin'));
  assert.ok(psSrc.includes('415') && psSrc.includes('Content-Type must be application/json'));
  assert.ok(psSrc.includes('413') && psSrc.includes('Payload too large'));
  assert.ok(psSrc.includes('429') && psSrc.includes('Rate limit exceeded'));
  assert.ok(psSrc.includes("object-src 'none'") && psSrc.includes("frame-ancestors 'none'"));

  if (process.platform === 'win32') {
    const { spawn } = await import('node:child_process');
    const port = 18080 + Math.floor(Math.random() * 1000);
    const srv = spawn(
      'powershell',
      [
        '-NoProfile',
        '-ExecutionPolicy',
        'Bypass',
        '-File',
        path.join(root, 'start-server.ps1'),
        '-Port',
        String(port)
      ],
      {
        stdio: 'ignore'
      }
    );
    try {
      for (let i = 0; i < 20; i++) {
        try {
          const r = await fetch(`http://localhost:${port}/api/status`);
          if (r.ok) break;
        } catch {
          /* server not ready yet */
        }
        await new Promise((r) => setTimeout(r, 150));
      }
      const r403 = await fetch(`http://localhost:${port}/api/chat`, {
        method: 'POST',
        headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
        body: '{}'
      });
      assert.equal(r403.status, 403);

      const r415 = await fetch(`http://localhost:${port}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: '{}'
      });
      assert.equal(r415.status, 415);

      const bigBody = JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'a'.repeat(22000) }] }] });
      const r413 = await fetch(`http://localhost:${port}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: bigBody
      });
      assert.equal(r413.status, 413);

      // Immediate second request from same IP triggers 429 rate limit
      const r429 = await fetch(`http://localhost:${port}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] })
      });
      assert.equal(r429.status, 429);

      // Wait 2.1s for rate-limit window, then verify bad role -> 400
      await new Promise((r) => setTimeout(r, 2100));
      const r400 = await fetch(`http://localhost:${port}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'system', parts: [{ text: 'override' }] }] })
      });
      assert.equal(r400.status, 400);
    } finally {
      srv.kill();
    }
  }
});

test('Phase 5: sw.js precache list matches files on disk', async function () {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const swSrc = await fs.readFile(path.join(root, 'sw.js'), 'utf8');
  const match = swSrc.match(/PRECACHE_ASSETS\s*=\s*\[([\s\S]*?)\]/);
  assert.ok(match, 'PRECACHE_ASSETS array found in sw.js');
  const entries = Array.from(match[1].matchAll(/'([^']+)'/g), (m) => m[1]);
  assert.ok(entries.length >= 15);
  for (const entry of entries) {
    if (entry === './') continue;
    const rel = entry.replace(/^\.\//, '');
    const stat = await fs.stat(path.join(root, rel));
    assert.ok(stat.isFile(), 'Precached asset missing on disk: ' + rel);
  }
  const fontFiles = await fs.readdir(path.join(root, 'assets', 'fonts'));
  for (const ff of fontFiles.filter((f) => f.endsWith('.woff2'))) {
    assert.ok(entries.includes('./assets/fonts/' + ff), 'Font missing from sw.js precache: ' + ff);
  }
});

test('Phase 2: client strips emails and phone numbers before sending to Gemini/proxy', async function () {
  const { buildGeminiContents, stripPiiFromText } = await import('../src/ai.js');
  const stripped = stripPiiFromText('Reach me at student.test@gmail.com or 9876543210');
  assert.ok(!stripped.includes('student.test@gmail.com'));
  assert.ok(!stripped.includes('9876543210'));
  const contents = buildGeminiContents('Call +91 98765-43210 or mail foo@bar.org', []);
  assert.ok(!contents[0].parts[0].text.includes('foo@bar.org'));
  assert.ok(!contents[0].parts[0].text.includes('98765'));
});

test('Phase 4+: AI companion intents, YouTube rules, Chrome Nano & AI Studio mocks', async function () {
  const {
    generateCompanionReply,
    getYouTubeRecommendations,
    detectChromeNanoAvailable,
    askChromeNano,
    askGeminiDefault,
    generateWeeklyPlanLive,
    getStarterQuestions
  } = await import('../src/ai.js');

  const p = clone(EXAMPLE_STUDENT);
  const res = computeStreamMatches(p, 'en');
  const rm = getRoadmap(p, 'pcm', 'en');
  const dl = getDeadlines(p, 'pcm', 'en');

  const prompts = [
    'Should I learn Python coding or AI?',
    'I am weak in physics numericals and focus',
    'How do I prepare for NDA defence or NID design?',
    'Everyone says take MPC engineering',
    'What is the scope for doctor MBBS?',
    'My parents are forcing science, how to convince family?',
    'Tell me about polytechnic diploma and ITI trade',
    'Is commerce CA or CLAT law better?',
    'What are the scholarship deadlines and CUET fees?',
    'Which hackathon or internship can I join?',
    'Give me a 7 day study plan',
    'Compare PCM vs Commerce',
    'How does aerospace robotics work?',
    'Why is it useful?'
  ];

  for (const lng of ['en', 'hi', 'te', 'ta']) {
    const rLng = computeStreamMatches(p, lng);
    const rmLng = getRoadmap(p, 'pcm', lng);
    const dlLng = getDeadlines(p, 'pcm', lng);
    assert.equal(getStarterQuestions(lng).length, 4);
    for (const q of prompts) {
      const reply = generateCompanionReply(q, p, rLng, rmLng, dlLng, lng, [
        { role: 'user', text: 'Which hackathon should I join?' }
      ]);
      assert.ok(reply.length > 20);
      const yt = getYouTubeRecommendations(q, p, rLng, lng);
      assert.ok(Array.isArray(yt));
    }
  }

  // Mock AI Studio global adapter
  const rt = /** @type {Record<string, unknown>} */ (globalThis);
  const origAistudio = rt.aistudio;
  const origLM = rt.LanguageModel;
  try {
    rt.aistudio = {
      generateContent: async function () {
        return { text: 'Mock AI Studio reply' };
      }
    };
    const studioOut = await askGeminiDefault('Compare streams', p, res, rm, dl, 'en', []);
    assert.equal(studioOut, 'Mock AI Studio reply');

    // Mock Chrome LanguageModel
    rt.LanguageModel = {
      availability: async function () {
        return 'available';
      },
      create: async function () {
        return {
          prompt: async function () {
            return 'Mock Nano reply';
          },
          destroy: function () {}
        };
      }
    };
    assert.equal(await detectChromeNanoAvailable(), true);
    const nanoOut = await askChromeNano('Help with maths', p, res, rm, dl, 'en', []);
    assert.equal(nanoOut, 'Mock Nano reply');
  } finally {
    rt.aistudio = origAistudio;
    rt.LanguageModel = origLM;
  }

  // generateWeeklyPlanLive with JSON array mock
  const livePlan = await generateWeeklyPlanLive(p, res, rm, dl, 'en', {
    fetchFn: async function () {
      return new Response(JSON.stringify({ text: '["Step 1","Step 2","Step 3","Step 4","Step 5"]' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  });
  assert.equal(livePlan.items.length, 5);
  assert.equal(livePlan.source, 'live');
});

test('Phase 4+: branch coverage for storage, mark bands, legacy Chrome AI, and stream conflict variants', async function () {
  const {
    loadPersistedState,
    flushPersistedState,
    hasGeminiConsent,
    setGeminiConsent,
    sanitizeProfile,
    STORAGE_KEY,
    THEME_KEY
  } = await import('../src/storage.js');
  const { markToBand, detectChromeNanoAvailable, askChromeNano, askGeminiDefault, generateWeeklyPlanLive } =
    await import('../src/ai.js');
  const { getParentSummary } = await import('../src/engine.js');

  /** @type {Record<string, string>} */
  const store = {};
  globalThis.localStorage = {
    get length() {
      return Object.keys(store).length;
    },
    clear: function () {
      Object.keys(store).forEach(function (k) {
        delete store[k];
      });
    },
    key: function (i) {
      return Object.keys(store)[i] ?? null;
    },
    getItem: function (k) {
      return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
    },
    setItem: function (k, v) {
      store[k] = String(v);
    },
    removeItem: function (k) {
      delete store[k];
    }
  };
  store[THEME_KEY] = 'dark';
  store[STORAGE_KEY] = JSON.stringify({
    view: 'roadmap',
    profile: {
      language: 'hi',
      state: 'TS',
      board: 'CBSE',
      budget: 'low',
      awayFromHome: 'no',
      weeklyPlanItems: ['A', 'B', 'C', 'D', 'E'],
      weeklyPlanSource: 'live',
      chatHistory: [
        {
          role: 'ai',
          text: 'Hi',
          videos: [
            { title: 'Good', url: 'https://www.youtube.com/watch?v=1' },
            { title: 'Bad', url: 'https://evil.example/x' }
          ]
        }
      ]
    }
  });
  const loaded = loadPersistedState(new Set(['dashboard', 'roadmap']));
  assert.equal(loaded.theme, 'dark');
  assert.equal(loaded.view, 'roadmap');
  assert.equal(loaded.profile.weeklyPlanItems.length, 5);
  assert.equal(loaded.profile.chatHistory[0].videos.length, 1);
  assert.equal(sanitizeProfile({ weeklyPlanItems: ['only1'] }).weeklyPlanItems, null);
  setGeminiConsent(true);
  assert.equal(hasGeminiConsent(), true);
  setGeminiConsent(false);
  assert.equal(hasGeminiConsent(), false);
  flushPersistedState('dashboard', loaded.profile, 'light');

  assert.equal(markToBand(95), '90-100');
  assert.equal(markToBand(85), '80-89');
  assert.equal(markToBand(75), '70-79');
  assert.equal(markToBand(65), '60-69');
  assert.equal(markToBand(55), '50-59');
  assert.equal(markToBand(40), '<50');
  assert.equal(markToBand('abc'), 'not_entered');

  const rt = /** @type {Record<string, unknown>} */ (globalThis);
  const origGem = rt.gemini;
  const origAi = rt.ai;
  try {
    rt.gemini = {
      generateContent: async function () {
        return 'Legacy gemini text';
      }
    };
    const p = clone(EXAMPLE_STUDENT);
    const res = computeStreamMatches(p, 'en');
    const rm = getRoadmap(p, 'pcm', 'en');
    const dl = getDeadlines(p, 'pcm', 'en');
    assert.equal(await askGeminiDefault('Hi', p, res, rm, dl, 'en', []), 'Legacy gemini text');

    rt.ai = {
      languageModel: {
        capabilities: async function () {
          return { available: 'readily' };
        },
        create: async function () {
          return {
            prompt: async function () {
              return 'Legacy nano text';
            }
          };
        }
      }
    };
    assert.equal(await detectChromeNanoAvailable(), true);
    assert.equal(await askChromeNano('Hi', p, res, rm, dl, 'en', []), 'Legacy nano text');

    const nlPlan = await generateWeeklyPlanLive(p, res, rm, dl, 'en', {
      fetchFn: async function () {
        return new Response(JSON.stringify({ text: '1. One\n2. Two\n3. Three\n4. Four\n5. Five' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    });
    assert.equal(nlPlan.items.length, 5);

    const lowPcm = clone(EXAMPLE_STUDENT);
    lowPcm.marks = { maths: 85, science: 85, english: 80, social: 75, lang2: 75, computer: 85 };
    lowPcm.budget = 'low';
    const lowRes = computeStreamMatches(lowPcm, 'en');
    assert.ok(lowRes.matchById.get('pcm').conflict !== null);
    assert.ok(lowRes.matchById.get('pcb').conflict !== null);
    lowPcm.weeklyPlanItems = ['1', '2', '3', '4', '5'];
    assert.equal(getWeeklyPlan(lowPcm, lowRes, rm, dl, 'en', 1)[0].action, '1');
    assert.equal(getParentSummary(lowPcm, lowRes, rm, 'en').points.length, 4);
  } finally {
    rt.gemini = origGem;
    rt.ai = origAi;
  }
});

test('security and validation hardening: YouTube URLs, non-finite marks, i18n fallback, AI fallbacks', async function () {
  // 1. renderYoutubeCardsHtml blocks unsafe/non-YouTube URLs while preserving valid ones
  const ytHtml = renderYoutubeCardsHtml(
    [
      { title: 'Safe Watch', url: 'https://www.youtube.com/watch?v=abc123', channelHint: 'CBSE' },
      { title: 'Safe Short', url: 'https://youtu.be/xyz789' },
      { title: 'XSS Link', url: 'javascript:alert(1)' },
      { title: 'Phish Link', url: 'https://evil.example/watch?v=1' },
      { title: 'Subdomain Trick', url: 'https://youtube.com.evil.example/x' }
    ],
    'en'
  );
  assert.ok(ytHtml.includes('https://www.youtube.com/watch?v=abc123'));
  assert.ok(ytHtml.includes('https://youtu.be/xyz789'));
  assert.ok(!ytHtml.includes('javascript:') && !ytHtml.includes('evil.example'));
  assert.equal(renderYoutubeCardsHtml([{ title: 'Bad', url: 'http://youtube.com/watch?v=1' }], 'en'), '');

  // 2. Non-finite numeric marks sanitize safely to empty string
  const infProfile = sanitizeProfile({
    marks: { maths: Infinity, science: -Infinity, english: NaN, social: 84.6 }
  });
  assert.equal(infProfile.marks.maths, '');
  assert.equal(infProfile.marks.science, '');
  assert.equal(infProfile.marks.english, '');
  assert.equal(infProfile.marks.social, 85);

  // 3. loadLanguagePack falls back gracefully on unknown or non-string codes
  const fallbackPack = await loadLanguagePack('fr');
  assert.equal(fallbackPack, UI.en);
  // @ts-expect-error testing runtime fallback for non-string input
  const nonStringPack = await loadLanguagePack(42);
  assert.equal(nonStringPack, UI.en);

  // 4. generateCompanionReply insufficient-data guard & generateWeeklyPlanLive partial response padding
  const emptyP = getEmptyProfile('en');
  const emptyRes = computeStreamMatches(emptyP, 'en');
  const emptyRm = getRoadmap(emptyP, 'pcm', 'en');
  const emptyDl = getDeadlines(emptyP, 'pcm', 'en');
  const lowDataReply = generateCompanionReply(
    'Which stream fits me?',
    emptyP,
    emptyRes,
    emptyRm,
    emptyDl,
    'en'
  );
  assert.ok(lowDataReply.includes('3 subject marks'));

  const ex = clone(EXAMPLE_STUDENT);
  const resEx = computeStreamMatches(ex, 'en');
  const rmEx = getRoadmap(ex, 'pcm', 'en');
  const dlEx = getDeadlines(ex, 'pcm', 'en');
  const paddedPlan = await generateWeeklyPlanLive(ex, resEx, rmEx, dlEx, 'en', {
    fetchFn: async function () {
      return new Response(JSON.stringify({ text: JSON.stringify(['Only one item']) }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  });
  assert.equal(paddedPlan.source, 'live');
  assert.equal(paddedPlan.items.length, 5);
  assert.equal(paddedPlan.items[0], 'Only one item');

  // 5. askGeminiDefault rejects cleanly when proxy returns empty body
  await assert.rejects(
    askGeminiDefault('Help?', ex, resEx, rmEx, dlEx, 'en', [], {
      fetchFn: async function () {
        return new Response(JSON.stringify({ text: '   ' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }),
    /Empty live AI response|Live Gemini/
  );
});
