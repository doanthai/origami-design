// Picture Fold (mode 1, "Lộ hình") and Shape Fold (mode 2, "Khớp hình") — the two paper games of the Game tab.
// The approved web prototype of the games (app repo: tools/papergame/web), copied in as plain JS and mounted straight into the
// React tree (no iframe): one instance for the whole page, its root moved between the screens that show it (PaperGames.tsx).
// Sections, in order: geometry (engine) · line art · sound · chapter gift · difficulty survey · the game (table, album, hub cards).
// Differences from the web page: English text; the app's wallet, simulated rewarded ad, toast and Back; no ad buttons when ads are
// off; sizes in layout px (the phone frame is scaled); its review controls are in the prototype's review panel; data per variant.
import { DATA1, DATA2, NAMES, ARTS } from './levels.js';
import { HUB_HTML, GAME_HTML } from './markup.js';
import { NO_ADS, THEME } from '../variant';
import './game.css';

let game = null;
/** The one game instance (created on first use, lives as long as the page). */
export function paperGame() { return game || (game = boot()); }

function boot() {
const root = document.createElement('div'); root.className = 'pg'; root.innerHTML = GAME_HTML;
const hubBox = document.createElement('div'); hubBox.className = 'pg pg-hub'; hubBox.innerHTML = HUB_HTML;
const $ = id => root.querySelector('#' + id) || hubBox.querySelector('#' + id), all = q => [...root.querySelectorAll(q), ...hubBox.querySelectorAll(q)];
const KEY = k => 'origami-fold-' + k + (NO_ADS ? '-clean' : THEME === 'vibrant' ? '-vibrant' : '');   // like the prototype's player key
const hooks = {};   // from the screen that shows the game: coins(delta), open(mode), exit(), reward(earned, closed), toast(text), asking(open)
let NOADS = true, seq = 0;   // seq: changes on every attach / detach, so a pending screen change of a screen that left does nothing
// A box in layout px of the game layer (fly-in coins, confetti): the prototype's phone frame is scaled with a transform.
const box2 = e => { const R = root.getBoundingClientRect(), r = e.getBoundingClientRect(), k = root.offsetWidth / (R.width || 1); return { left: (r.left - R.left) * k, top: (r.top - R.top) * k, width: r.width * k, height: r.height * k }; };
const mid = e => { const b = box2(e); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };

// ═════════════ engine ═════════════
// Giấy = danh sách lớp lồi, dưới -> trên. m: ma trận affine toạ độ tờ giấy -> màn chơi. up: đang ngửa mặt trước.
const side = (p, L) => (p[0] - L.x) * L.nx + (p[1] - L.y) * L.ny;
const area = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const mul = (A, B) => [A[0]*B[0]+A[2]*B[1], A[1]*B[0]+A[3]*B[1], A[0]*B[2]+A[2]*B[3], A[1]*B[2]+A[3]*B[3], A[0]*B[4]+A[2]*B[5]+A[4], A[1]*B[4]+A[3]*B[5]+A[5]];
const app = (M, p) => [M[0]*p[0]+M[2]*p[1]+M[4], M[1]*p[0]+M[3]*p[1]+M[5]];
const inv = M => { const d = M[0]*M[3]-M[1]*M[2]; return [M[3]/d, -M[1]/d, -M[2]/d, M[0]/d, (M[2]*M[5]-M[3]*M[4])/d, (M[1]*M[4]-M[0]*M[5])/d]; };
function clip(P, L, s) {
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], a = side(p, L) * s, b = side(q, L) * s;
    if (a >= 0) out.push(p);
    if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-7; });
}
// Xoay nửa giấy quanh nếp một góc t (0 = phẳng, PI = gấp hẳn); lift = độ nghiêng camera.
function turn(L, t, lift = 0) {
  const k = 1 - Math.cos(t), z = Math.sin(t) * lift, c = L.x * L.nx + L.y * L.ny;
  return [1 - k * L.nx * L.nx, -k * L.nx * L.ny - z * L.nx, -k * L.nx * L.ny, 1 - k * L.ny * L.ny - z * L.ny, k * c * L.nx, k * c * L.ny + z * c];
}
const sheet = P => [{ p: P, m: [1, 0, 0, 1, 0, 0], up: true }];
function split(layers, L) {
  const st = [], mv = [];
  for (const l of layers) {
    const a = clip(l.p, L, -1), b = clip(l.p, L, 1);
    if (a.length > 2 && Math.abs(area(a)) > 1e-6) st.push({ ...l, p: a });
    if (b.length > 2 && Math.abs(area(b)) > 1e-6) mv.push({ ...l, p: b });
  }
  return { st, mv };
}
const over = (mv, M) => mv.map(l => ({ p: l.p.map(p => app(M, p)), m: mul(M, l.m), up: !l.up })).reverse();
function fold(layers, L) { const { st, mv } = split(layers, L); return st.concat(over(mv, turn(L, Math.PI))); }
// Kéo điểm G tới P: nếp gấp là đường trung trực, phía chứa G là phía lật.
function bisect(G, P) { const dx = G[0] - P[0], dy = G[1] - P[1], d = Math.hypot(dx, dy); return d < 1e-9 ? null : { x: (G[0] + P[0]) / 2, y: (G[1] + P[1]) / 2, nx: dx / d, ny: dy / d }; }
const refl = (p, L) => { const d = side(p, L); return [p[0] - 2 * d * L.nx, p[1] - 2 * d * L.ny]; };
function inside(P, x, y, e = 1e-6) {
  let pos = false, neg = false;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const c = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / l;
    if (c > e) pos = true; else if (c < -e) neg = true;
    if (pos && neg) return false;
  }
  return true;
}
const hit = (layers, x, y, e) => layers.some(l => inside(l.p, x, y, e));
// Cắt mọi cạnh tại các giao điểm, giữ những đoạn mà [pick](bên trái, bên phải) chọn rồi nối lại thành chuỗi.
function trace(layers, at, pick) {
  const E = [], seen = new Map(), e3 = 1e-3;
  for (const l of layers) l.p.forEach((p, i) => E.push([p, l.p[(i + 1) % l.p.length]]));
  for (const [a, b] of E) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), T = [0, 1], x0 = Math.min(a[0], b[0]) - e3, x1 = Math.max(a[0], b[0]) + e3, y0 = Math.min(a[1], b[1]) - e3, y1 = Math.max(a[1], b[1]) + e3;
    for (const [c, d] of E) {
      if (Math.max(c[0], d[0]) < x0 || Math.min(c[0], d[0]) > x1 || Math.max(c[1], d[1]) < y0 || Math.min(c[1], d[1]) > y1) continue;
      const ex = d[0] - c[0], ey = d[1] - c[1], k = dx * ey - dy * ex;
      if (Math.abs(k) > 1e-9) { const t = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / k; if (t > 0 && t < 1) T.push(t); }
      else for (const q of [c, d]) { const t = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / len / len; if (t > 0 && t < 1) T.push(t); }
    }
    T.sort((x, y) => x - y);
    for (let i = 0; i + 1 < T.length; i++) {
      if ((T[i + 1] - T[i]) * len < 1e-4) continue;
      const p = [a[0] + dx * T[i], a[1] + dy * T[i]], q = [a[0] + dx * T[i + 1], a[1] + dy * T[i + 1]];
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ox = -dy / len * 2e-4, oy = dx / len * 2e-4, w = pick(at(mx + ox, my + oy), at(mx - ox, my - oy));
      if (!w) continue; const s = w > 0 ? [p, q] : [q, p]; seen.set(s.flat().map(v => Math.round(v * 2e3)).join(), s);
    }
  }
  const segs = [...seen.values()], loops = [], open = [], near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 2e-3;
  while (segs.length) {
    const loop = segs.pop().slice(); let closed = false;
    for (;;) { const i = segs.findIndex(s => near(s[0], loop[loop.length - 1])); if (i < 0) break; const s = segs.splice(i, 1)[0]; if (near(s[1], loop[0])) { closed = true; break; } loop.push(s[1]); }
    if (!closed) for (;;) { const i = segs.findIndex(s => near(s[1], loop[0])); if (i < 0) break; loop.unshift(segs.splice(i, 1)[0][0]); }
    const n = loop.length, out = loop.filter((p, i) => { if (!closed && (!i || i === n - 1)) return true; const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-5; });
    if (out.length > (closed ? 2 : 1)) (closed ? loops : open).push(out);
  }
  return { loops, open };
}
// Viền bao của hợp các lớp. (Hai cạnh trùng nhau lệch một phần nghìn có thể bỏ lại mẩu thừa hở: không tính.)
function outline(layers) { const { loops, open } = trace(layers, (x, y) => hit(layers, x, y, 0), (a, b) => a === b ? 0 : a ? 1 : -1); return loops.length ? loops : open; }
const topOf = (layers, x, y) => { for (let i = layers.length - 1; i >= 0; i--) if (inside(layers[i].p, x, y, 0)) return layers[i]; return null; };
// Ranh giới hai màu nhìn thấy bên trong hình (mặt màu bên trái).
function seams(layers) { const f = (x, y) => { const t = topOf(layers, x, y); return t ? t.up ? 2 : 1 : 0; }, { loops, open } = trace(layers, f, (a, b) => !a || !b || a === b ? 0 : a > b ? 1 : -1); return [...loops.map(o => [...o, o[0]]), ...open]; }
// Điểm kiểu Paperama: 1 - (phần thừa + phần thiếu) / diện tích hình mục tiêu.
const GRID = 110;
// duo: phân biệt mặt đang thấy (2 = mặt màu, 1 = mặt nhạt), dùng cho màn khớp cả màu.
function mask(layers, duo) {
  const m = new Uint8Array(GRID * GRID), u = GRID / 1.4, lo = v => Math.max(0, Math.floor((v + .2) * u) - 1), hi = v => Math.min(GRID - 1, Math.ceil((v + .2) * u));
  for (const { p, up } of layers) { const X = p.map(q => q[0]), Y = p.map(q => q[1]), i0 = lo(Math.min(...X)), i1 = hi(Math.max(...X)), j1 = hi(Math.max(...Y));
    for (let j = lo(Math.min(...Y)); j <= j1; j++) for (let i = i0; i <= i1; i++) if ((duo || !m[j * GRID + i]) && inside(p, -.2 + (i + .437) / u, -.2 + (j + .561) / u, 1e-4)) m[j * GRID + i] = duo && up ? 2 : 1; }
  return m;
}
function score(a, b) { let t = 0, d = 0; for (let i = 0; i < a.length; i++) { if (b[i]) t++; if (a[i] !== b[i]) d++; } return Math.max(0, 1 - d / t); }

// ═════════════ art ═════════════
// Tranh trong khung 100 x 100, đọc từ ARTS — cùng cách vẽ với art.mjs ▸ svgOf và PaperArt.kt ▸ drawArt.
const INK = '#252039', ART_OPS = {};
function art(g, key) {
  const ops = ART_OPS[key] = ART_OPS[key] || ARTS[key].split('\n').map(s => { const t = s.split(' '), o = t[0]; return { o, t, p: /[zc]/i.test(o) ? new Path2D(t.slice(3).join(' ')) : /l/i.test(o) ? new Path2D(t.slice(2).join(' ')) : null }; });
  const dot = (x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); };
  const pen = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; };
  const face = (x, y, s, c, sleep) => {
    for (const k of [-1, 1]) { const e = x + k * 8 * s; if (sleep) { pen(INK, 2.2 * s); g.beginPath(); g.ellipse(e, y, 3.4 * s, 3 * s, 0, 0, Math.PI); g.stroke(); } else { dot(e, y, 2.7 * s, INK); dot(e + .8 * s, y - .9 * s, .9 * s, '#fff'); } dot(x + k * 14 * s, y + 5 * s, 3 * s, c); }
    pen(INK, 2.2 * s); g.beginPath(); g.arc(x, y + 2.5 * s, 4 * s, .35, 2.8); g.stroke();
  };
  const one = ({ o, t, p }) => {
    if (/z/i.test(o)) { g.fillStyle = '#' + t[1]; g.fill(p); if (+t[2]) { pen(INK, +t[2]); g.stroke(p); } }
    else if (/l/i.test(o)) { pen(INK, +t[1]); g.stroke(p); } else if (/c/i.test(o)) { pen('#' + t[1], +t[2]); g.stroke(p); }
    else if (/o/i.test(o)) { g.beginPath(); g.ellipse(+t[3], +t[4], +t[5], +(t[6] ?? t[5]), 0, 0, 7); g.fillStyle = '#' + t[1]; g.fill(); if (+t[2]) { pen(INK, +t[2]); g.stroke(); } }
    else face(+t[1], +t[2], +(t[3] ?? 1), '#' + (t[4] ?? 'FF8FA8'), o === 's');
  };
  for (const q of ops) { one(q); if (q.o < 'a') { g.save(); g.translate(100, 0); g.scale(-1, 1); one(q); g.restore(); } }
}

