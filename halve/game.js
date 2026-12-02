import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '눈대중으로 딱 반 자르기', how: '선이 지나갈 때 탭해서 딱 반으로 잘라 보세요! 많이 빗나가면 X, X 세 개면 끝나요.',
    gGreat: '아주 좋아요!', gGood: '좋아요', combo: '콤보 {n}', fever: '피버!', avg: '평균 {n}%', avgAcc: '평균 정확도 {n}% · 최고 콤보 {c}', newShape: '새 모양이 나와요', spinShape: '모양이 돌아가요' },
  en: { subtitle: 'Cut it exactly in half', how: 'Tap to cut it exactly in half! Way off? That’s an X. Three X’s and you’re out.',
    gGreat: 'Great!', gGood: 'Good', combo: 'Combo {n}', fever: 'Fever!', avg: 'Avg {n}%', avgAcc: 'Avg accuracy {n}% · Best combo {c}', newShape: 'New shapes ahead', spinShape: 'Shapes spin now' },
  zh: { subtitle: '凭眼力切成两半', how: '线扫过时点一下，切成正好两半！偏太多记一个 X，三个 X 就结束。',
    gGreat: '很准！', gGood: '不错', combo: '连击 {n}', fever: '狂热！', avg: '平均 {n}%', avgAcc: '平均精准度 {n}% · 最高连击 {c}', newShape: '出现新形状', spinShape: '形状开始转了' },
};

const TAU = Math.PI * 2;
const BG = '#2b2d42'; const ACCENT = '#ffcf5a'; const GOLD = '#ffd166';
const INK = '#2a2440'; const LASER = '110,231,255';
const STRIKE_DEV = 8; // 42 : 58 보다 나쁘면 X

