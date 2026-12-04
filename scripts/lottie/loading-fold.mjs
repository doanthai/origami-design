// Sinh Lottie JSON cho loading "Gấp 4 góc về tâm" (phương án A, 4 màu, nền sáng).
// Toán học giống hệt bản vẽ ở lab/loading-fold.html (concept A).
// Chạy: node scripts/lottie/loading-fold.mjs  → public/lottie/loading_fold.json
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FPS = 60, CYCLE_MS = 1400;
const PALETTE = ['#7952E8', '#FFCA57', '#FFC2DA', '#B0EBDD']; // Brand · Accent Yellow · Pink · Mint
const INK = '#1B1530';
const F = (ms) => +(ms * FPS / 1000).toFixed(3);
const CF = F(CYCLE_MS); // 84 frames / tờ

// ── màu ──
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
const light = (c, k) => mix(c, '#ffffff', k), dark = (c, k) => mix(c, INK, k);
const col = (h) => [...hex(h).map((v) => +(v / 255).toFixed(4)), 1];

// ── easing (Lottie: o = tay nắm ra của key này, i = tay nắm vào key kế) ──
const EZ = {
  inOut: { o: { x: 0.65, y: 0 }, i: { x: 0.35, y: 1 } },
  foldIn: { o: { x: 0.7, y: 0 }, i: { x: 0.78, y: 0 } },     // nửa đầu (1-cos(π·eio))/2, fit sai số 1.3%
  foldOut: { o: { x: 0.22, y: 1 }, i: { x: 0.3, y: 1 } },    // nửa sau (đối xứng)
  back: { o: { x: 0.34, y: 1.45 }, i: { x: 0.64, y: 1 } },   // out-back (vượt ~8%)
  fastOut: { o: { x: 0.1, y: 0.8 }, i: { x: 0.3, y: 1 } },  // nếp gấp mờ nhanh khi bắt đầu xoay
};
const st = (v) => ({ a: 0, k: v });
// kfs: [{ t, s, e?, h? }] — s là mảng giá trị (hoặc [shape])
const an = (kfs) => ({
  a: 1,
  k: kfs.map((kf, idx) => {
    const out = { t: +kf.t.toFixed(3), s: kf.s };
    if (idx < kfs.length - 1) {
      if (kf.h) out.h = 1;
      else { const e = kf.e || EZ.inOut; out.o = e.o; out.i = e.i; }
    }
    return out;
  }),
});
const path = (pts) => ({ i: pts.map(() => [0, 0]), o: pts.map(() => [0, 0]), v: pts.map((p) => [+p[0].toFixed(2), +p[1].toFixed(2)]), c: true });
const tr = () => ({ ty: 'tr', nm: 'Transform', p: st([0, 0]), a: st([0, 0]), s: st([100, 100]), r: st(0), o: st(100), sk: st(0), sa: st(0) });
const group = (nm, items) => ({ ty: 'gr', nm, it: [...items, tr()] });
const fill = (nm, c, o = st(100)) => ({ ty: 'fl', nm, c, o, r: 1 });
const lerp = (a, b, k) => a + (b - a) * k;
const lp = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];

let IND = 0;
const layerTf = () => ({ o: st(100), r: st(0), p: st([0, 0, 0]), a: st([0, 0, 0]), s: st([100, 100, 100]) });
const shapeLayer = (nm, shapes, ip, op, parent) => ({ ddd: 0, ind: ++IND, ty: 4, nm, ...(parent ? { parent } : {}), sr: 1, ks: layerTf(), ao: 0, shapes, ip, op, st: 0, bm: 0 });

// ── hình học (canvas 200×200, tờ 100×100 ở giữa) ──
const O = [100, 100];
const TL = [50, 50], TR = [150, 50], BR = [150, 150], BL = [50, 150];
const T = [100, 50], R = [150, 100], B = [100, 150], L = [50, 100];
const FLAPS = [['TL', TL, L, T, 0], ['TR', TR, T, R, 130], ['BR', BR, R, B, 260], ['BL', BL, B, L, 390]];