// ═════════════ sound ═════════════
// Âm thanh tổng hợp ngay trong trang (WebAudio), không dùng file ngoài.
// Nhạc nhiều lớp: mỗi nếp gấp đúng mở thêm một lớp. Tiếng gấp luôn lấy nốt trong hợp âm đang chơi.
const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
const REST = 0;
// Hợp âm: [bass, các nốt đệm]
const Cmaj = [36, 60, 64, 67, 71], Am7 = [33, 57, 60, 64, 67], Fmaj = [29, 57, 60, 65, 69], G6 = [31, 55, 59, 62, 64], Em7 = [28, 55, 59, 64, 67], Dm7 = [38, 57, 60, 62, 65], Gsus = [31, 55, 60, 62, 67], Bbmaj = [34, 58, 62, 65, 69];
const SONG = {
  // Lộ hình: vui, ấm, kalimba. Mỗi ô nhịp 8 nốt móc đơn.
  1: { bpm: 96, swing: .16, lead: 'kalimba',
    ch: [Cmaj, Am7, Fmaj, G6, Cmaj, Em7, Fmaj, Gsus, Cmaj, Am7, Fmaj, G6, Am7, Fmaj, G6, Cmaj, Fmaj, G6, Em7, Am7, Dm7, G6, Cmaj, Gsus],
    mel: [[76, 0, 79, 0, 76, 74, 72, 0], [0, 72, 74, 76, 0, 69, 0, 0], [72, 0, 74, 72, 69, 0, 67, 0], [0, 67, 69, 0, 71, 0, 74, 0], [76, 0, 79, 0, 81, 79, 76, 0], [0, 74, 76, 0, 71, 0, 67, 0], [69, 72, 0, 74, 72, 0, 69, 0], [67, 0, 0, 72, 74, 0, 0, 0],
      [76, 0, 79, 0, 76, 74, 72, 0], [0, 72, 74, 76, 0, 79, 0, 0], [81, 0, 79, 76, 72, 0, 74, 0], [0, 71, 74, 0, 79, 0, 74, 0], [76, 0, 72, 0, 69, 72, 0, 0], [0, 69, 72, 0, 77, 76, 72, 0], [74, 0, 71, 74, 0, 67, 71, 0], [72, 0, 0, 0, 0, 0, 0, 0],
      [81, 0, 0, 79, 77, 0, 76, 0], [74, 0, 0, 76, 74, 0, 71, 0], [79, 0, 0, 76, 74, 0, 71, 0], [72, 0, 69, 0, 0, 0, 64, 0], [65, 69, 72, 0, 77, 0, 76, 0], [74, 0, 71, 0, 67, 0, 71, 0], [72, 0, 76, 0, 79, 0, 84, 0], [0, 0, 79, 0, 74, 0, 0, 0]] },
  // Khớp hình: chậm, thư giãn để tập trung, đàn phím điện.
  2: { bpm: 78, swing: .22, lead: 'keys',
    ch: [Fmaj, Em7, Dm7, Cmaj, Fmaj, G6, Am7, Am7, Bbmaj, Am7, Dm7, G6, Fmaj, Em7, Dm7, Gsus],
    mel: [[72, 0, 0, 76, 0, 0, 74, 0], [0, 0, 71, 0, 67, 0, 0, 0], [69, 0, 0, 72, 0, 0, 74, 0], [0, 76, 0, 0, 72, 0, 0, 0], [0, 0, 77, 0, 76, 0, 72, 0], [74, 0, 0, 71, 0, 0, 0, 0], [0, 0, 72, 0, 76, 0, 79, 0], [0, 76, 0, 0, 0, 0, 0, 0],
      [77, 0, 0, 74, 0, 0, 70, 0], [72, 0, 0, 0, 69, 0, 0, 0], [0, 0, 65, 69, 0, 72, 0, 0], [71, 0, 0, 74, 0, 0, 0, 0], [81, 0, 0, 79, 0, 76, 0, 0], [0, 0, 74, 0, 71, 0, 0, 0], [72, 0, 69, 0, 65, 0, 0, 0], [0, 67, 0, 0, 72, 0, 0, 0]] },
};
// Dựng toàn bộ bàn trộn trên một context bất kỳ (chạy thật hoặc xuất file).
function studio(ac) {
  const out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.attack.value = .004; out.release.value = .18; out.connect(ac.destination);
  const gain = (v, to) => { const n = ac.createGain(); n.gain.value = v; n.connect(to); return n; };
  const music = gain(.8, out), duck = gain(1, music), fx = gain(.9, out);
  // Tiếng vang phòng nhỏ
  const len = Math.floor(ac.sampleRate * 1.7), ir = ac.createBuffer(2, len, ac.sampleRate); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { lp += (rnd() - lp) * .35; d[i] = lp * Math.pow(1 - i / len, 3.2); } }
  const rev = ac.createConvolver(); rev.buffer = ir; const wet = gain(.5, duck), fwet = gain(.35, fx), rev2 = ac.createConvolver(); rev2.buffer = ir; rev.connect(wet); rev2.connect(fwet);
  const layer = { pad: gain(1, duck), bass: gain(1, duck), lead: gain(1, duck), perc: gain(1, duck), top: gain(1, duck) };
  for (const k of ['pad', 'lead', 'top']) layer[k].connect(gain(k === 'pad' ? .5 : .75, rev));
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  function osc(type, f, t, d, v, to, a = .004, det = 0) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; env(g, t, a, v, d); o.connect(g).connect(to); o.start(t); o.stop(t + a + d + .05); return o; }
  const I = {
    kalimba(n, t, v, to) { const f = mtof(n); osc('sine', f, t, 1.1, v, to, .003); osc('sine', f * 2, t, .5, v * .22, to, .002); osc('triangle', f * 5.42, t, .07, v * .2, to, .001); },
    keys(n, t, v, to) { const f = mtof(n), c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(); c.frequency.value = f; m.frequency.value = f * 2; mg.gain.setValueAtTime(f * .9, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + .5); m.connect(mg).connect(c.frequency); env(g, t, .006, v, 1.5); c.connect(g).connect(to); c.start(t); m.start(t); c.stop(t + 1.6); m.stop(t + 1.6); osc('sine', f, t, 1.2, v * .35, to, .004, 6); },
    bell(n, t, v, to) { const f = mtof(n); osc('sine', f, t, 1.4, v, to, .002); osc('sine', f * 2.76, t, .4, v * .25, to, .001); osc('sine', f * 4, t, .2, v * .12, to, .001); },
    bass(n, t, d, v, to) { osc('sine', mtof(n), t, d, v, to, .012); osc('triangle', mtof(n + 12), t, d * .6, v * .28, to, .008); },
    pad(n, t, d, v, to) { for (const det of [-7, 7]) { const o = ac.createOscillator(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = mtof(n); o.detune.value = det; b.type = 'lowpass'; b.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.linearRampToValueAtTime(.0001, t + d * 1.15); o.connect(b).connect(g).connect(to); o.start(t); o.stop(t + d * 1.2); } },
    kick(t, v, to) { const o = osc('sine', 110, t, .2, v, to, .002); o.frequency.exponentialRampToValueAtTime(46, t + .12); },
    wood(n, t, v, to) { const f = mtof(n); osc('sine', f, t, .42, v, to, .003); osc('sine', f * 3.93, t, .07, v * .3, to, .001); },
    rim(t, v, to) { osc('sine', 660, t, .05, v, to, .002).frequency.exponentialRampToValueAtTime(520, t + .05); },
  };
  // Một ô nhịp của bản nhạc
  function bar(song, i, t0) {
    const S = SONG[song], n = i % S.ch.length, ch = S.ch[n], mel = S.mel[n], b = 60 / S.bpm, at = k => t0 + (k * .5 + (k % 2 ? S.swing * .5 : 0)) * b, slow = song === 2;
    ch.slice(1).forEach((m, j) => I.pad(m, t0, b * 4, .028, layer.pad));
    if (slow) { ch.slice(1).forEach((m, j) => { I.keys(m, at(0) + j * .018, .05, layer.pad); if (n % 2) I.keys(m, at(5) + j * .014, .03, layer.pad); }); }
    else { const arp = [1, 3, 2, 4, 2, 3, 1, 3]; arp.forEach((x, k) => { if (k !== 4) I.kalimba(ch[x], at(k), k % 2 ? .035 : .055, layer.pad); }); }
    I.bass(ch[0] + 12, at(0), b * 1.6, .2, layer.bass); I.bass(ch[0] + (n % 4 === 3 ? 19 : 12), at(slow ? 5 : 3), b * .7, .12, layer.bass); if (!slow) I.bass(ch[0] + 12, at(6), b * .6, .12, layer.bass);
    mel.forEach((m, k) => { if (m) I[S.lead](m, at(k), (k % 4 ? .13 : .17) * (slow ? .8 : 1), layer.lead); });
    I.kick(at(0), .34, layer.perc); if (!slow || n % 2) I.kick(at(slow ? 5 : 4), .24, layer.perc); I.rim(at(slow ? 4 : 2), .07, layer.perc); if (!slow) I.rim(at(6), .07, layer.perc);
    mel.forEach((m, k) => { if (m && (k === 0 || k === 4)) I.bell(m + 12, at(k) + .01, .045, layer.top); });
    return b * 4;
  }
  const toFx = gain(1, fx); toFx.connect(gain(.5, rev2));
  // Hiệu ứng: chỉ có nốt nhạc mềm (đàn gỗ, kalimba, chuông), không có tiếng nhiễu hay sột soạt.
  const glide = (a, b, t, d, v) => osc('sine', a, t, d, v, toFx, .012).frequency.exponentialRampToValueAtTime(b, t + d);
  const S = {
    tap(t) { glide(520, 400, t, .07, .2); },
    grab(t) { glide(300, 390, t, .08, .16); },
    flip(t) { glide(260, 520, t, .2, .07); },
    land(t, n) { osc('sine', 150, t, .12, .34, fx, .003).frequency.exponentialRampToValueAtTime(75, t + .12); if (n) { I.wood(n - 12, t, .3, toFx); I.kalimba(n, t + .012, .2, toFx); I.bell(n + 12, t + .02, .035, toFx); } },
    crease(t, n) { S.land(t + .11, n); },
    snap(t) { I.wood(88, t, .13, toFx); },
    // Càng khớp, nốt càng cao
    step(t, i) { I.wood([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84][i], t, .1, toFx); },
    star(t, i) { [0, 7].forEach((d, k) => I.bell([79, 83, 86][i] + d, t + k * .07, .12, toFx)); },
    wrong(t) { I.wood(57, t, .3, toFx); I.wood(53, t + .17, .3, toFx); osc('sine', 110, t + .17, .25, .16, toFx, .01); },
    open(t, n) { glide(440, 280, t, .14, .06); if (n) I.wood(n - 12, t, .18, toFx); },
    sweep(t) { [84, 88, 91, 96].forEach((m, k) => I.bell(m, t + .08 + k * .05, .045, toFx)); },
    win(t) { [[60, 0], [64, .1], [67, .2], [72, .3], [76, .42], [79, .42], [84, .62]].forEach(([m, d]) => { I.kalimba(m, t + d, .18, toFx); I.bell(m + 12, t + d, .04, toFx); }); I.bass(48, t + .42, 1, .22, toFx); [60, 64, 67, 72].forEach(m => I.pad(m, t + .4, 1.3, .03, toFx)); },
    next(t) { I.wood(67, t, .16, toFx); I.wood(74, t + .09, .16, toFx); },
  };
  return { ac, out, music, duck, fx, layer, bar, S, I };
}
// Trình phát trong trang
const sound = (() => {
  let R = null, live = false, song = 1, idx = 0, nextT = 0, timer = 0, chord = Cmaj, level = 0;
  const opt = { music: true, fx: true, buzz: true }; try { Object.assign(opt, JSON.parse(localStorage.getItem(KEY('sound')) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY('sound'), JSON.stringify(opt)); } catch (e) {} };
  const set = (p, v, t = .25) => { const n = R.ac.currentTime; p.cancelScheduledValues(n); p.setTargetAtTime(v, n, t); };
  const MIX = { pad: [1, 1, 1, 1], bass: [.35, 1, 1, 1], lead: [.5, .8, 1, 1], perc: [0, .45, .85, 1], top: [0, 0, .7, 1] };
  function mix(x) { level = x; if (!R) return; const p = Math.min(2.999, Math.max(0, x * 3)), i = Math.floor(p), f = p - i; for (const k in MIX) set(R.layer[k].gain, MIX[k][i] + (MIX[k][i + 1] - MIX[k][i]) * f, .4); }
  function pump() { if (!R || R.ac.state !== 'running') return; const n = R.ac.currentTime; if (nextT < n) nextT = n + .06; while (nextT < n + 1.2) { if (opt.music) { const c = SONG[song].ch[idx % SONG[song].ch.length]; setTimeout(() => chord = c, Math.max(0, (nextT - n) * 1000)); nextT += R.bar(song, idx++, nextT); } else nextT += 1; } }
  function wake() {
    if (!live) return;
    if (!R) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; R = studio(new C()); R.music.gain.value = opt.music ? .8 : 0; mix(level); timer = setInterval(pump, 250); }
    if (R.ac.state === 'suspended' && !document.hidden) R.ac.resume().then(pump, () => {}); else pump();
  }
  document.addEventListener('visibilitychange', () => { if (R && live) document.hidden ? R.ac.suspend() : R.ac.resume(); });
  for (const e of ['pointerdown', 'pointerup', 'keydown']) root.addEventListener(e, wake, { capture: true });
  return {
    // on = a game screen is showing: sound may start (on the next touch); off = silent, context suspended
    live(on) { live = on; if (!R) return; if (on) wake(); else R.ac.suspend(); },
    opt, mix, get on() { return !!R && R.ac.state === 'running'; }, get peak() { return R; },
    toggle(k) { opt[k] = !opt[k]; save(); if (R && k === 'music') set(R.music.gain, opt.music ? .8 : 0, .12); },
    tune(s) { if (s !== song) { song = s; idx = 0; if (R) { nextT = Math.max(R.ac.currentTime + .05, nextT); } } },
    // i: nếp thứ mấy -> nốt cao dần, luôn thuộc hợp âm đang vang
    note: i => { const c = chord.slice(1).map(n => n + 12).sort((a, b) => a - b); return c[i % c.length] + 12 * Math.floor(i / c.length); },
    play(k, a, d = 0) { if (!R || !opt.fx || R.ac.state !== 'running') return; R.S[k](R.ac.currentTime + .005 + d, a); },
    dip(sec) { if (!R) return; const n = R.ac.currentTime, g = R.duck.gain; g.cancelScheduledValues(n); g.setTargetAtTime(.22, n, .06); g.setTargetAtTime(1, n + sec, .5); },
    buzz(p) { if (opt.buzz && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} },
  };
})();

// ═════════════ chapter gift ═════════════
// ---------- quà cuối chương: chong chóng giấy 4 cánh = 4 phần quà (3 coin + 1 món trong app) ----------
// Remote Config: rw_chapter_gift (1 = bật) · rw_chapter_coins (50,100,150) · rw_chapter_weights (1,1,1,1) · rw_chapter_rerolls (3).
// Kết quả được lưu ngay lúc bắt đầu quay: tắt app rồi mở lại vẫn ra đúng phần quà đó, không quay lại miễn phí được.
const GIFT = { coins: [50, 100, 150], weights: [1, 1, 1, 1] };
// Giấy màu cho Khớp hình: thay màu + hoa văn mặt trước, mặt sau là màu nhạt của nó như giấy thường.
const PAPERS = [['gold', 'Sunny gold', '#D08A0E', 'wave'], ['night', 'Starry night', '#3D429F', 'star'], ['sakura', 'Sakura', '#DB4B82', 'petal'], ['jade', 'Jade', '#14826C', 'grid'], ['maple', 'Maple', '#C9472B', 'zig'], ['candy', 'Candy', '#A546C4', 'dot']].map(([id, n, c, k]) => ({ id, n, c, k }));
// Hai loại kia lấy từ app (ModelShop.giftCandidate, PaperTheme); ở đây chỉ là tên mẫu để xem thử.
const STOCK = { paper: PAPERS.map(p => p.id), model: ['Paper crane'], bg: ['2', '3', '4', '5'] };
const skin = () => PAPERS.find(p => p.id === bank.skin), dye = l => l.f && skin() ? skin().c : l.c, weave = l => l.f && skin() ? skin().k : WASHI[lv2.indexOf(l) % 6];
const wear = id => { bank.skin = id; stash(); for (const l of recent.splice(0)) l.tex = null; if (st && mode === 2 && view === 'play') washi(lv()); };

const chapOf = (m, i) => `${m}:${LV(m)[i].ch}`, chapRange = i => { const a = Math.floor(i / 10) * 10; return [...Array(10)].map((_, j) => a + j); };
const leftIn = (m, i) => chapRange(i).filter(j => !save[m][j]).length, giftDue = (m, i) => !leftIn(m, i) && !bank.gifts[chapOf(m, i)];

const COIN = '<circle r="9.250"/><path class="d" d="M0-5.100 4.600 0 0 5.100-4.600 0Z"/><path d="M-4.600 0h9.200"/>', coinArt = (x, y, s) => `<g class="coin" transform="translate(${x} ${y}) scale(${s})">${COIN}</g>`;
// Hình món quà trong khung ±24, tâm 0,0
function giftArt(p) {
  if (p.coins) return p.size === 2 ? coinArt(-9, 5, 1.35) + coinArt(9, 5, 1.35) + coinArt(0, -8, 1.45) : p.size === 1 ? coinArt(-8, -3, 1.45) + coinArt(8, 4, 1.45) : coinArt(0, 0, 1.75);
  if (p.type === 'paper') { const q = PAPERS.find(x => x.id === p.id); return `<g transform="rotate(-8)" stroke="#252039" stroke-width="1.800" stroke-linejoin="round"><path d="M-18-18H18V18H-18Z" fill="${q.c}"/><path d="M18-2V18H-2Z" fill="${mix(q.c, '#FFFFFF', .42)}"/><path d="M-12-9q4-7 8 0M2-9q4-7 8 0M-14 4q4-7 8 0" fill="none" stroke="#fff" stroke-opacity=".55"/></g>`; }
  if (p.type === 'bg') return '<g stroke="#252039" stroke-width="1.800" stroke-linejoin="round"><rect x="-21" y="-17" width="42" height="34" rx="6" fill="#BFE3FF"/><circle cx="9" cy="-7" r="4.500" fill="#FFCA57"/><path d="M-21 8-9-5 2 8l6-6 13 9v0q0 6-6 6h-30q-6 0-6-6Z" fill="#6FCBA2"/></g>';
  return `<g transform="translate(-23 -20) scale(.62)" stroke="#252039" stroke-width="2.800" stroke-linejoin="round"><path d="M3 10 28 42 15 47Z" fill="#2A7DC9"/><path d="M24 42 34 3 48 38Z" fill="#8CC8FF"/><path d="M39 46 53 11 62 15 51 49Z" fill="#4B9BFF"/><path d="M53 11 74 25 61 22Z" fill="#FFCA57"/><path d="M10 43 53 40 37 62Z" fill="#5BA6F5"/><path d="M14 43 29 18 47 42 37 62Z" fill="#A9D7FF"/></g>`;
}
const giftName = p => p.coins ? p.coins + ' coins' : p.type === 'paper' ? PAPERS.find(x => x.id === p.id).n + ' paper' : p.type === 'bg' ? 'Mini Fold background ' + p.id : p.id + ' model';

let G4 = null;   // { key, prizes, w: phần đã trúng, left: số lần quay lại, end: làm gì sau khi nhận }
function prizesFor() {
  const kinds = ['paper', 'model', 'bg'], n = Object.keys(bank.gifts).length; let item = null;
  for (let j = 0; j < 3 && !item; j++) { const type = kinds[(n + j) % 3], id = STOCK[type].find(x => !bank.items.includes(type + x)); if (id) item = { type, id }; }
  const c = GIFT.coins.map((coins, size) => ({ coins, size })); return [c[0], item || { coins: 250, size: 2 }, c[1], c[2]];
}
function draw4(skip) { const W = GIFT.weights.map((w, j) => j === skip ? 0 : RC.roll === 1 ? +(j !== 1) : RC.roll === 2 ? +(j === 1) : w), T = W.reduce((a, b) => a + b, 0); let r = Math.random() * T; if (!T) return (skip + 2) % 4; return Math.max(0, W.findIndex(w => (r -= w) < 0)); }

