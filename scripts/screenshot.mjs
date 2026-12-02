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
];

const args = process.argv.slice(2);
const shots = args.length ? [[args[0], args[1], Number(args[2] ?? 393), Number(args[3] ?? 852)]] : DEFAULT_SHOTS;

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