const layers = [];
PALETTE.forEach((front, k) => {
  const back = PALETTE[(k + 1) % PALETTE.length];
  const cs = k * CF, ip = cs, op = cs + CF, at = (ms) => cs + F(ms);
  const tag = `sheet${k + 1}`;

  // Null điều khiển cả tờ: nhún (690–860ms) → xoay 45° + nở √2 có vượt (860–1260ms), nảy lên khi xoay
  const nullInd = ++IND;
  const sheetNull = {
    ddd: 0, ind: nullInd, ty: 3, nm: `${tag}_rig`, sr: 1, ao: 0, ip, op, st: 0, bm: 0,
    ks: {
      o: st(0),
      a: st([100, 100, 0]),
      r: an([{ t: at(860), s: [0], e: EZ.back }, { t: at(1260), s: [45] }]),
      s: an([
        { t: at(690), s: [100, 100, 100] }, { t: at(775), s: [106, 93, 100] },
        { t: at(860), s: [100, 100, 100], e: EZ.back }, { t: at(1260), s: [141.42, 141.42, 100] },
      ]),
      p: an([
        { t: at(690), s: [100, 100, 0] }, { t: at(775), s: [100, 103, 0] }, { t: at(860), s: [100, 100, 0] },
        { t: at(1060), s: [100, 91, 0] }, { t: at(1260), s: [100, 100, 0] },
      ].map((kf) => ({ ...kf, ...{} }))),
    },
  };
  // vị trí 2D cần ti/to cho chuyển động không gian
  sheetNull.ks.p.k.forEach((kf, i, arr) => { if (i < arr.length - 1) { kf.to = [0, 0, 0]; kf.ti = [0, 0, 0]; } });

  const cycleLayers = [];
  // 4 vạt góc (vạt sau nằm trên) + bóng của từng vạt
  for (const [nm, cc, m1, m2, d] of [...FLAPS].reverse()) {
    const t0 = at(d), tm = at(d + 150), t1 = at(d + 300);
    const mid = lp(cc, O, 0.5);
    cycleLayers.push(shapeLayer(`${tag}_flap${nm}`, [group('flap', [
      { ty: 'sh', nm: 'flap_path', ks: an([
        { t: t0, s: [path([m1, m2, cc])], e: EZ.foldIn },
        { t: tm, s: [path([m1, m2, mid])], e: EZ.foldOut },
        { t: t1, s: [path([m1, m2, O])] },
      ]) },
      { ty: 'st', nm: 'crease', c: st(col(dark(back, 0.14))), w: st(1.4), lc: 2, lj: 2, ml: 4,
        o: an([{ t: cs, s: [0], h: 1 }, { t: tm, s: [100], h: 1 }, { t: at(860), s: [100], e: EZ.fastOut }, { t: at(1260), s: [0] }]) },
      fill('paper', an([
        { t: t0, s: col(front) },
        { t: tm, s: col(light(front, 0.28)), h: 1 },
        { t: tm + 0.5, s: col(dark(back, 0.16)) },
        { t: t1, s: col(back) },
      ])),
    ])], ip, op, nullInd));
    cycleLayers.push(shapeLayer(`${tag}_flap${nm}_shadow`, [group('shadow', [
      { ty: 'sh', nm: 'shadow_path', ks: an([
        { t: t0, s: [path([m1, m2, cc])], e: EZ.foldIn },
        { t: tm, s: [path([m1, m2, [mid[0] + 3, mid[1] + 5]])], e: EZ.foldOut },
        { t: t1, s: [path([m1, m2, O])] },
      ]) },
      fill('shadow', st(col(INK)), an([{ t: t0, s: [0], e: EZ.inOut }, { t: tm, s: [16], e: EZ.inOut }, { t: t1, s: [0] }])),
    ])], ip, op, nullInd));
  }
  // thân hình thoi (phần giữa tờ không gấp)
  cycleLayers.push(shapeLayer(`${tag}_base`, [group('base', [
    { ty: 'sh', nm: 'base_path', ks: st(path([T, R, B, L])) }, fill('paper', st(col(front))),
  ])], ip, op, nullInd));
  cycleLayers.push(sheetNull);
  // bóng đổ trên mặt đất (không theo tờ)
  cycleLayers.push(shapeLayer(`${tag}_ground`, [group('ground', [
    { ty: 'el', nm: 'ground_ellipse', d: 1, p: st([100, 166]),
      s: an([{ t: at(860), s: [100, 14] }, { t: at(1060), s: [88, 11] }, { t: at(1260), s: [100, 14] }]) },
    fill('shadow', st(col(INK)), an([{ t: at(860), s: [10] }, { t: at(1060), s: [7] }, { t: at(1260), s: [10] }])),
  ])], ip, op));
  layers.push(...cycleLayers);
});

const json = {
  v: '5.7.4', fr: FPS, ip: 0, op: CF * PALETTE.length, w: 200, h: 200, nm: 'loading_fold', ddd: 0, assets: [], layers, markers: [],
};
const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../../public/lottie/loading_fold.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(json));
console.log(`${out}  ${(JSON.stringify(json).length / 1024).toFixed(1)} KB · ${layers.length} layers · ${json.op} frames @${FPS}fps`);