const BLADE = ['#FF8DB3', '#7952E8', '#62B4FF', '#4FC08D'];
let ang = 0, whirl = null;   // whirl = { from, to, t0, ms, end }
function setFan(a) { ang = a; $('fan').firstChild.setAttribute('transform', `rotate(${a})`); all('#fan .tag').forEach(e => e.setAttribute('transform', `translate(0 -100) rotate(${-a - e.dataset.j * 90})`)); }
function fanTick() {
  if ($('gift').hidden) return; const now = performance.now();
  if (whirl) { const w = whirl, k = unit((now - w.t0) / w.ms), a = lerp(w.from, w.to, 1 - Math.pow(1 - k, 3.4)); if (Math.floor((a + 45) / 90) !== Math.floor((ang + 45) / 90)) { replayClass($('pin'), 'tick'); sound.play('step', 2 + Math.round(6 * k)); } setFan(a); if (k === 1) { whirl = null; w.end(); } }
  else if (!RM) setFan(ang + (G4 && G4.shown ? .12 : Math.cos(now / 900) * .09));
  requestAnimationFrame(fanTick);
}
const footTo = e => { const f = $('gfoot'); f.style.height = e.offsetHeight + 'px'; };
// Mở màn quà cho một chương; end() chạy sau khi nhận xong.
function openGift(m, i, end) {
  const key = chapOf(m, i), old = bank.open && bank.open.key === key ? bank.open : null, k = Math.floor(i / 10);
  G4 = { key, prizes: old ? old.prizes : prizesFor(), w: old ? old.w : -1, left: old ? old.left : NOADS ? 0 : RC.rerolls, end, title: `Chapter ${k + 1} gift` };
  $('fan').innerHTML = '<g>' + G4.prizes.map((p, j) => `<g transform="rotate(${j * 90})"><g transform="rotate(27)"><path d="M0 0-128-128H0Z" fill="${BLADE[j]}"/><path d="M0 0V-128L64-64Z" fill="${mix(BLADE[j], '#FFFFFF', .55)}"/><path d="M0 0-128-128H0Z" fill="none" class="rim"/><path d="M0 0V-128L64-64Z" fill="none" class="rim"/></g><g class="tag" data-j="${j}"><circle r="43" class="sh" cy="3"/><circle r="43" fill="#fff"/><g transform="${p.coins ? 'translate(0 -9)' : 'scale(1.32)'}">${giftArt(p)}</g>${p.coins ? `<text y="31">${p.coins}</text>` : ''}</g></g>`).join('') + '<circle r="15" class="hub"/></g>';
  $('gift').hidden = false; purse(bank.coins); whirl = null; setFan(0); sound.mix(.7); idleGift(); requestAnimationFrame(fanTick); if (old) reveal(true);
}
function idleGift() { const g = $('gift'); G4.shown = false; g.className = ''; $('gbig').textContent = G4.title; $('spin').disabled = false; $('gcrane').setAttribute('class', 'crane'); footTo($('gidle')); }
function spin() {
  if (!G4 || whirl) return; const first = G4.w < 0; if (G4.shown) { G4.shown = false; $('gift').className = ''; $('gbig').textContent = G4.title; footTo($('gidle')); }
  G4.w = draw4(first ? -1 : G4.w); bank.open = { key: G4.key, prizes: G4.prizes, w: G4.w, left: G4.left }; stash();
  $('spin').disabled = true; $('gcrane').setAttribute('class', 'crane blow'); $('gift').classList.add('spin');
  const to = Math.ceil(ang / 360) * 360 + (first ? 5 : 4) * 360 + (4 - G4.w) * 90, off = (Math.random() - .5) * 50;
  const stop = () => { whirl = { from: ang, to, t0: performance.now(), ms: 320, end: () => setTimeout(() => G4 && reveal(), 260) }; };
  if (RM) { setFan(to); reveal(); } else whirl = { from: ang, to: to + off, t0: performance.now(), ms: 3900, end: stop };
}
function reveal(quick) {
  const g = G4, p = g.prizes[g.w], s = $('gsheet'); g.shown = true; g.busy = false; if (quick) setFan((4 - g.w) * 90);
  const ads = g.ads = !!p.coins && !NOADS;   // coin: nút nhân coin như cuối màn; món trong app: nhận thẳng
  $('gbig').textContent = 'You won!';
  $('hero').innerHTML = `<svg viewBox="-34 -34 68 68">${giftArt(p)}</svg>`; $('gtell').textContent = '';
  $('gprize').innerHTML = p.coins ? `<svg class="coin" viewBox="-12 -12 24 24">${COIN}</svg><b>+${p.coins}</b>` : `<b class="nm">${giftName(p)}</b>`;
  $('gmore').hidden = $('gnope').hidden = !ads; $('gclaim').hidden = ads; $('gnope').className = 'nope'; $('gmore').querySelector('em').textContent = '×' + RC.multi; $('gmore').setAttribute('aria-label', `Watch an ad to get ×${RC.multi}, ${p.coins * RC.multi} coins`); $('reroll').hidden = !g.left; $('reroll').querySelector('span').innerHTML = '<i></i>'.repeat(g.left); $('reroll').setAttribute('aria-label', `Watch an ad to spin again. Spins left: ${g.left}`);
  $('gcrane2').setAttribute('class', 'crane hop'); $('gift').className = 'got'; footTo(s); beat(); confetti(); sound.play('win', 0, 0); sound.buzz([20, 40, 60]);
  if (ads) { const w = g.w, n = g.left; setTimeout(() => { if (G4 === g && g.shown && g.w === w && g.left === n) $('gnope').className = 'nope in'; }, (RM ? 0 : 500) + 1000); }
}
function confetti() { if (RM) return; const C = ['#7952E8', '#FFCA57', '#FF5F8F', '#2F9B77', '#4B9BFF', '#FFFFFF'], { x, y } = mid($('hero')); for (let j = 0; j < 36; j++) { const e = document.createElement('i'), a = Math.random() * 6.283, d = 90 + Math.random() * 170, t = Math.random() * 720 - 360; e.className = 'bit'; e.style.cssText = `background:${C[j % 6]};${j % 3 ? 'clip-path:polygon(50% 0,100% 100%,0 100%)' : ''}`; $('gift').append(e); e.animate([{ transform: `translate(${x}px,${y}px) scale(.4)`, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) rotate(${t * .6}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${x + Math.cos(a) * d * 1.1}px,${y + Math.sin(a) * d + 220}px) rotate(${t}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 500 }).onfinish = () => e.remove(); } }
function takeGift(mult = 1) {
  const g = G4; if (!g || g.busy) return; g.busy = true; const p = g.prizes[g.w]; bank.gifts[g.key] = 1; bank.open = null;
  const out = () => travel(() => { $('gift').hidden = true; G4 = null; g.end(); });
  if (p.coins) { const got = p.coins * mult, from = bank.coins; pay(got); return fly($('gprize').firstChild, $('gwallet'), from, got, out); }
  bank.items.push(p.type + p.id); stash(); if (p.type === 'paper') { bank.papers.push(p.id); wear(p.id); } sound.play('star', 2); $('gift').classList.add('bye'); setTimeout(out, RM ? 0 : 420);
}
function giftMore() {
  const g = G4; if (!g || g.busy) return; g.busy = true;
  showAd(r => { if (G4 !== g) return; g.busy = false; const base = g.prizes[g.w].coins;
    if (r === 'earned') { g.busy = true; $('reroll').hidden = $('gmore').hidden = true; $('gclaim').hidden = false; $('gnope').className = 'nope'; $('gtell').textContent = ''; countUp($('gprize'), base, base * RC.multi, () => G4 === g, () => { g.busy = false; takeGift(RC.multi); }); }
    else if (r === 'none') { $('gmore').hidden = true; $('gclaim').hidden = false; $('gnope').className = 'nope'; $('gtell').textContent = NOAD; }
    else { $('gtell').textContent = CUTAD; $('gnope').className = 'nope in'; } });
}
function reroll() {
  const g = G4; if (!g || g.busy || !g.left) return; g.busy = true;
  showAd(r => { if (G4 !== g) return; g.busy = false; if (r === 'earned') { g.left--; spin(); } else if (r === 'none') { $('reroll').hidden = true; $('gtell').textContent = NOAD; } else $('gtell').textContent = CUTAD; });
}
function giftInit() {
  $('spin').onclick = $('mill').onclick = () => { if (G4 && G4.w < 0) spin(); }; $('gmore').onclick = giftMore; $('reroll').onclick = reroll; $('gclaim').onclick = $('gnope').onclick = () => takeGift();
  for (const id of ['gcrane', 'gcrane2']) $(id).innerHTML = $('crane').innerHTML; new ResizeObserver(() => { if (G4) footTo(G4.shown ? $('gsheet') : $('gidle')); }).observe($('gsheet'));
}

// ═════════════ survey ═════════════
// ---------- khảo sát độ khó: mỗi người chỉ được hỏi MỘT lần cho mỗi game, khi rời game về sảnh ----------
// Điều kiện: đã chơi >= survey_min_levels màn KHÁC NHAU của game đó (Remote Config, mặc định 3; 0 = tắt), và lượt này có chơi.
// "Đã chơi" = có gấp ít nhất một nếp, không cần thắng: người bỏ cuộc vì khó mới là người cần nghe nhất.
// Đánh dấu "đã hỏi" ngay lúc thẻ hiện ra, nên đóng ngang hay tắt app cũng không hỏi lại.
const SURVEY = 'difficulty_v1', GAME = { 1: 'reveal', 2: 'fit' }, GAMEN = { 1: 'Picture\u00a0Fold', 2: 'Shape\u00a0Fold' };
const LEVELS5 = [['too_easy', 'Too easy'], ['easy', 'A bit easy'], ['just_right', 'Just right'], ['hard', 'A bit hard'], ['too_hard', 'Too hard']];
// Lý do chỉ hỏi khi thấy khó. `late` = cơ chế có từ chương 7, chỉ đưa ra khi người chơi đã gặp; `early` = chỉ hỏi người mới. Luôn đúng 4 ô.
const WHY = {
  1: [['fold_order', 'Folding order'], ['trap_fold', 'Extra creases', 'late'], ['unclear_rules', 'Unclear rules', 'early'], ['too_many_folds', 'Too many folds'], ['ramp_too_fast', 'Gets hard too fast']],
  2: [['find_fold', 'Finding the fold'], ['drag_precision', 'Dragging to fit'], ['color_match', 'Matching colors', 'late'], ['unclear_rules', 'Unclear rules', 'early'], ['too_many_folds', 'Too many folds']],
};
const FINGER_D = 'M9.200 12V4.600a2.100 2.100 0 0 1 4.200 0v5.600l5.300 1.100c1.900.400 3 2 2.700 3.900l-.700 4.200a4.600 4.600 0 0 1-4.500 3.800h-3.300a5 5 0 0 1-4-2l-4.600-6a1.900 1.900 0 0 1 2.800-2.500Z';
// Mỗi lý do một hình giấy, để chọn được bằng mắt
const WHYPIC = (() => {
  const sheet = (x, y, w, h, f = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.500" fill="${f}"/>`, dash = d => `<path d="${d}" fill="none" stroke-dasharray="4 4.500" stroke-width="2.300"/>`, ln = d => `<path d="${d}" fill="none"/>`, num = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="#252039" font-size="17">${t}</text>`;
  const o = {
    fold_order: sheet(5, 13, 22, 22, '#FFE08A') + num(16, 30, 1) + sheet(37, 13, 22, 22, '#FFC2DA') + num(48, 30, 2) + ln('M16 43q16 13 32 1M48 44l-1.500 8M48 44l-8 .5'),
    trap_fold: sheet(8, 12, 48, 40) + dash('M24 13V51') + `<g stroke="#D23B57">${dash('M42 13V51')}</g><circle cx="42" cy="32" r="10.500" fill="#FF8FA6"/>` + ln('M38 28l8 8M46 28l-8 8'),
    too_many_folds: sheet(10, 10, 44, 44, '#BFE0FF') + dash('M10 32H54M32 10V54M11 11 53 53M53 11 11 53'),
    ramp_too_fast: `<path d="M6 55V46H19V35H31V22H43V9H58V55Z" fill="#B5E9C9"/>` + ln('M8 34 26 13M26 13l-9 1.500M26 13l-.500 9'),
    unclear_rules: sheet(12, 9, 40, 46, '#E6DBFF') + `<text x="32" y="45" text-anchor="middle" stroke="none" fill="#252039" font-size="38">?</text>`,
    find_fold: sheet(7, 9, 40, 40) + dash('M9 47 45 11') + `<circle cx="40" cy="38" r="12.500" fill="#FFE08A"/>` + ln('M49.500 47.500 58 56') + dash('M33 44 47 32'),
    drag_precision: `<path d="M10 12H54L32 52Z" fill="none" stroke-dasharray="5 5"/><path d="M12 17H50L33 46Z" fill="#FFC9A3"/><g transform="translate(34 30) scale(1.250)"><path stroke-width="1.900" d="${FINGER_D}" fill="#fff"/></g>`,
    color_match: `<path d="M10 10H54V54Z" fill="#7952E8"/><path d="M10 10 54 54H10Z" fill="#CBB8F8"/>`,
  };
  for (const k in o) o[k] = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#252039" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round" font-family="Fredoka,'Nunito Sans',sans-serif" font-weight="800">${o[k]}</g></svg>`; return o;
})();
const logs = [], track = (name, p) => { logs.unshift({ name, p }); logs.length = Math.min(logs.length, 12); console.info('AF_TELEMETRY', name, JSON.stringify(p)); logView(); };
const visit = { 1: -1, 2: -1 };   // màn vừa chơi trong lượt này, -1 = chưa chơi
function touched() { if (demo) return; const k = lv().key, T = bank.tried[mode]; visit[mode] = at[mode]; if (!T.includes(k)) { T.push(k); stash(); } }
const wonOf = m => LV(m).filter((_, i) => save[m][i]).length, playedOf = m => LV(m).filter((l, i) => save[m][i] || bank.tried[m].includes(l.key)).length;
const bucket = n => n < 3 ? '1-2' : n < 6 ? '3-5' : n < 11 ? '6-10' : n < 21 ? '11-20' : n < 41 ? '21-40' : '41-120';
let ASK = null;   // { m, i, base: param chung, pick }

// Mặt giấy càng khó càng nhiều nếp: tờ phẳng -> gấp góc -> ngôi nhà -> nhiều nếp -> vo tròn
const FACE = (() => {
  const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="2.500" fill="#252039" stroke="none"/>`, pink = (x, y) => `<circle cx="${x}" cy="${y}" r="3.200" fill="#FF6F91" fill-opacity=".55" stroke="none"/>`, ln = d => `<path d="${d}" fill="none"/>`, sh = (d, f) => `<path d="${d}" fill="${f}" stroke="none"/>`, body = (d, f, inner) => `<path d="${d}" fill="${f}" stroke="none"/>${inner}<path d="${d}" fill="none"/>`;
  return [
    `<g transform="rotate(-5 32 34)">${body('M11 13H53V55H11Z', '#BFE0FF', '')}${ln('M20 34q3.500 3 7 0M37 34q3.500 3 7 0M29.500 42.500h5')}${pink(19, 40)}${pink(45, 40)}</g><path d="M48 3h7l-7 7h7" fill="none" stroke-width="2"/>`,
    `<g transform="rotate(4 32 32)">${body('M10 10H41L54 23V54H10Z', '#B5E9C9', sh('M41 10V23H54Z', '#EAFBF0'))}${ln('M41 10V23H54')}${eye(23, 33)}${ln('M36 33q3.500-3 7 0M26 41q6 4.500 12 0')}${pink(17, 39)}${pink(47, 39)}</g>`,
    `${body('M32 6 57 28V56H7V28Z', '#FFE08A', sh('M32 6 57 28H7Z', '#FFC94F'))}${ln('M7 28H57')}${eye(22, 38)}${eye(42, 38)}<path d="M25.500 43h13q-1 7.500-6.500 7.500T25.500 43Z" fill="#B23A48"/>${pink(15, 44)}${pink(49, 44)}`,
    `${body('M14 13 33 6 54 15 59 38 46 57 18 56 5 35Z', '#FFC9A3', sh('M14 13 33 6 30 20Z', '#FFE3CF') + sh('M54 15 59 38 45 27Z', '#F7A877') + sh('M18 56 5 35 17 41Z', '#F7A877') + '<path d="M14 13 30 20 33 6M30 20 45 27 54 15M45 27 59 38M5 35 17 41 18 56" fill="none" stroke-opacity=".35" stroke-width="1.600"/>')}${eye(25, 36)}${eye(42, 36)}${ln('M20 30.500 27 28M47 30.500 40 28M27 46.500q3-3.500 6.500 0t6.500 0')}<path d="M52 36q5 6.500 0 9-5-2.500 0-9Z" fill="#8CCBFF" stroke-width="1.600"/>`,
    `${body('M17 12 28 14 36 6 46 13 56 16 54 28 60 38 51 46 48 57 35 54 24 59 17 50 6 45 11 33 5 22 15 21Z', '#FFA9B8', sh('M28 14 36 6 46 13 37 21Z', '#FFD3DB') + sh('M6 45 11 33 20 40 17 50Z', '#F27F95') + sh('M54 28 60 38 51 46 46 35Z', '#F27F95') + '<path d="M17 12 24 24 37 21 28 14M37 21 46 13M37 21 46 35 54 28M46 35 51 46M15 21 24 24 11 33 20 40 17 50M20 40 24 59M46 35 48 57" fill="none" stroke-opacity=".32" stroke-width="1.600"/>')}${ln('M19.500 29.500l6 6m0-6-6 6M38.500 29.500l6 6m0-6-6 6')}<ellipse cx="32" cy="44.500" rx="5" ry="4" fill="#8A1237"/>`,
  ].map(s => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#252039" stroke-width="2.300" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`);
})();

function maybeAsk() {
  if (forceAsk) { const f = forceAsk; forceAsk = null; setTimeout(() => view === 'hub' && openAsk(f.m, f.i), RM ? 0 : 500); return; }
  for (const m of [1, 2]) {
    const i = visit[m]; if (i < 0 || bank.asked[m] || !+RC.ask || playedOf(m) < +RC.ask) continue;
    setTimeout(() => { if (view === 'hub' && !ASK && !bank.asked[m] && $('set').hidden && !document.hidden) openAsk(m, i); }, RM ? 0 : 750); return;
  }
}
function openAsk(m, i) {
  const n = playedOf(m); bank.asked[m] = 1; stash(); visit[m] = -1;
  ASK = { m, i, pick: -1, base: { survey_id: SURVEY, game: GAME[m], levels_played: n, levels_played_b: bucket(n), levels_won: wonOf(m), level: i + 1, level_key: LV(m)[i].key } };
  $('askq').textContent = `Is ${GAMEN[m]} easy or hard?`;
  $('askb').className = 'faces'; $('askb').innerHTML = LEVELS5.map(([, t], k) => `<button data-k="${k}" class="${k % 2 ? 'q' : ''}" style="--i:${k}" aria-label="${t}">${FACE[k]}<b>${t}</b></button>`).join(''); $('askn').hidden = true; $('askx').hidden = false;
  const A = $('ask'); A.hidden = false; A.classList.remove('out'); $('acrane').setAttribute('class', 'crane'); sound.play('star', 1); track('survey_view', ASK.base); hooks.asking && hooks.asking(true);
}
// Thẻ co giãn êm khi đổi bước
function swap(fn) { const c = $('askc'), a = c.offsetHeight; fn(); const b = c.offsetHeight; if (!RM && a !== b) c.animate([{ height: a + 'px' }, { height: b + 'px' }], { duration: 280, easing: 'cubic-bezier(.3,.9,.4,1)' }); }
function answer(k) {
  const s = ASK; if (!s || s.pick >= 0) return; s.pick = k; const [id] = LEVELS5[k]; track('survey_answer', { ...s.base, answer: id, difficulty_score: k + 1 });
  $('askb').classList.add('set'); $('askb').children[k].classList.add('on'); sound.play('star', k); sound.buzz(15); $('askx').hidden = true;
  setTimeout(() => { if (ASK === s) swap(() => k > 2 ? why(s) : thanks(s)); }, RM ? 60 : 620);
}
function why(s) {
  const late = LV(s.m).some((l, i) => i >= 60 && (save[s.m][i] || bank.tried[s.m].includes(l.key)));
  $('askq').textContent = 'What’s hardest?'; $('askb').className = 'why';
  $('askb').innerHTML = WHY[s.m].filter(w => !w[2] || (w[2] === 'late') === late).map(([id, t], j) => `<button data-w="${id}" style="--i:${j}">${WHYPIC[id]}${t}</button>`).join(''); $('askn').hidden = false;
}
function reason(id) { const s = ASK; if (!s || s.why) return; s.why = id; track('survey_reason', { ...s.base, answer: LEVELS5[s.pick][0], reason: id }); swap(() => thanks(s)); }
function thanks(s) {
  $('askq').textContent = 'Thank you!'; $('askb').className = 'bye1'; $('askb').innerHTML = FACE[s.pick]; $('askn').hidden = true; $('askx').hidden = false; s.end = 1;
  $('acrane').setAttribute('class', 'crane hop'); sound.play('next'); setTimeout(() => ASK === s && shut(), 1500);
}
function shut() { const s = ASK; if (!s) return; ASK = null; hooks.asking && hooks.asking(false); if (s.pick < 0) track('survey_dismiss', s.base); const A = $('ask'); A.classList.add('out'); setTimeout(() => { if (!ASK) A.hidden = true; }, RM ? 0 : 240); }
// Bảng xem nhật ký, chỉ có ở bản thử
const logSubs = new Set(); function logView() { for (const f of logSubs) f(); }
function askInit() {
  $('acrane').innerHTML = $('crane').innerHTML; logView();
  $('askb').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.dataset.k ? answer(+b.dataset.k) : reason(b.dataset.w); };
  $('askx').onclick = shut; $('askn').onclick = () => ASK && swap(() => thanks(ASK)); $('ask').onclick = e => { if (e.target.id === 'ask' && ASK && (ASK.pick < 0 || ASK.end)) shut(); };
}

