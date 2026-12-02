#!/usr/bin/env node
/**
 * Renders the 4 static onboarding images from scripts/onboarding-art/scenes.html (real app assets only).
 *   node scripts/render-onboarding-art.mjs
 * Output: public/assets/onboarding/ob_{1_library,2_steps,3_minifold,4_creations}.webp — 786×1704 (393×852 @2x).
 * The same files can ship as Android drawable-nodpi WebP.
 */
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const html = pathToFileURL(path.join(here, 'onboarding-art/scenes.html')).href;
const out = path.join(root, 'public/assets/onboarding');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SCENES = [['library', 'ob_1_library'], ['steps', 'ob_2_steps'], ['minifold', 'ob_3_minifold'], ['creations', 'ob_4_creations']];

const b = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
await p.setViewport({ width: 393, height: 852, deviceScaleFactor: 2 });
for (const [s, name] of SCENES) {
  await p.goto(`${html}?s=${s}`, { waitUntil: 'networkidle0' });
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]));
  await p.screenshot({ path: path.join(out, `${name}.webp`), type: 'webp', quality: 88 });
  console.log(name);
}
await b.close();
