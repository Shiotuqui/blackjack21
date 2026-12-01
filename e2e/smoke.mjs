// QA (Quinn) — E2E smoke test (plain Node + Playwright; @playwright/test is not installed).
//
// Run:
//   npm run build && npx vite preview --port 4173 --strictPort &   # or: npm run preview
//   BASE_URL=http://localhost:4173 node e2e/smoke.mjs
// Playwright is resolved from the project, then NODE_PATH, then /opt/node-tools (sandbox).
// Requests to deckofcardsapi.com are aborted → the app must fall back to its offline LocalShoe.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
function loadPlaywright() {
  const tries = ['playwright', ...(process.env.NODE_PATH ?? '').split(':').filter(Boolean).map((p) => `${p}/playwright`), '/opt/node-tools/node_modules/playwright'];
  for (const t of tries) { try { return require(t); } catch { /* next */ } }
  throw new Error('playwright not found (npm i -D playwright, or set NODE_PATH)');
}
const { chromium } = loadPlaywright();
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4173';
const RESULT_RE = /^(Win|Lose|Bust|Push|Blackjack)\b/;

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

const isIgnorable = (text) => /deckofcardsapi\.com|Failed to load resource|net::ERR_|ERR_FAILED|offline/i.test(text);

async function newPage(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !isIgnorable(m.text())) errors.push(`console: ${m.text()}`); });
  await page.route('**/deckofcardsapi.com/**', (r) => r.abort('internetdisconnected'));
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  const gotIt = page.getByRole('button', { name: 'Got it' });
  if (await gotIt.isVisible().catch(() => false)) await gotIt.click();
  return { ctx, page, errors };
}

const resultBadges = (page) => page.locator('[data-mi="MI-07"], [data-mi="MI-06"]');
const dealBtn = (page) => page.locator('[data-mi="MI-02"]');
const playerCards = (page) => page.getByRole('region', { name: 'Your hands' }).getByRole('img');

/** Bet the 10 minimum (chips are 5/25/100/500 → 5+5), Deal; answers insurance "no"; returns once player can act or the round is over. */
async function betAndDeal(page, { viaKeyboard = false } = {}) {
  const chip = page.getByRole('button', { name: 'Add 5 chip' });
  await chip.waitFor({ timeout: 15_000 });
  // Round 1: bet starts at 0 → add 5+5. Later rounds keep the remembered bet.
  for (let i = 0; i < 2 && (await page.locator('[data-mi="MI-02"]').getAttribute('aria-disabled')) === 'true'; i++) {
    const betTxt = await page.getByText(/^Bet \d/).first().innerText().catch(() => 'Bet 0');
    if (Number(betTxt.replace(/\D/g, '')) >= 10) break;
    await chip.click();
  }
  await page.waitForFunction(() => document.querySelector('[data-mi="MI-02"]')?.getAttribute('aria-disabled') === 'false', null, { timeout: 15_000 });
  if (viaKeyboard) { await page.locator('body').click({ position: { x: 5, y: 5 } }); await page.keyboard.press('Enter'); }
  else await dealBtn(page).click();
  await page.waitForFunction(() => {
    const acts = document.querySelector('[role="group"][aria-label="Actions"]');
    const ins = document.querySelector('[role="group"][aria-label="Insurance"]');
    const badge = document.querySelector('[data-mi="MI-07"], [data-mi="MI-06"]');
    return !!acts || !!ins || !!badge;
  }, null, { timeout: 10_000 });
  if (await page.getByRole('group', { name: 'Insurance' }).isVisible().catch(() => false)) await page.keyboard.press('n');
  await page.waitForFunction(() => !!document.querySelector('[role="group"][aria-label="Actions"]') || !!document.querySelector('[data-mi="MI-07"], [data-mi="MI-06"]'), null, { timeout: 10_000 });
}
const inPlayerTurn = (page) => page.getByRole('group', { name: 'Actions' }).isVisible().catch(() => false);