// ---------- 넓이 계산 (모든 모양은 꼭짓점 목록) ----------
export function polyArea(pts) {
  let s = 0;
  for (let i = 0, n = pts.length; i < n; i += 1) {
    const [x1, y1] = pts[i]; const [x2, y2] = pts[(i + 1) % n];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

// 선 n·p = d 로 자른다. keep = -1 이면 n·p <= d 쪽, +1 이면 >= d 쪽.
export function clipHalf(pts, nx, ny, d, keep) {
  const out = [];
  const side = (p) => keep * (p[0] * nx + p[1] * ny - d);
  for (let i = 0, n = pts.length; i < n; i += 1) {
    const a = pts[i]; const b = pts[(i + 1) % n];
    const sa = side(a); const sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

export function splitAreas(pts, nx, ny, d) {
  const A = clipHalf(pts, nx, ny, d, -1); const B = clipHalf(pts, nx, ny, d, 1);
  return { A, B, a: A.length > 2 ? polyArea(A) : 0, b: B.length > 2 ? polyArea(B) : 0, total: polyArea(pts) };
}

function centroid(pts) {
  let cx = 0; let cy = 0; let s = 0;
  for (let i = 0, n = pts.length; i < n; i += 1) {
    const [x1, y1] = pts[i]; const [x2, y2] = pts[(i + 1) % n];
    const c = x1 * y2 - x2 * y1; s += c; cx += (x1 + x2) * c; cy += (y1 + y2) * c;
  }
  if (Math.abs(s) < 1e-9) return pts[0] || [0, 0];
  return [cx / (3 * s), cy / (3 * s)];
}

// ---------- 모양 만들기 ----------
const rnd = (a, b) => a + Math.random() * (b - a);
function radial(n, f, off = 0) {
  return Array.from({ length: n }, (_, i) => { const a = off + (i / n) * TAU; const r = f(a, i); return [Math.cos(a) * r, Math.sin(a) * r]; });
}
export const SHAPES = {
  circle: () => radial(96, () => 1),
  ellipse: () => { const k = rnd(0.55, 0.8); return radial(96, () => 1).map(([x, y]) => [x, y * k]); },
  poly: () => radial(3 + Math.floor(Math.random() * 5), () => rnd(0.6, 1.05), rnd(0, TAU)),
  star: () => { const k = 4 + Math.floor(Math.random() * 4); const inner = rnd(0.38, 0.6); const lop = rnd(0.75, 1); return radial(k * 2, (a, i) => (i % 2 ? inner : (i % 4 ? lop : 1)), rnd(0, TAU)); },
  blob: () => { const w = [1, 2, 3, 4].map((f) => [f + 1, rnd(0, TAU), rnd(0.04, 0.16) / (f * 0.5 + 0.5)]); return radial(120, (a) => 0.8 + w.reduce((s, [f, p, m]) => s + Math.sin(a * f + p) * m, 0)); },
  heart: () => Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * TAU; return [(16 * Math.sin(t) ** 3) / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]; }),
  ell: () => { const a = rnd(0.35, 0.55); const b = rnd(0.3, 0.55); return [[-1, -1], [-1 + a, -1], [-1 + a, 1 - b], [1, 1 - b], [1, 1], [-1, 1]]; },
  moon: () => {
    const n = 60; const off = rnd(0.45, 0.7); const out = [];
    for (let i = 0; i <= n; i += 1) { const t = -Math.PI / 2 + (i / n) * Math.PI; out.push([-Math.cos(t), Math.sin(t)]); }
    for (let i = n - 1; i > 0; i -= 1) { const t = -Math.PI / 2 + (i / n) * Math.PI; out.push([-Math.cos(t) * off + 0.1, Math.sin(t) * 0.92]); }
    return out;
  },
  drop: () => radial(120, (a) => 0.6 + 0.4 * ((1 + Math.cos(a)) / 2) ** 3),
};

// 바운딩 상자 가운데를 0,0 으로, 긴 쪽 반이 1 이 되게 (무게중심이 가운데가 아니라서 눈대중이 어렵다)
function normalize(pts) {
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  pts.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  const mx = (x0 + x1) / 2; const my = (y0 + y1) / 2; const s = 2 / Math.max(x1 - x0, y1 - y0);
  return pts.map(([x, y]) => [(x - mx) * s, (y - my) * s]);
}

// 판마다 맛(색·무늬)이 바뀐다: 떡·젤리·케이크 느낌의 평면 고급 색
const FLAVORS = [
  { hi: '#ffe6ee', top: '#ffb8cb', base: '#ff87a9', deep: '#d9567f', dark: '#9e3159', tex: 'seeds', tc: '#fff4d6' },
  { hi: '#f1fadb', top: '#cbe8a0', base: '#97cb68', deep: '#689c40', dark: '#44702a', tex: 'speckle', tc: '#3f6b26' },
  { hi: '#fff6d6', top: '#ffda8c', base: '#ffb24a', deep: '#e0861c', dark: '#a85c0c', tex: 'bubbles', tc: '#fffaf0' },
  { hi: '#efedff', top: '#cbc5ff', base: '#9c92f4', deep: '#6c61d4', dark: '#4940a0', tex: 'bubbles', tc: '#ffffff' },
  { hi: '#fff2ea', top: '#ffcfb5', base: '#ff9d7e', deep: '#de6e57', dark: '#a8473a', tex: 'speckle', tc: '#fff1e6' },
  { hi: '#e8fff8', top: '#b6f0de', base: '#6dd5b7', deep: '#3dab8d', dark: '#277a63', tex: 'sprinkles', tc: '#ffffff' },
  { hi: '#fffbe3', top: '#fff0a6', base: '#f5d65a', deep: '#d4ad30', dark: '#9c7c16', tex: 'sponge', tc: '#b8901c' },
  { hi: '#f5e1d2', top: '#cfa080', base: '#9f6c4c', deep: '#744a31', dark: '#4a2d1c', tex: 'sprinkles', tc: '#ffd166' },
];
const SPRINKLE = ['#ff8fb1', '#ffd166', '#7fd8f0', '#b5f0a0', '#ffffff', '#c9b8ff'];

function makeRound(r) {
  let pool; let angled = false; let spin = 0;
  if (r < 2) pool = ['circle', 'ellipse'];
  else if (r < 5) pool = ['poly', 'ellipse', 'drop', 'ell'];
  else if (r < 8) { pool = ['star', 'blob', 'heart', 'poly', 'moon']; angled = true; }
  else { pool = ['star', 'blob', 'heart', 'poly', 'moon', 'ell', 'drop']; angled = true; spin = (Math.random() < 0.5 ? -1 : 1) * Math.min(0.25 + (r - 8) * 0.04, 0.7); }
  const kind = r === 0 ? 'circle' : pool[Math.floor(Math.random() * pool.length)];
  return {
    shape: normalize(SHAPES[kind]()),
    rot: r >= 2 ? rnd(0, TAU) : 0,
    spin,
    lineAng: angled ? rnd(-0.8, 0.8) : 0, // 0 이면 세로 선(법선이 x 축)
    pass: Math.max(0.55, 1.5 - r * 0.07), // 선이 한 번 지나가는 초, 판이 갈수록 빨라짐
    fl: 0,
  };
}

// ---------- 움직임 도우미 ----------
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (k) => 1 - (1 - k) ** 3;
const easeInCubic = (k) => k * k * k;
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const easeOutBack = (k) => { const c1 = 1.9; const c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ---------- 마스코트: 반쪽씩 색이 다른 떡 ----------
// mood: hello | happy | sad | look. split 0..1 이면 두 쪽으로 갈라진다. look -1..1 은 눈동자 방향.
function drawMochi(g, s, mood, t, split = 0, look = 0, lean = 0) {
  const r = s / 2;
  const sad = mood === 'sad';
  const breathe = 1 + Math.sin(t * 2.6) * 0.025 - (sad ? 0.04 : 0);
  const blink = !sad && mood !== 'happy' && (t % 3.6) > 3.47;
  const happyEyes = mood === 'happy' || split > 0.3;
  g.save();
  g.fillStyle = 'rgba(8,6,24,.28)';
  g.beginPath(); g.ellipse(0, r * 0.9, r * (0.9 + split * 0.45), r * 0.15, 0, 0, TAU); g.fill();
  if (lean) { g.translate(0, r * 0.85); g.rotate(lean); g.translate(0, -r * 0.85); }
  const gap = split * r * 0.4; const tilt = split * 0.32; const lift = split * r * 0.1;
  const halves = [[-1, '#ffe0e9', '#ff8db0'], [1, '#d6f8ec', '#62cfae']];
  for (const [sd, c0, c1] of halves) {
    g.save();
    g.translate(sd * gap, -lift);
    g.translate(0, r * 0.85); g.rotate(sd * tilt); g.translate(0, -r * 0.85);
    g.beginPath(); g.rect(sd < 0 ? -r * 1.4 : 0, -r * 1.5, r * 1.4, r * 3); g.clip();
    const bodyY = r * 0.85 - r * 0.88 * breathe;
    const grd = g.createLinearGradient(0, -r, 0, r);
    grd.addColorStop(0, c0); grd.addColorStop(1, c1);
    g.beginPath(); g.ellipse(0, bodyY, (r * 1.06) / Math.sqrt(breathe), r * 0.88 * breathe, 0, 0, TAU);
    g.fillStyle = grd; g.fill();
    g.clip();
    if (split > 0.02) { // 갈라진 면: 크림 소
      g.globalAlpha = clamp01(split * 2);
      g.fillStyle = '#fff6e4'; g.fillRect(sd < 0 ? -r * 0.09 : 0, -r * 1.2, r * 0.09, r * 2.4);
      g.fillStyle = 'rgba(255,190,150,.5)'; g.fillRect(sd < 0 ? -r * 0.035 : 0, -r * 1.2, r * 0.035, r * 2.4);
      g.globalAlpha = 1;
    }
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath(); g.ellipse(sd < 0 ? -r * 0.42 : r * 0.5, bodyY - r * 0.48, r * 0.26, r * 0.13, sd * -0.5, 0, TAU); g.fill();
    g.fillStyle = 'rgba(0,0,0,.06)';
    g.beginPath(); g.ellipse(0, bodyY + r * 0.95, r * 1.1, r * 0.3, 0, 0, TAU); g.fill();
    // 얼굴 (반쪽마다 자기 눈 하나)
    const ey = bodyY - r * 0.04 + (sad ? r * 0.08 : 0); const ex = sd * r * 0.36 + look * r * 0.07;
    g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = Math.max(1.4, r * 0.085);
    if (blink) { g.beginPath(); g.moveTo(ex - r * 0.08, ey); g.lineTo(ex + r * 0.08, ey); g.stroke(); }
    else if (happyEyes) { g.beginPath(); g.arc(ex, ey + r * 0.04, r * 0.09, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else {
      g.beginPath(); g.ellipse(ex, ey, r * 0.075, r * 0.095, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - r * 0.025, ey - r * 0.035, r * 0.026, 0, TAU); g.fill(); g.fillStyle = INK;
    }
    if (sad) { g.lineWidth = Math.max(1.2, r * 0.06); g.beginPath(); g.moveTo(ex - sd * r * 0.1, ey - r * 0.27); g.lineTo(ex + sd * r * 0.08, ey - r * 0.19); g.stroke(); }
    g.fillStyle = 'rgba(255,110,140,.35)';
    g.beginPath(); g.ellipse(sd * r * 0.6, ey + r * 0.2, r * 0.14, r * 0.08, 0, 0, TAU); g.fill();
    g.lineWidth = Math.max(1.3, r * 0.07);
    const my = ey + r * 0.2;
    g.beginPath();
    if (sad) g.arc(0, my + r * 0.12, r * 0.12, Math.PI * 1.2, Math.PI * 1.8);
    else if (happyEyes) g.arc(0, my - r * 0.02, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
    else g.arc(0, my - r * 0.04, r * 0.08, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();
    g.restore();
  }
  g.restore();
}

// ---------- 게임 상태 ----------
let ui; let ctx; let W; let H; let cx; let cy; let S; let D = 10; let DPR = 1;
let state = 'idle'; let round = 0; let rd; let u = 0.2; let dirU = 1; let score = 0; let strikes = 0; let cut = null;
let tState = 0; let clock = 0; let lineA = 0; let lastFl = -1;
let pieces = []; let parts = []; let rings = [];
const fx = { flash: 0, shake: 0, red: 0, burst: 0, slow: -1, slash: 0 };
let strikeAnim = null; const slotPop = [-9, -9, -9];
let result = null; let combo = 0; let maxCombo = 0; let accSum = 0; let accN = 0; let comboAt = -9; let noteT = -9; let noteKey = ''; let feverOn = false;
const mas = { mood: 'look', t: 0 };
let bgCanvas = null; let motes = []; let cache = {}; const patCache = {};
let sparkT = 0;
const DROP_T = 0.6; const OUT_T = 0.38; const MAXP = 260;

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  cx = W / 2; S = Math.min(W * 0.35, H * 0.27); cy = H * 0.47;
  D = Math.max(7, S * 0.085);
  buildBg(); buildCache();
}

// 배경(그라데이션·식탁 무늬·접시)은 한 번만 그려 둔다
function buildBg() {
  const c = bgCanvas || document.createElement('canvas'); bgCanvas = c;
  c.width = Math.max(1, Math.round((W + 16) * DPR)); c.height = Math.max(1, Math.round((H + 16) * DPR));
  const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 8 * DPR, 8 * DPR);
  let grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#363859'); grd.addColorStop(0.55, '#2b2d47'); grd.addColorStop(1, '#1b1c31');
  g.fillStyle = grd; g.fillRect(-8, -8, W + 16, H + 16);
  grd = g.createRadialGradient(cx, cy - S * 1.3, 0, cx, cy - S * 1.3, H * 0.75);
  grd.addColorStop(0, 'rgba(255,236,214,.13)'); grd.addColorStop(1, 'rgba(255,236,214,0)');
  g.fillStyle = grd; g.fillRect(-8, -8, W + 16, H + 16);
  g.fillStyle = 'rgba(255,255,255,.035)'; // 식탁보 점무늬
  for (let y = 4; y < H + 8; y += 22) for (let x = (Math.round(y / 22) % 2) * 11 - 2; x < W + 8; x += 22) { g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); }
  // 접시
  const P = S * 1.3; const py = cy + D * 0.6;
  g.save(); g.shadowColor = 'rgba(6,5,20,.55)'; g.shadowBlur = 34 * DPR; g.shadowOffsetY = 12 * DPR;
  g.fillStyle = '#34375c'; g.beginPath(); g.arc(cx, py, P, 0, TAU); g.fill(); g.restore();
  grd = g.createRadialGradient(cx - P * 0.25, cy - P * 0.35, P * 0.1, cx, cy, P);
  grd.addColorStop(0, '#4a4d7a'); grd.addColorStop(1, '#30325a');
  g.fillStyle = grd; g.beginPath(); g.arc(cx, py, P, 0, TAU); g.fill();
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(cx, py, P - 1.5, 0, TAU); g.stroke();
  grd = g.createRadialGradient(cx, py, P * 0.5, cx, py, P * 0.8);
  grd.addColorStop(0, 'rgba(20,18,45,0)'); grd.addColorStop(1, 'rgba(20,18,45,.22)');
  g.fillStyle = grd; g.beginPath(); g.arc(cx, py, P * 0.8, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, py + 1, P * 0.8, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, py, P * 0.9, Math.PI * 1.08, Math.PI * 1.38); g.stroke();
  grd = g.createRadialGradient(cx, H * 0.45, Math.min(W, H) * 0.35, cx, H * 0.45, Math.max(W, H) * 0.8);
  grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,.4)');
  g.fillStyle = grd; g.fillRect(-8, -8, W + 16, H + 16);
  if (!motes.length) {
    motes = Array.from({ length: 18 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: rnd(1.5, 5), sp: rnd(0.006, 0.02), ph: rnd(0, TAU), col: ['255,184,203', '182,240,222', '255,218,140', '203,197,255'][i % 4], a: rnd(0.08, 0.2) }));
  }
}

// 맛마다 무늬 조각(작은 캔버스)을 한 번만 만든다
function seeded(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function patternFor(i) {
  const key = `${i}@${DPR}`;
  if (patCache[key] !== undefined) return patCache[key];
  const f = FLAVORS[i]; const T = 64; const c = document.createElement('canvas');
  c.width = c.height = Math.round(T * DPR);
  const g = c.getContext('2d'); g.scale(DPR, DPR); const R = seeded(97 + i * 31);
  const at = (fn) => { for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { g.save(); g.translate(ox, oy); fn(); g.restore(); } };
  if (f.tex === 'seeds') {
    for (let k = 0; k < 6; k += 1) {
      const x = R() * T; const y = R() * T; const a = R() * TAU;
      at(() => { g.translate(x, y); g.rotate(a); g.fillStyle = f.tc; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(0, 0, 1.4, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = f.deep; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(0.4, 0.6, 0.8, 1.4, 0, 0, TAU); g.fill(); });
    }
  } else if (f.tex === 'speckle') {
    for (let k = 0; k < 34; k += 1) { const x = R() * T; const y = R() * T; const r = 0.5 + R() * 1.1; const al = 0.18 + R() * 0.3; at(() => { g.globalAlpha = al; g.fillStyle = f.tc; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); }
  } else if (f.tex === 'bubbles') {
    for (let k = 0; k < 6; k += 1) {
      const x = R() * T; const y = R() * T; const r = 2 + R() * 4.5;
      at(() => { g.globalAlpha = 0.35; g.strokeStyle = f.tc; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalAlpha = 0.6; g.fillStyle = f.tc; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, TAU); g.fill(); });
    }
  } else if (f.tex === 'sponge') {
    for (let k = 0; k < 14; k += 1) { const x = R() * T; const y = R() * T; const r = 0.8 + R() * 2; const a = R() * 3; at(() => { g.globalAlpha = 0.28; g.fillStyle = f.tc; g.beginPath(); g.ellipse(x, y, r * 1.3, r, a, 0, TAU); g.fill(); }); }
  } else {
    for (let k = 0; k < 9; k += 1) {
      const x = R() * T; const y = R() * T; const a = R() * TAU; const col = SPRINKLE[Math.floor(R() * SPRINKLE.length)];
      at(() => { g.translate(x, y); g.rotate(a); g.globalAlpha = 0.9; g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-2.6, 0); g.lineTo(2.6, 0); g.stroke(); });
    }
  }
  let pat = null;
  try { pat = ctx.createPattern(c, 'repeat'); } catch { pat = null; }
  patCache[key] = pat; return pat;
}
function setPatRot(rot) {
  const p = cache.pat; if (!p || !p.setTransform || typeof DOMMatrix === 'undefined') return;
  try { p.setTransform(new DOMMatrix().translateSelf(cx, cy).rotateSelf((rot * 180) / Math.PI).scaleSelf(1 / DPR)); } catch { /* 무늬 돌리기 못 해도 됨 */ }
}

// 판마다 쓰는 그라데이션(윗면·옆면·윤기)을 미리 만든다
function buildCache() {
  if (!rd || !ctx) return;
  const f = FLAVORS[rd.fl];
  const top = ctx.createLinearGradient(0, cy - S, 0, cy + S);
  top.addColorStop(0, f.hi); top.addColorStop(0.4, f.top); top.addColorStop(1, f.base);
  const side = ctx.createLinearGradient(0, cy - S, 0, cy + S + D);
  side.addColorStop(0, f.deep); side.addColorStop(1, f.dark);
  const gloss = ctx.createRadialGradient(cx - S * 0.35, cy - S * 0.5, 0, cx - S * 0.35, cy - S * 0.5, S * 1.15);
  gloss.addColorStop(0, 'rgba(255,255,255,.5)'); gloss.addColorStop(0.45, 'rgba(255,255,255,.1)'); gloss.addColorStop(1, 'rgba(255,255,255,0)');
  cache = { f, top, side, gloss, pat: patternFor(rd.fl) };
}

function worldPoly() {
  const c = Math.cos(rd.rot); const s = Math.sin(rd.rot);
  return rd.shape.map(([x, y]) => [cx + (x * c - y * s) * S, cy + (x * s + y * c) * S]);
}
function lineNormal() { return [Math.cos(rd.lineAng), Math.sin(rd.lineAng)]; }
function lineD(poly, n) {
  let lo = Infinity; let hi = -Infinity;
  poly.forEach(([x, y]) => { const p = x * n[0] + y * n[1]; lo = Math.min(lo, p); hi = Math.max(hi, p); });
  const m = (hi - lo) * 0.03; lo -= m; hi += m;
  return lo + (hi - lo) * u;
}
// 선이 모양 테두리와 만나는 양 끝 점
function chord(poly, n, d) {
  const out = [];
  for (let i = 0, k = poly.length; i < k; i += 1) {
    const a = poly[i]; const b = poly[(i + 1) % k];
    const sa = a[0] * n[0] + a[1] * n[1] - d; const sb = b[0] * n[0] + b[1] * n[1] - d;
    if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  if (out.length < 2) return [];
  const tx = -n[1]; const ty = n[0];
  out.sort((p, q) => (p[0] * tx + p[1] * ty) - (q[0] * tx + q[1] * ty));
  return [out[0], out[out.length - 1]];
}
// (cx,cy) 에서 선 위로 가장 가까운 점
function nearOnLine(n, d) { const k = n[0] * cx + n[1] * cy - d; return [cx - n[0] * k, cy - n[1] * k]; }

function reset() {
  combo = 0; maxCombo = 0; accSum = 0; accN = 0; noteT = -9; feverOn = false; ui.fever(false);
  round = 0; score = 0; strikes = 0; parts = []; rings = []; strikeAnim = null; result = null;
  slotPop.fill(-9); fx.flash = 0; fx.shake = 0; fx.red = 0; fx.burst = 0; fx.slash = 0; fx.slow = -1;
  mas.mood = 'look'; mas.t = 0; next();
}
function pickFlavor() { let f; do f = Math.floor(Math.random() * FLAVORS.length); while (f === lastFl); lastFl = f; return f; }
function next() {
  rd = makeRound(round); rd.fl = pickFlavor(); buildCache();
  u = Math.random() < 0.5 ? 0 : 1; dirU = u ? -1 : 1; cut = null; pieces = []; result = null;
  state = 'drop'; tState = 0; lineA = 0;
  if (round === 2 || round === 5 || round === 8) { noteT = clock; noteKey = round === 8 ? 'spinShape' : 'newShape'; }
}

// ---------- 파티클 ----------
function emit(p) { if (parts.length < MAXP) parts.push(p); }
const PK = RM ? 0.3 : 1;
function crumbs(a, b, n, f) {
  const cols = [f.top, f.base, f.hi, f.deep];
  for (let i = 0; i < Math.round(24 * PK); i += 1) {
    const k = Math.random(); const sg = Math.random() < 0.5 ? -1 : 1; const sp = rnd(30, 150);
    emit({ k: 'dot', x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, vx: n[0] * sg * sp + rnd(-30, 30), vy: n[1] * sg * sp + rnd(-220, -50), g: 900, life: rnd(0.5, 0.95), max: 0.95, r: rnd(1.6, 4), col: cols[i % 4] });
  }
  for (let i = 0; i < Math.round(12 * PK); i += 1) {
    const e = i % 2 ? a : b; const ang = rnd(0, TAU); const sp = rnd(120, 380);
    emit({ k: 'spark', x: e[0], y: e[1], vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 200, life: rnd(0.2, 0.4), max: 0.4, r: rnd(1, 2), col: i % 3 ? `rgb(${LASER})` : '#ffffff' });
  }
}
function confetti(x, y, n) {
  const cols = [GOLD, '#ffe9a8', '#ffb8cb', '#b6f0de', '#ffffff', '#cbc5ff'];
  for (let i = 0; i < Math.round(n * PK); i += 1) {
    emit({ k: 'conf', x: x + rnd(-20, 20), y, vx: rnd(-340, 340), vy: rnd(-680, -260), g: 760, drag: 1.6, life: rnd(1.1, 1.8), max: 1.8, r: rnd(3, 6), col: cols[i % cols.length], rot: rnd(0, TAU), vr: rnd(-12, 12) });
  }
}
function ring(x, y, r0, r1, life, col, w = 3) { rings.push({ x, y, r0, r1, t: 0, life, col, w }); }

// ---------- 자르기 ----------
function doCut() {
  if (state !== 'aim') return;
  const poly = worldPoly(); const n = lineNormal(); const d = lineD(poly, n);
  const r = splitAreas(poly, n[0], n[1], d);
  const pa = (r.a / r.total) * 100; const pb = 100 - pa;
  const dev = Math.abs(pa - 50);
  const strike = dev > STRIKE_DEV;
  const pts = dev < 0.5 ? 100 : Math.max(0, Math.round(100 - 12 * dev));
  const perfect = !strike && dev < 0.5;
  accSum += Math.max(0, 100 - 2 * dev); accN += 1;
  cut = { ...r, n, d, pa, pb, dev, strike, perfect, ca: centroid(r.A.length > 2 ? r.A : poly), cb: centroid(r.B.length > 2 ? r.B : poly), rot: rd.rot };
  const to = perfect ? 18 : strike ? 9 : 14;
  pieces = [[r.A, cut.ca, -1], [r.B, cut.cb, 1]].filter(([p]) => p.length > 2).map(([p, c, sg]) => ({
    pts: p, c, sg, o: 0, v: perfect ? 420 : 380, to, a: 0, w: sg * rnd(0.8, 1.8), ta: sg * rnd(0.03, 0.08) * (strike ? 0.5 : 1),
  }));
  tState = 0; state = 'split';
  fx.slash = 1; fx.flash = RM ? 0.05 : 0.16;
  const ch = chord(poly, n, d);
  if (ch.length === 2) crumbs(ch[0], ch[1], n, cache.f);
  sound.beep(1900, 0.035, 'square', 0.035); sound.beep(700, 0.07, 'triangle', 0.06);
  if (strike) {
    strikes += 1; result = { kind: 'strike' };
    strikeAnim = { t: 0, i: strikes - 1 };
    fx.red = 1; fx.shake = RM ? 0 : 1;
    mas.mood = 'sad'; mas.t = 0;
    sound.beep(160, 0.25, 'sawtooth', 0.1); buzz(60);
    ui.feel('fail', { sound: false, shake: false, vibrate: false });
    combo = 0; if (feverOn) { feverOn = false; ui.fever(false); }
  } else {
    score += pts; ui.setScore(score);
    result = { kind: perfect ? 'perfect' : dev < 2 ? 'great' : 'good', pts };
    if (dev < 2) {
      combo += 1; comboAt = clock; maxCombo = Math.max(maxCombo, combo);
      if (combo >= 2) ui.event('combo', combo);
      if (combo >= 3 && !feverOn) { feverOn = true; ui.fever(true); }
      if (combo >= 3) ui.feel('combo', { n: combo });
    } else { combo = 0; if (feverOn) { feverOn = false; ui.fever(false); } }
    if (perfect) {
      ui.event('perfect');
      ui.feel('perfect', { sound: false, flash: 'accent' });
      fx.burst = 1; fx.slow = RM ? -1 : 0;
      confetti(cx, cy - S * 0.3, 90);
      ring(cx, cy, S * 0.4, S * 2.1, 0.9, '255,209,102', 5); ring(cx, cy, S * 0.2, S * 1.6, 0.7, '255,255,255', 3);
      mas.mood = 'split'; mas.t = 0;
      sound.beep(880, 0.1, 'triangle'); setTimeout(() => sound.beep(1320, 0.12, 'triangle'), 90); setTimeout(() => sound.beep(1760, 0.2, 'triangle', 0.1), 190); buzz(25);
    } else {
      ring(cx, cy, S * 0.5, S * 1.5, 0.5, dev < 2 ? '127,240,200' : '255,255,255', 2.5);
      mas.mood = 'happy'; mas.t = 0;
      ui.feel('good', { sound: false });
      sound.beep(420 + pts * 4, 0.09, 'triangle'); buzz(10);
    }
  }
}

function showAvg() {
  const el = document.querySelector('.over .avgacc');
  if (el) el.textContent = accN ? ui.t('avgAcc', { n: Math.round(accSum / accN), c: maxCombo }) : '';
}

function sweep(dt, pass) {
  u += (dirU * dt) / pass;
  if (u > 1) { u = 2 - u; dirU = -1; }
  if (u < 0) { u = -u; dirU = 1; }
}

function step(rdt) {
  clock += rdt;
  let ts = 1;
  if (fx.slow >= 0) { // 퍼펙트 슬로모션
    fx.slow += rdt;
    ts = fx.slow < 0.45 ? 0.28 : Math.min(1, 0.28 + ((fx.slow - 0.45) / 0.35) * 0.72);
    if (fx.slow > 0.8) fx.slow = -1;
  }
  const dt = rdt * ts;
  mas.t += dt;
  if (state === 'idle') { sweep(dt, 1.8); lineA = 1; }
  else if (state === 'drop') {
    const T = RM ? 0.3 : DROP_T; const was = tState / T; tState += dt; const f = tState / T;
    if (was < 0.5 && f >= 0.5) { // 착지
      sound.beep(110, 0.12, 'sine', 0.12);
      for (let i = 0; i < Math.round(12 * PK); i += 1) { const sg = i % 2 ? 1 : -1; emit({ k: 'dot', x: cx + sg * rnd(S * 0.3, S * 0.9), y: cy + S * 0.75, vx: sg * rnd(40, 140), vy: rnd(-90, -20), g: 300, life: rnd(0.3, 0.55), max: 0.55, r: rnd(2, 4), col: 'rgba(255,255,255,.35)' }); }
    }
    if (f >= 1) { state = 'aim'; tState = 0; }
  } else if (state === 'aim') {
    sweep(dt, rd.pass); rd.rot += rd.spin * dt;
    lineA += (1 - lineA) * (1 - Math.exp(-12 * dt));
    sparkT -= dt;
    if (sparkT <= 0 && !RM) {
      sparkT = 0.06;
      const poly = worldPoly(); const n = lineNormal();
      chord(poly, n, lineD(poly, n)).forEach((e) => { if (Math.random() < 0.6) { const a = rnd(0, TAU); emit({ k: 'spark', x: e[0], y: e[1], vx: Math.cos(a) * rnd(40, 120), vy: Math.sin(a) * rnd(40, 120) - 30, g: 160, life: rnd(0.15, 0.3), max: 0.3, r: 1.2, col: `rgb(${LASER})` }); } });
    }
  } else if (state === 'split' || state === 'done' || state === 'out') {
    tState += dt;
    for (const p of pieces) { // 스프링으로 벌어짐
      const k = 170; const c = 12;
      p.v += (-k * (p.o - p.to) - c * p.v) * dt; p.o += p.v * dt;
      p.w += (-k * (p.a - p.ta) - c * p.w) * dt; p.a += p.w * dt;
    }
    if (state === 'split' && tState > (cut.perfect ? 1.45 : 1.3)) {
      if (strikes >= 3) { state = 'done'; mas.mood = 'sad'; mas.t = 0; sound.beep(150, 0.35, 'sawtooth', 0.1); showAvg(); ui.over(score); }
      else { state = 'out'; tState = 0; sound.beep(520, 0.05, 'sine', 0.04); }
    } else if (state === 'out' && tState > OUT_T) { round += 1; next(); }
  }
  if (strikeAnim) {
    strikeAnim.t += dt;
    if (strikeAnim.t > 0.26 && !strikeAnim.hit) { strikeAnim.hit = true; fx.shake = RM ? 0 : 0.8; }
    if (strikeAnim.t > 0.9) { slotPop[strikeAnim.i] = clock; strikeAnim = null; buzz(20); }
  }
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const p = parts[i]; p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
  }
  for (let i = rings.length - 1; i >= 0; i -= 1) { rings[i].t += dt; if (rings[i].t > rings[i].life) rings.splice(i, 1); }
  fx.flash = Math.max(0, fx.flash - rdt * 1.6);
  fx.shake = Math.max(0, fx.shake - rdt * 5);
  fx.red = Math.max(0, fx.red - dt * 1.2);
  fx.burst = Math.max(0, fx.burst - dt * 0.8);
  fx.slash = Math.max(0, fx.slash - dt * 4.5);
  for (const m of motes) { m.y -= m.sp * rdt; if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); } }
}

let last = 0;
function frame(ts) {
  const dt = Math.min((ts - last) / 1000, 0.05); last = ts;
  if (ctx && rd) { step(dt); draw(); }
  requestAnimationFrame(frame);
}

// ---------- 그리기 ----------
function path(pts, ox = 0, oy = 0) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + ox, y + oy) : ctx.moveTo(x + ox, y + oy))); ctx.closePath();
}
// 두께(옆면): 같은 모양을 조금씩 내려 겹친 길 하나
function bodyPath(poly) {
  ctx.beginPath();
  const steps = Math.max(3, Math.ceil(D / 2.2));
  for (let k = steps; k >= 0; k -= 1) {
    const oy = (D * k) / steps;
    poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + oy) : ctx.moveTo(x, y + oy))); ctx.closePath();
  }
}
function halfPlane(n, d, sg) {
  const tx = -n[1]; const ty = n[0]; const L = (W + H) * 2; const px = n[0] * d; const py = n[1] * d;
  ctx.beginPath(); ctx.moveTo(px - tx * L, py - ty * L); ctx.lineTo(px + tx * L, py + ty * L);
  ctx.lineTo(px + tx * L + n[0] * sg * L, py + ty * L + n[1] * sg * L); ctx.lineTo(px - tx * L + n[0] * sg * L, py - ty * L + n[1] * sg * L); ctx.closePath();
}
function fullLine(n, d) {
  const tx = -n[1]; const ty = n[0]; const px = n[0] * d; const py = n[1] * d; const L = W + H;
  ctx.beginPath(); ctx.moveTo(px - tx * L, py - ty * L); ctx.lineTo(px + tx * L, py + ty * L);
}