// ═════════════ game ═════════════
const cv = $('cv'), stage = $('stage');
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, ID = [1, 0, 0, 1, 0, 0];
// T: toạ độ bàn -> màn hình. V: T cộng thêm độ nảy, chỉ dùng để vẽ.
let g = cv.getContext('2d'), W = 0, H2 = 0, dpr = 1, T = ID, V = ID, mode = 1, view = 'off', at = { 1: 0, 2: 0 }, save = { 1: [], 2: [] };
let layers, st, anim = null, drag = null, bits = [], busy = false, done = null, glow = null, hand = null, idle = null, press = null, demo = null;
let clock = 0, born = 0, calm = 0, lastStars = 0, lastStep = 0, stepAt = 0, floats = [];
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
const unit = v => Math.max(0, Math.min(1, v)), ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.9 * Math.pow(k - 1, 3) + 1.9 * Math.pow(k - 1, 2);
const lerp = (a, b, k) => a + (b - a) * k, lerp2 = (p, r, k) => [lerp(p[0], r[0], k), lerp(p[1], r[1], k)];
const bounds = pts => { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y); return [x, y, Math.max(...X) - x, Math.max(...Y) - y]; };

// ---------- chuẩn bị màn ----------
const rows = text => { let ch = ''; const out = [], sh = {}; for (const r of text.split('\n')) { if (!r) continue; if (r[0] === '#') ch = r.slice(1); else if (r[0] === '~') { const [k, ...p] = r.slice(1).split(' '); sh[k] = p.map(nums); } else { const [h, ...c] = r.split(' | '); out.push({ ch, h: h.split(' '), c, sh }); } } return out; };
const nums = t => t.split(',').map(Number), lazy = (o, k, f) => Object.defineProperty(o, k, { configurable: true, get() { const v = f(); Object.defineProperty(o, k, { value: v }); return v; } });
// Lộ hình: w = mọi thứ tự đúng (tính sẵn); ngắn hơn số nếp ⇒ các nếp còn lại là nếp bẫy.
const lv1 = rows(DATA1).map(({ ch, h, c }) => {
  const [key, t, col, box] = h, P = c[0].split(' ').map(nums), w = c[2].split(' ').map(o => [...o].map(Number)), o = w[0], l = { key, ch, n: NAMES[key], t: '#' + t, c: '#' + col, box: [...nums(box), 1], P, w, o, need: o.length };
  l.Ls = c[1].split(' ').map(nums).map(([a, b, x, y]) => { let nx = y - b, ny = a - x, k = Math.hypot(nx, ny); const L = { x: a, y: b, nx: nx / k, ny: ny / k }; return side([.5, .5], L) > 0 ? { ...L, nx: -L.nx, ny: -L.ny } : L; });
  l.trap = l.Ls.length - l.need; l.mid = o.reduce((p, i) => clip(p, l.Ls[i], -1), P);
  return lazy(l, 'sol', () => o.reduce((s, i) => fold(s, l.Ls[i]), sheet(P)));
});
// Khớp hình: duo = phải khớp cả màu mặt giấy nhìn thấy.
const lv2 = rows(DATA2).map(({ ch, h, c, sh }) => {
  const [key, t, col, fc] = h, duo = c[0].endsWith('+'), P = sh[c[0].replace('+', '')], f = c[1].split(' ').map(nums).map(([a, b, x, y]) => [[a, b], [x, y]]), l = { key, ch, n: NAMES[key], t: '#' + t, c: '#' + col, face: fc.split(',').map((v, i) => i < 3 ? +v : v), duo, P, f, need: f.length };
  lazy(l, 'steps', () => f.reduce((S, [G, Q]) => [...S, fold(S[S.length - 1], bisect(G, Q))], [sheet(P)])); lazy(l, 'fin', () => l.steps[f.length]); lazy(l, 'reach', () => Math.max(...[...l.steps.flat().flatMap(q => q.p), ...f.flat()].map(p => Math.abs(p[0] - .5)))); lazy(l, 'out', () => outline(l.fin)); lazy(l, 'seam', () => duo ? seams(l.fin) : []);
  return lazy(l, 'mask', () => mask(l.fin, duo));
});
const LV = m => m === 1 ? lv1 : lv2, lv = () => demo ? demo.l : LV(mode)[at[mode]];
// Tiến độ lưu theo khoá màn; bản cũ lưu theo số thứ tự.
const OLD = { 1: 'cactus fish melon penguin panda ice owl crane', 2: 'triangle napkin house tulip puppy kitten fox cup plane whale heart swan' };
try { const s = JSON.parse(localStorage.getItem(KEY('3'))), o = !s && JSON.parse(localStorage.getItem(KEY('2'))); for (const m of [1, 2]) { const by = s ? s[m] : o ? Object.fromEntries(OLD[m].split(' ').map((k, i) => [k, o[m][i]])) : {}; LV(m).forEach((l, i) => { if (by[l.key]) save[m][i] = by[l.key]; }); } } catch (e) {}
const keep = () => { try { const s = {}; for (const m of [1, 2]) s[m] = Object.fromEntries(LV(m).flatMap((l, i) => save[m][i] ? [[l.key, save[m][i]]] : [])); localStorage.setItem(KEY('3'), JSON.stringify(s)); } catch (e) {} };
// Chơi lần lượt như Mini Fold: chơi được màn đã qua và màn đầu tiên chưa qua (nextOf, -1 = xong hết).
const nextOf = m => LV(m).findIndex((_, i) => !save[m][i]), openLv = (m, i) => !!save[m][i] || i === nextOf(m);
for (const m of [1, 2]) at[m] = Math.max(0, nextOf(m));

// ---------- hoạ tiết: dùng cho mặt bàn và các mảnh bay ----------
const SHAPE = {
  dot: 'M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z', bubble: '~M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16ZM8.500 10a4 4 0 0 1 2.500-2.500', drop: 'M12 2.500c4.500 6 6.500 9 6.500 12.500a6.500 6.500 0 0 1-13 0c0-3.500 2-6.500 6.500-12.500Z',
  snow: '~M12 2v20M3.300 7l17.400 10M3.300 17 20.700 7M9 3.500l3 3 3-3M9 20.500l3-3 3 3', leaf: 'M4 20C3 9 10 3 21 3c1 11-5 18-17 17Z', sprinkle: '~M8 16 16 8', star: 'M12 2l3 6.600 7.200.800-5.400 4.900 1.500 7.100L12 17.800 5.700 21.400l1.500-7.100L1.800 9.400 9 8.600Z',
  cloud: 'M7 19a5 5 0 0 1-.500-10 6 6 0 0 1 11.500-.500A5.300 5.300 0 0 1 17.500 19Z', tri: 'M12 4 21 20H3Z', heart: 'M12 21C4 15 2.500 11 3.500 7.500 5 3 10.500 3.500 12 7.500 13.500 3.500 19 3 20.500 7.500 21.500 11 20 15 12 21Z', petal: 'M12 2c6 5 7 13 0 20C5 15 6 7 12 2Z', paw: 'M12 12c4 0 6 3 6 5.500S15 20 12 20s-6 0-6-2.500S8 12 12 12ZM5 8a2 2.500 0 1 1 0 5 2 2.500 0 0 1 0-5ZM19 8a2 2.500 0 1 1 0 5 2 2.500 0 0 1 0-5ZM9 3.500a2 2.500 0 1 1 0 5 2 2.500 0 0 1 0-5ZM15 3.500a2 2.500 0 1 1 0 5 2 2.500 0 0 1 0-5Z', plus: '~M12 5v14M5 12h14' };
const PATHS = Object.fromEntries(Object.entries(SHAPE).map(([k, d]) => [k, { line: d[0] === '~', p: new Path2D(d.replace('~', '')) }]));
const MOOD = {}; for (const r of `cactus:plus.twinkle penguin:snow.fall fox:leaf.fall ice,icecone,popcorn:sprinkle.fall owl,lynx,star:star.twinkle crane,house,plane,swallow,eagle,jet,hummingbird,toucan:cloud.drift fish,cup,whale,crab,squid,turtle,tugboat,paperboat,goldfish,sailboat,ship,jellyfish,seahorse:bubble.rise triangle:tri.rise napkin:dot.rise tulip,swan,lily:petal.fall puppy,kitten,corgi,basset,husky,bulldog,wolf,badger:paw.rise loveletter,dress,heart,pinkribbon:heart.rise
  #garden,#japan,#diamond:petal.fall #sea,#oct:bubble.rise #fruit:drop.fall #winter:snow.fall #forest,#farm:leaf.fall #sweets,#ribbon:sprinkle.fall #night,#pent:star.twinkle #magic,#master:star.rise #travel,#letter:cloud.drift #first,#triangle:tri.rise #square,#hex,#clever:dot.rise #zoo:paw.rise #cozy:heart.rise`.split(/\s+/)) { const [k, v] = r.split(':'); for (const q of k.split(',')) MOOD[q] = v.split('.'); }
const moodOf = l => MOOD[l.key] || MOOD['#' + l.ch];
const tile = (k, o = .34) => { const d = SHAPE[k], s = d[0] === '~', f = s ? `fill='none' stroke='white' stroke-width='3' stroke-linecap='round'` : `fill='white'`, p = d.replace('~', ''); return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' opacity='${o}'><path transform='translate(10 12) rotate(-12 12 12)' ${f} d='${p}'/><path transform='translate(60 60) rotate(14 12 12) scale(.85)' ${f} d='${p}'/></svg>`)}")`; };
function seedFloats(l) {
  const [k, how] = moodOf(l); floats = RM ? [] : Array.from({ length: 22 }, (_, i) => ({ k, how, x: Math.random(), y: Math.random(), z: .45 + Math.random() * .75, r: Math.random() * 6, v: .6 + Math.random() * .8, on: i < 10 }));
}
function drawFloats(dt) {
  for (const f of floats) {
    if (!f.on && !done) continue; const s = dt / 1000, w = Math.sin(clock / 1400 + f.r * 3);
    if (f.how === 'rise') f.y -= .045 * f.v * s; else if (f.how === 'fall') { f.y += .05 * f.v * s; f.r += .5 * f.v * s; } else if (f.how === 'drift') f.x += .02 * f.v * s;
    if (f.y < -.08) f.y = 1.08; if (f.y > 1.08) f.y = -.08; if (f.x > 1.12) f.x = -.12;
    const q = PATHS[f.k], a = f.how === 'twinkle' ? .25 + .6 * Math.abs(Math.sin(clock / 1100 * f.v + f.r)) : .72;
    g.save(); g.globalAlpha = a; g.translate(f.x * W + (f.how === 'drift' ? 0 : w * 12), f.y * H2); g.rotate(f.how === 'fall' ? f.r + w * .3 : w * .16); const z = f.z * (f.k === 'cloud' ? 2.1 : .95); g.scale(z, z); g.translate(-12, -12);
    if (q.line) { g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(q.p); } else { g.fillStyle = '#fff'; g.fill(q.p); } g.restore();
  }
}

// ---------- chất giấy ----------
const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 160; const k = c.getContext('2d'); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { k.fillStyle = r() < .5 ? 'rgba(60,40,110,.05)' : 'rgba(255,255,255,.22)'; k.fillRect(r() * 160, r() * 160, 1 + r() * 2, 1 + r()); } k.lineWidth = .8; for (let i = 0; i < 34; i++) { k.strokeStyle = r() < .5 ? 'rgba(60,40,110,.07)' : 'rgba(255,255,255,.28)'; const x = r() * 160, y = r() * 160; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + r() * 14 - 7, y + r() * 14 - 7, x + r() * 22 - 11, y + r() * 22 - 11); k.stroke(); } return c; })();
const K = 440, sheetOf = P => { const b = bounds(P); return () => { const c = document.createElement('canvas'); c.width = Math.ceil(b[2] * K); c.height = Math.ceil(b[3] * K); return c; }; };
const rough = (c, w, h) => { c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, w, h); };
const way = (c, P) => { c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); };
// Game 1: vẽ ngược tranh lên mặt sau tờ giấy, theo đúng phần còn nhìn thấy khi gấp đúng thứ tự.
const recent = [], hold = (l, x) => { l.tex = x; recent.push(l); if (recent.length > 6) recent.shift().tex = null; return x; };
function texture(l) {
  if (l.tex) return l.tex;
  const b = bounds(l.P), mk = sheetOf(l.P), base = [K, 0, 0, K, -b[0] * K, -b[1] * K];
  const inset = P => P.reduce((Q, p, i) => { const q = P[(i + 1) % P.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), s = area(P) > 0 ? 1 : -1, nx = -(q[1] - p[1]) / d * s, ny = (q[0] - p[0]) / d * s; return clip(Q, { x: p[0] + nx * .003, y: p[1] + ny * .003, nx, ny }, 1); }, P);
  const pic = mk(), c = pic.getContext('2d'), dim = mk(), D = dim.getContext('2d');
  l.sol.forEach((q, i) => {
    if (q.up) return;
    const one = mk(), k = one.getContext('2d');
    k.setTransform(...mul(base, inv(q.m))); way(k, q.p); k.clip();
    k.save(); k.translate(l.box[0], l.box[1]); k.scale(l.box[2] / 100, l.box[2] / 100); art(k, l.key); k.restore();
    k.globalCompositeOperation = 'destination-out';
    for (const r of l.sol.slice(i + 1)) { const R = inset(r.p); if (R.length > 2) { way(k, R); k.fill(); } }
    c.drawImage(one, 0, 0);
    k.lineWidth = .012; for (const r of l.sol.slice(i + 1)) { way(k, r.p); k.fill(); k.stroke(); }
    D.drawImage(one, 0, 0);
  });
  const backing = mk(), B = backing.getContext('2d'), w = backing.width, h = backing.height; B.fillStyle = l.c; B.fillRect(0, 0, w, h); rough(B, w, h); B.drawImage(pic, 0, 0);
  const ghost = mk(), G = ghost.getContext('2d'); G.drawImage(dim, 0, 0); G.globalCompositeOperation = 'source-in'; G.fillStyle = '#6d6590'; G.fillRect(0, 0, w, h);
  const front = mk(), F = front.getContext('2d'); F.fillStyle = '#FCFBFF'; F.fillRect(0, 0, w, h); rough(F, w, h); F.globalAlpha = .17; F.drawImage(ghost, 0, 0);
  return hold(l, { back: backing, front, b });
}
// Game 2: giấy origami có hoa văn mặt trước, mặt sau trơn.
const WASHI = ['wave', 'dot', 'grid', 'star', 'petal', 'zig'];
function washi(l) {
  if (l.tex) return l.tex; const b = bounds(l.P), mk = sheetOf(l.P), front = mk(), back = mk(), F = front.getContext('2d'), B = back.getContext('2d'), w = front.width, h = front.height, kind = weave(l);
  F.fillStyle = dye(l); F.fillRect(0, 0, w, h); F.strokeStyle = F.fillStyle = 'rgba(255,255,255,.17)'; F.lineWidth = 3;
  const s = 62; for (let j = -1; j * s * (kind === 'wave' ? .5 : 1) < h + s; j++) for (let i = -1; i * s < w + s; i++) { const x = i * s + (j % 2 ? s / 2 : 0), y = j * s * (kind === 'wave' ? .5 : 1); F.beginPath();
    if (kind === 'wave') for (const r of [.5, .34, .18]) { F.moveTo(x - s * r, y); F.arc(x, y, s * r, Math.PI, 0); } else if (kind === 'dot') { F.arc(x, y, 7, 0, 7); F.fill(); continue; } else if (kind === 'grid') { F.moveTo(i * s, y); F.lineTo(i * s + s, y); F.moveTo(i * s, y); F.lineTo(i * s, y + s); }
    else if (kind === 'star') for (let a = 0; a < 3; a++) { const c = Math.cos(a * 1.047) * 15, d = Math.sin(a * 1.047) * 15; F.moveTo(x - c, y - d); F.lineTo(x + c, y + d); } else if (kind === 'petal') for (let a = 0; a < 4; a++) F.ellipse(x + Math.cos(a * 1.571) * 10, y + Math.sin(a * 1.571) * 10, 8, 4, a * 1.571, 0, 7); else { F.moveTo(i * s, y); F.lineTo(i * s + s / 2, y + s / 3); F.lineTo(i * s + s, y); }
    F.stroke(); }
  rough(F, w, h); B.fillStyle = mix(dye(l), '#FFFFFF', .42); B.fillRect(0, 0, w, h); rough(B, w, h); return hold(l, { front, back, b });
}
// So hình cuối bằng điểm ảnh: người chơi thấy gì thì chấm cái đó.
function shot(l, ls) {
  const N = 90, c = document.createElement('canvas'); c.width = c.height = N; const k = c.getContext('2d', { willReadFrequently: true }), b = bounds(l.mid), s = N / Math.max(b[2], b[3]), M = [s, 0, 0, s, -b[0] * s, -b[1] * s], x = texture(l);
  for (const q of ls) { k.save(); k.setTransform(...M); way(k, q.p); k.clip(); k.setTransform(...mul(M, mul(q.m, [1 / K, 0, 0, 1 / K, x.b[0], x.b[1]]))); k.drawImage(q.up ? x.front : x.back, 0, 0); k.restore(); }
  return k.getImageData(0, 0, N, N).data;
}
function differ(l, ls) { const a = shot(l, ls), b = l.ref = l.ref || shot(l, l.sol); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 90) n++; return n / (a.length / 4); }

// ---------- khung nhìn ----------
function fit(b, max = 1e9, top = 0, pad, low = 0) { const p = pad ?? (Math.min(W, H2) < 360 ? 14 : 22), h = H2 - top - low, s = Math.max(20, Math.min((W - 2 * p) / b[2], (h - 2 * p) / b[3], max)); return [s, 0, 0, s, W / 2 - s * (b[0] + b[2] / 2), top + h / 2 - s * (b[1] + b[3] / 2)]; }
const home = () => mode === 1 ? fit(bounds(lv().P)) : fit([-.13, -.13, 1.26, 1.26], Math.min(440, (W / 2 - 14) / lv().reach));
function closeUp() { const up = mode === 2 ? 40 : 0, b = mode === 1 ? bounds(lv().mid) : bounds(lv().out.flat()); return fit([b[0] - b[2] * .1, b[1] - b[3] * .1, b[2] * 1.2, b[3] * 1.2], 400, Math.min(104 - up, H2 * .26), undefined, $('got').hidden || W > 560 ? 0 : 28); }   // 18: chừa chỗ cho sao nhô lên khỏi mép thẻ
function measure() { const r = { width: stage.offsetWidth, height: stage.offsetHeight }, d = Math.min(devicePixelRatio || 1, 2.5); if (!r.width || (r.width === W && r.height === H2 && d === dpr)) return false; W = r.width; H2 = r.height; dpr = d; cv.width = W * dpr; cv.height = H2 * dpr; return true; }
function size() { if (st && measure()) { T = done ? closeUp() : home(); draw(); } }
new ResizeObserver(size).observe(stage);

