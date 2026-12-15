#!/usr/bin/env node
/**
 * Checks the no-ads build: cold start runs Splash → Language → Onboarding → Home, and no screen renders any ad UI.
 *   npm run dev:clean   # :5179
 *   node scripts/verify-no-ads.mjs
 */
import puppeteer from 'puppeteer-core';

const BASE = process.env.PROTO_URL ?? 'http://localhost:5179/';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const AD_SEL = '.ad-badge,.native-ad,.bottom-ad,.fullscreen-ad,.full-native,.native-card,.native-tile,[aria-label="Advertisement"]';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 393, height: 852, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
let fails = 0;
const scan = async (where) => {
  const r = await page.evaluate((sel) => ({
    ads: document.querySelectorAll(`.app ${sel.split(',').join(',.app ')}`).length,
    adButtons: [...document.querySelectorAll('.app button')].map((b) => b.innerText).filter((t) => /watch ad|ad ·|^install$/i.test(t))
      // Lộ hình / Khớp hình (web game in an iframe): ×2 coins, gift ×2, re-spin
      .concat([...document.querySelectorAll('.app iframe')].flatMap((f) => [...(f.contentDocument?.querySelectorAll('#more,#gmore,#reroll') ?? [])]
        .filter((b) => !b.hidden && b.offsetParent).map((b) => `game ${b.id}`))),
    hash: location.hash,
  }), AD_SEL);
  const bad = r.ads || r.adButtons.length;
  if (bad) fails++;
  console.log(`${bad ? '✗' : '✓'} ${where.padEnd(28)} ${r.hash}${bad ? `  ads=${r.ads} ${r.adButtons.join(' | ')}` : ''}`);
};
const click = (text) => page.evaluate((t) => { const b = [...document.querySelectorAll('.app button')].find((x) => x.innerText.trim().startsWith(t)); b?.click(); return !!b; }, text);

// 1) cold start → funnel
await page.goto(BASE, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.goto(BASE + '#', { waitUntil: 'networkidle0' });
await page.evaluate(() => { history.replaceState(null, '', location.pathname); });
await page.reload({ waitUntil: 'networkidle0' });
await scan('splash');
await wait(2900); await scan('after splash');
await click('English'); await wait(250); await click('United States'); await wait(900); await scan('language picked');
await click('Next'); await wait(500);
for (let i = 0; i < 3; i++) { await scan(`onboarding page ${i + 1}`); await click(i === 2 ? 'Get started' : 'Next'); await wait(500); }
await scan('after onboarding');
await wait(1500); await scan('home + calendar/coach');

// 2) every screen
const routes = ['home', 'discover', 'game', 'creations?user=returning', 'creations?user=returning&tab=favs', 'profile', 'store',
  'viewer/origami_1?step=4', 'viewer/origami_98?step=5', 'congrats/origami_3', 'level/1', 'camera/origami_98', 'preview/origami_98',
  'minifold', 'paper/reveal', 'paper/fit', 'paper/reveal?view=album',
  'language', 'appearance', 'splash', 'lang-select', 'onboarding', 'welcome', 'uninstall', 'uninstall-reason'];
for (const r of routes) {
  await page.goto(`${BASE}#/${r}${r.includes('?') ? '&' : '?'}intro=0`, { waitUntil: 'networkidle0' });
  await wait(700);
  await scan(r);
}
// 3) flows that would show ads in the full build
await page.goto(`${BASE}#/discover?intro=0`, { waitUntil: 'networkidle0' }); await wait(400);
await page.evaluate(() => document.querySelector('.model-card--grid')?.click()); await wait(500);
await scan('detail sheet (locked?)');
await click('Start fold'); await wait(500); await scan('start fold → viewer (no inter)');
await page.evaluate(() => document.querySelector('[aria-label="Hint"]')?.click()); await wait(400); await scan('hint (no rewarded)');
// Lộ hình: a first win (would offer ×2 coins with ads on)
await page.goto(`${BASE}#/paper/reveal?intro=0`, { waitUntil: 'networkidle0' }); await wait(1200);
await page.evaluate(() => document.querySelector('.paper-game__frame')?.contentDocument?.getElementById('win1')?.click()); await wait(2500);
await scan('Lộ hình win (no ×2)');
await browser.close();
console.log(fails ? `\n${fails} screen(s) still show ads` : '\nNo ad UI anywhere ✓');
process.exit(fails ? 1 : 0);
