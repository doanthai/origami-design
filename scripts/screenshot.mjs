#!/usr/bin/env node
/**
 * Capture prototype screens at exact mobile viewports with the locally installed Chrome (puppeteer-core).
 *   npm run dev            # in another terminal
 *   npm run shots          # all shots below
 *   node scripts/screenshot.mjs home-393 "#/home?intro=0" 393 852 [scrollY]
 */
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, '../screenshots');
const BASE = process.env.PROTO_URL ?? 'http://localhost:5178/';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const DEFAULT_SHOTS = [
  ['home-393-top', '#/home?intro=0&daily=claimed', 393, 852],
  ['home-393-mid', '#/home?intro=0&daily=claimed&scroll=640', 393, 852],
  ['home-393-bottom', '#/home?intro=0&daily=claimable&scroll=4000', 393, 852],
  ['home-360-top', '#/home?intro=0&daily=claimed', 360, 800],
  ['home-320-top', '#/home?intro=0&daily=claimed', 320, 700],
  ['home-430-top', '#/home?intro=0&daily=claimed', 430, 932],
  ['home-393-resume', '#/home?intro=0&hero=resume', 393, 852],
  ['home-393-premium', '#/home?intro=0&premium=1&hero=again', 393, 852],
  ['home-393-loading', '#/home?intro=0&screen=loading', 393, 852],
  ['home-393-offline', '#/home?intro=0&screen=error', 393, 852],
  ['home-393-font130', '#/home?intro=0&fontScale=1.3', 393, 852],
  ['home-393-banner', '#/home?intro=0&bottomAd=banner&scroll=1200', 393, 852],
  ['home-393-coach', '#/home', 393, 852],
  ['home-393-calendar', '#/home?coach=done', 393, 852],
  // Phase 4
  ['discover-393', '#/discover?intro=0', 393, 852],
  ['discover-393-grid', '#/discover?intro=0&scroll=520', 393, 852],
  ['discover-393-empty', '#/discover?intro=0&q=zzz', 393, 852],
  ['viewer-393-penguin', '#/viewer/origami_1?intro=0&step=3', 393, 852],
  ['viewer-393-cat', '#/viewer/origami_98?intro=0&step=5', 393, 852],
  ['viewer-393-missing', '#/viewer/origami_92?intro=0', 393, 852],
  ['viewer-360-penguin', '#/viewer/origami_1?intro=0&step=4', 360, 800],
  ['congrats-393', '#/congrats/origami_3?intro=0', 393, 852],
  ['congrats-393-scrolled', '#/congrats/origami_3?intro=0&scroll=560', 393, 852],
  ['game-393', '#/game?intro=0&user=returning', 393, 852],
  ['level-393', '#/level/1?intro=0', 393, 852],
  ['creations-393', '#/creations?intro=0&user=returning', 393, 852],
  ['creations-393-empty', '#/creations?intro=0', 393, 852],
  ['creations-393-favs', '#/creations?intro=0&user=returning&tab=favs', 393, 852],
  ['camera-393', '#/camera/origami_98?intro=0', 393, 852],
  ['preview-393', '#/preview/origami_98?intro=0', 393, 852],
  ['store-393', '#/store?intro=0&user=returning', 393, 852],
  ['store-393-themes', '#/store?intro=0&user=returning&scroll=420', 393, 852],
  ['profile-393', '#/profile?intro=0&user=returning', 393, 852],
  ['profile-393-bottom', '#/profile?intro=0&user=returning&scroll=600', 393, 852],
  ['language-393', '#/language?intro=0', 393, 852],
  ['appearance-393', '#/appearance?intro=0', 393, 852],
  ['splash-393', '#/splash?intro=0', 393, 852],
  ['funnel-language-393', '#/lang-select?intro=0', 393, 852],
  ['onboarding-393', '#/onboarding?intro=0', 393, 852],
  ['welcome-393', '#/welcome?intro=0', 393, 852],
  ['uninstall-393', '#/uninstall?intro=0', 393, 852],
  ['compact-320-discover', '#/discover?intro=0', 320, 700],
  ['compact-320-viewer', '#/viewer/origami_1?intro=0&step=2', 320, 700],
  ['compact-320-game', '#/game?intro=0&user=returning', 320, 700],
  ['compact-320-level', '#/level/3?intro=0', 320, 700],
  ['compact-320-profile', '#/profile?intro=0&user=returning', 320, 700],
  ['compact-320-store', '#/store?intro=0&user=returning', 320, 700],
  ['font130-viewer', '#/viewer/origami_1?intro=0&step=2&fontScale=1.3', 393, 852],
  ['font130-discover', '#/discover?intro=0&fontScale=1.3', 393, 852],
  ['premium-discover', '#/discover?intro=0&premium=1', 393, 852],
  ['premium-viewer', '#/viewer/origami_98?intro=0&step=5&premium=1', 393, 852],
];

const args = process.argv.slice(2);
const filter = process.env.ONLY;
const shots = args.length ? [[args[0], args[1], Number(args[2] ?? 393), Number(args[3] ?? 852)]]
  : DEFAULT_SHOTS.filter((x) => !filter || x[0].startsWith(filter) || filter.split(',').some((f) => x[0].startsWith(f)));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] });
for (const [name, route, w, h] of shots) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(BASE + route, { waitUntil: 'networkidle0' });
  // Each shot starts from a clean player (localStorage is shared across pages in one browser).
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, name.includes('coach') ? 1500 : name.includes('calendar') ? 2400 : 900));
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file });
  const overflow = await page.evaluate(() => {
    const s = document.querySelector('.screen');
    return { docX: document.documentElement.scrollWidth > innerWidth, screenX: s ? s.scrollWidth > s.clientWidth : false };
  });
  console.log(name, w + 'x' + h, overflow.docX || overflow.screenX ? '⚠ horizontal overflow' : 'ok');
  await page.close();
}
await browser.close();
