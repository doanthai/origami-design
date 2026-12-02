#!/usr/bin/env node
/**
 * Copies the Android app's real assets into the prototype (read-only on the Android side) and builds
 * `src/data/models.json` from the bundled manifest seed. Re-run after the Android assets change:
 *
 *   npm run sync-assets
 *
 * Every copied file is recorded in docs/ASSET_MAPPING.md (generated table at the bottom of that file is
 * re-written by this script between the AUTO markers).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const proto = path.resolve(here, '..');
const repo = path.resolve(proto, '..');

const RES = path.join(repo, 'app/src/main/res/drawable-nodpi');
const MANIFEST = path.join(repo, 'app/src/main/assets/manifest_seed.json');
// Model thumbnails + step images live on a private CDN (AccessKey header). The design team already
// mirrored a subset locally for the original mockups — that mirror is the only offline copy.
const MIRROR = path.join(repo, 'blueprint/design_previews/assets');

const OUT = path.join(proto, 'public/assets');
const rows = [];

function copy(src, destRel, note) {
  if (!fs.existsSync(src)) return false;
  const dest = path.join(OUT, destRel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  rows.push([`public/assets/${destRel}`, path.relative(repo, src), note]);
  return true;
}

// ── 1. UI bitmaps from the Android drawable-nodpi folder ──
const drawables = {
  coin_stack: 'Daily bonus row art',
  gift_paper: 'Reward calendar / gift',
  gift_gold: 'Reward calendar day 7',
  rate_gift: 'Rate-reward dialog art',
  banner_minifold: 'Mini Fold banner art (Home)',
  tile_origami: 'Catalog tile — Origami',
  tile_kirigami: 'Catalog tile — Kirigami',
  tile_3d: 'Catalog tile — 3D Origami',
  empty_creations: 'Empty state — Creations',
  empty_favourites: 'Empty state — Favourites',
  empty_search: 'Empty state — Search',
  state_offline: 'Error / offline state',
  paper_confetti_burst: 'Completion confetti',
  paper_confetti_sheet: 'Completion confetti sheet',
  ob_hero_1: 'Onboarding hero 1',
  ob_hero_2: 'Onboarding hero 2',
  ob_hero_3: 'Onboarding hero 3',
  avatar_crane: 'Profile avatar',
  placeholder_paper: 'Image placeholder',
  bg_washi_fiber: 'Paper grain overlay (desaturated, multiply, 16 %) — review B1',
};
for (const [name, note] of Object.entries(drawables)) {
  copy(path.join(RES, `${name}.webp`), `ui/${name}.webp`, note);
}
copy(path.join(MIRROR, 'ic_crane_glyph.svg'), 'ui/ic_crane_glyph.svg', 'Crane glyph (vector) — fallback thumb + Game tab');

// Fold-type diagrams for the Basic folds guide (vector twins of res/drawable/ic_fold_*.xml)
for (const f of ['valley', 'mountain', 'squash', 'petal', 'inside_reverse', 'outside_reverse']) {
  copy(path.join(MIRROR, `ic_fold_${f}.svg`), `ui/ic_fold_${f}.svg`, `Basic folds guide — ${f.replace('_', ' ')}`);
}
// Language flags (res/drawable-nodpi/flag_*.png)
for (const f of fs.readdirSync(RES).filter((n) => n.startsWith('flag_') && n.endsWith('.png'))) {
  copy(path.join(RES, f), `flags/${f}`, `Language flag ${f.slice(5, -4)}`);
}
// Sample user photos (design mirror) — stand-ins for CameraX captures / Creations
for (const f of ['cat_user.jpg', 'crystal_user.jpg']) copy(path.join(MIRROR, 'photos', f), `photos/${f}`, 'Simulated user photo (Creations / camera capture)');
// One frame of a step clip (origami_1 step 5) — the clip player poster
copy(path.join(MIRROR, 'clip', 'origami_1_step5_frame.jpg'), 'clips/origami_1_step5_frame.jpg', 'Step clip poster — Penguin step 5');

// ── 2. Models from the manifest seed ──
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const catalogRank = { origami: 0, kirigami: 1, 'origami-3d': 2 };
const models = [];
const papers = [];
for (const e of manifest) {
  if (e.catalog === 'paper') {
    const ok = copy(path.join(MIRROR, 'paper', `${e.id}.webp`), `papers/${e.id}.webp`, `Mini Fold paper theme ${e.name}`);
    papers.push({ id: e.id, name: e.name, order: e.order ?? 0, image: ok ? `assets/papers/${e.id}.webp` : null });
    continue;
  }
  const steps = (e.steps ?? []).slice().sort((a, b) => a.stepNumber - b.stepNumber);
  const clipCount = e.hasVideo && e.video ? steps.filter((s) => (s.endTimeMs ?? 0) > (s.startTimeMs ?? 0)).length : 0;
  const thumbOk = copy(path.join(MIRROR, 'thumbs', `${e.id}.webp`), `models/${e.id}.webp`, `Thumbnail — ${e.name}`)
    || copy(path.join(MIRROR, 'steps', `${e.id}_thumb.webp`), `models/${e.id}.webp`, `Thumbnail — ${e.name} (from steps mirror)`);
  // Step images: only mirrored for a few models (origami_1 Penguin fully).
  const stepImages = steps.map((s) => {
    let src = path.join(MIRROR, 'steps', `${e.id}_${s.stepNumber}.webp`);
    if (!fs.existsSync(src)) src = path.join(MIRROR, 'c_steps', `${e.id}_${s.stepNumber}.webp`);
    return copy(src, `steps/${e.id}_${s.stepNumber}.webp`, `Step ${s.stepNumber} — ${e.name}`)
      ? `assets/steps/${e.id}_${s.stepNumber}.webp`
      : null;
  });
  models.push({
    id: e.id,
    catalog: e.catalog,
    name: e.name,
    order: e.order ?? 0,
    category: e.category ?? null,
    categoryId: e.categoryId ?? null,
    stepCount: e.stepCount ?? steps.length,
    clipCount,
    isHot: !!e.showReward,
    thumb: thumbOk ? `assets/models/${e.id}.webp` : null,
    stepImages,
    clipMs: clipCount ? steps.map((s) => Math.max(0, (s.endTimeMs ?? 0) - (s.startTimeMs ?? 0))) : [],
  });
}
models.sort((a, b) => (catalogRank[a.catalog] ?? 9) - (catalogRank[b.catalog] ?? 9) || a.order - b.order);
papers.sort((a, b) => a.order - b.order);

const dataDir = path.join(proto, 'src/data');
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(path.join(dataDir, 'models.json'), JSON.stringify({ models, papers }, null, 0));

// ── 3. Mapping table into docs/ASSET_MAPPING.md ──
const docPath = path.join(proto, 'docs/ASSET_MAPPING.md');
const table = ['| Prototype path | Android / source path | Usage |', '|---|---|---|', ...rows.map((r) => `| \`${r[0]}\` | \`${r[1]}\` | ${r[2]} |`)].join('\n');
const START = '<!-- AUTO:START -->';
const END = '<!-- AUTO:END -->';
let doc = fs.existsSync(docPath) ? fs.readFileSync(docPath, 'utf8') : `# Asset mapping\n\n${START}\n${END}\n`;
if (!doc.includes(START)) doc += `\n${START}\n${END}\n`;
doc = doc.replace(new RegExp(`${START}[\\s\\S]*${END}`), `${START}\n${table}\n${END}`);
fs.writeFileSync(docPath, doc);

const withThumb = models.filter((m) => m.thumb).length;
console.log(`copied ${rows.length} files · ${models.length} models (${withThumb} with local thumbnail) · ${papers.length} papers`);