async function waitResult(page) {
  await resultBadges(page).first().waitFor({ timeout: 15_000 });
  return (await resultBadges(page).allInnerTexts()).map((s) => s.trim());
}

async function playRoundStand(page, label) {
  await betAndDeal(page);
  const cards = await playerCards(page).count();
  check(`${label}: deal shows ≥2 player cards`, cards >= 2, `${cards} cards`);
  if (await inPlayerTurn(page)) await page.keyboard.press('s');
  const txt = await waitResult(page);
  check(`${label}: result badge after S`, txt.length > 0 && txt.every((t) => RESULT_RE.test(t)), txt.join(' | '));
}

const browser = await chromium.launch();
try {
  // 1–3: load, disclaimer, bet + Deal, S → result
  const { ctx, page, errors } = await newPage(browser);
  check('load: disclaimer visible', await page.getByText('No real money', { exact: false }).first().isVisible());
  await playRoundStand(page, 'round 1');

  // Keyboard: Enter to deal, H then S
  let hitTested = false;
  for (let i = 0; i < 6 && !hitTested; i++) {
    await betAndDeal(page, { viaKeyboard: true });
    if (!(await inPlayerTurn(page))) { await waitResult(page); continue; }
    const before = await playerCards(page).count();
    await page.keyboard.press('h');
    await page.waitForFunction((n) => document.querySelectorAll('section[aria-label="Your hands"] [role="img"]').length > n, before, { timeout: 5_000 }).catch(() => {});
    const after = await playerCards(page).count();
    check('keyboard: H draws a card', after === before + 1, `${before} → ${after}`);
    if (await inPlayerTurn(page)) await page.keyboard.press('s');
    const txt = await waitResult(page);
    check('keyboard: S (or bust) ends the round', txt.every((t) => RESULT_RE.test(t)), txt.join(' | '));
    hitTested = true;
  }
  if (!hitTested) check('keyboard: H/S exercised', false, 'no player-turn round in 6 deals');

  // Simulate tab: 1k rounds
  await page.getByRole('tab', { name: 'Simulate' }).click();
  await page.getByRole('radio', { name: '1k' }).click();
  const t0 = Date.now();
  await page.getByRole('button', { name: /^Run/ }).click();
  const ok = await page.getByText('Edge % of initial bet').first().waitFor({ timeout: 30_000 }).then(() => true, () => false);
  const cardsShown = ok ? await page.getByText('Edge % of initial bet').count() : 0;
  check('simulate: 1,000 rounds → results for every strategy', ok && cardsShown === 3, `${cardsShown} result cards in ${Date.now() - t0} ms`);
  const handsText = ok ? await page.getByText(/\d[\d,]* · \d+\.\ds/).allInnerTexts() : [];
  check('simulate: hands count ≥ 1,000 shown', handsText.length > 0 && handsText.every((t) => Number(t.split(' · ')[0].replace(/,/g, '')) >= 1000), handsText.join(' | '));

  check('no uncaught errors (default context)', errors.length === 0, errors.slice(0, 5).join(' ; '));
  await ctx.close();

  // Reduced motion: still playable
  const rm = await newPage(browser, { reducedMotion: 'reduce' });
  await playRoundStand(rm.page, 'reducedMotion');
  check('no uncaught errors (reducedMotion)', rm.errors.length === 0, rm.errors.slice(0, 5).join(' ; '));
  await rm.ctx.close();

  // Phone viewport sanity: action dock usable
  const ph = await newPage(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await playRoundStand(ph.page, 'phone 390×844');
  check('no uncaught errors (phone)', ph.errors.length === 0, ph.errors.slice(0, 5).join(' ; '));
  await ph.ctx.close();
} catch (e) {
  check('smoke run completed without exception', false, String(e?.stack ?? e).split('\n').slice(0, 4).join(' / '));
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