// ---------- độ nảy của bàn ----------
const sp = { x: [0, 0], y: [0, 0], r: [0, 0], s: [1, 0] };
function springs(dt) { const n = Math.ceil(dt / 8), h = dt / n / 1000; for (const k in sp) { const q = sp[k], to = k === 's' ? 1 : 0; for (let i = 0; i < n; i++) { q[1] += ((to - q[0]) * (k === 's' ? 340 : 420) - q[1] * (k === 's' ? 17 : 22)) * h; q[0] += q[1] * h; } } }
const shove = (x, y, r = 0, s = 0) => { if (RM) return; sp.x[1] += x; sp.y[1] += y; sp.r[1] += r; sp.s[1] += s; };
function pose() {
  if (RM) { V = T; return; } let s = sp.s[0], r = sp.r[0], y = sp.y[0]; if (done) { const z = clock - done.t0, k = unit((z - 900) / 600); r += Math.sin(z / 620) * .022 * k; s += Math.sin(z / 480) * .012 * k; y += Math.sin(z / 620 + 1) * 3 * k; }
  const c = Math.cos(r) * s, n = Math.sin(r) * s, cx = W / 2, cy = H2 / 2; V = mul([c, n, -n, c, cx + sp.x[0] - c * cx + n * cy, cy + y - n * cx - c * cy], T);
}

