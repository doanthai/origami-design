// Sinh Lottie JSON "hạc giấy vỗ cánh" (phương án B) — con hạc chạy trên dải loading ở màn Splash.
// Hình học = lab/loading-fold.html concept B (bỏ bóng đất), thêm viền tím đậm cho tương phản trên nền tím + dải vàng.
// Chạy: node scripts/lottie/loading-crane.mjs → public/lottie/loading_crane.json
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FPS = 60, CYCLE = 1000, FRAMES = CYCLE * FPS / 1000, STEP = 2; // lấy mẫu mỗi 2 frame (30 Hz), nội suy tuyến tính

// ── Bảng màu tương phản cao (đặt trên gradient #7952E8 → #5835BE) ──
const COL = {
  outline: '#2A1766',   // viền tím mực: tách hình khỏi nền tím và dải vàng
  body: '#FFCA57',      // Accent Yellow — cùng màu dải tiến độ
  crease: '#F2A93B',    // nửa thân khuất sáng
  wing: '#FFF6DC',      // mặt trên cánh gần: kem sáng (nổi nhất)
  under: '#FFB23E',     // mặt dưới cánh (lộ khi đập xuống)
  far: '#E8992C',       // cánh xa
  farUnder: '#C97F1E',
  streak: '#FFFFFF',
};
const OUTLINE_W = 6;

const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const lerp = (a, b, k) => a + (b - a) * k;
const stroke = (u) => (u < 380 ? eio(u / 380) : 1 - eio((u - 380) / 620)); // xuống 380ms, lên 620ms
const hex = (h) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4));
const col = (h) => [...hex(h), 1];
const st = (v) => ({ a: 0, k: v });
const LIN = { o: { x: 0, y: 0 }, i: { x: 1, y: 1 } };
const samples = []; for (let f = 0; f <= FRAMES; f += STEP) samples.push(f);
const msOf = (f) => (f * 1000 / FPS) % CYCLE;
// kf tuyến tính theo mẫu; hold=true cho giá trị rời rạc (màu mặt cánh)
const sampled = (fn, hold = false) => ({
  a: 1,
  k: samples.map((f, i) => {
    const kf = { t: f, s: fn(f === FRAMES ? 0 : msOf(f)) };
    if (i < samples.length - 1) { if (hold) kf.h = 1; else Object.assign(kf, LIN); }
    return kf;
  }),
});
const path = (pts) => ({ i: pts.map(() => [0, 0]), o: pts.map(() => [0, 0]), v: pts.map((p) => [+p[0].toFixed(2), +p[1].toFixed(2)]), c: true });
const tr = () => ({ ty: 'tr', nm: 'Transform', p: st([0, 0]), a: st([0, 0]), s: st([100, 100]), r: st(0), o: st(100), sk: st(0), sa: st(0) });
const outline = () => ({ ty: 'st', nm: 'outline', c: st(col(COL.outline)), o: st(100), w: st(OUTLINE_W), lc: 2, lj: 2, ml: 4 });
const fill = (nm, c) => ({ ty: 'fl', nm, c, o: st(100), r: 1 });
let IND = 0;
const layerTf = () => ({ o: st(100), r: st(0), p: st([0, 0, 0]), a: st([0, 0, 0]), s: st([100, 100, 100]) });
const layer = (nm, shapes, parent, ks = layerTf()) => ({ ddd: 0, ind: ++IND, ty: 4, nm, ...(parent ? { parent } : {}), sr: 1, ks, ao: 0, shapes, ip: 0, op: FRAMES, st: 0, bm: 0 });
// Hình tĩnh: viền vẽ dưới (stroke đứng sau fill trong danh sách = vẽ trước), fill nằm trên → viền chỉ lộ nửa ngoài, nét gọn
const poly = (nm, pts, color) => ({ ty: 'gr', nm, it: [{ ty: 'sh', nm: 'path', ks: st(path(pts)) }, fill('paper', st(col(color))), outline(), tr()] });

// Null "bob": thân nhấp nhô lệch pha với cánh
const bobInd = ++IND;
const bob = {
  ddd: 0, ind: bobInd, ty: 3, nm: 'crane_bob', sr: 1, ao: 0, ip: 0, op: FRAMES, st: 0, bm: 0,
  ks: { o: st(0), r: st(0), a: st([0, 0, 0]), s: st([100, 100, 100]),
    p: sampled((u) => [0, +(6 * Math.cos(2 * Math.PI * ((u - 180) / CYCLE))).toFixed(2), 0]) },
};
bob.ks.p.k.forEach((kf, i, arr) => { if (i < arr.length - 1) { kf.to = [0, 0, 0]; kf.ti = [0, 0, 0]; } });

const wing = (nm, base, tipAt, colors, lag = 0) => {
  const dn = (u) => stroke((u + CYCLE - lag) % CYCLE);
  return layer(nm, [{ ty: 'gr', nm, it: [
    { ty: 'sh', nm: 'path', ks: sampled((u) => [path([...base, tipAt(dn(u))])]) },
    fill('paper', sampled((u) => col(colors(dn(u), tipAt(dn(u)))), true)),
    outline(), tr(),
  ] }], bobInd);
};

const streak = (nm, y, ph) => layer(nm, [{ ty: 'gr', nm, it: [
  { ty: 'sh', nm: 'path', ks: st({ i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]], v: [[0, y], [14, y]], c: false }) },
  { ty: 'st', nm: 'streak', c: st(col(COL.streak)), o: st(100), w: st(5), lc: 2, lj: 2, ml: 4 },
  tr(),
] }], null, {
  ...layerTf(),
  p: sampled((u) => { const v = ((u / CYCLE) + ph) % 1; return [+lerp(46, 14, v).toFixed(2), 0, 0]; }),
  o: sampled((u) => { const v = ((u / CYCLE) + ph) % 1; return [+(Math.sin(Math.PI * v) * 90).toFixed(1)]; }),
});
// vệt gió: vị trí nhảy về đầu khi v quay vòng — dùng giá trị mẫu nên tại điểm nhảy opacity = 0, không thấy giật

// Thứ tự Lottie: phần tử đầu mảng nằm trên cùng
const layers = [
  wing('wing_near', [[76, 112], [122, 112]], (d) => [lerp(90, 102, d), lerp(26, 178, d)], (d, tip) => (tip[1] > 112 ? COL.under : COL.wing)),
  layer('body', [
    poly('crease', [[100, 112], [144, 112], [100, 144]], COL.crease),
    poly('body', [[56, 112], [144, 112], [100, 144]], COL.body),
    poly('head', [[155, 56], [164, 54], [180, 72]], COL.body),
    poly('neck', [[118, 112], [138, 112], [160, 58]], COL.body),
    poly('tail', [[60, 112], [80, 112], [30, 62]], COL.body),
  ], bobInd),
  wing('wing_far', [[88, 110], [128, 110]], (d) => [lerp(116, 122, d), lerp(34, 168, d)], (d) => (d > 0.5 ? COL.farUnder : COL.far), 60),
  bob,
  streak('streak_top', 96, 0),
  streak('streak_low', 128, 0.45),
];

const json = { v: '5.7.4', fr: FPS, ip: 0, op: FRAMES, w: 200, h: 200, nm: 'loading_crane', ddd: 0, assets: [], layers, markers: [] };
const out = resolve(dirname(fileURLToPath(import.meta.url)), '../../public/lottie/loading_crane.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(json));
console.log(`${out}  ${(JSON.stringify(json).length / 1024).toFixed(1)} KB · ${FRAMES} frames @${FPS}fps`);
