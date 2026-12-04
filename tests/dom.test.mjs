import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function flushMicrotasks(ms) {
  await new Promise(function (resolve) {
    setTimeout(resolve, ms || 30);
  });
}

test('DOM integration: language sets html[lang], navigation moves focus to h1, quiz arrow keys, consent + fallback', async function () {
  const html = await fs.readFile(path.join(ROOT, 'index.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'http://localhost:8080/' });

  // Polyfill browser globals cleanly for ES module execution inside jsdom
  const win = dom.window;
  globalThis.window = win;
  globalThis.document = win.document;
  globalThis.localStorage = win.localStorage;
  globalThis.HTMLElement = win.HTMLElement;
  globalThis.Event = win.Event;
  globalThis.KeyboardEvent = win.KeyboardEvent;
  win.scrollTo = function () {};
  win.HTMLElement.prototype.focus = function () {
    Object.defineProperty(win.document, 'activeElement', { configurable: true, value: this });
  };
  globalThis.fetch = async function () {
    return new Response(null, { status: 503 });
  };

  const { init } = await import('../src/app.js');
  await init();
  await flushMicrotasks(20);

  // 1. Changing language selector sets document.documentElement.lang
  const langSelect = win.document.getElementById('langSelect');
  langSelect.value = 'te';
  langSelect.dispatchEvent(new win.Event('change'));
  await flushMicrotasks(40);
  assert.equal(win.document.documentElement.lang, 'te');

  langSelect.value = 'en';
  langSelect.dispatchEvent(new win.Event('change'));
  await flushMicrotasks(40);
  assert.equal(win.document.documentElement.lang, 'en');

  // 2. Opens on Landing page, Watch the demo enters app, and navigating moves focus to the view <h1>
  assert.ok(win.document.getElementById('landingStartBtn'));
  assert.ok(win.document.getElementById('landingDemoBtn'));
  win.document.getElementById('landingDemoBtn').click();
  assert.equal(win.document.querySelector('[data-nav="matches"]'), null);
  assert.equal(win.document.querySelector('[data-nav="opportunities"]'), null);
  const quizNavBtn = win.document.querySelector('[data-nav="quiz"]');
  quizNavBtn.click();
  const quizH1 = win.document.querySelector('#mainContent h1');
  assert.ok(quizH1);
  assert.equal(win.document.activeElement, quizH1);
  win.document.querySelector('[data-qm-tab="matches"]').click();
  assert.equal(win.document.querySelectorAll('[data-choose-stream]').length, 3);
  win.document.querySelector('[data-qm-tab="quiz"]').click();
  win.document.querySelector('[data-nav="deadlines"]').click();
  win.document.querySelector('[data-do-tab="opportunities"]').click();
  assert.equal(win.document.querySelectorAll('#mainContent .opportunity-card').length, 5);

  // 3. Quiz radiogroup supports ArrowDown/ArrowUp keyboard navigation & auto-advance moves focus to next radiogroup
  win.document.querySelector('[data-nav="quiz"]').click();
  const radios = win.document.querySelectorAll('[role="radiogroup"] [role="radio"]');
  assert.ok(radios.length >= 3);
  radios[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  assert.equal(radios[1].getAttribute('aria-checked'), 'true');
  radios[1].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
  assert.equal(radios[0].getAttribute('aria-checked'), 'true');
  radios[0].click();
  assert.ok(win.document.activeElement && win.document.activeElement.getAttribute('role') === 'radio');

  // Profile mark inputs have <label for> without duplicate aria-labelledby
  win.document.querySelector('[data-nav="profile"]').click();
  const numMaths = win.document.getElementById('num_maths');
  assert.ok(numMaths && !numMaths.hasAttribute('aria-labelledby'));

  // 4. Chat log role & consent notice blocks sends without consent
  win.document.querySelector('[data-nav="chat"]').click();
  await flushMicrotasks(80);
  const chatBoxEl = win.document.getElementById('chatBox');
  assert.equal(chatBoxEl.getAttribute('role'), 'log');
  assert.equal(chatBoxEl.getAttribute('aria-live'), 'polite');
  win.localStorage.removeItem('careeros_gemini_consent_v1');
  const starterBtn = win.document.querySelector('[data-starter]');
  starterBtn.click();
  const consentBox = win.document.getElementById('geminiConsentBox');
  assert.ok(consentBox !== null);

  win.document.getElementById('consentAllowBtn').click();
  await flushMicrotasks(80);
  const chatBoxText = win.document.getElementById('chatBox').textContent;
  assert.ok(chatBoxText.includes('Live AI unavailable, showing offline answer.'));

  // 5. axe-core accessibility audit across all 7 views x 4 languages
  const axe = (await import('axe-core')).default;
  const views = ['dashboard', 'profile', 'quiz', 'roadmap', 'deadlines', 'chat', 'parent'];
  for (const lng of ['en', 'hi', 'te', 'ta']) {
    langSelect.value = lng;
    langSelect.dispatchEvent(new win.Event('change'));
    await flushMicrotasks(50);
    for (const vid of views) {
      win.document.querySelector('[data-nav="' + vid + '"]').click();
      await flushMicrotasks(20);
      // jsdom does not compute layout or CSS cascade colors, so color-contrast cannot be evaluated here
      // (WCAG AA contrast ratios for light & dark themes are verified directly in tests/unit.test.mjs).
      const axeRes = await axe.run(win.document.getElementById('mainContent'), {
        rules: { 'color-contrast': { enabled: false } }
      });
      assert.equal(
        axeRes.violations.length,
        0,
        'axe violations in ' + lng + '/' + vid + ': ' + JSON.stringify(axeRes.violations)
      );
    }
  }

  // 6. Interactive controls coverage: quiz buttons, profile inputs, dashboard sandbox, roadmap, deadlines, theme & wipe
  win.document.querySelector('[data-nav="quiz"]').click();
  win.document.getElementById('toggleQuizModeBtn').click();
  win.document.getElementById('toggleQuizModeBtn').click();
  win.document.getElementById('quizNextBtn').click();
  win.document.getElementById('quizPrevBtn').click();
  win.document.getElementById('resetQuizBtn').click();

  win.document.querySelector('[data-nav="profile"]').click();
  const profName = /** @type {HTMLInputElement} */ (win.document.getElementById('profName'));
  profName.value = 'Riya';
  profName.dispatchEvent(new win.Event('input', { bubbles: true }));
  const numM = /** @type {HTMLInputElement} */ (win.document.getElementById('num_maths'));
  numM.value = '88';
  numM.dispatchEvent(new win.Event('input', { bubbles: true }));
  win.document.querySelector('[data-clear-mark="computer"]').click();
  win.document.querySelector('[data-budget="low"]').click();
  win.document.querySelector('[data-away="no"]').click();
  const profState = /** @type {HTMLSelectElement} */ (win.document.getElementById('profState'));
  profState.value = 'TS';
  profState.dispatchEvent(new win.Event('change', { bubbles: true }));

  win.document.querySelector('[data-nav="dashboard"]').click();
  const liveMaths = /** @type {HTMLInputElement} */ (win.document.getElementById('liveMathsSlider'));
  liveMaths.value = '91';
  liveMaths.dispatchEvent(new win.Event('input', { bubbles: true }));
  const liveQ12 = /** @type {HTMLSelectElement} */ (win.document.getElementById('liveQ12Select'));
  liveQ12.value = 'b';
  liveQ12.dispatchEvent(new win.Event('change', { bubbles: true }));
  const wpCb = /** @type {HTMLInputElement|null} */ (win.document.querySelector('[data-wp-step]'));
  if (wpCb) {
    wpCb.checked = true;
    wpCb.dispatchEvent(new win.Event('change', { bubbles: true }));
  }
  const toggleWpBtn = win.document.querySelector('[data-action="toggleCompletedWeekly"]');
  if (toggleWpBtn) {
    /** @type {HTMLElement} */ (toggleWpBtn).click();
    assert.equal(
      win.document.getElementById('toggleCompletedWeeklyBtn')?.getAttribute('aria-pressed'),
      'true'
    );
  }
  win.document.getElementById('regenWeeklyPlanBtn').click();
  await flushMicrotasks(40);

  win.document.querySelector('[data-nav="roadmap"]').click();
  const rmCb = /** @type {HTMLInputElement|null} */ (win.document.querySelector('[data-rm-step]'));
  if (rmCb) {
    rmCb.checked = true;
    rmCb.dispatchEvent(new win.Event('change', { bubbles: true }));
  }
  const toggleRmBtn = win.document.querySelector('[data-action="toggleCompletedRoadmap"]');
  if (toggleRmBtn) /** @type {HTMLElement} */ (toggleRmBtn).click();

  win.document.querySelector('[data-nav="deadlines"]').click();
  const dlSubTab = /** @type {HTMLElement|null} */ (win.document.querySelector('[data-do-tab="deadlines"]'));
  if (dlSubTab) dlSubTab.click();
  const dlFilter = win.document.querySelector('[data-dl-filter="scholarships"]');
  assert.ok(dlFilter !== null);
  /** @type {HTMLElement} */ (dlFilter).click();
  assert.equal(
    win.document.querySelector('[data-dl-filter="scholarships"]')?.getAttribute('aria-pressed'),
    'true'
  );

  win.document.querySelector('[data-nav="chat"]').click();
  const chatInput = /** @type {HTMLInputElement} */ (win.document.getElementById('chatInput'));
  chatInput.value = 'x'.repeat(550);
  chatInput.dispatchEvent(new win.Event('input', { bubbles: true }));
  win.document
    .getElementById('chatForm')
    .dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
  assert.equal(chatInput.getAttribute('aria-invalid'), 'true');
  win.document.getElementById('clearChatBtn').click();

  // Declining consent after clearing chat runs offline companion without persisting consent
  win.localStorage.removeItem('careeros_gemini_consent_v1');
  win.document.querySelector('[data-starter]').click();
  assert.ok(win.document.getElementById('geminiConsentBox') !== null);
  win.document.getElementById('consentCancelBtn').click();
  await flushMicrotasks(40);
  assert.equal(win.localStorage.getItem('careeros_gemini_consent_v1'), null);
  assert.ok(win.document.querySelectorAll('#chatBox .bubble').length >= 1);

  win.document.getElementById('themeToggleBtn').click();
  win.confirm = function () {
    return true;
  };
  win.document.getElementById('deleteDataBtn').click();
  assert.ok(win.document.getElementById('statusBanner').classList.contains('empty'));
  win.document.getElementById('loadExampleFooterBtn').click();
  assert.ok(!win.document.getElementById('statusBanner').classList.contains('empty'));
});