function drawCake(poly, o = {}) {
  const c = cache; const A = ctx.globalAlpha;
  ctx.save();
  ctx.shadowColor = 'rgba(8,6,24,.5)'; ctx.shadowBlur = 16 * DPR; ctx.shadowOffsetY = D * 0.9 * DPR;
  bodyPath(poly); ctx.fillStyle = c.side; ctx.fill();
  ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  path(poly); ctx.fillStyle = c.top; ctx.fill();
  ctx.clip();
  if (c.pat) { ctx.globalAlpha = A * 0.6; ctx.fillStyle = c.pat; ctx.fill(); ctx.globalAlpha = A; }
  ctx.fillStyle = c.gloss; ctx.fill();
  if (o.preview && o.preview.a > 0.01) { // 선 양쪽이 미리 살짝 다른 빛
    const { n, d, a } = o.preview;
    ctx.globalAlpha = A * a;
    halfPlane(n, d, -1); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
    halfPlane(n, d, 1); ctx.fillStyle = 'rgba(30,12,50,.13)'; ctx.fill();
    ctx.globalAlpha = A;
  }
  if (o.cutLine) { // 막 자른 면: 크림 소
    fullLine(o.cutLine.n, o.cutLine.d);
    ctx.strokeStyle = 'rgba(255,246,228,.9)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = c.f.deep; ctx.globalAlpha = A * 0.35; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = A;
  }
  ctx.lineJoin = 'round';
  path(poly, 0, 2.4); ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.6; ctx.stroke();
  path(poly, 0, -3.5); ctx.strokeStyle = 'rgba(50,16,40,.13)'; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}

