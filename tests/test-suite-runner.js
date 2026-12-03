import { UI, loadLanguagePack } from '../src/i18n/index.js';
import { EXAMPLE_STUDENT, getEmptyProfile } from '../src/data.js';
import {
  computeStreamMatches,
  getRoadmap,
  getDeadlines,
  getOpportunities,
  getNextSteps,
  getWeeklyPlan,
  getParentSummary
} from '../src/engine.js';
import {
  buildGeminiContents,
  generateCompanionReply,
  getYouTubeRecommendations,
  askGeminiDefault,
  generateWeeklyPlanLive
} from '../src/ai.js';
import { init } from '../src/app.js';

async function waitTicks(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms || 35); });
}

window.addEventListener('load', async function () {
  const logs = [];
  let failures = 0;

  function assert(cond, msg) {
    if (!cond) {
      failures++;
      logs.push('FAIL: ' + msg);
    } else {
      logs.push('PASS: ' + msg);
    }
  }

  try {
    await init();
    await waitTicks(40);

    // 0. Verify lazy i18n loading (only en loaded upfront)
    assert(Object.keys(UI).join(',') === 'en', 'Only English pack loaded upfront; hi/te/ta lazy-loaded on demand');

    // 1. Pre-filled Example Profile & Quiz Scoring
    const ex = JSON.parse(JSON.stringify(EXAMPLE_STUDENT));
    const resEx = computeStreamMatches(ex, 'en');
    assert(resEx.hasEnoughData === true, 'Example student has enough data');
    assert(resEx.quiz.answeredCount === 12 && resEx.quiz.isComplete, 'Quiz scores 12/12 answers');
    assert(resEx.matches.length === 3, 'Top 3 stream matches returned');
    assert(resEx.matches.every(function (m) { return m.whyThis && m.whyThis.length > 15; }), 'Every match has non-empty Why this line');

    // 2. Conflict detection & Live update re-ranking
    const pcmEx = resEx.matchById.get('pcm');
    assert(pcmEx && pcmEx.conflict && pcmEx.conflict.flag.includes('57'), 'Conflict detected for Science 57 in PCM');

    const boosted = JSON.parse(JSON.stringify(ex));
    boosted.marks.science = 90;
    boosted.marks.maths = 92;
    const resBoosted = computeStreamMatches(boosted, 'en');
    assert(resBoosted.matches[0].id === 'pcm', 'Live update moves PCM to #1 when Maths=92, Science=90');
    assert(resBoosted.matches[0].conflict === null, 'PCM conflict clears when Maths & Science are strong');

    // 3. Vocational / Polytechnic / ITI matching
    const handsOnStudent = JSON.parse(JSON.stringify(ex));
    handsOnStudent.budget = 'low';
    handsOnStudent.awayFromHome = 'no';
    handsOnStudent.marks.maths = 52;
    handsOnStudent.marks.science = 50;
    const resVoc = computeStreamMatches(handsOnStudent, 'en');
    assert(resVoc.matches.some(function (m) { return m.id === 'polytechnic' || m.id === 'iti_vocational'; }), 'Polytechnic/ITI appears in Top 3 for hands-on low-budget profile');

    // 4. Out-of-range & non-numeric marks clamping
    const weirdMarks = JSON.parse(JSON.stringify(ex));
    weirdMarks.marks.maths = 150;
    weirdMarks.marks.science = -10;
    weirdMarks.marks.english = 'abc';
    const resWeird = computeStreamMatches(weirdMarks, 'en');
    assert(resWeird.marks.maths === 100 && resWeird.marks.science === 0 && resWeird.marks.english === null, 'Out-of-range marks clamped to [0,100] and invalid ignored');

    // 5. Roadmap & state filtering
    const rmTS = getRoadmap(ex, 'pcm', 'en');
    assert(rmTS.terms.length === 4 && rmTS.totalSteps >= 8, 'Roadmap has 4 terms and step count');
    assert(rmTS.exams.some(function (e) { return e.includes('TG EAPCET'); }), 'Telangana exam TG EAPCET injected');
    assert(rmTS.backup && rmTS.backup.length > 10, 'Backup route present');

    const mhStudent = JSON.parse(JSON.stringify(ex));
    mhStudent.state = 'MH';
    const rmMH = getRoadmap(mhStudent, 'pcm', 'en');
    assert(rmMH.exams.some(function (e) { return e.includes('MHT-CET'); }), 'Maharashtra exam MHT-CET injected');

    // 6. Deadlines, Scholarships, Hackathons & Internships + Opportunities
    const dls = getDeadlines(mhStudent, 'pcm', 'en');
    assert(dls.length >= 6, 'Deadlines filtered for Maharashtra + PCM');
    assert(dls.some(function (d) { return d.type === 'scholarship' && d.title.includes('MahaDBT'); }), 'MahaDBT scholarship shown for MH moderate budget');
    assert(dls.some(function (d) { return d.type === 'hackathon'; }) && dls.some(function (d) { return d.type === 'internship'; }), 'Deadlines include hackathons and internships');
    const opps = getOpportunities(ex, 'pcm', 'en');
    assert(opps.length === 5, 'Opportunities returns 5 Class 10 example opportunities');

    // 7. Multilingual Companion, Conversation Memory (last 6 msgs) & Mocked Gemini Calls
    for (const lng of ['en', 'hi', 'te', 'ta']) {
      await loadLanguagePack(lng);
      const mRes = computeStreamMatches(ex, lng);
      const rMap = getRoadmap(ex, 'pcm', lng);
      const dList = getDeadlines(ex, 'pcm', lng);
      const replyMpc = generateCompanionReply('Everyone says take MPC, is that right for me?', ex, mRes, rMap, dList, lng);
      assert(replyMpc && replyMpc.length > 40, 'Companion MPC reply works in ' + lng);
      const replyPlan = generateCompanionReply('Give me a weekly plan', ex, mRes, rMap, dList, lng);
      assert(replyPlan && replyPlan.length > 40, 'Companion weekly plan works in ' + lng);
      const wp = getWeeklyPlan(ex, mRes, rMap, dList, lng);
      assert(wp && wp.length === 5, 'Proactive This week\'s plan has 5 action items in ' + lng);
    }

    const memHist = [
      { role: 'user', text: 'Which hackathons & internships match my profile?' },
      { role: 'ai', text: 'ATL Marathon and High-School Internships.' }
    ];
    const contentsArr = buildGeminiContents('How do I start?', memHist);
    assert(contentsArr.length === 3 && contentsArr[1].role === 'model', 'buildGeminiContents includes multi-turn memory');
    const memReply = generateCompanionReply('How do I start?', ex, resEx, rmTS, dls, 'en', memHist);
    assert(memReply.includes('Follow-up connected') && memReply.includes('ATL Marathon'), 'Offline companion remembers prior hackathon/internship turn');

    const customReply = generateCompanionReply('How do I learn robotics?', ex, resEx, rmTS, dls, 'en');
    assert(customReply.toLowerCase().includes('robotics'), 'Custom topic Q&A handles robotics question');
    const ytCustom = getYouTubeRecommendations('How do I learn robotics?', ex, resEx, 'hi');
    assert(ytCustom.length >= 1 && ytCustom[0].url.includes('https://www.youtube.com/results') && ytCustom[0].url.includes('Hindi'), 'YouTube referral generates Hindi YouTube search URL');

    // Mocked Gemini success & live weekly plan
    const liveMockReply = await askGeminiDefault('Test question', ex, resEx, rmTS, dls, 'en', memHist, {
      fetchFn: async function () {
        return { ok: true, json: async function () { return { text: 'Live AI tailored response' }; } };
      }
    });
    assert(liveMockReply === 'Live AI tailored response', 'Mocked Gemini live call returns expected text');

    const liveMockPlan = await generateWeeklyPlanLive(ex, resEx, rmTS, dls, 'en', {
      fetchFn: async function () {
        return { ok: true, json: async function () { return { text: JSON.stringify(['1', '2', '3', '4', '5']) }; } };
      }
    });
    assert(liveMockPlan.items.length === 5 && liveMockPlan.source === 'live', 'Mocked Gemini live weekly plan returns 5 items');

    // 8. Light Next Steps, Parent Summary & Empty profile
    const ns = getNextSteps(ex, resEx, 'en');
    assert(ns.learn && ns.build && ns.identity && ns.intern, 'All 4 Next Steps cards generated');
    const ps = getParentSummary(ex, resEx, rmTS, 'en');
    assert(ps.points.length === 4, 'Parent Summary has 4 talking points');
    const resEmpty = computeStreamMatches(getEmptyProfile('en'), 'en');
    assert(resEmpty.hasEnoughData === false && resEmpty.matches.length === 0, 'Empty profile handled gracefully');

    // 9. Landing page opens initially with Get started & Watch the demo, then app tabs work cleanly
    assert(document.body.classList.contains('is-landing'), 'App opens on Get Started & Demo landing page');
    assert(document.getElementById('landingStartBtn') !== null && document.getElementById('landingDemoBtn') !== null, 'Landing page shows Get started and Watch the demo buttons');
    document.getElementById('landingDemoBtn').click();
    assert(!document.body.classList.contains('is-landing'), 'Clicking Watch the demo enters main CareerOS app');

    const navIds = ['dashboard', 'profile', 'quiz', 'roadmap', 'deadlines', 'chat', 'parent'];
    assert(document.querySelector('[data-nav="matches"]') === null, 'Quiz & Matches combined into Matches bottom tab');
    assert(document.querySelector('[data-nav="opportunities"]') === null, 'Deadlines & Opportunities combined into Opportunities bottom tab');
    for (const nid of navIds) {
      const btn = document.querySelector('[data-nav="' + nid + '"]');
      assert(!!btn, 'Nav button exists for ' + nid);
      if (btn) {
        btn.click();
        const currentBtn = document.querySelector('[data-nav="' + nid + '"]');
        assert(currentBtn && currentBtn.getAttribute('aria-current') === 'page', 'aria-current="page" set on active ' + nid + ' tab');
        const h1 = document.querySelector('#mainContent h1');
        assert(document.activeElement === h1, 'Focus moves to h1 after navigating to ' + nid);
        const inlineStyled = document.querySelectorAll('#mainContent [style]');
        assert(inlineStyled.length === 0, 'Zero inline style="" attributes in ' + nid);
        const content = document.getElementById('mainContent').innerHTML;
        assert(content.length > 900, 'Rendered content for ' + nid + ' (' + content.length + ' chars)');
      }
    }
    document.querySelector('[data-nav="deadlines"]').click();
    const doOppsTab = document.querySelector('[data-do-tab="opportunities"]');
    assert(!!doOppsTab, 'Opportunities sub-tab exists inside Opportunities/Deadlines');
    if (doOppsTab) {
      doOppsTab.click();
      assert(document.querySelectorAll('#mainContent .opportunity-card').length === 5, 'Opportunities sub-tab renders 5 Class 10 opportunities');
      document.querySelector('[data-do-tab="deadlines"]').click();
    }
    document.querySelector('[data-nav="quiz"]').click();
    const qmMatchesTab = document.querySelector('[data-qm-tab="matches"]');
    assert(!!qmMatchesTab, 'Matches sub-tab exists inside Quiz & Matches');
    if (qmMatchesTab) {
      qmMatchesTab.click();
      assert(document.querySelectorAll('[data-choose-stream]').length === 3, 'Matches sub-tab renders Top 3 streams inside Quiz & Matches');
      document.querySelector('[data-qm-tab="quiz"]').click();
    }

    // Quiz radiogroup & arrow-key navigation
    document.querySelector('[data-nav="quiz"]').click();
    assert(document.querySelector('#quizProgressTrack[role="progressbar"]') !== null, 'Quiz progress bar has role="progressbar"');
    assert(document.querySelectorAll('.trait-bar[role="progressbar"]').length === 5, 'All 5 trait bars have role="progressbar"');
    const firstRadio = document.querySelector('[role="radiogroup"] [role="radio"]');
    const secondRadio = document.querySelectorAll('[role="radiogroup"] [role="radio"]')[1];
    firstRadio.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    assert(secondRadio.getAttribute('aria-checked') === 'true', 'Quiz radiogroup supports ArrowDown keyboard navigation');

    // Dashboard This week's plan & live slider
    document.querySelector('[data-nav="dashboard"]').click();
    assert(document.querySelectorAll('#weeklyPlanCard [data-wp-step]').length === 5, 'This week\'s plan has 5 saved checkboxes');
    const liveSci = document.getElementById('liveSciSlider');
    liveSci.value = '90';
    liveSci.dispatchEvent(new Event('input', { bubbles: true }));
    assert(document.getElementById('liveSciVal').textContent === '90', 'Live slider updated readout to 90');

    // Chat consent notice & failing live Gemini fallback notice in real UI
    document.querySelector('[data-nav="chat"]').click();
    await waitTicks(80);
    assert(document.getElementById('chatBox').getAttribute('role') === 'log' && document.getElementById('chatBox').getAttribute('aria-live') === 'polite', 'ChatBox has role="log" and aria-live="polite"');
    assert(document.getElementById('geminiKeyInput') === null, 'Key-entry panel removed from Chat view');
    assert(document.getElementById('chatInput').getAttribute('maxlength') === '500', 'Chat input capped at 500 characters');
    const starterBtn = document.querySelector('[data-starter]');
    if (starterBtn) {
      starterBtn.click();
      const consentBox = document.getElementById('geminiConsentBox');
      assert(consentBox !== null, 'Consent notice appears before first Live Gemini chat message');
      const allowBtn = document.getElementById('consentAllowBtn');
      if (allowBtn) {
        const origFetch = window.fetch;
        const origLM = window.LanguageModel;
        window.fetch = async function () { return { ok: false, status: 503 }; };
        try { window.LanguageModel = undefined; } catch (e) { /* ignore read-only */ }
        allowBtn.click();
        for (let t = 0; t < 20; t++) {
          await waitTicks(40);
          if (!document.querySelector('#chatBox .chat-thinking')) break;
        }
        window.fetch = origFetch;
        try { window.LanguageModel = origLM; } catch (e) { /* ignore read-only */ }
        const chatText = document.getElementById('chatBox').textContent;
        assert(chatText.includes('Live AI unavailable, showing offline answer'), 'Failing Gemini call displays visible offline fallback notice');
      }
    }

    // Language switch updates html[lang] asynchronously via lazy dynamic import
    const langSel = document.getElementById('langSelect');
    langSel.value = 'hi';
    langSel.dispatchEvent(new Event('change'));
    await waitTicks(60);
    assert(document.documentElement.lang === 'hi', 'document.documentElement.lang updated to hi');
    assert(document.getElementById('brandSub').textContent.includes('कक्षा 10'), 'UI switched to Hindi');

    // Theme toggle & Delete my data
    const beforeTheme = document.documentElement.getAttribute('data-theme');
    document.getElementById('themeToggleBtn').click();
    assert(document.documentElement.getAttribute('data-theme') !== beforeTheme, 'Theme toggled cleanly');

    const origConfirm = window.confirm;
    window.confirm = function () { return true; };
    localStorage.setItem('careeros_gemini_consent_v1', '1');
    document.getElementById('deleteDataBtn').click();
    window.confirm = origConfirm;
    assert(localStorage.getItem('careeros_gemini_consent_v1') === null, 'Delete my data wiped Gemini consent flag');
    assert(document.getElementById('statusBanner').classList.contains('empty'), 'Delete my data switched to graceful empty state');
    document.getElementById('loadExampleFooterBtn').click();
    assert(!document.getElementById('statusBanner').classList.contains('empty'), 'Load Example restored example student');
  } catch (err) {
    failures++;
    logs.push('EXCEPTION: ' + (err && err.stack ? err.stack : err));
  }

  document.getElementById('results').textContent =
    'SUMMARY: ' + (failures === 0 ? 'ALL PASSED' : failures + ' FAILED') + '\n' + logs.join('\n');
});