// ---------- vẽ ----------
const line = (P, M = V) => { g.beginPath(); P.forEach((p, i) => { const q = app(M, p); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); };
const union = (ls, M, dx = 0, dy = 0) => { g.beginPath(); for (const l of ls) { let P = l.p.map(p => app(M, p)); if (area(P) < 0) P = P.reverse(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + dx, p[1] + dy)); g.closePath(); } };
function paper(l, A = ID, dark = 0, lift = 0, seam = 1) {
  const M = mul(V, A), up = l.up !== (A[0] * A[3] - A[1] * A[2] < 0), L = lv(), x = mode === 1 ? texture(L) : washi(L);
  g.save();
  if (lift) { g.shadowColor = 'rgba(44,26,102,.32)'; g.shadowBlur = lift * dpr; g.shadowOffsetY = lift * .3 * dpr; }
  line(l.p, M); g.fillStyle = mode === 1 ? (up ? '#FCFBFF' : L.c) : (up ? dye(L) : mix(dye(L), '#FFFFFF', .42)); g.fill(); g.shadowColor = 'transparent';
  g.save(); g.clip(); g.transform(...mul(M, mul(l.m, [1 / K, 0, 0, 1 / K, x.b[0], x.b[1]]))); g.drawImage(up ? x.front : x.back, 0, 0); g.restore();
  if (dark) { g.fillStyle = dark > 0 ? `rgba(38,22,92,${dark})` : `rgba(255,255,255,${-dark})`; line(l.p, M); g.fill(); }
  if (seam > .02) { line(l.p, M); g.lineWidth = 1; g.lineJoin = 'round'; g.strokeStyle = `rgba(40,26,84,${(mode === 1 ? .22 : .32) * seam})`; g.stroke(); }
  g.restore();
}
function ground(ls, k = 0) {
  g.save(); g.shadowColor = 'rgba(52,30,120,.34)'; g.shadowBlur = (18 + 14 * k) * dpr; g.shadowOffsetY = (8 + 6 * k) * dpr; g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round'; union(ls, V); g.fill();
  if (k > 0) { g.lineWidth = 20 * k; g.stroke(); g.shadowColor = 'transparent'; g.stroke(); } g.restore();
}
function far(L) { const a = app(V, [L.x - L.ny * 4, L.y + L.nx * 4]), b = app(V, [L.x + L.ny * 4, L.y - L.nx * 4]); g.beginPath(); g.moveTo(...a); g.lineTo(...b); }
function rays(z) {
  const a = unit((z - 250) / 500); if (a <= 0) return; const c = app(V, [.5, mode === 1 ? lv().box[1] + .5 : bounds(lv().out.flat()).reduce((s, v, i) => s + (i === 1 ? v : i === 3 ? v / 2 : 0), 0)]), R = Math.max(W, H2) * .8 * back(a), f = g.createRadialGradient(...c, 0, ...c, Math.max(1, R));
  f.addColorStop(0, `rgba(255,255,255,${.85 * a})`); f.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.fillStyle = f; g.translate(...c); g.rotate(clock / 5200); g.translate(-c[0], -c[1]); g.beginPath(); for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; g.moveTo(...c); g.lineTo(c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)); g.lineTo(c[0] + R * Math.cos(t + .27), c[1] + R * Math.sin(t + .27)); g.closePath(); } g.fill(); g.restore();
  // Tan dần ở mép khung vẽ để tia không bị cắt ngang
  const fade = (x0, y0, x1, y1) => { const e = g.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, W, H2); };
  g.save(); g.globalCompositeOperation = 'destination-out'; fade(0, H2, 0, H2 * .74); fade(0, 0, 0, H2 * .16); if (W < root.offsetWidth - 2) { fade(0, 0, W * .2, 0); fade(W, 0, W * .8, 0); } g.restore();
}
function shine(ls, z) { const k = (z - 620) / 620; if (k <= 0 || k >= 1) return; g.save(); union(ls, V); g.clip(); const x = lerp(-.35, 1.35, ease(k)) * W, f = g.createLinearGradient(x - 70, 0, x + 70, 40); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(.5, 'rgba(255,255,255,.75)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H2); g.restore(); }
function draw1() {
  const l = lv(), f = st.flap || idle, base = f ? f.st : layers, z = done ? clock - done.t0 : 0, dk = done ? (RM ? 1 : unit((z - 260) / 360)) : 0;
  ground(base, dk); base.forEach((q, i) => paper(q, ID, 0, i ? 4 * (1 - dk) : 0, 1 - dk));
  g.save(); union(base, V); g.clip(); g.setLineDash([7, 6]); g.lineWidth = 1.8; g.strokeStyle = 'rgba(76,62,120,.66)';
  if (!done) l.Ls.forEach((L, i) => { if (!st.folds.includes(i) && !(f && f.i === i)) { far(L); g.stroke(); } });
  g.restore();
  if (glow && !f) { const s = split(layers, l.Ls[glow.i]).mv; g.save(); union(s, V); g.fillStyle = `rgba(121,82,232,${.34 * glow.k})`; g.fill(); g.restore(); }
  if (f) {
    const A = turn(f.L, f.t, .26), s = Math.sin(f.t), flat = turn(f.L, f.t), d = A[0] * A[3] - A[1] * A[2];
    g.save(); g.fillStyle = `rgba(44,26,102,${.22 * s})`; union(f.mv, mul(V, flat), 12 * s, 18 * s); g.fill(); g.restore();
    (d > 0 ? f.mv : [...f.mv].reverse()).forEach((q, i) => paper(q, A, d > 0 ? .13 * s : -.2 * s, i ? 4 : 3 + 10 * s));
    if (glow) { g.save(); union(f.mv, mul(V, A)); g.fillStyle = `rgba(121,82,232,${.3 * glow.k})`; g.fill(); g.restore(); }
  }
  if (done) shine(base, z);
}
function draw2() {
  const l = lv(), c = st.cur, base = c ? c.st : layers, z = done ? clock - done.t0 : 0, dk = done ? (RM ? 1 : unit((z - 260) / 360)) : 0;
  ground(c ? c.st : base, dk); base.forEach((q, i) => paper(q, ID, 0, i ? 5 : 0));
  if (c) {
    const M = c.M = c.M || over(c.mv, turn(c.L, Math.PI)); M.forEach((q, i) => paper(q, ID, 0, i ? 5 : 16));
    const a = app(V, [c.L.x, c.L.y]), n = 50; g.save(); union(M, V); g.clip(); const w = g.createLinearGradient(a[0], a[1], a[0] - c.L.nx * n, a[1] - c.L.ny * n);
    w.addColorStop(0, 'rgba(28,14,70,.36)'); w.addColorStop(.2, 'rgba(255,255,255,.42)'); w.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = w; g.fillRect(0, 0, W, H2); g.restore();
  }
  // Vệt sáng chạy dọc nếp vừa miết
  if (press && !RM) { const k = (clock - press.t0) / 300; if (k >= 1) press = null; else { const L = press.L, t = lerp(-1.1, 1.1, ease(unit(k))), a = app(V, [L.x - L.ny * t, L.y + L.nx * t]), b = app(V, [L.x - L.ny * (t - .5), L.y + L.nx * (t - .5)]), f = g.createLinearGradient(...a, ...b); f.addColorStop(0, '#fff'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); union(layers, V); g.clip(); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = f; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.restore(); } }
  if (!done) {
    const show = RM || demo ? 1 : unit((clock - born - 260) / 520), gold = stars(st.live) === 3;
    for (const [col, wd, ds] of [['rgba(37,32,57,.45)', 5, []], [gold ? '#FFE27A' : '#fff', gold ? 4 : 3, gold ? [] : [10, 7]]]) { g.save(); g.lineJoin = g.lineCap = 'round'; g.lineWidth = demo ? wd * .7 : wd; g.strokeStyle = col; g.setLineDash(ds); if (!RM && !gold) g.lineDashOffset = -clock / 45; for (const o of l.out) { if (show < 1) partial(o, show); else line(o); g.stroke(); } g.restore(); }
    // Khớp cả màu: ranh giới hai màu (nét chấm) + hình mẫu ở góc
    if (l.duo) { g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = show; for (const [col, wd] of [['rgba(37,32,57,.5)', 5], ['#fff', 2.8]]) { g.strokeStyle = col; g.lineWidth = demo ? wd * .7 : wd; g.setLineDash([1, 8]); for (const o of l.seam) { trail(o); g.stroke(); } } g.restore(); if (!demo) sample(l, show); }
    if (c && !demo) { const p = app(V, c.P); g.beginPath(); g.arc(p[0], p[1], c.snap ? 12 : 9, 0, 7); g.fillStyle = c.snap ? '#1F6B52' : '#252039'; g.globalAlpha = .9; g.fill(); g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); }
  } else { smile(l, RM ? 1 : back(unit((z - 430) / 420))); shine(base, z); }
}
const trail = o => { g.beginPath(); o.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...app(V, p))); };
function sample(l, k) {
  const z = Math.min(92, W * .24, H2 * .3), x = W - z - 12, y = 8, b = bounds(l.out.flat()), s = (z - 22) / Math.max(b[2], b[3]), M = [s, 0, 0, s, x + z / 2 - s * (b[0] + b[2] / 2), y + z / 2 - s * (b[1] + b[3] / 2)];
  g.save(); g.globalAlpha = k; g.shadowColor = 'rgba(52,30,120,.25)'; g.shadowBlur = 10 * dpr; g.shadowOffsetY = 3 * dpr; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y, z, z, 18); g.fill(); g.shadowColor = 'transparent'; 
  // Chỉ hai vùng màu + viền: không vẽ các mép giấy, kẻo lộ hết cách gấp
  g.lineJoin = 'round'; for (const q of l.fin) { way(g, q.p.map(p => app(M, p))); g.fillStyle = g.strokeStyle = q.up ? dye(l) : mix(dye(l), '#FFFFFF', .42); g.lineWidth = .6; g.fill(); g.stroke(); }
  g.lineWidth = 2; g.strokeStyle = 'rgba(40,26,84,.5)'; g.beginPath(); for (const [o, shut] of [...l.out.map(o => [o, 1]), ...l.seam.map(o => [o, 0])]) { o.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...app(M, p))); if (shut) g.closePath(); } g.stroke(); g.restore();
}
/** Hình gấp xong thu nhỏ bằng hai màu giấy ([on] = 0: bóng xám). */
function small(k, l, M, on) { k.lineWidth = 2; k.lineJoin = 'round'; k.strokeStyle = 'rgba(40,26,84,.4)'; for (const q of l.fin) { way(k, q.p.map(p => app(M, p))); k.fillStyle = on ? q.up ? dye(l) : mix(dye(l), '#FFFFFF', .42) : '#C9BDE6'; k.fill(); if (on) k.stroke(); } }
function partial(o, k) { const D = o.map((p, i) => { const q = o[(i + 1) % o.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }); let left = D.reduce((a, b) => a + b, 0) * k; g.beginPath(); g.moveTo(...app(V, o[0])); for (let i = 0; i < o.length && left > 0; i++) { const q = o[(i + 1) % o.length], t = Math.min(1, left / D[i]); g.lineTo(...app(V, lerp2(o[i], q, t))); left -= D[i]; } }
function arrow(G, P, a0 = 1) {
  const a = app(V, lerp2(G, P, .05)), b = app(V, lerp2(G, P, .93)), m = lerp2(a, b, .5), dx = b[0] - a[0], dy = b[1] - a[1], c = [m[0] - dy * .16, m[1] + dx * .16], h = Math.atan2(b[1] - c[1], b[0] - c[0]);
  g.save(); g.globalAlpha = a0; g.lineCap = g.lineJoin = 'round';
  for (const [w, s] of [[10, 'rgba(37,32,57,.3)'], [5.5, '#fff']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...c, ...b); g.stroke(); g.beginPath(); for (const k of [-1, 1]) { g.moveTo(...b); g.lineTo(b[0] - 20 * Math.cos(h + k * .5), b[1] - 20 * Math.sin(h + k * .5)); } g.stroke(); }
  g.restore();
}
const FINGER = new Path2D(FINGER_D);
function finger(p, s = 1, a = 1) { const z = (demo ? 1.5 : 2.1) * s; g.save(); g.globalAlpha = a; g.translate(p[0], p[1]); g.scale(z, z); g.translate(-11.3, -3); g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = '#252039'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(44,26,102,.35)'; g.shadowBlur = 8 * dpr; g.shadowOffsetY = 4 * dpr; g.fill(FINGER); g.shadowColor = 'transparent'; g.stroke(FINGER); g.restore(); }
// Gương mặt hiện lên khi gấp xong.
function smile(l, k) {
  const [x, y, s, t] = l.face, c = app(V, [x, y]), u = Math.hypot(V[0], V[1]) / 170 * s * k; if (u <= 0) return; const blink = !RM && clock % 2900 < 130 ? .12 : 1;
  g.save(); g.translate(c[0], c[1]); g.rotate(Math.atan2(V[1], V[0])); g.scale(u, u); g.lineCap = 'round'; g.strokeStyle = g.fillStyle = '#252039';
  for (const i of [-1, 1]) { g.fillStyle = '#252039'; g.beginPath(); g.ellipse(i * 13, 0, 4.4, 4.4 * blink, 0, 0, 7); g.fill(); if (blink === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(i * 13 + 1.4, -1.5, 1.5, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,120,150,.75)'; g.beginPath(); g.arc(i * 22, 8, 4.6, 0, 7); g.fill(); if (t === 'w') { g.lineWidth = 1.8; g.beginPath(); for (const j of [-2, 4]) { g.moveTo(i * 28, 4 + j); g.lineTo(i * 41, 3 + j * 2); } g.stroke(); } }
  if (t) { g.fillStyle = '#252039'; g.beginPath(); g.ellipse(0, 7, 4, 3, 0, 0, 7); g.fill(); }
  g.lineWidth = 3; g.beginPath(); g.arc(0, t ? 9 : 4, 6, .35, 2.8); g.stroke(); g.restore();
}
function drawBits() {
  for (const c of bits) { g.save(); g.translate(c.x, c.y); g.globalAlpha = unit(c.a); g.fillStyle = g.strokeStyle = c.c;
    if (c.t === 'ring') { g.lineWidth = 4 * c.a; g.beginPath(); g.arc(0, 0, c.s * (1.9 - c.a), 0, 7); g.stroke(); }
    else if (c.t === 'puff') { g.beginPath(); g.arc(0, 0, c.s * (1.5 - c.a * .5), 0, 7); g.fill(); }
    else if (c.t === 'spark') { const s = c.s * Math.sin(unit(c.a) * Math.PI); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .28 : s, t = i * Math.PI / 4; g.lineTo(r * Math.cos(t), r * Math.sin(t)); } g.fill(); }
    else { g.rotate(c.r); g.scale(1, Math.cos(c.r * 2.3)); g.beginPath(); g.moveTo(-c.s, -c.s); g.lineTo(c.s, -c.s); if (c.t === 'sq') g.lineTo(c.s, c.s * .5); g.lineTo(-c.s, c.s * (c.t === 'sq' ? .5 : 1)); g.fill(); }
    g.restore(); }
}
function draw(dt = 0) {
  if (!W || !st) return; pose(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H2); drawFloats(dt); if (done && !RM) rays(clock - done.t0);
  g.save(); if (!RM) g.globalAlpha = unit((clock - born) / 180); mode === 1 ? draw1() : draw2(); g.restore();
  if (hand) finger(app(V, hand), 1); else if (!done && !busy && !anim && !drag) coach();
  drawBits();
}
// Bàn tay hướng dẫn ở hai màn đầu
function coach() {
  const l = lv(), i = at[mode]; if (save[mode][i] || i > 1 || st.folds.length || idle || (i && mode === 1)) return; const t = ((clock - born) % 2400) / 2400, a = RM ? 1 : unit(t * 7) * unit((1 - t) * 6);
  if (mode === 2) { const [G, P] = l.f[0]; arrow(G, P, .9); finger(app(V, lerp2(G, P, RM ? .2 : ease(unit((t - .16) / .62)))), 1, a); }
  else { const L = l.Ls[0], p = app(V, [L.x + L.nx * .28, .62]); const d = RM ? 0 : Math.max(0, Math.sin(unit((t - .35) / .22) * Math.PI)); finger([p[0] + 8 - 8 * d, p[1] + 14 - 14 * d], 1 - .1 * d, a); if (d > .9 && !bits.length) ring(app(T, [L.x + L.nx * .28, .62]), '#7952E8', 16); }
}

// ---------- hạt ----------
const ring = (p, c = '#fff', s = 18) => { if (!RM) { bits.push({ t: 'ring', x: p[0], y: p[1], vx: 0, vy: 0, g: 0, r: 0, w: 0, s, a: 1, f: 2.6, c }); kick(); } };
function puff(ls) { if (RM) return; const c = app(T, [.5, .5]); for (const l of ls) l.p.forEach((p, i) => { const q = l.p[(i + 1) % l.p.length]; for (const k of [0, .5]) { const [x, y] = app(T, lerp2(p, q, k)), d = Math.hypot(x - c[0], y - c[1]) || 1; bits.push({ t: 'puff', x, y, vx: (x - c[0]) / d * 1.5 + Math.random() - .5, vy: (y - c[1]) / d * 1.5 + Math.random() - .5, g: -.01, r: 0, w: 0, s: 3 + Math.random() * 5, a: .85, f: 2.4, c: '#fff' }); } }); if (bits.length > 160) bits.splice(0, bits.length - 160); }
function party() { if (RM) return; const C = ['#7952E8', '#FFCA57', '#FF5F8F', '#2F9B77', '#4B9BFF', '#FFFFFF'], c = [W / 2, H2 * .55]; for (let i = 0; i < 84; i++) { const a = Math.random() * 6.283, v = 4 + Math.random() * 10; bits.push({ t: i % 3 ? 'tri' : 'sq', x: c[0], y: c[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, g: .2, r: Math.random() * 6, w: (Math.random() - .5) * .28, s: 4 + Math.random() * 5.5, a: 1.5, f: .62, c: C[i % 6] }); } kick(); }
function twinkle() { const b = mode === 1 ? bounds(lv().mid) : bounds(lv().out.flat()), p = app(T, [b[0] + Math.random() * b[2], b[1] + Math.random() * b[3]]); bits.push({ t: 'spark', x: p[0], y: p[1], vx: 0, vy: 0, g: 0, r: 0, w: 0, s: 10 + Math.random() * 14, a: 1, f: 1.5, c: '#fff' }); }

// ---------- chuyển động ----------
let raf = 0, dirty = false, lastT = 0, nextSpark = 0;
const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
function tick(now) {
  raf = 0; const dt = Math.min(40, Math.max(1, now - lastT)), s = dt / 16.7; lastT = clock = now;
  if (view === 'hub') { demos(now); if (!RM) kick(); return; } if (view !== 'play') return;
  if (dirty) { dirty = false; drag && drag.move && drag.move(); }
  if (drag && drag.glide) drag.glide(s);
  if (anim) { const a = anim, k = Math.min(1, (now - a.t0) / a.dur); a.step(a.lin ? k : ease(Math.max(0, k))); if (k >= 1 && anim === a) { anim = null; a.end && a.end(); } }
  if (!RM) { springs(dt); nudgeIdle(now); if (done && now > nextSpark && now - done.t0 > 700) { twinkle(); nextSpark = now + 260 + Math.random() * 300; } }
  bits = bits.filter(c => { c.x += c.vx * s; c.y += c.vy * s; c.vy += c.g * s; if (c.t === 'puff') { c.vx *= .9; c.vy *= .9; } else if (c.g > .1) c.vx *= .985; c.r += c.w * s; return (c.a -= c.f * dt / 1000) > 0 && c.y < H2 + 30; });
  draw(dt); if (!RM || anim || bits.length || dirty) kick();
}
// Bỏ không một lúc: các vạt lần lượt hé lên để mời chạm.
function nudgeIdle(now) {
  if (at[mode] && !done && !busy && !drag && now - calm > 12000) $('hint').classList.add('nudge');
  if (idle && idle.hint) return; if (mode !== 1 || done || busy || anim || drag || st.flap || now - calm < 5200 || at[1] === 0) { idle = null; return; }
  const l = lv(), open = l.Ls.map((_, i) => i).filter(i => !st.folds.includes(i)), u = ((now - calm - 5200) % (open.length * 460 + 4200)) / 460, n = Math.floor(u); if (n >= open.length) { idle = null; return; }
  if (!idle || idle.i !== open[n]) idle = { i: open[n], L: l.Ls[open[n]], ...split(layers, l.Ls[open[n]]) }; idle.t = .42 * Math.sin((u - n) * Math.PI);
}
const run = (dur, step, end, lin) => { anim = { t0: performance.now(), dur: RM ? 1 : dur, step, end, lin }; kick(); };
const settle = () => { if (anim && !busy) { const a = anim; anim = null; a.step(1); a.end && a.end(); } };
const after = (ms, fn) => { const my = st; setTimeout(() => { if (st === my && view === 'play') fn(); }, RM ? 0 : ms); };
const mood = (c, ms) => { const e = $('crane'); e.classList.remove('hop', 'oops'); void e.getBoundingClientRect(); if (c) { e.classList.add(c); clearTimeout(mood.t); mood.t = setTimeout(() => e.classList.remove(c), ms); } };
const replayClass = (e, c) => { e.classList.remove(c); void e.getBoundingClientRect(); e.classList.add(c); };
const heat = () => sound.mix(done ? 1 : st.folds.length / lv().need * .9);

// ---------- game 1: chạm / kéo vạt ----------
const replay = n => st.folds.slice(0, n).reduce((s, i) => fold(s, lv().Ls[i]), sheet(lv().P));
function flapAt(p) { let b = -1, m = .004; lv().Ls.forEach((L, i) => { const d = side(p, L); if (!st.folds.includes(i) && d > m) { m = d; b = i; } }); return b; }
function lift(i) { const L = lv().Ls[i]; idle = null; st.flap = { i, L, t: 0, ...split(layers, L) }; }
// Rơi nhanh dần rồi nảy nhẹ khi chạm mặt giấy
function land(i, ms = 460) {
  if (!st.flap) lift(i); const f = st.flap, a = f.t, hit = .7; sound.play('flip');
  run(ms * (1 - a / Math.PI * .45), k => {
    if (k < hit) { const u = k / hit; f.t = lerp(a, Math.PI, u * u * (1.9 - .9 * u)); return; }
    if (!f.hit) { f.hit = 1; sound.play('land', sound.note(st.folds.length)); sound.buzz(14); puff(over(f.mv, turn(f.L, Math.PI))); shove(-f.L.nx * 190, -f.L.ny * 190, f.L.nx * .5, -1.1); }
    const u = (k - hit) / (1 - hit); f.t = Math.PI - .24 * Math.sin(u * Math.PI) * (1 - u * .4);
  }, () => { layers = fold(layers, f.L); st.folds.push(i); touched(); st.flap = null; calm = clock; ui(); heat(); if (st.folds.length === lv().need || stuck()) judge(); }, true);
}
function openLast(ms = 320, then) {
  if (!st.folds.length) return then && then();
  const i = st.folds[st.folds.length - 1], before = replay(st.folds.length - 1), L = lv().Ls[i]; st.folds.pop(); layers = before; idle = null; st.flap = { i, L, t: Math.PI, ...split(before, L) }; sound.play('open', sound.note(st.folds.length));
  run(ms, k => st.flap.t = Math.PI * (1 - k), () => { st.flap = null; calm = clock; shove(0, -60, 0, .4); ui(); heat(); then && then(); });
}
// Gấp nhầm nếp bẫy có thể cuốn mất vạt của nếp khác: không còn đủ vạt để gấp tiếp thì chấm luôn.
const stuck = () => lv().Ls.filter((L, i) => !st.folds.includes(i) && layers.some(q => q.p.some(p => side(p, L) > .02))).length < lv().need - st.folds.length;
function judge() {
  if (differ(lv(), layers) < .006) return finish(st.miss || st.help || st.back ? 3 : 4);
  busy = true; st.miss++; after(140, () => { replayClass($('bad'), 'go'); sound.play('wrong'); sound.buzz([30, 50, 60]); mood('oops', 1000); shove(700, 0, 3.4); });
  say(st.miss > 1 ? 'Try a hint!' : st.folds.some(i => !lv().w[0].includes(i)) ? 'That was an extra crease!' : 'Wrong order!', 1); if (st.miss > 1) $('hint').classList.add('nudge');
  const my = st, go = () => st !== my ? 0 : st.folds.length ? openLast(190, go) : (busy = false, ui());
  setTimeout(go, RM ? 300 : 950);
}
function down1(p) {
  if (!hit(layers, p[0], p[1], 1e-3)) return; const i = flapAt(p);
  if (i < 0) { if (st.folds.length) drag = { up() { st.back = 1; openLast(); } }; return; }
  lift(i); const f = st.flap, d0 = side(p, f.L); let want = 0; sound.play('grab'); sound.buzz(6);
  drag = { far: 0, t0: performance.now(), set(q) { this.far = Math.max(this.far, Math.hypot(q[0] - p[0], q[1] - p[1]) * T[0]); want = this.far < 6 ? 0 : Math.acos(Math.max(-1, Math.min(1, side(q, f.L) / Math.max(d0, .12)))); },
    glide(s) { f.t += (Math.max(want, .22) - f.t) * Math.min(1, .42 * s); },
    up() { if (this.far < 8 || want > .8 || (want > .3 && performance.now() - this.t0 < 260)) land(i); else { const a = f.t; run(220, k => f.t = a * (1 - k), () => { st.flap = null; calm = clock; }); } } };
}

// ---------- game 2: kéo tự do ----------
const OUT = 'No folds left, undo!', MIN = [.8, .9, .97], stars = v => MIN.filter(m => v >= m - 1e-9).length;
function bend(G, P, snap) { const L = Math.hypot(G[0] - P[0], G[1] - P[1]) > .035 && bisect(G, P); if (!L) { st.cur = null; st.live = st.score; return; } const s = split(layers, L); if (!s.st.length || !s.mv.length) { st.cur = null; st.live = st.score; return; } const M = over(s.mv, turn(L, Math.PI)); st.cur = { G, P, L, snap, M, ...s }; if (!demo) st.live = score(mask(s.st.concat(M), lv().duo), lv().mask); }
function down2(p) {
  const l = lv(), tol = 30 / T[0], O = outline(layers); let G = null, m = tol;
  for (const o of O) for (const v of o) { const d = Math.hypot(v[0] - p[0], v[1] - p[1]); if (d < m) { m = d; G = v; } }
  if (!G) { m = tol * .7; for (const o of O) o.forEach((a, i) => { const b = o[(i + 1) % o.length], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y))), v = [a[0] + x * t, a[1] + y * t], d = Math.hypot(v[0] - p[0], v[1] - p[1]); if (d < m) { m = d; G = v; } }); }
  if (!G) { if (!hit(layers, p[0], p[1])) return; G = p; }
  if (st.folds.length >= l.f.length) { shove(420, 0, 1.6); sound.play('wrong'); mood('oops', 900); replayClass($('undo'), 'nudge'); say(OUT, 1); return; }
  // Nam châm: thả gần vị trí làm nếp trùng cạnh mục tiêu, hoặc gần đỉnh / trung điểm mép giấy.
  const mag = []; for (const o of l.out) o.forEach((a, i) => { const b = o[(i + 1) % o.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); mag.push(refl(G, { x: a[0], y: a[1], nx: (b[1] - a[1]) / d, ny: (a[0] - b[0]) / d })); });
  for (const o of l.seam) for (let i = 1; i < o.length; i++) { const a = o[i - 1], b = o[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > .04) mag.push(refl(G, { x: a[0], y: a[1], nx: (b[1] - a[1]) / d, ny: (a[0] - b[0]) / d })); }
  for (const o of O) o.forEach((a, i) => mag.push(a, lerp2(a, o[(i + 1) % o.length], .5)));
  for (const r of layers) mag.push(...r.p);
  // Gập mép trùng mép: nếp đi qua một đỉnh kề, điểm cầm rơi đúng lên đường nối tới đỉnh khác.
  for (const o of O) { const i = o.indexOf(G), n = o.length; if (i >= 0) for (const X of [o[(i + 1) % n], o[(i + n - 1) % n]]) { const r = Math.hypot(G[0] - X[0], G[1] - X[1]); for (const w of o) { const k = Math.hypot(w[0] - X[0], w[1] - X[1]); if (w !== G && k > .01) mag.push([X[0] + (w[0] - X[0]) * r / k, X[1] + (w[1] - X[1]) * r / k]); } } }
  let q = p, was = null; const off = [G[0] - p[0], G[1] - p[1]]; sound.play('grab'); sound.buzz(6); ring(app(T, G));
  drag = { set(v) { q = v; dirty = true; kick(); }, move() {
    let P = [q[0] + off[0], q[1] + off[1]], b = 11 / T[0], s = false; for (const v of mag) { const d = Math.hypot(v[0] - P[0], v[1] - P[1]); if (d < b && Math.hypot(v[0] - G[0], v[1] - G[1]) > .04) { b = d; s = v; } }
    const key = s ? s.map(v => v.toFixed(3)).join() : null; if (key && key !== was) { sound.play('snap'); sound.buzz(8); ring(app(T, s), '#2F9B77', 20); } was = key;
    bend(G, s || P, !!s); hud(1); },
    up() { this.move(); dirty = false; st.cur ? commit() : (hud(), draw()); } };
}
function commit() {
  const c = st.cur; layers = fold(layers, c.L); st.folds.push([c.G, c.P]); touched(); st.cur = null; st.live = st.score = score(mask(layers, lv().duo), lv().mask); press = { L: c.L, t0: performance.now() }; calm = clock;
  sound.play('crease', sound.note(st.folds.length - 1)); after(130, () => { sound.buzz(14); puff(c.M); shove(-c.L.nx * 170, -c.L.ny * 170, c.L.nx * .4, -1); });
  const n = stars(st.score), left = lv().f.length - st.folds.length; ui(); heat();  draw();
  if (n === 3 || (n && !left)) return finish(n);
  if (!left) { after(260, () => { sound.play('wrong'); shove(420, 0, 1.6); mood('oops', 900); $('undo').classList.add('nudge'); replayClass($('bar').querySelector('i'), 'want'); }); say(lv().duo && score(mask(layers), lv().mask.map(v => v ? 1 : 0)) >= MIN[1] ? 'Right shape, wrong colors!' : OUT, 1); }
  else if (n) { mood('hop', 900); if (!bank.seen.lock) { bank.seen.lock = 1; stash(); say('Stop here or keep folding?'); } }
}
function undo2(then) {
  if (!st.folds.length) return then && then();
  const [G, P] = st.folds.pop(); layers = st.folds.reduce((s, f) => fold(s, bisect(...f)), sheet(lv().P)); sound.play('open', sound.note(st.folds.length)); press = null;
  run(260, k => { bend(G, lerp2(P, G, k)); hud(); }, () => { st.cur = null; st.live = st.score = score(mask(layers, lv().duo), lv().mask); calm = clock; shove(0, -50, 0, .3); ui(); heat(); then && then(); });
}

// ---------- gợi ý ----------
const BACK = 'Wrong fold, undo it!';
// Price of one hint = twice the coins of a level (rw_level_coins). Paid when the hint shows a step; "wrong fold, undo" is free.
const price = () => RC.coins * 2;
function hint() {
  if (glow) return; settle(); if (busy || done) return; $('hint').classList.remove('nudge');
  if (bank.coins < price()) return buyOpen();
  const l = lv(); st.help = 1;
  if (mode === 1) {
    const w = l.w.find(o => st.folds.every((v, i) => o[i] === v)); if (!w) { say(BACK, 1); return openLast(); }
    const i = w[st.folds.length]; spend(); glow = { i, k: 0 }; idle = { i, L: l.Ls[i], t: 0, hint: 1, ...split(layers, l.Ls[i]) };
    return run(1900, k => { const s = Math.sin(k * Math.PI * 3) ** 2; glow.k = s; if (idle) idle.t = .55 * s; }, () => { glow = idle = null; calm = clock; }, true);
  }
  const ok = () => st.folds.length < l.f.length && score(mask(layers, l.duo), mask(l.steps[st.folds.length], l.duo)) > .985;
  if (!ok()) { say(BACK, 1); return undo2(hint); }
  const [G, P] = l.f[st.folds.length]; spend(); busy = true; sound.play('grab');
  run(1100, k => { hand = lerp2(G, P, k); bend(G, hand); hud(); }, () => { hand = null; busy = false; bend(G, P); commit(); });
}

function spend() {
  const n = price(); pay(-n); const e = document.createElement('b'); e.className = 'spend'; e.textContent = '−' + n; $('hint').append(e); setTimeout(() => e.remove(), 1000);
}
// Not enough coins: one sheet; its rewarded ad (reward_game) gives one hint's price, then the hint runs. Ads off (Premium,
// no-ads build) ⇒ the same button gives the coins straight away. No fill ⇒ no coins. Early close ⇒ rw_grant_on_close.
let buy = null;
function buyOpen() {
  const B = $('buy'), n = price(), my = buy = { busy: false }; B.hidden = false; B.classList.remove('out'); B.classList.toggle('free', NOADS);
  $('have').children[1].textContent = bank.coins; $('have').lastChild.textContent = '/' + n; $('btell').textContent = '';
  $('bget').hidden = false; $('bget').querySelector('em').textContent = '+' + n; $('bget').setAttribute('aria-label', NOADS ? `Claim ${n} coins` : `Watch an ad to get ${n} coins`);
  return my;
}
function buyShut(then) {
  const B = $('buy'); if (!buy || B.hidden) return; buy = null; if (RM) { B.hidden = true; return then && then(); }
  B.classList.add('out'); setTimeout(() => { B.hidden = true; B.classList.remove('out'); then && then(); }, 240);
}
function buyGet() {
  const b = buy; if (!b || b.busy) return; b.busy = true;
  showAd(r => { if (buy !== b) return; b.busy = false;
    if (r === 'earned') {
      const n = price(), from = bank.coins, e = $('have'); pay(n); b.busy = true; sound.play('star', 2); replayClass(e, 'bump'); const t0 = performance.now();
      (function up() { if (buy !== b) return; const k = RM ? 1 : unit((performance.now() - t0) / 450); e.children[1].textContent = Math.round(from + n * k); if (k < 1) requestAnimationFrame(up); else setTimeout(() => buy === b && buyShut(() => view === 'play' && hint()), 350); })();
    } else if (r === 'none') { $('bget').hidden = true; $('btell').textContent = NOAD; }
    else $('btell').textContent = CUTAD; });
}

// ---------- giao diện trong màn ----------
const pc = v => Math.floor(v * 100 + 1e-6) + '%';
function say(t, warn) { if (!t) return hush(); const e = $('say'); e.textContent = t; e.className = warn ? 'warn' : ''; replayClass(e, 'in'); clearTimeout(say.t); if (!warn) say.t = setTimeout(hush, 6000); }
const hush = () => { clearTimeout(say.t); $('say').classList.remove('in'); $('say').classList.add('off'); };
// Chỉ nói ba điều: mục tiêu ở màn đầu tiên, và hai cơ chế mới cho tới khi qua được một màn có cơ chế đó.
const tip = () => { const l = lv(), A = LV(mode), won = k => A.some((x, i) => x[k] && save[mode][i]); if (!at[mode]) return mode === 1 ? 'Fold to reveal the picture!' : 'Fit the white outline!'; if (mode === 1) return l.trap && !won('trap') ? `${l.trap} extra! Don’t fold them all` : ''; return l.duo && !won('duo') ? 'Match the colors too!' : ''; };
// ---------- thanh điểm: một ống liền, phình thành ổ ở ba mốc sao; ổ thứ ba là đầu cuối của thanh ----------
const TUBE = { R: 18, h: 10, rim: 3, q: 5 };   // bán kính ổ, nửa bề dày thân, viền trắng, bo chỗ thân nối ổ
// Viền ống từ x0 đến x1 quanh trục y, có ổ bán kính R ở các tâm C
function tube(x0, x1, h, R, q, C, y) {
  const D = Math.sqrt((R + q) ** 2 - (h + q) ** 2), tx = D * R / (R + q), ty = (h + q) * R / (R + q); let d = `M${x0 + h} ${y - h}`, b = '', end = `L${x1 - h} ${y - h}A${h} ${h} 0 0 1 ${x1 - h} ${y + h}`;
  for (const c of C) {
    const a = `A${q} ${q} 0 0 0 ${c - D} ${y + h}`; d += `L${c - D} ${y - h}A${q} ${q} 0 0 0 ${c - tx} ${y - ty}`;
    if (x1 < c + D + h) { end = `A${R} ${R} 0 1 1 ${c - tx} ${y + ty}` + a; break; }
    d += `A${R} ${R} 0 0 1 ${c + tx} ${y - ty}A${q} ${q} 0 0 0 ${c + D} ${y - h}`; b = `L${c + D} ${y + h}A${q} ${q} 0 0 0 ${c + tx} ${y + ty}A${R} ${R} 0 0 1 ${c - tx} ${y + ty}` + a + b;
  }
  return d + end + b + `L${x0 + h} ${y + h}A${h} ${h} 0 0 1 ${x0 + h} ${y - h}Z`;
}
let barW = 0; const seats = () => { const g = Math.max(42, barW * .205); return [2, 1, 0].map(i => barW - TUBE.R - i * g); };
function meter(v) {
  if (!barW) return; const { R, h, rim, q } = TUBE, C = seats(), n = stars(v), r = R - rim, k = h - rim, y = 18, some = v >= .01, P = $('tube').children;
  // Giữa hai mốc phần đạt chạy từ mép phải ổ trước tới mép trái ổ sau; đạt mốc thì cả ổ đầy.
  const a = n ? C[n - 1] + r : rim, b = n < 3 ? C[n] - r : barW - rim, lo = [0, ...MIN][n], hi = [...MIN, 1][n], x = n > 2 ? barW - rim : Math.max(a + (b - a) * (v - lo) / (hi - lo), n ? 0 : rim + 2 * k);
  const rail = tube(0, barW, h, R, q, C, y); P[0].setAttribute('d', rail); P[1].setAttribute('d', rail); P[2].setAttribute('d', tube(rim, barW - rim, k, r, q + rim, C, y)); P[3].setAttribute('d', some ? tube(rim, x, k, r, q + rim, C.slice(0, n), y) : '');
  let d = ''; for (let i = 0; i <= Math.min(n, 2); i++) { const s = i ? C[i - 1] + R + 4 : rim + k, e = i < n ? C[i] - R - 4 : x - k; if (some && e >= s) d += `M${s} ${y - k + 3.500}H${e}`; } P[4].setAttribute('d', d);
  $('tube').setAttribute('class', n ? 'ok' : ''); all('#bar i').forEach((e, i) => { e.style.left = C[i] + 'px'; e.classList.toggle('on', i < n); });
}
function hud(ring) {
  if (!st) return;   // thanh điểm đổi cỡ khi mới mở thẳng vào sổ hình: chưa có màn nào đang chơi
  if (mode !== 2) return; const v = st.live, n = stars(v); $('bar').setAttribute('aria-valuenow', Math.floor(v * 100)); meter(v);
  const d = Math.floor(v * 10 + 1e-6);
  if (n > lastStars && (ring || st.folds.length)) { sound.play('star', n - 1); sound.buzz(10); } else if (ring && d > lastStep && clock - stepAt > 80) { sound.play('step', d); stepAt = clock; }
  lastStars = n; lastStep = d;
}
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.100 6.600.900-4.800 4.600 1.200 6.600-5.900-3.200-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.900z"/></svg>';
function ui() {
  const l = lv(), n = l.need, k = st.folds.length, P = $('pips');
  const x = mode === 1 ? l.trap : 0;
  if (P.children.length !== n + x || P.dataset.n !== '' + n) { P.dataset.n = n; P.innerHTML = '<b></b>'.repeat(n + x); } [...P.children].forEach((e, i) => e.className = i >= n ? 'x' : i < k ? 'on' : ''); P.setAttribute('aria-label', `${k} of ${n} folds made` + (x ? `, extra creases: ${x}` : '')); $('meter').hidden = mode === 1; hud();
  $('undo').disabled = !k; if (k < n) $('undo').classList.remove('nudge'); const s = mode === 2 && !done ? stars(st.score) : 0; $('lock').hidden = !s || s === 3 || k === n; if (s) { $('lock').lastElementChild.innerHTML = STAR.repeat(s); $('lock').setAttribute('aria-label', `Keep ${s} ★`); }
  $('name').textContent = `Level ${at[mode] + 1}`; $('tools').hidden = !!done; $('end').hidden = $('cheer').hidden = !done; $('play').classList.toggle('won', !!done); $('play').classList.toggle('fit', mode === 2);
}
function finish(n) {
  done = { n: Math.min(3, n), k: 0, t0: performance.now() }; touched(); idle = glow = press = null; const l = lv(), i = at[mode], fresh = !save[mode][i]; save[mode][i] = Math.max(save[mode][i] || 0, n); keep(); nextSpark = 0;
  after(60, () => shove(0, 0, 0, 3.2));
  after(250, () => { party(); sound.buzz([20, 40, 20, 40, 60]); }); sound.dip(1.9); sound.play('win', 0, .16); sound.play('sweep', 0, .95); heat();
  $('big').textContent = l.n + '!';
  award(n, fresh); after(300, () => mood('hop', 1600)); ui();
  measure(); const a = T, b = closeUp(); run(720, k => { T = a.map((v, j) => lerp(v, b[j], k)); done && (done.k = k); });
}
// ---------- thưởng coin ----------
// Coin cơ bản vào ví NGAY khi thắng (thoát ngang, tắt app cũng không mất); "Nhận" chỉ cho coin bay vào ví rồi sang màn kế.
// Remote Config: rw_level_coins (20) · rw_level_multi_gap (1) = số màn Nhận thường giữa hai lần có nút nhân · rw_level_multi (2 hoặc 3).
const RC = { coins: 20, gap: 1, multi: 2, ad: 1, grant: 0, rerolls: 3, roll: 0, ask: 3 }, bank = { coins: 0, since: 0, gifts: {}, open: null, items: [], papers: [], skin: '', seen: {}, tried: { 1: [], 2: [] }, asked: { 1: 0, 2: 0 } }; let win = null, adOver = null;
try { Object.assign(RC, JSON.parse(localStorage.getItem(KEY('rc')) || '{}')); Object.assign(bank, JSON.parse(localStorage.getItem(KEY('bank')) || '{}')); } catch (e) {}
// Nhúng trong prototype chính của app (repo origami-design): ?embed=hub = chỉ hai thẻ game, ?embed=play = sổ hình và màn chơi.
// Ví là ví của app (coins=…). ads=0 = app đang tắt quảng cáo: không có nút xem quảng cáo nào (nhân coin, quay lại), như Android.
// Bấm thẻ, rời sổ hình, coin đổi: báo lên trang mẹ. Mở trang riêng thì không có gì đổi.
let told = 0;   // the coins the app knows about: every change of the wallet goes back to it as a delta
const stash = () => { try { localStorage.setItem(KEY('rc'), JSON.stringify(RC)); localStorage.setItem(KEY('bank'), JSON.stringify(bank)); } catch (e) {} if (bank.coins !== told) { const d = bank.coins - told; told = bank.coins; hooks.coins && hooks.coins(d); } };
const purse = v => all('.purse b').forEach(e => e.textContent = v), pay = n => { bank.coins += n; stash(); };
function award(n, fresh) {
  const m = mode, i = at[m], A = LV(m), base = fresh ? RC.coins : 0, gift = giftDue(m, i), left = leftIn(m, i), offer = !NOADS && !!base && !gift && bank.since >= RC.gap, w = win = { base, got: base, offer, busy: false }; if (base && !gift) bank.since = offer ? 0 : bank.since + 1;
  purse(bank.coins); pay(base); $('prize').hidden = !base; $('prize').lastChild.textContent = '+' + base; $('got').hidden = m === 1 && n < 4;   // Lộ hình: một sao khi gấp đúng ngay lần đầu
  $('got').innerHTML = (m === 1 ? [0] : [0, 1, 2]).map(j => `<span class="${j < n ? 'on' : ''}" style="animation-delay:${1 + j * .18}s">${STAR}</span>`).join(''); if (m === 2) for (let j = 0; j < n; j++) sound.play('star', j, 1.02 + j * .18);
  // Đường tới quà chương: mười chấm, chấm vừa thắng nảy lên; chương đã nhận quà thì không cần nữa.
  $('tell').textContent = ''; const R = $('road'); R.hidden = !!bank.gifts[chapOf(m, i)]; $('loot').hidden = !base && R.hidden;
  R.innerHTML = chapRange(i).map(j => `<i class="${save[m][j] ? 'on' : ''}${j === i && fresh ? ' new' : ''}"></i>`).join('') + `<span class="${gift ? 'due' : ''}">${GIFTBOX}</span>`; R.setAttribute('aria-label', left ? `Levels left until the chapter gift: ${left}` : 'Chapter done, spin for your gift');
  // Màn khép chương: chỉ có nút Nhận thường, vì ngay sau đó là màn quay quà (cũng có nút xem quảng cáo).
  $('claim').hidden = offer; $('claim').firstChild.textContent = base ? 'Claim' : gift ? 'Spin gift' : 'Next';
  $('more').hidden = $('nope').hidden = !offer; $('nope').className = 'nope'; $('more').querySelector('em').textContent = '×' + RC.multi; $('more').setAttribute('aria-label', `Watch an ad to get ×${RC.multi}, ${base * RC.multi} coins`);
  // "Không, cảm ơn" hiện sau khi nút nhân coin đã nằm yên 1 giây; chỗ của nó được giữ sẵn nên thẻ không giật.
  if (offer) setTimeout(() => { if (win === w) $('nope').className = 'nope in'; }, (RM ? 0 : 1200) + 1000);
}
const ahead = () => { const m = mode, i = at[m], A = LV(m); if (i < A.length - 1) open(openLv(m, i + 1) ? i + 1 : nextOf(m)); else goto(nextOf(m) < 0 ? 'sanh' : m === 1 ? 'so-lo-hinh' : 'so-khop-hinh'); };
function leave() { const m = mode, i = at[m]; travel(giftDue(m, i) ? () => openGift(m, i, ahead) : ahead); }
// Mọi nút trên thẻ nhún cùng pha, để mép hai nút xếp chồng luôn thẳng nhau
const beat = () => requestAnimationFrame(() => root.getAnimations({ subtree: true }).forEach(a => { if (a.animationName === 'pg-lure') a.startTime = 0; }));
// Coin bay từ chỗ số thưởng vào ví, ví đếm lên theo từng đồng
function fly(src, box, from, got, end) {
  if (RM) { purse(from + got); return end(); } const a = box2(src), b = box2(box.firstChild), N = 7, at0 = (x, y, s) => `translate(${x}px,${y}px) scale(${s})`;
  for (let j = 0; j < N; j++) {
    const c = src.cloneNode(true); c.setAttribute('class', 'coin fly'); root.append(c); const dx = (Math.random() - .5) * 90, dy = 10 + Math.random() * 40;
    c.animate([{ transform: at0(a.left + 7, a.top + 7, 1), easing: 'ease-out' }, { transform: at0(a.left + 7 + dx, a.top + dy, 1.15), offset: .3, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: at0(b.left - 2, b.top - 2, .8) }], { duration: 520, delay: j * 45, fill: 'both' }).onfinish = () => { c.remove(); purse(Math.round(from + got * (j + 1) / N)); replayClass(box, 'bump'); if (j % 2 === 0) sound.play('step', 4 + j / 2); if (j === N - 1) { sound.buzz(15); setTimeout(end, 200); } };
  }
}
function countUp(e, a, b, ok, end) { const t0 = performance.now(); sound.play('star', 2); replayClass(e, 'bump'); (function up() { if (!ok()) return; const k = RM ? 1 : unit((performance.now() - t0) / 450); e.lastChild.textContent = '+' + Math.round(a + (b - a) * k); if (k < 1) requestAnimationFrame(up); else setTimeout(() => ok() && end(), 350); })(); }
function claim() { const w = win; if (!w || w.busy) return; w.busy = true; w.got ? fly($('prize').firstChild, $('wallet'), bank.coins - w.got, w.got, () => win === w && leave()) : leave(); }
function more() {
  const w = win; if (!w || w.busy) return; w.busy = true;
  showAd(r => { if (win !== w) return; w.busy = false;
    if (r === 'earned') { const to = w.base * RC.multi, t0 = performance.now(); pay(to - w.base); w.got = to; w.busy = true; $('more').hidden = true; $('nope').className = 'nope'; $('claim').hidden = false; $('tell').textContent = ''; countUp($('prize'), w.base, to, () => win === w, () => { w.busy = false; claim(); }); }
    else if (r === 'none') { $('more').hidden = true; $('nope').className = 'nope'; $('claim').hidden = false; $('tell').textContent = NOAD; }
    else { $('tell').textContent = CUTAD; $('nope').className = 'nope in'; } });
}
const NOAD = 'No ad right now', CUTAD = 'Watch to the end to get the reward';
// Quảng cáo giả: đóng trước khi đếm xong = không thưởng
// RC.grant = rw_grant_on_close: 1 ⇒ an ad that was shown and closed early still gives the reward (every reward point follows it).
function showAd(back) { if (!NOADS && !+RC.ad) return back('none'); if (!hooks.reward) return back('earned'); hooks.reward(() => back('earned'), () => back(+RC.grant ? 'earned' : 'closed')); }
function open(i) {
  anim = null; busy = false; drag = null; done = null; glow = hand = idle = press = null; bits = []; at[mode] = i; const l = lv(); lastStars = 3;
  layers = sheet(l.P); st = { folds: [], flap: null, cur: null, miss: 0, score: 0, live: 0 }; if (mode === 2) { st.score = st.live = score(mask(layers, l.duo), l.mask); washi(l); } else texture(l);
  win = null; const p = $('play'); p.style.setProperty('--table', l.t); $('ppat').style.setProperty('--pat', tile(moodOf(l)[0])); seedFloats(l);
  $('cost').lastChild.textContent = price(); $('hint').setAttribute('aria-label', `Hint, ${price()} coins`);
  cv.setAttribute('aria-label', `Folding table, level ${i + 1}`); $('bad').classList.remove('go'); all('.nudge').forEach(e => e.classList.remove('nudge')); mood();
  born = clock = calm = performance.now(); for (const k in sp) sp[k] = [k === 's' ? 1 : 0, 0]; if (!RM) { sp.s = [.72, 0]; sp.r = [.12, 0]; } say(tip()); ui(); sound.tune(mode); heat(); measure(); if (W) { T = home(); draw(); } kick();
}

// ---------- sảnh: hai bản chơi thử tự chạy ----------
// Chỉ diễn lại các màn đã qua để không lộ hình: 4 màn mới nhất trong số màn không quá 4 nếp (vòng diễn ngắn, nhẹ máy). Chưa qua màn nào: diễn nếp của màn 1, Lộ hình thay tranh bằng dấu hỏi, Khớp hình dừng ở tờ giấy đã gấp.
ARTS.mystery = 'c 252039 25 M31 33C31 11 69 11 69 34C69 49 50 48 50 63\nc FFFFFF 18 M31 33C31 11 69 11 69 34C69 49 50 48 50 63\no FFFFFF 3.4 50 85 9.5 9.5';
const alike = (l, o) => Object.create(l, Object.fromEntries(Object.entries({ tex: null, ...o }).map(([k, value]) => [k, { value, writable: true }])));
const INTRO = { 1: alike(lv1[0], { key: 'mystery', c: '#A68BF7' }), 2: alike(lv2[0], { plain: true }) };
const reel = m => { const A = LV(m).filter((l, i) => save[m][i] && l.need <= 4).slice(-4); return A.length ? A : [INTRO[m]]; };
const DM = [{ m: 1, c: $('d1') }, { m: 2, c: $('d2') }];
function demos(now) {
  for (const D of DM) {
    const r = { width: D.c.offsetWidth, height: D.c.offsetHeight }, d = Math.min(devicePixelRatio || 1, 2); if (!r.width) continue; if (D.c.width !== Math.round(r.width * d) || D.c.height !== Math.round(r.height * d)) { D.c.width = Math.round(r.width * d); D.c.height = Math.round(r.height * d); }
    if (!D.l) { D.q = reel(D.m); D.l = D.q[0]; D.t0 = now; D.k = 0; }
    const old = [g, W, H2, dpr, T, V, mode, layers, st, done, clock, born, hand, idle, glow, press, bits, floats, sp.s[0], sp.r[0]];
    const l = D.l, n = l.need, stepT = 1250, t = RM ? 1e6 : now - D.t0 - 500, i = Math.min(n, Math.max(0, Math.floor(t / stepT))), u = t < 0 ? 0 : i < n ? (t - i * stepT) / stepT : 1, wait = n * stepT;
    demo = D; mode = D.m; g = D.c.getContext('2d'); W = r.width; H2 = r.height; dpr = d; idle = glow = press = hand = null; clock = now; born = 0; done = null;
    const foldN = k => D.m === 1 ? l.o.slice(0, k).reduce((s, j) => fold(s, l.Ls[j]), sheet(l.P)) : l.steps[k]; if (D.has !== i || D.hl !== l) { D.has = i; D.hl = l; D.lay = foldN(i); } layers = D.lay;
    st = { folds: D.m === 1 ? l.o.slice(0, i) : [], live: 0, score: 0, flap: null, cur: null }; const e = ease(unit((u - .12) / .62)); let fin = null;
    if (i < n && u > .12) { if (D.m === 1) { const L = l.Ls[l.o[i]]; st.flap = { i: l.o[i], L, t: e * Math.PI, ...split(layers, L) }; fin = [L.x + L.nx * .3 * Math.cos(e * Math.PI), L.y + L.ny * .3 * Math.cos(e * Math.PI)]; if (Math.abs(L.nx) > .9) fin[1] = .6; if (Math.abs(L.ny) > .9) fin[0] = .55; } else { const [G, P] = l.f[i]; fin = lerp2(G, P, e); bend(G, fin); } }
    const z = t - wait; if (i === n && !l.plain) done = { t0: now - Math.max(0, z), n: 3 };
    const top = Math.min(58, H2 * .24), low = Math.min(72, H2 * .28); H2 -= low; const hm = D.m === 1 ? fit(bounds(l.P), 240, top, 12) : fit([-.13, -.13, 1.26, 1.26], 260, top, 4), B = D.m === 1 ? bounds(l.mid) : bounds(l.out.flat()), cu = fit([B[0] - B[2] * .12, B[1] - B[3] * .12, B[2] * 1.24, B[3] * 1.24], 180, top, 8), k = done ? ease(unit(z / 600)) : 0; T = hm.map((v, j) => lerp(v, cu[j], RM ? 1 : k)); if (RM) T = cu;
    sp.s[0] = 1; sp.r[0] = 0; pose(); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H2 + low); g.save(); g.globalAlpha = RM ? 1 : unit((now - D.t0) / 250) * unit((wait + 3300 - t) / 250); mode === 1 ? draw1() : draw2(); if (fin) finger(app(V, fin), 1, unit((u - .12) * 12) * unit((.95 - u) * 10)); g.restore();
    if (t > wait + 3300 && !RM) { D.k = (D.k + 1) % D.q.length; D.l = D.q[D.k]; D.t0 = now; D.has = -1; }
    [g, W, H2, dpr, T, V, mode, layers, st, done, clock, born, hand, idle, glow, press, bits, floats, sp.s[0], sp.r[0]] = old; demo = null;
  }
}