function drawBlade(poly, n, d, alpha) {
  if (alpha < 0.02) return;
  const tx = -n[1]; const ty = n[0];
  let lo = Infinity; let hi = -Infinity;
  for (const [x, y] of poly) { const p = x * tx + y * ty; if (p < lo) lo = p; if (p > hi) hi = p; }
  lo -= S * 0.38; hi += S * 0.38;
  const bx = n[0] * d; const by = n[1] * d;
  const x0 = bx + tx * lo; const y0 = by + ty * lo; const x1 = bx + tx * hi; const y1 = by + ty * hi;
  const seg = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); };
  const glow = ctx.createLinearGradient(x0, y0, x1, y1);
  glow.addColorStop(0, `rgba(${LASER},0)`); glow.addColorStop(0.16, `rgba(${LASER},1)`); glow.addColorStop(0.84, `rgba(${LASER},1)`); glow.addColorStop(1, `rgba(${LASER},0)`);
  const core = ctx.createLinearGradient(x0, y0, x1, y1);
  core.addColorStop(0, 'rgba(255,255,255,0)'); core.addColorStop(0.12, 'rgba(255,255,255,1)'); core.addColorStop(0.88, 'rgba(255,255,255,1)'); core.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save(); ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = glow;
  ctx.globalAlpha = alpha * 0.16; ctx.lineWidth = 18; seg(); ctx.stroke();
  ctx.globalAlpha = alpha * 0.4; ctx.lineWidth = 7; seg(); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = alpha; ctx.strokeStyle = core; ctx.lineWidth = 2.4; seg(); ctx.stroke();
  // 칼날을 따라 흐르는 빛
  ctx.globalCompositeOperation = 'lighter';
  const k = 0.1 + ((clock * 0.75) % 1) * 0.8; const sx = x0 + (x1 - x0) * k; const sy = y0 + (y1 - y0) * k;
  const sh = ctx.createRadialGradient(sx, sy, 0, sx, sy, 20);
  sh.addColorStop(0, 'rgba(255,255,255,.9)'); sh.addColorStop(0.35, `rgba(${LASER},.35)`); sh.addColorStop(1, `rgba(${LASER},0)`);
  ctx.fillStyle = sh; ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(sx, sy, 20, 0, TAU); ctx.fill();
  const sl = 0.07; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(x0 + (x1 - x0) * (k - sl), y0 + (y1 - y0) * (k - sl)); ctx.lineTo(x0 + (x1 - x0) * (k + sl), y0 + (y1 - y0) * (k + sl)); ctx.stroke();
  // 테두리와 만나는 곳의 불꽃
  const pulse = 0.75 + 0.25 * Math.sin(clock * 18);
  for (const e of chord(poly, n, d)) {
    const gg = ctx.createRadialGradient(e[0], e[1], 0, e[0], e[1], 11);
    gg.addColorStop(0, 'rgba(255,255,255,.95)'); gg.addColorStop(0.4, `rgba(${LASER},.5)`); gg.addColorStop(1, `rgba(${LASER},0)`);
    ctx.fillStyle = gg; ctx.globalAlpha = alpha * pulse; ctx.beginPath(); ctx.arc(e[0], e[1], 11, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function pill(x, y, text, o) {
  const { size, bg, fg, scale = 1, alpha = 1, border = null, minText = text } = o;
  if (alpha <= 0.01 || scale <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.font = `800 ${size}px system-ui, -apple-system, sans-serif`;
  const w = Math.max(ctx.measureText(text).width, ctx.measureText(minText).width) + size * 1.15; const h = size * 1.8;
  ctx.fillStyle = 'rgba(8,6,24,.3)'; rr(ctx, -w / 2, -h / 2 + 3, w, h, h / 2); ctx.fill();
  ctx.fillStyle = bg; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.22)'; rr(ctx, -w / 2 + 3, -h / 2 + 2, w - 6, h * 0.42, h * 0.3); ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1.5; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.stroke(); }
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}

function drawStrikeIcon(x, y, r, filled, scale = 1, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
  if (filled) {
    ctx.fillStyle = 'rgba(8,6,24,.35)'; ctx.beginPath(); ctx.arc(0, 2, r, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ff7a8f'); g.addColorStop(1, '#e0284a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(0, -r * 0.45, r * 0.6, r * 0.3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff';
  } else {
    ctx.strokeStyle = 'rgba(237,242,244,.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, TAU); ctx.stroke();
  }
  const q = r * 0.4; ctx.lineWidth = Math.max(2, r * 0.26); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-q, -q); ctx.lineTo(q, q); ctx.moveTo(q, -q); ctx.lineTo(-q, q); ctx.stroke();
  ctx.restore();
}
const slotXY = (i) => [W - 24 - (2 - i) * 32, 26];
const resultY = () => Math.max(64, cy - S - 50);
const fmt = (v) => `${v.toFixed(1)}%`;

function drawPieces() {
  const [nx, ny] = cut.n;
  setPatRot(cut.rot);
  const out = state === 'out' ? easeInCubic(clamp01(tState / OUT_T)) : 0;
  for (const p of pieces) {
    let ang = p.a; let o = p.o;
    if (cut.strike) ang += p.sg * Math.sin(tState * 32) * 0.09 * Math.exp(-tState * 3.2);
    o += out * W * 0.9; ang += p.sg * out * 0.7;
    ctx.save(); ctx.globalAlpha = 1 - out * 0.5;
    ctx.translate(p.c[0] + nx * p.sg * o, p.c[1] + ny * p.sg * o + out * 40); ctx.rotate(ang); ctx.translate(-p.c[0], -p.c[1]);
    drawCake(p.pts, { cutLine: { n: cut.n, d: cut.d } });
    if (cut.strike && fx.red > 0) { // 빗나감: 붉은 맥박
      path(p.pts); ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(255,77,106,${0.25 * fx.red})`; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = `rgba(255,120,140,${fx.red * (0.6 + 0.4 * Math.sin(tState * 22))})`; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.restore();
  }
}

function drawBadges() {
  const [nx, ny] = cut.n;
  const k = easeOutCubic(clamp01((tState - 0.1) / 0.5));
  const sc = easeOutBack(clamp01((tState - 0.08) / 0.24));
  const out = state === 'out' ? clamp01(tState / (OUT_T * 0.6)) : 0;
  const size = Math.max(13, Math.min(18, S * 0.12));
  const small = cut.pa < cut.pb ? -1 : 1;
  for (const [p, sg, part, c] of [[cut.pa, -1, cut.A, cut.ca], [cut.pb, 1, cut.B, cut.cb]]) {
    const pc = pieces.find((q) => q.sg === sg);
    const o = (pc ? pc.o : 15) + (p < 14 ? 30 : 0);
    let bx; let by;
    if (part.length > 2) { bx = c[0] + nx * sg * o; by = c[1] + ny * sg * o; }
    else { const q = nearOnLine(cut.n, cut.d); bx = q[0] + nx * sg * 44; by = q[1] + ny * sg * 44; }
    bx = Math.min(W - 44, Math.max(44, bx)); by = Math.min(H - 30, Math.max(30, by));
    let bg = 'rgba(255,255,255,.94)'; let fg = INK;
    if (cut.perfect) { const g = ctx.createLinearGradient(bx, by - size, bx, by + size); g.addColorStop(0, '#ffe7a3'); g.addColorStop(1, '#ffbf3c'); bg = g; fg = '#4a2c00'; }
    else if (cut.strike && sg === small) { bg = 'rgba(232,44,76,.95)'; fg = '#fff'; }
    pill(bx, by, fmt(p * k), { size, bg, fg, scale: sc, alpha: 1 - out, minText: '00.0%' });
  }
}

function drawResult() {
  if (!result || result.kind === 'strike') return;
  const y0 = resultY();
  const sc = easeOutBack(clamp01(tState / 0.3));
  const al = state === 'out' ? 1 - clamp01(tState / 0.25) : clamp01(tState / 0.08);
  const y = y0 - easeOutCubic(clamp01(tState / 0.6)) * 6;
  if (result.kind === 'perfect') {
    const size = Math.min(30, W * 0.075);
    const g = ctx.createLinearGradient(0, y - size, 0, y + size); g.addColorStop(0, '#fff1c2'); g.addColorStop(1, '#ffb52e');
    pill(cx, y, ui.t('perfect'), { size, bg: g, fg: '#4a2c00', scale: sc * (1 + 0.04 * Math.sin(clock * 10)), alpha: al });
    ctx.font = `800 ${size}px system-ui, -apple-system, sans-serif`;
    const pw = ctx.measureText(ui.t('perfect')).width;
    pill(cx + pw / 2 + size * 0.55, y - size * 0.85, '+100', { size: size * 0.5, bg: 'rgba(20,16,40,.6)', fg: GOLD, scale: easeOutBack(clamp01((tState - 0.15) / 0.3)), alpha: al, border: 'rgba(255,209,102,.5)' });
  } else {
    const great = result.kind === 'great';
    const gs = Math.min(great ? 26 : 22, W * (great ? 0.066 : 0.056));
    const gt = ui.t(great ? 'gGreat' : 'gGood');
    pill(cx, y, gt, { size: gs, bg: great ? 'rgba(18,60,52,.78)' : 'rgba(20,16,40,.62)', fg: great ? '#86f2cf' : '#ffffff', scale: sc, alpha: al, border: great ? 'rgba(134,242,207,.55)' : 'rgba(255,255,255,.2)' });
    ctx.font = `800 ${gs}px system-ui, -apple-system, sans-serif`;
    const gw = ctx.measureText(gt).width;
    pill(cx + gw / 2 + gs * 0.55, y - gs * 0.85, `+${result.pts}`, { size: gs * 0.5, bg: 'rgba(20,16,40,.6)', fg: '#ffffff', scale: easeOutBack(clamp01((tState - 0.15) / 0.3)), alpha: al, border: 'rgba(255,255,255,.2)' });
  }
}

function drawBurst() {
  if (fx.burst <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const R = S * 2.2 * (0.8 + 0.2 * (1 - fx.burst)); const a = fx.burst;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, `rgba(255,214,110,${0.45 * a})`); g.addColorStop(0.5, `rgba(255,190,70,${0.12 * a})`); g.addColorStop(1, 'rgba(255,190,70,0)');
  ctx.fillStyle = g;
  ctx.translate(cx, cy); ctx.rotate(clock * 0.5);
  const n = 14;
  ctx.beginPath();
  for (let i = 0; i < n; i += 1) { const a0 = (i / n) * TAU; const w = TAU / n / 3.2; ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0 - w, a0 + w); ctx.closePath(); }
  ctx.fill();
  ctx.restore();
}

function drawParts() {
  ctx.save();
  for (const p of parts) {
    const a = clamp01((p.life / p.max) * 1.4);
    if (p.k === 'spark') {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.strokeStyle = p.col; ctx.lineWidth = p.r * 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    } else if (p.k === 'conf') {
      ctx.globalAlpha = a; ctx.fillStyle = p.col;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.cos(p.rot * 1.3)) + 0.15);
      ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); ctx.restore();
    } else {
      ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
  for (const r of rings) {
    const k = r.t / r.life; const e = easeOutCubic(k);
    ctx.strokeStyle = `rgba(${r.col},${(1 - k) * 0.8})`; ctx.lineWidth = r.w * (1 - k) + 0.5;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * e, 0, TAU); ctx.stroke();
  }
}

function drawHud() {
  if (state === 'idle') return;
  ctx.font = '800 13px system-ui, -apple-system, sans-serif'; // 판 번호
  const txt = `#${round + 1}`; const w = ctx.measureText(txt).width + 20;
  ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, 12, 14, w, 24, 12); ctx.fill();
  ctx.fillStyle = 'rgba(237,242,244,.7)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 12 + w / 2, 26.5);
  if (accN > 0) { // 평균 정확도
    const at = ui.t('avg', { n: Math.round(accSum / accN) }); ctx.font = '800 12px system-ui, -apple-system, sans-serif';
    const aw = ctx.measureText(at).width + 18;
    ctx.fillStyle = 'rgba(255,255,255,.07)'; rr(ctx, 12, 44, aw, 22, 11); ctx.fill();
    ctx.fillStyle = 'rgba(237,242,244,.62)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(at, 12 + aw / 2, 55.5);
  }
  if (combo >= 2) { // 콤보 표시: 피버면 금빛
    const ct = feverOn ? `${ui.t('fever')} ${ui.t('combo', { n: combo })}` : ui.t('combo', { n: combo });
    const pop = 1 + Math.max(0, 0.3 - (clock - comboAt)) * 1.2;
    pill(cx, 28, ct, { size: 13, bg: feverOn ? '#ffbf3c' : 'rgba(20,16,40,.6)', fg: feverOn ? '#4a2c00' : GOLD, scale: pop, border: feverOn ? null : 'rgba(255,209,102,.45)' });
  }
  if (noteKey && clock - noteT < 2 && (state === 'drop' || state === 'aim')) { // 새 모양 알림
    const k = clock - noteT;
    pill(cx, resultY(), ui.t(noteKey), { size: 14, bg: 'rgba(20,16,40,.66)', fg: '#ffffff', scale: easeOutBack(clamp01(k / 0.3)), alpha: k > 1.6 ? clamp01((2 - k) / 0.4) : 1, border: 'rgba(255,255,255,.22)' });
  }
  for (let i = 0; i < 3; i += 1) { // X 세 칸
    const [x, y] = slotXY(i);
    const filled = i < strikes && !(strikeAnim && strikeAnim.i === i);
    const k = clock - slotPop[i];
    const pop = k < 0.4 ? 1 + Math.sin((k / 0.4) * Math.PI) * 0.4 : 1;
    if (filled && k < 0.5) { ctx.strokeStyle = `rgba(255,77,106,${1 - k / 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 12 + k * 40, 0, TAU); ctx.stroke(); }
    drawStrikeIcon(x, y, 12, filled, filled ? pop : 1);
  }
  if (strikeAnim) { // 큰 X 가 쾅 → 제자리로 날아감
    const t = strikeAnim.t; const [sx, sy] = slotXY(strikeAnim.i); const fx0 = cx; const fy0 = resultY();
    let x = fx0; let y = fy0; let sc; let al = 1;
    if (t < 0.26) { sc = 3.6 - 1.8 * easeOutCubic(t / 0.26); al = clamp01(t / 0.08); }
    else if (t < 0.58) sc = 1.8 + Math.sin((t - 0.26) * 40) * 0.08 * Math.exp(-(t - 0.26) * 8);
    else { const k = easeInOut(clamp01((t - 0.58) / 0.32)); x = fx0 + (sx - fx0) * k; y = fy0 + (sy - fy0) * k - Math.sin(k * Math.PI) * 40; sc = 1.8 - 0.8 * k; }
    drawStrikeIcon(x, y, 12, true, sc, al);
  }
}

function drawMascotInGame() {
  if (state === 'idle') return;
  const ms = Math.max(40, Math.min(62, H * 0.085)); let my = H - ms * 0.78;
  let mood = 'look'; let split = 0; let look = 0; let ox = 0;
  const t = mas.t;
  if (state === 'aim' || state === 'drop') { // 눈이 칼날을 따라간다
    const poly = worldPoly(); const n = lineNormal();
    look = Math.max(-1, Math.min(1, (nearOnLine(n, lineD(poly, n))[0] - cx) / (S * 1.1)));
  }
  if (mas.mood === 'split') {
    mood = 'happy';
    split = t < 0.3 ? easeOutBack(t / 0.3) : t < 1.1 ? 1 : Math.max(0, 1 - (t - 1.1) / 0.3);
    my -= Math.sin(clamp01(t / 0.5) * Math.PI) * ms * 0.5;
    if (t > 1.6) mas.mood = 'look';
  } else if (mas.mood === 'happy') {
    mood = 'happy'; my -= Math.sin(clamp01(t / 0.42) * Math.PI) * ms * 0.35;
    if (t > 0.9) mas.mood = 'look';
  } else if (mas.mood === 'sad') {
    mood = 'sad'; ox = RM ? 0 : Math.sin(t * 40) * 3 * Math.exp(-t * 5);
    if (t > 1.2 && state !== 'done' && strikes < 3) mas.mood = 'look';
  }
  ctx.save(); ctx.translate(cx + ox, my);
  if (state === 'drop' && mood === 'look') { const f = clamp01(tState / DROP_T); const sq = f > 0.5 ? Math.sin((f - 0.5) * 2 * Math.PI) * 0.08 : 0; ctx.scale(1 + sq, 1 - sq); }
  drawMochi(ctx, ms, mood, clock, split, look);
  ctx.restore();
}

function draw() {
  ctx.save();
  if (fx.shake > 0) ctx.translate((Math.random() - 0.5) * 12 * fx.shake, (Math.random() - 0.5) * 12 * fx.shake);
  if (bgCanvas) ctx.drawImage(bgCanvas, -8, -8, W + 16, H + 16); else { ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; // 떠다니는 빛 알갱이
  for (const m of motes) {
    ctx.fillStyle = `rgba(${m.col},${m.a * (0.6 + 0.4 * Math.sin(clock * 1.3 + m.ph))})`;
    ctx.beginPath(); ctx.arc(m.x * W + Math.sin(clock * 0.4 + m.ph) * 10, m.y * H, m.r, 0, TAU); ctx.fill();
  }
  ctx.restore();
  drawBurst();
  if (state === 'aim' || state === 'idle' || state === 'drop') {
    const poly = worldPoly(); const n = lineNormal(); const d = lineD(poly, n);
    setPatRot(rd.rot);
    ctx.save();
    if (state === 'drop') { // 위에서 떨어져 찌그러졌다 펴짐
      const T = RM ? 0.3 : DROP_T; const f = clamp01(tState / T); let dy = 0; let sx = 1; let sy = 1; let al = 1;
      if (f < 0.5) { const k = f / 0.5; dy = -H * (RM ? 0.15 : 0.6) * (1 - k * k); sx = 0.94; sy = 1.07; al = clamp01(k * 2.5); }
      else { const g = (f - 0.5) / 0.5; const q = Math.cos(g * Math.PI * 2.2) * Math.exp(-g * 4) * (RM ? 0.04 : 0.16); sx = 1 + q * 0.8; sy = 1 - q; }
      const base = cy + S * 0.9;
      ctx.globalAlpha = al; ctx.translate(0, dy); ctx.translate(cx, base); ctx.scale(sx, sy); ctx.translate(-cx, -base);
    }
    drawCake(poly, { preview: state === 'drop' ? null : { n, d, a: lineA } });
    ctx.restore();
    if (state !== 'drop') drawBlade(poly, n, d, lineA);
  } else if (cut) {
    drawPieces();
    if (fx.slash > 0) { // 칼질 번쩍
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      fullLine(cut.n, cut.d);
      ctx.strokeStyle = `rgba(${LASER},${0.5 * fx.slash})`; ctx.lineWidth = 6 + 26 * (1 - fx.slash); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${fx.slash})`; ctx.lineWidth = 3 * fx.slash + 0.5; ctx.stroke();
      ctx.restore();
    }
    drawBadges();
  }
  drawParts();
  drawResult();
  drawHud();
  drawMascotInGame();
  if (fx.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${fx.flash})`; ctx.fillRect(-10, -10, W + 20, H + 20); }
  if (fx.red > 0) {
    const g = ctx.createRadialGradient(cx, H / 2, Math.min(W, H) * 0.35, cx, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(255,60,90,0)'); g.addColorStop(1, `rgba(255,60,90,${0.32 * fx.red})`);
    ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20);
  }
  ctx.restore();
}

// node 에서 넓이 함수만 시험할 때는 화면을 띄우지 않는다
if (typeof document !== 'undefined') {
  ui = mountShell({
    id: 'halve', name: 'Evenslice', color: BG, accent: ACCENT, strings: STR,
    demo: 'tap',
    music: { bpm: 88, key: 'Bb', scale: 'major', mood: 'calm' }, events: ['perfect', 'combo'],
    drawMascot(g, s, mood, t) {
      g.save();
      if (mood === 'hello') { drawMochi(g, s, 'hello', t, 0, Math.sin(t * 1.3) * 0.6, Math.sin(t * 3) * 0.1); }
      else if (mood === 'happy') { const sp = Math.max(0, Math.sin(t * 2.6)); g.translate(0, -sp * s * 0.08); drawMochi(g, s, 'happy', t, sp * 0.9, 0); }
      else drawMochi(g, s, 'sad', t, 0, 0);
      g.restore();
    },
    onStart() {
      if (!document.querySelector('.over .avgacc')) {
        const f = document.querySelector('.over .final');
        if (f) { const p = document.createElement('p'); p.className = 'avgacc'; p.style.cssText = 'margin:2px 0 6px;font-weight:800;font-size:14px;opacity:.78'; f.insertAdjacentElement('afterend', p); }
      }
      resize(); reset();
    },
    drawCardArt(g, CW) {
      g.save(); g.translate(CW / 2, 640);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${LASER},.35)`; g.lineWidth = 26; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, -330); g.lineTo(0, 330); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.stroke(); g.restore();
      g.globalAlpha = 0.9; drawMochi(g, 440, 'happy', 1.2, 0.85, 0);
      g.restore();
    },
  });
  resize();
  rd = makeRound(0); rd.fl = pickFlavor(); buildCache();
  window.addEventListener('resize', resize);
  onTap(ui.canvas, doCut);
  document.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); doCut(); } });
  requestAnimationFrame(frame);
}