// ---------- sổ hình ----------
const GIFTBOX = '<svg class="ic" viewBox="0 0 24 24"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C8 7 7 5.500 7 4.500S8 3 9 3c2 0 3 2 3 4 0-2 1-4 3-4 1 0 2 .500 2 1.500S16 7 12 7"/></svg>', TICK = '<svg class="ic" viewBox="0 0 24 24"><path d="M4 12.500 10 18 20 6.500"/></svg>', LOCK = '<svg class="ic" viewBox="0 0 24 24"><path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3"/></svg>';
// Chọn giấy cho Khớp hình: chỉ hiện khi đã có ít nhất một loại giấy
function closet(m) {
  const b = $('papers'); b.hidden = m !== 2 || !bank.papers.length; if (b.hidden) return; b.innerHTML = [{ id: '', n: 'Level colors', c: 'conic-gradient(#E8588A,#FFCA57,#4FC08D,#4B9BFF,#7952E8,#E8588A)' }, ...PAPERS].map(p => { const own = !p.id || bank.papers.includes(p.id); return `<button data-p="${p.id}" ${own ? '' : 'disabled'} aria-pressed="${bank.skin === p.id}" aria-label="${own ? p.n : p.n + ', not owned yet'}" style="background:${p.c}">${own ? bank.skin === p.id ? TICK : '' : LOCK}</button>`; }).join('');
  b.onclick = e => { const t = e.target.closest('button'); if (t && !t.disabled) { wear(t.dataset.p); const y = $('grid').scrollTop; book(2); $('grid').scrollTop = y; } };
}
// Tiến độ: tranh đã mở (Lộ hình) hoặc sao đã có (Khớp hình)
const PIC = '<svg viewBox="0 0 24 24"><rect x="3" y="3.500" width="18" height="17" rx="3.500" fill="#fff"/><path d="M4 17.500 9.500 11l4 4.500 2.500-2.500 4 4.500v.500q0 2-2 2H6q-2 0-2-2Z"/><circle cx="15.500" cy="8.500" r="1.700"/></svg>';
const tally = (e, m) => { const A = LV(m), n = m === 1 ? A.filter((_, i) => save[1][i]).length : A.reduce((a, _, i) => a + (save[2][i] || 0), 0); e.innerHTML = (m === 1 ? PIC : STAR) + `${n}/${m === 1 ? A.length : A.length * 3}`; e.setAttribute('aria-label', `${n}/${m === 1 ? A.length + ' pictures' : A.length * 3 + ' stars'}`); };
// Ảnh giữ chỗ của màn chưa qua, để không lộ trước tranh / dáng giấy: sân khấu khép rèm, có ổ khoá; màn đang tới lượt thì rèm hé, có đôi mắt nhìn ra.
const PADLOCK = '<g transform="translate(50 56.500) scale(.78)"><path d="M-9 -1H9V11H-9Z" fill="#8C82A6" stroke="#8C82A6" stroke-width="3"/><path d="M-5.500 -1V-6a5.500 5.500 0 0 1 11 0V-1" fill="none" stroke="#8C82A6" stroke-width="3.600"/><circle cy="5" r="2" fill="#fff"/></g>';
const PAPER = now => { const [f, d, a, b, v] = now ? ['#FFCA57', '#2B2150', '#7952E8', '#5835BE', '#A68BF7'] : ['#E4DCF3', '#C9BEDF', '#F4F0FB', '#D8CFEA', '#E7E0F5'], o = `stroke="${now ? '#252039' : '#A79AC4'}" stroke-width="3"`;
    return `<svg class="hid" viewBox="0 0 100 100" aria-hidden="true"><rect x="9" y="10" width="82" height="80" rx="11" fill="${f}" ${o}/><rect x="18" y="19" width="64" height="62" rx="3" fill="${d}" ${o}/>` + (now
      ? `<g class="peek"><circle cx="43.500" cy="60" r="5.600" fill="#fff"/><circle cx="56.500" cy="60" r="5.600" fill="#fff"/><circle cx="44.500" cy="61" r="3" fill="#252039"/><circle cx="57.500" cy="61" r="3" fill="#252039"/></g><path d="M18 20H48C47 40 40 60 28 81H18ZM82 20H52C53 40 60 60 72 81H82Z" fill="${a}" ${o}/><path d="M27 34C27 50 25 64 22 77M37 34C36 48 31 62 26 74M73 34C73 50 75 64 78 77M63 34C64 48 69 62 74 74" fill="none" stroke="${b}" stroke-width="3"/>`
      : `<path d="M18 20H82V81H18Z" fill="${a}" ${o}/><path d="M50 30V80" ${o}/><path d="M28 34V77M39 34V77M61 34V77M72 34V77" fill="none" stroke="${b}" stroke-width="3"/><circle cx="50" cy="58" r="15" fill="#fff" ${o}/>${PADLOCK}`)
      + `<path d="M12 14H88V27C82 36 75 36 69 27C63 36 56 36 50 27C44 36 37 36 31 27C25 36 18 36 12 27Z" fill="${v}" ${o}/></svg>`; };
function toast(t) { if (hooks.toast) return hooks.toast(t); const e = $('toast'); e.textContent = t; e.hidden = false; replayClass(e, 'in'); clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 2200); }
// Chạm ô còn khoá: lắc nhẹ và nói phải qua màn nào ([n] = số màn đứng ngay trước).
const closed = (b, n) => { b.classList.remove('in'); replayClass(b, 'no'); toast(`Finish level ${n} to unlock`); };
function book(m) {
  const A = LV(m), next = nextOf(m); $('book').style.setProperty('--bk', m === 1 ? '#FFC2DA' : '#FFE08A'); $('bpat').style.setProperty('--pat', tile(m === 1 ? 'heart' : 'tri'));
  $('bname').textContent = m === 1 ? 'Picture Fold' : 'Shape Fold'; tally($('bnum'), m); const G = $('grid'); G.style.setProperty('--cell', m === 1 ? '130px' : '104px'); G.style.setProperty('--ar', m === 1 ? '1/1.02' : '1/1.12');
  const first = Math.max(0, Math.floor((next < 0 ? 0 : next) / 10)) * 10;
  G.innerHTML = A.map((l, i) => { const v = save[m][i], k = Math.floor(i / 10);
    const now = i === next, on = v || now, head = i % 10 ? '' : `<h2 class="chap" id="ch${k}" aria-label="Chapter ${k + 1}: ${NAMES['ch_' + l.ch]}"><u>${k + 1}</u><span>${NAMES['ch_' + l.ch]}</span><b>${A.slice(i, i + 10).filter((_, j) => save[m][i + j]).length}/10</b>${bank.gifts[chapOf(m, i)] ? `<span class="gf ok" role="img" aria-label="Chapter gift claimed">${GIFTBOX}${TICK}</span>` : leftIn(m, i) ? `<span class="gf" role="img" aria-label="Finish the chapter to spin a gift">${GIFTBOX}</span>` : `<button class="gf lure" data-i="${i}">${GIFTBOX}Spin gift</button>`}</h2>`; return head + `<button id="lv${i}" class="slot${v ? ' ok' : now ? ' now' : ' shut'}${v && m === 1 ? ' pic' : ''}" style="--i:${Math.abs(i - first) < 14 ? Math.max(0, i - first) : 0};--j:${i % 8}" aria-label="Level ${i + 1}${v ? ': ' + l.n : on ? '' : ', locked'}${v === 4 ? ', perfect fold' : ''}">${v ? '<canvas width="200" height="200"></canvas>' : PAPER(now)}${!v ? `<b>${i + 1}</b>` : m === 1 ? v === 4 ? STAR : '' : `<div class="st3">${[0, 1, 2].map(j => STAR.replace('<svg', `<svg class="${j < v ? 'on' : ''}"`)).join('')}</div>`}</button>`; }).join('');
  G.querySelectorAll('button.gf').forEach(b => b.onclick = () => travel(() => openGift(m, +b.dataset.i, () => book(m)))); closet(m);
  // Vẽ ảnh nhỏ khi ô sắp vào tầm nhìn
  const paint = (i, b) => { const l = A[i], k = b.querySelector('canvas').getContext('2d');
    if (m === 1) { k.translate(12, 12); k.scale(1.76, 1.76); art(k, l.key); }
    else { const b = bounds(l.fin.flatMap(q => q.p)), s = 164 / Math.max(b[2], b[3]); small(k, l, [s, 0, 0, s, 100 - s * (b[0] + b[2] / 2), 100 - s * (b[1] + b[3] / 2)], true); } };
  const eye = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { eye.unobserve(e.target); paint(+e.target.id.slice(2), e.target); } }, { root: G, rootMargin: '300px' });
  A.forEach((l, i) => { const b = $('lv' + i); if (save[m][i]) eye.observe(b); b.onclick = () => !openLv(m, i) ? closed(b, i) : travel(() => { mode = m; at[m] = i; goto(m === 1 ? 'lo-hinh' : 'khop-hinh'); }); });
  G.scrollTop = first ? $('ch' + first / 10).offsetTop - 8 : 0;
}

// ---------- điều hướng ----------
const ROUTE = { sanh: ['hub'], 'lo-hinh': ['play', 1], 'khop-hinh': ['play', 2], 'so-lo-hinh': ['book', 1], 'so-khop-hinh': ['book', 2] }; let where = 'sanh', forceAsk = null;
function route() {
  const h = ROUTE[where] ? where : 'sanh'; where = h; $('gift').hidden = true; G4 = null; const [v, m] = ROUTE[h]; view = v; root.dataset.view = v; if (v !== 'hub' && ASK) shut(); if (m) mode = m;
  if (v === 'hub') { tally($('n1'), 1); tally($('n2'), 2); sound.tune(1); sound.mix(.4); for (const D of DM) D.l = null; kick(); maybeAsk(); }
  else if (v === 'book') { book(m); sound.tune(m); sound.mix(.5); } else open(at[m]);
}
function goto(h) { if (h === 'sanh') { if (hooks.exit) hooks.exit(); return; } where = h; route(); }
function travel(fn) { if (RM) return fn(); replayClass($('wipe'), 'go'); sound.play('next'); const my = seq; setTimeout(() => my === seq && fn(), 290); }
const go = m => goto(m === 1 ? 'lo-hinh' : 'khop-hinh');
$('go1').onclick = () => hooks.open && hooks.open(1); $('go2').onclick = () => hooks.open && hooks.open(2); $('back').onclick = () => travel(() => goto(mode === 1 ? 'so-lo-hinh' : 'so-khop-hinh')); all('.home').forEach(b => b.onclick = () => goto('sanh'));
const gears = () => all('.sw').forEach(b => b.setAttribute('aria-checked', sound.opt[b.dataset.k])); all('.gear').forEach(b => b.onclick = () => { gears(); $('set').hidden = false; }); $('setx').onclick = () => $('set').hidden = true; $('set').onclick = e => { if (e.target.id === 'set') $('set').hidden = true; };
all('.sw').forEach(b => b.onclick = () => { sound.toggle(b.dataset.k); gears(); sound.buzz(20); });
for (const el of [root, hubBox]) el.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { sound.play('tap'); sound.buzz(6); } beat(); }, true);
// Chạm = lùi một nếp; giữ = lùi liên tục về tờ giấy phẳng (thay cho nút Làm lại)
let held = 0; const back1 = () => { settle(); if (busy || done || !st.folds.length) return; st.back = 1; hush(); mode === 1 ? openLast() : undo2(); };
$('undo').onclick = () => { if (!held) back1(); held = 0; }; $('undo').onpointerdown = () => { held = 0; clearInterval(back1.t); back1.t = setTimeout(() => { held = 1; back1(); back1.t = setInterval(() => st.folds.length ? back1() : clearInterval(back1.t), 330); }, 420); }; for (const e of ['pointerup', 'pointercancel', 'pointerleave']) $('undo').addEventListener(e, () => clearInterval(back1.t));
$('replay').onclick = () => { sound.play('next'); open(at[mode]); }; $('hint').onclick = hint; $('bget').onclick = buyGet; $('buyx').onclick = () => buyShut(); $('buy').onclick = e => { if (e.target === $('buy')) buyShut(); }; $('lock').onclick = () => finish(stars(st.score));
$('claim').onclick = $('nope').onclick = claim; $('more').onclick = more; giftInit(); askInit();
const pt = e => { const r = cv.getBoundingClientRect(), k = cv.offsetWidth / (r.width || 1); return app(inv(T), [(e.clientX - r.left) * k, (e.clientY - r.top) * k]); };
cv.onpointerdown = e => { if (e.button) return; settle(); calm = clock; if (busy || done || drag) return; hush(); if (st.miss < 2) $('hint').classList.remove('nudge'); glow = idle = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} (mode === 1 ? down1 : down2)(pt(e)); draw(); kick(); };
cv.onpointermove = e => { if (drag && drag.set) { drag.set(pt(e)); kick(); } };
cv.onpointerup = () => { const d = drag; if (d) { drag = null; d.up(); } };
cv.onpointercancel = () => { if (!drag) return; drag = null; st.flap = st.cur = null; st.live = st.score; hud(); draw(); };
all('#bar i').forEach(e => e.innerHTML = STAR); new ResizeObserver(e => { barW = e[0].contentRect.width; hud(); }).observe($('bar')); root.dataset.view = 'off';


// ---------- app bridge: the prototype attaches the game to a screen and takes it back when the screen goes ----------
// hub: the two cards go into [cards], the full-screen layer (survey) into [layer]; play | book: the layer is the screen.
function attach(o) {
  seq++; Object.assign(hooks, o.hooks || {}); NOADS = !o.adsOn; bank.coins = told = o.coins;
  o.layer.append(root); if (o.cards) o.cards.append(hubBox);
  where = o.view === 'hub' ? 'sanh' : (o.view === 'book' ? (o.mode === 2 ? 'so-khop-hinh' : 'so-lo-hinh') : (o.mode === 2 ? 'khop-hinh' : 'lo-hinh'));
  sound.live(o.view !== 'hub'); route(); purse(bank.coins);
  return () => {
    if (root.parentNode !== o.layer) return;
    seq++; view = 'off'; root.dataset.view = 'off'; anim = null; drag = null; busy = false; root.remove(); hubBox.remove(); sound.live(false);
    for (const id of ['set', 'ask', 'gift', 'buy']) $(id).hidden = true; buy = null; ASK = null; G4 = null; whirl = null; $('wipe').classList.remove('go');
    for (const k in hooks) delete hooks[k];
  };
}
// System Back: close what is open, then play → album → out. false = nothing of the game's to close (the app goes back).
function goBack() {
  if (!$('set').hidden) { $('set').hidden = true; return true; }
  if (buy) { buyShut(); return true; }
  if (ASK) { shut(); return true; }
  if (!$('gift').hidden) return true;   // the chapter gift waits for its own buttons
  if (view === 'play') { $('back').click(); return true; }
  if (view === 'book') { goto('sanh'); return true; }
  return false;
}
// Review panel only (was the "bản thử" part of the web page's sound sheet): Remote Config, progress, shortcuts, telemetry.
const review = {
  rc: RC,
  set(k, v) { RC[k] = v; stash(); },
  // Progress: the first n levels of both games done, gifts of finished chapters taken.
  jump(n) { for (const m of [1, 2]) { save[m] = LV(m).slice(0, n).map((_, i) => m === 1 ? 4 : 3 - i % 3 % 2); LV(m).forEach((_, i) => { if (i % 10 === 0) { if (i + 10 <= n) bank.gifts[chapOf(m, i)] = 1; else delete bank.gifts[chapOf(m, i)]; } }); at[m] = Math.max(0, nextOf(m)); } bank.open = null; keep(); stash(); if (view !== 'off') route(); },
  gift() { if (view !== 'play' && view !== 'book') return false; $('set').hidden = true; const m = mode, i = at[m]; delete bank.gifts[chapOf(m, i)]; bank.open = null; travel(() => openGift(m, i, route)); return true; },
  win() { if (view !== 'play' || done || busy) return false; settle(); const l = lv(); save[mode][at[mode]] = 0; if (mode === 1) { layers = l.sol; st.folds = [...l.w[0]]; finish(4); } else { layers = l.fin; st.folds = l.f.map((_, i) => i); st.score = st.live = 1; finish(3); } return true; },
  // Difficulty survey for the game in view (or the last one played): now on the hub, or on return to it.
  ask() { const m = mode, i = at[m]; bank.asked[m] = 0; ASK = null; visit[m] = i; if (view === 'hub') { openAsk(m, i); return true; } forceAsk = { m, i }; if (view !== 'off') goto('sanh'); return true; },
  get logs() { return logs; },
  onLog(f) { logSubs.add(f); return () => logSubs.delete(f); },
};
// The app's wallet / ads switch changed while a game screen is up (review panel, coin store …).
const coins = n => { if (n === bank.coins) return; bank.coins = told = n; purse(n); };
const ads = on => { NOADS = !on; };
return { attach, back: goBack, coins, ads, review };
}
