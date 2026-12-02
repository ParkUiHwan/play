import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '화살표를 빼내는 퍼즐', how: '화살표를 탭하면 그 방향으로 빠져나가요. 앞이 막혔으면 하트가 줄어요. 판을 다 비워 보세요!', level: '레벨 {n}', clearStat: '{s}초 · {n}번 탭', fast: '최단 기록!', newStage: '새 단계!', best: '최고 {n}' },
  en: { subtitle: 'Tap. Slide. Clear.', how: 'Tap an arrow to slide it out. Blocked? You lose a heart. Clear the board!', level: 'Level {n}', clearStat: '{s}s · {n} taps', fast: 'Fastest yet!', newStage: 'New stage!', best: 'Best {n}' },
  zh: { subtitle: '点箭头，滑出去', how: '点箭头，它会沿方向滑出。前面被挡住会扣一颗心。清空棋盘！', level: '第 {n} 关', clearStat: '{s} 秒 · 点了 {n} 下', fast: '最快纪录！', newStage: '新关卡！', best: '最高 {n}' },
};

// 방향: 0 위, 1 오른쪽, 2 아래, 3 왼쪽
const DX = [0, 1, 0, -1]; const DY = [-1, 0, 1, 0];
const DCOL = ['#3b9cf2', '#f5a01a', '#2fb57a', '#ec5c8d'];
const HEARTS = 3;
const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAXP = REDUCED ? 60 : 250;

let ui; let ctx; let W; let H; let geo; let dpr = 1;
let N; let grid; let level; let hearts; let score; let alive; let busy;
let lastHit = 0; let combo = 0;
// 움직임 상태(모두 초 단위 시계 clock 기준)
let clock = 0; let levelAt = 0; let clearAt = -1;
let flies = []; let bumps = []; let flashes = []; let parts = []; let rings = []; let floats = []; let cracks = []; let gains = [];
let shakeT = 0; let shakeAmp = 0;
// 단계·기록·힌트
const LVKEY = 'mg.arrows.stage'; const RECKEY = 'mg.arrows.rec';
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
let bestStage = 0; let levelStartMs = 0; let taps = 0; let hintLeft = 1; let hint = null; let hintBtn = null;
const buddy = { lx: 0, ly: 0, tx: 0, ty: 1, hop: 0, hopV: 0, mood: 'idle', moodUntil: 0 };

// ---------- 판 만들기 (거꾸로 쌓기: 항상 풀린다) ----------
// 나중에 놓는 화살표일수록 먼저 빠진다. 놓을 때 그 방향 줄이 이미 놓인 것들로부터 비어 있으면,
// 놓은 순서의 거꾸로 빼면 반드시 다 빠진다.
function rayClear(g, n, x, y, d) {
  for (let cx = x + DX[d], cy = y + DY[d]; cx >= 0 && cy >= 0 && cx < n && cy < n; cx += DX[d], cy += DY[d]) {
    if (g[cy][cx] >= 0) return false;
  }
  return true;
}

function generate(n, fill, rnd = Math.random) {
  const g = Array.from({ length: n }, () => Array(n).fill(-1));
  const target = Math.round(n * n * fill);
  const mid = (n - 1) / 2;
  let placed = 0;
  for (let guard = 0; guard < n * n * 2 && placed < target; guard += 1) {
    const cand = [];
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
      if (g[y][x] >= 0) continue;
      const ds = [0, 1, 2, 3].filter((d) => rayClear(g, n, x, y, d));
      if (ds.length) cand.push({ x, y, ds, k: Math.abs(x - mid) + Math.abs(y - mid) + rnd() * 3 });
    }
    if (!cand.length) break;
    // 가운데 쪽부터 놓으면(=나중에 빠짐) 더 촘촘하고 생각할 거리가 생긴다
    cand.sort((a, b) => a.k - b.k);
    const { x, y, ds } = cand[Math.floor(rnd() * Math.min(cand.length, 4))];
    g[y][x] = ds[Math.floor(rnd() * ds.length)];
    placed += 1;
  }
  return g;
}

// 막히지 않은 것을 빼도 다른 것을 막지 않으므로 욕심쟁이 풀이로 충분하다.
function solvable(g0) {
  const n = g0.length; const g = g0.map((r) => r.slice());
  let left = g.flat().filter((v) => v >= 0).length;
  for (;;) {
    if (!left) return true;
    let moved = false;
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
      if (g[y][x] >= 0 && rayClear(g, n, x, y, g[y][x])) { g[y][x] = -1; left -= 1; moved = true; }
    }
    if (!moved) return false;
  }
}

function levelSpec(lv) {
  const n = lv <= 1 ? 5 : lv <= 3 ? 6 : lv <= 5 ? 7 : 8;
  const fill = Math.min(1, 0.72 + lv * 0.05);
  return { n, fill };
}

function makeLevel(lv, rnd = Math.random) {
  const { n, fill } = levelSpec(lv);
  for (let i = 0; i < 20; i += 1) {
    const g = generate(n, fill, rnd);
    if (solvable(g)) return g;
  }
  return generate(n, 0.4, rnd);
}
// ---------- 판 만들기 끝 ----------

// ---------- 작은 도구 ----------
const clamp01 = (k) => (k < 0 ? 0 : k > 1 ? 1 : k);
const easeOutBack = (k) => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
const easeOutCubic = (k) => 1 - (1 - k) ** 3;
const easeInCubic = (k) => k * k * k;
const follow = (cur, to, k, dt) => cur + (to - cur) * (1 - Math.exp(-k * dt));
function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, k) { const A = hex(a); const B = hex(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; }
function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }
function rr(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function offscreen(w, h) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * dpr)); c.height = Math.max(1, Math.ceil(h * dpr));
  const g = c.getContext('2d'); g.scale(dpr, dpr); return { c, g, w, h };
}

// 위를 보는 화살표를 그리고 방향만큼 돌린다
function arrowPath(g, cx, cy, s, d) {
  g.save(); g.translate(cx, cy); g.rotate((d * Math.PI) / 2);
  g.beginPath();
  g.moveTo(0, -s * 0.5);
  g.lineTo(s * 0.4, -s * 0.04);
  g.lineTo(s * 0.15, -s * 0.04);
  g.lineTo(s * 0.15, s * 0.46);
  g.lineTo(-s * 0.15, s * 0.46);
  g.lineTo(-s * 0.15, -s * 0.04);
  g.lineTo(-s * 0.4, -s * 0.04);
  g.closePath();
  g.restore();
}

// 말랑한 입체 건반 하나(왼쪽 위 0,0, 크기 s). red 면 막힘 번쩍임 색
function paintKey(g, s, d, red = false) {
  const col = red ? '#ff5470' : DCOL[d];
  const depth = s * 0.12; const top = s - depth; const r = s * 0.25;
  const pale = red ? '#ffd9df' : mix(col, '#ffffff', 0.84);
  const lip = mix(col, '#ffffff', 0.18); const lipDark = mix(col, '#000000', 0.22);
  g.save();
  g.shadowColor = 'rgba(3,7,25,.5)'; g.shadowBlur = s * 0.16; g.shadowOffsetY = s * 0.08;
  g.fillStyle = lipDark; rr(g, 0, depth, s, top, r); g.fill();
  g.restore();
  let gr = g.createLinearGradient(0, depth, 0, s); gr.addColorStop(0, lip); gr.addColorStop(1, lipDark);
  g.fillStyle = gr; rr(g, 0, depth, s, top, r); g.fill();
  gr = g.createLinearGradient(0, 0, 0, top); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, pale); gr.addColorStop(1, mix(pale, col, 0.18));
  g.fillStyle = gr; rr(g, 0, 0, s, top, r); g.fill();
  // 윗면 광택
  g.save(); rr(g, 0, 0, s, top, r); g.clip();
  gr = g.createLinearGradient(0, 0, 0, top * 0.5); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; rr(g, s * 0.08, s * 0.035, s * 0.84, top * 0.42, r * 0.75); g.fill();
  g.restore();
  g.strokeStyle = rgba(col, 0.28); g.lineWidth = Math.max(1, s * 0.02); rr(g, s * 0.01, s * 0.01, s * 0.98, top - s * 0.02, r); g.stroke();
  // 화살표: 살짝 새긴 그림자 + 위아래 색 번짐
  const cx = s / 2; const cy = top / 2; const as = s * 0.54;
  g.lineJoin = 'round'; g.lineWidth = s * 0.06;
  g.fillStyle = rgba(mix(col, '#000000', 0.5), 0.18); g.strokeStyle = g.fillStyle;
  arrowPath(g, cx, cy + s * 0.035, as, d); g.fill(); g.stroke();
  gr = g.createLinearGradient(0, cy - as / 2, 0, cy + as / 2);
  gr.addColorStop(0, mix(col, '#ffffff', 0.22)); gr.addColorStop(1, mix(col, '#000000', 0.14));
  g.fillStyle = gr; g.strokeStyle = gr;
  arrowPath(g, cx, cy, as, d); g.fill(); g.stroke();
}

function heartPath(g) {
  g.beginPath(); g.moveTo(0, 10);
  g.bezierCurveTo(-17, -1, -11, -16, 0, -6.5);
  g.bezierCurveTo(11, -16, 17, -1, 0, 10);
  g.closePath();
}
// 반짝이는 하트(가운데 0,0, 대략 너비 34 단위)
function paintHeart(g) {
  heartPath(g);
  const gr = g.createLinearGradient(0, -14, 0, 10); gr.addColorStop(0, '#ff9aae'); gr.addColorStop(1, '#e2304e');
  g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(140,10,40,.35)'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath(); g.ellipse(-6, -7, 3.6, 2.2, -0.6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(-2.4, -9.6, 1, 0, Math.PI * 2); g.fill();
}

// ---------- 마스코트: 귀가 화살표 끝인 작은 네모 친구 ----------
function drawBuddy(g, s, mood, t, lx = 0, ly = 0, hop = 0) {
  const u = s / 100;
  const happy = mood === 'happy'; const sad = mood === 'sad'; const hello = mood === 'hello';
  const bob = happy ? -Math.abs(Math.sin(t * 7)) * 9 * u : Math.sin(t * 2.4) * 1.6 * u;
  const lift = bob - hop * u;
  g.save();
  g.fillStyle = 'rgba(0,0,10,.28)';
  const sw = 30 * u * (1 + lift / (90 * u));
  g.beginPath(); g.ellipse(0, 40 * u, Math.max(8 * u, sw), 6 * u, 0, 0, Math.PI * 2); g.fill();
  g.translate(0, lift);
  const sway = hello ? Math.sin(t * 3.2) * 0.09 : lx * 0.08;
  g.rotate(sway);
  const breathe = 1 + Math.sin(t * 2.4) * 0.018;
  g.scale(1 / breathe, breathe);
  // 귀(화살표 끝)
  for (const side of [-1, 1]) {
    let a = side * 0.42;
    if (sad) a = side * 1.05;
    if (happy) a = side * (0.3 + Math.sin(t * 16) * 0.12);
    if (hello) a = side * (0.38 + Math.sin(t * 6 + side) * 0.1);
    a += lx * 0.18;
    g.save(); g.translate(side * 19 * u, -24 * u); g.rotate(a);
    const gr = g.createLinearGradient(0, -30 * u, 0, 4 * u); gr.addColorStop(0, '#ffe2a3'); gr.addColorStop(1, '#e8890c');
    g.fillStyle = gr; g.strokeStyle = gr; g.lineJoin = 'round'; g.lineWidth = 4 * u;
    // 화살표 끝: 짧은 대 + 뾰족한 머리
    rr(g, -4.5 * u, -14 * u, 9 * u, 16 * u, 3 * u); g.fill();
    g.beginPath(); g.moveTo(0, -32 * u); g.lineTo(13 * u, -13 * u); g.lineTo(-13 * u, -13 * u); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, -28 * u); g.lineTo(-7 * u, -16 * u); g.lineTo(-2 * u, -16 * u); g.closePath(); g.fill();
    g.restore();
  }
  // 몸(작은 건반)
  const bw = 66 * u; const bh = 60 * u; const dep = 8 * u;
  g.fillStyle = '#c96c06'; rr(g, -bw / 2, -bh / 2 + dep, bw, bh, 18 * u); g.fill();
  let gr = g.createLinearGradient(0, -bh / 2, 0, bh / 2); gr.addColorStop(0, '#ffd88a'); gr.addColorStop(0.5, '#fbb02e'); gr.addColorStop(1, '#f39a12');
  g.fillStyle = gr; rr(g, -bw / 2, -bh / 2, bw, bh, 18 * u); g.fill();
  g.save(); rr(g, -bw / 2, -bh / 2, bw, bh, 18 * u); g.clip();
  gr = g.createLinearGradient(0, -bh / 2, 0, -bh * 0.05); gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; rr(g, -bw * 0.4, -bh / 2 + 3 * u, bw * 0.8, bh * 0.36, 12 * u); g.fill(); g.restore();
  // 손 흔들기
  if (hello) {
    g.save(); g.translate(bw / 2 - 1 * u, 6 * u); g.rotate(0.75 + Math.sin(t * 9) * 0.4);
    g.fillStyle = '#f39a12'; rr(g, -4 * u, -18 * u, 9 * u, 20 * u, 4.5 * u); g.fill(); g.restore();
  }
  // 볼
  g.fillStyle = 'rgba(255,110,120,.4)';
  g.beginPath(); g.arc(-21 * u, 9 * u, 5.5 * u, 0, Math.PI * 2); g.arc(21 * u, 9 * u, 5.5 * u, 0, Math.PI * 2); g.fill();
  // 눈
  const ex = lx * 6 * u; const ey = ly * 5 * u + (sad ? 3 * u : 0);
  g.fillStyle = '#1d2747'; g.strokeStyle = '#1d2747'; g.lineCap = 'round'; g.lineWidth = 3.6 * u;
  const blink = (t % 3.4) < 0.12 ? 0.15 : 1;
  for (const side of [-1, 1]) {
    const x = side * 13 * u + ex; const y = -4 * u + ey;
    if (happy) { g.beginPath(); g.arc(x, y + 2 * u, 5 * u, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    g.beginPath(); g.ellipse(x, y, 5.2 * u, 5.8 * u * blink, 0, 0, Math.PI * 2); g.fill();
    if (blink === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.6 * u, y - 2 * u, 1.6 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1d2747'; }
    if (sad) { g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(x - side * 6 * u, y - 10 * u); g.lineTo(x + side * 3 * u, y - 7 * u); g.stroke(); g.lineWidth = 3.6 * u; }
  }
  // 입
  const mx = lx * 4 * u; const my = 11 * u + ly * 3 * u;
  if (happy || hello) {
    g.fillStyle = '#7a2a12'; g.beginPath(); g.arc(mx, my - 1 * u, (happy ? 7 : 5) * u, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = '#ff7f8f'; g.beginPath(); g.arc(mx, my + (happy ? 3 : 2) * u, (happy ? 3.6 : 2.4) * u, 0, Math.PI); g.fill();
  } else if (sad) {
    g.lineWidth = 3 * u; g.beginPath(); g.arc(mx, my + 6 * u, 5 * u, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  } else {
    g.lineWidth = 3 * u; g.beginPath(); g.arc(mx, my - 2 * u, 5 * u, Math.PI * 0.18, Math.PI * 0.82); g.stroke();
  }
  g.restore();
}

// ---------- 캐시(미리 그려 두는 그림) ----------
const cache = {};
function buildBg() {
  const bg = offscreen(W, H); const g = bg.g;
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#24386e'); gr.addColorStop(0.55, '#17244c'); gr.addColorStop(1, '#0d1532');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(W / 2, H * 0.12, 10, W / 2, H * 0.12, W * 0.9);
  gr.addColorStop(0, 'rgba(252,163,17,.13)'); gr.addColorStop(1, 'rgba(252,163,17,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(W * 0.1, H, 10, W * 0.1, H, W);
  gr.addColorStop(0, 'rgba(59,156,242,.14)'); gr.addColorStop(1, 'rgba(59,156,242,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  cache.bg = bg;
  // 무늬 두 겹: 작은 화살촉, 점
  const t1 = offscreen(110, 110);
  t1.g.strokeStyle = 'rgba(255,255,255,.055)'; t1.g.lineWidth = 2.4; t1.g.lineCap = 'round'; t1.g.lineJoin = 'round';
  [[24, 30, 0], [80, 84, 1], [78, 26, 2], [30, 82, 3]].forEach(([x, y, d]) => {
    t1.g.save(); t1.g.translate(x, y); t1.g.rotate((d * Math.PI) / 2);
    t1.g.beginPath(); t1.g.moveTo(-6, 3); t1.g.lineTo(0, -4); t1.g.lineTo(6, 3); t1.g.stroke(); t1.g.restore();
  });
  const t2 = offscreen(46, 46);
  t2.g.fillStyle = 'rgba(255,255,255,.05)'; t2.g.beginPath(); t2.g.arc(10, 12, 1.5, 0, Math.PI * 2); t2.g.arc(33, 35, 1.1, 0, Math.PI * 2); t2.g.fill();
  cache.p1 = ctx.createPattern(t1.c, 'repeat'); cache.p2 = ctx.createPattern(t2.c, 'repeat');
}

function buildBoard() {
  const { cell, size } = geo; const pad = cell * 0.16;
  const plate = offscreen(size + pad * 2 + 20, size + pad * 2 + 24); const g = plate.g;
  const ox = 10; const oy = 8; const w = size + pad * 2;
  g.save(); g.shadowColor = 'rgba(0,0,15,.5)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
  g.fillStyle = '#121c3f'; rr(g, ox, oy, w, w, cell * 0.34); g.fill(); g.restore();
  let gr = g.createLinearGradient(0, oy, 0, oy + w); gr.addColorStop(0, '#1f2f5e'); gr.addColorStop(1, '#141f45');
  g.fillStyle = gr; rr(g, ox, oy, w, w, cell * 0.34); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 1.5; rr(g, ox + 0.75, oy + 0.75, w - 1.5, w - 1.5, cell * 0.34); g.stroke();
  // 칸 자리(오목한 홈)
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
    const s = cell * 0.82; const px = ox + pad + x * cell + (cell - s) / 2; const py = oy + pad + y * cell + (cell - s) / 2;
    gr = g.createLinearGradient(0, py, 0, py + s); gr.addColorStop(0, 'rgba(0,0,20,.32)'); gr.addColorStop(1, 'rgba(0,0,20,.12)');
    g.fillStyle = gr; rr(g, px, py, s, s, s * 0.26); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; rr(g, px + 0.5, py + 1, s - 1, s - 1, s * 0.26); g.stroke();
  }
  cache.plate = { ...plate, ox: geo.x0 - pad - ox, oy: geo.y0 - pad - oy };
  // 건반 그림 4방향 × (보통, 빨강)
  const s = cell * 0.88; const sp = s * 0.3; const S = s + sp * 2;
  cache.keyS = S; cache.key = []; cache.red = [];
  for (let d = 0; d < 4; d += 1) {
    for (const red of [false, true]) {
      const k = offscreen(S, S); k.g.translate(sp, sp); paintKey(k.g, s, d, red);
      (red ? cache.red : cache.key)[d] = k.c;
    }
  }
  const hs = offscreen(40, 40); hs.g.translate(20, 21); paintHeart(hs.g); cache.heart = hs.c;
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  buildBg();
  layout();
}
function layout() {
  if (!N || !W) return;
  const top = 92; const pad = 16;
  const size = Math.min(W - pad * 2 - 8, H - top - pad * 2, 520);
  geo = { cell: size / N, x0: (W - size) / 2, y0: top + Math.max(0, (H - top - size) / 2 - 24), size };
  buildBoard();
}

function startLevel(lv) {
  level = lv; grid = makeLevel(lv); N = grid.length; layout();
  levelAt = clock; clearAt = -1; levelStartMs = performance.now(); taps = 0; hintLeft = 1; hint = null;
  if (lv > bestStage) {
    const first = bestStage > 0 || lv > 1; // 새 단계에 처음 닿음
    if (lv > 1 && first) { floats.push({ text: ui.t('newStage'), x: W / 2, y: geo.y0 + geo.size / 2 + 56, t: 0, life: 1.4 }); ui.feel('big', { sound: false }); }
    bestStage = lv; lsSet(LVKEY, bestStage);
  }
  if (lv > 1) floats.push({ text: ui.t('level', { n: lv }), x: W / 2, y: geo.y0 + geo.size / 2, t: 0, life: 1.2, big: true });
}

function reset() {
  score = 0; hearts = HEARTS; alive = true; busy = false; combo = 0; lastHit = 0; bestStage = Number(lsGet(LVKEY, 0)) || 0;
  flies = []; bumps = []; flashes = []; parts = []; rings = []; floats = []; cracks = []; gains = [];
  buddy.mood = 'idle'; buddy.tx = 0; buddy.ty = 1;
  startLevel(1);
}

function cellAt(px, py) {
  if (!geo) return null;
  const x = Math.floor((px - geo.x0) / geo.cell); const y = Math.floor((py - geo.y0) / geo.cell);
  if (x < 0 || y < 0 || x >= N || y >= N) return null;
  return [x, y];
}

function puff(x, y, n, opt) {
  for (let i = 0; i < n && parts.length < MAXP; i += 1) {
    const a = (opt.dir ?? Math.random() * Math.PI * 2) + (Math.random() - 0.5) * (opt.spread ?? Math.PI * 2);
    const v = (opt.v ?? 60) * (0.4 + Math.random() * 0.8);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: (opt.life ?? 0.5) * (0.7 + Math.random() * 0.6),
      r: (opt.r ?? 3) * (0.6 + Math.random() * 0.8), grow: opt.grow ?? 0, col: opt.col ?? '#ffffff', g: opt.g ?? 0, star: !!opt.star, drag: opt.drag ?? 3 });
  }
}
const cellC = (x, y) => [geo.x0 + (x + 0.5) * geo.cell, geo.y0 + (y + 0.5) * geo.cell];
function setMood(m, sec) { buddy.mood = m; buddy.moodUntil = clock + sec; }

function tap(e) {
  if (!alive || busy || !grid) return;
  const r = ui.canvas.getBoundingClientRect();
  const px = e.clientX - r.left; const py = e.clientY - r.top;
  if (hintBtn && (px - hintBtn.x) ** 2 + (py - hintBtn.y) ** 2 <= (hintBtn.r + 6) ** 2) { useHint(); return; }
  const c = cellAt(px, py);
  if (!c) return;
  const [x, y] = c; const d = grid[y][x];
  if (d >= 0) taps += 1;
  if (d < 0) { rings.push({ x: px, y: py, t: 0, life: 0.35, r0: 4, r1: geo.cell * 0.4, col: '#ffffff', a: 0.25 }); return; }
  const [cx, cy] = cellC(x, y);
  if (rayClear(grid, N, x, y, d)) {
    grid[y][x] = -1;
    // 판 끝까지 거리 + 조금 더
    const steps = d === 0 ? y + 1 : d === 1 ? N - x : d === 2 ? N - y : x + 1;
    flies.push({ x: cx, y: cy, d, t: 0, travel: (steps + 1.6) * geo.cell });
    puff(cx - DX[d] * geo.cell * 0.38, cy - DY[d] * geo.cell * 0.38, REDUCED ? 3 : 8,
      { dir: Math.atan2(-DY[d], -DX[d]), spread: 1.9, v: 70, life: 0.45, r: geo.cell * 0.07, grow: geo.cell * 0.18, col: '#dfe8ff' });
    rings.push({ x: cx, y: cy, t: 0, life: 0.35, r0: geo.cell * 0.25, r1: geo.cell * 0.62, col: DCOL[d], a: 0.45 });
    buddy.tx = DX[d]; buddy.ty = DY[d]; buddy.hopV = 120;
    const now = performance.now();
    combo = now - lastHit < 900 ? combo + 1 : 1; lastHit = now;
    ui.event('combo', combo);
    let gain = 1;
    // 빠르게 이어서 맞히면 5번마다 +1
    if (combo % 5 === 0) {
      gain += 1;
      floats.push({ text: `+${gain}`, x: cx, y: cy - geo.cell * 0.3, t: 0, life: 0.8 });
      puff(cx, cy, REDUCED ? 3 : 10, { v: 110, life: 0.6, r: 3.2, col: '#ffd166', star: true, drag: 2.5 });
      ui.feel('combo', { n: combo });
    }
    score += gain; ui.setScore(score);
    sound.beep(520 + Math.min(combo, 12) * 40, 0.06, 'triangle', 0.1); buzz(6);
    if (grid.every((row) => row.every((v) => v < 0))) {
      busy = true; clearAt = clock; hint = null;
      ui.event('clear', 1); ui.feel('clear', { sound: false });
      const secs = (performance.now() - levelStartMs) / 1000; const rec = lsGet(RECKEY, {}); const old = rec[level];
      const fastest = !!old && secs < old.s - 0.05;
      if (!old || secs < old.s) { rec[level] = { s: Math.round(secs * 10) / 10, n: taps }; lsSet(RECKEY, rec); }
      floats.push({ text: ui.t('clearStat', { s: secs.toFixed(1), n: taps }), x: W / 2, y: geo.y0 + geo.size * 0.5, t: 0, life: 1.5 });
      if (fastest) { floats.push({ text: ui.t('fast'), x: W / 2, y: geo.y0 + geo.size * 0.5 + 34, t: 0, life: 1.5 }); ui.feel('big', { sound: false }); }
      if (hearts < HEARTS) { gains.push({ i: hearts, t: 0 }); hearts += 1; }
      setMood('happy', 1.4);
      setTimeout(() => sound.beep(880, 0.1, 'triangle'), 120);
      setTimeout(() => sound.beep(1175, 0.16, 'triangle'), 240);
      setTimeout(() => { busy = false; if (alive) startLevel(level + 1); }, 650);
    }
  } else {
    combo = 0;
    let bx = x + DX[d]; let by = y + DY[d];
    while (grid[by][bx] < 0) { bx += DX[d]; by += DY[d]; }
    const gap = Math.abs(bx - x) + Math.abs(by - y) - 1;
    bumps = bumps.filter((b) => b.x !== x || b.y !== y);
    bumps.push({ x, y, d, t: 0, bx, by, travel: gap * geo.cell + geo.cell * 0.16, hit: false });
    hearts -= 1;
    cracks.push({ i: hearts, t: 0 });
    setMood('sad', 0.9); buddy.tx = DX[d]; buddy.ty = DY[d];
    sound.beep(150, 0.18, 'square', 0.08); buzz(60); ui.feel('fail', { sound: false });
    if (hearts <= 0) {
      alive = false; sound.beep(110, 0.4, 'sawtooth', 0.1); ui.feel('fail', { sound: false, shake: 10 });
      setMood('sad', 99);
      setTimeout(() => ui.over(score), 900);
    }
  }
}

// 막혔을 때 한 판에 한 번: 지금 바로 뺄 수 있는 건반 하나를 반짝여 알려 준다
function useHint() {
  if (!alive || busy || !grid || hintLeft <= 0) return;
  const open = [];
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) if (grid[y][x] >= 0 && rayClear(grid, N, x, y, grid[y][x])) open.push([x, y]);
  if (!open.length) return;
  const [x, y] = open[Math.floor(Math.random() * open.length)];
  hintLeft -= 1; hint = { x, y, t: 0 };
  ui.feel('good', { flash: false, punch: false });
}

// ---------- 그리기 ----------
function drawKey(spr, cx, cy, sx = 1, sy = 1, alpha = 1) {
  const S = cache.keyS;
  ctx.globalAlpha = alpha;
  ctx.drawImage(spr, cx - (S * sx) / 2, cy - (S * sy) / 2, S * sx, S * sy);
  ctx.globalAlpha = 1;
}

function drawHeartIcon(x, y, s, i) {
  // 빈 자리
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 34, s / 34);
  heartPath(ctx); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
  const gain = gains.find((q) => q.i === i);
  if (i < hearts) {
    const k = gain ? easeOutBack(clamp01(gain.t / 0.45)) : 1;
    const pulse = hearts === 1 ? 1 + Math.sin(clock * 8) * 0.06 : 1;
    const z = (s / 34) * k * pulse;
    ctx.drawImage(cache.heart, x - 20 * z, y - 21 * z, 40 * z, 40 * z);
  }
  const ck = cracks.find((q) => q.i === i);
  if (ck) {
    const k = clamp01(ck.t / 0.85);
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(x + side * (2 + k * 9), y + (k < 0.15 ? 0 : ((k - 0.15) ** 2) * 60));
      ctx.rotate(side * k * 0.7); ctx.globalAlpha = 1 - easeInCubic(k);
      ctx.scale(s / 34, s / 34);
      ctx.beginPath();
      ctx.moveTo(side * 20, -20); ctx.lineTo(0, -20); ctx.lineTo(0, -6.5); ctx.lineTo(-2.5, -1); ctx.lineTo(2, 3); ctx.lineTo(-1, 7); ctx.lineTo(0, 12); ctx.lineTo(side * 20, 12);
      ctx.closePath(); ctx.clip();
      ctx.drawImage(cache.heart, -20, -21, 40, 40);
      ctx.restore();
    }
  }
}

function drawHintBtn(x, y) {
  const r = 15; const on = hintLeft > 0 && alive && !busy;
  hintBtn = { x, y, r };
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = on ? 'rgba(252,163,17,.22)' : 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = on ? 'rgba(252,163,17,.7)' : 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; ctx.stroke();
  // 전구
  ctx.fillStyle = on ? '#ffd166' : 'rgba(255,255,255,.3)';
  ctx.beginPath(); ctx.arc(0, -2.5, 6, 0, Math.PI * 2); ctx.fill();
  rr(ctx, -3, 2.5, 6, 6, 2); ctx.fill();
  ctx.fillStyle = on ? '#fff' : 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(-2, -4.5, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawLevelBadge(x, y) {
  const label = String(level);
  ctx.font = '900 19px system-ui, sans-serif';
  const tw = ctx.measureText(label).width; const w = tw + 46; const h = 32;
  ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, x, y - h / 2, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1; rr(ctx, x + 0.5, y - h / 2 + 0.5, w - 1, h - 1, h / 2); ctx.stroke();
  // 겹친 건반 두 개 아이콘
  ctx.fillStyle = 'rgba(252,163,17,.45)'; rr(ctx, x + 13, y - 9, 13, 13, 4); ctx.fill();
  ctx.fillStyle = '#fcb53b'; rr(ctx, x + 9, y - 5, 13, 13, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; rr(ctx, x + 10.5, y - 4, 10, 4, 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 34, y + 1);
}

let last = 0;
function frame(ts) {
  let dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts;
  if (ui && ui.timeScale === 0) dt = 0; // 히트스톱
  clock += dt;
  if (ctx) draw(dt);
  requestAnimationFrame(frame);
}

function draw(dt) {
  if (!cache.bg) return;
  ctx.drawImage(cache.bg.c, 0, 0, W, H);
  // 천천히 흐르는 무늬(두 겹, 속도가 달라 깊이감)
  if (cache.p1 && cache.p1.setTransform && typeof DOMMatrix === 'function') {
    cache.p1.setTransform(new DOMMatrix().translate((clock * 4) % 110, (-clock * 9) % 110).scale(1 / dpr));
    cache.p2.setTransform(new DOMMatrix().translate((-clock * 2) % 46, (-clock * 4) % 46).scale(1 / dpr));
  }
  if (cache.p1) { ctx.fillStyle = cache.p2; ctx.fillRect(0, 0, W, H); ctx.fillStyle = cache.p1; ctx.fillRect(0, 0, W, H); }
  if (!grid || !geo || !cache.plate) return;
  const { cell, x0, y0, size } = geo;

  // 시간 흐름
  [flies, bumps, flashes, parts, rings, floats, cracks, gains].forEach((a) => a.forEach((q) => { q.t += dt; }));
  flies = flies.filter((f) => f.t < 0.45);
  bumps = bumps.filter((b) => b.t < 0.55);
  flashes = flashes.filter((f) => f.t < 0.5);
  rings = rings.filter((q) => q.t < q.life);
  floats = floats.filter((q) => q.t < q.life);
  cracks = cracks.filter((q) => q.t < 0.9);
  gains = gains.filter((q) => q.t < 0.6);
  parts = parts.filter((p) => p.t < p.life);
  shakeT = Math.max(0, shakeT - dt);
  if (buddy.mood !== 'idle' && clock > buddy.moodUntil) buddy.mood = 'idle';
  buddy.lx = follow(buddy.lx, buddy.tx, 10, dt); buddy.ly = follow(buddy.ly, buddy.ty, 10, dt);
  // 깡충(스프링)
  buddy.hopV -= (buddy.hop * 260 + buddy.hopV * 9) * dt; buddy.hop += buddy.hopV * dt;

  ctx.save();
  if (shakeT > 0 && !REDUCED) { const a = shakeAmp * (shakeT / 0.2); ctx.translate((Math.random() - 0.5) * a * 2, (Math.random() - 0.5) * a * 2); }

  // 위: 레벨, 하트
  const plateTop = y0 - cell * 0.16;
  const hy = Math.max(22, plateTop - 34);
  drawLevelBadge(x0 - 4, hy);
  drawHintBtn(x0 + 82, hy);
  if (bestStage > 0) { ctx.font = '800 10px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.textAlign = 'left'; ctx.fillText(ui.t('best', { n: bestStage }), x0 + 2, hy + 24); }
  for (let i = 0; i < HEARTS; i += 1) drawHeartIcon(x0 + size - 10 - (HEARTS - 1 - i) * 32, hy, 28, i);

  // 판 뒤집기(판 비움 → 다음 판)
  const sinceLv = clock - levelAt;
  let flipX = 1;
  if (clearAt >= 0) { const k = clamp01((clock - clearAt - 0.38) / 0.24); flipX = Math.max(0.02, Math.cos((k * Math.PI) / 2)); }
  else if (level > 1) flipX = Math.max(0.02, easeOutBack(clamp01(sinceLv / 0.4)));
  ctx.save();
  if (flipX !== 1) { ctx.translate(W / 2, 0); ctx.scale(flipX, 1); ctx.translate(-W / 2, 0); }
  const P = cache.plate;
  ctx.drawImage(P.c, P.ox, P.oy, P.w, P.h);

  // 판 비움 빛줄기
  if (clearAt >= 0) {
    const k = clamp01((clock - clearAt) / 0.5);
    ctx.save(); rr(ctx, x0 - cell * 0.16, y0 - cell * 0.16, size + cell * 0.32, size + cell * 0.32, cell * 0.34); ctx.clip();
    const bx = x0 - size * 0.6 + k * size * 2.2;
    const gr = ctx.createLinearGradient(bx - size * 0.35, y0, bx + size * 0.35, y0 + size * 0.5);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,240,200,.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(x0 - cell, y0 - cell, size + cell * 2, size + cell * 2);
    ctx.restore();
    if (k < 1) for (let i = 0; i < 2; i += 1) puff(bx - size * 0.15 + Math.random() * size * 0.3, y0 + Math.random() * size, 1, { v: 25, life: 0.6, r: 3.4, col: '#fff3c4', star: true, drag: 1 });
  }

  // 건반들
  const bumpOf = new Map(); bumps.forEach((b) => bumpOf.set(b.y * N + b.x, b));
  const flashOf = new Map(); flashes.forEach((f) => flashOf.set(f.y * N + f.x, f));
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
    const d = grid[y][x]; if (d < 0) continue;
    let [cx, cy] = cellC(x, y);
    // 첫 등장: 대각선으로 차례로 튀어 내려앉기
    const delay = (level > 1 ? 0.12 : 0) + (x + y) * 0.035;
    const ek = clamp01((sinceLv - delay) / 0.4);
    if (ek <= 0) continue;
    const sc = easeOutBack(ek); const alpha = Math.min(1, ek * 3);
    cy -= (1 - easeOutCubic(ek)) * cell * 0.4;
    let sx = sc; let sy = sc;
    let red = 0;
    const b = bumpOf.get(y * N + x);
    if (b) {
      const T1 = 0.11;
      let off;
      if (b.t < T1) { const k = b.t / T1; off = k * k * b.travel; }
      else {
        if (!b.hit) {
          b.hit = true;
          flashes.push({ x: b.bx, y: b.by, t: 0, d: b.d });
          const [hx, hy2] = cellC(b.bx, b.by);
          puff(hx - DX[b.d] * cell * 0.45, hy2 - DY[b.d] * cell * 0.45, REDUCED ? 3 : 9, { v: 90, life: 0.35, r: 2.4, col: '#ff8a9a', drag: 4 });
          shakeT = 0.2; shakeAmp = 3;
        }
        const k = clamp01((b.t - T1) / 0.42); off = b.travel * (1 - easeOutBack(k));
      }
      cx += DX[b.d] * off; cy += DY[b.d] * off;
      red = b.t < 0.42 ? Math.min(1, b.t / 0.06) * (1 - clamp01((b.t - 0.25) / 0.17)) : 0;
      // 부딪히는 순간 진행 방향으로 납작해진다
      const q = 1 - Math.abs(b.t - T1 - 0.03) / 0.07;
      if (q > 0) { if (DX[b.d]) { sx *= 1 - 0.14 * q; sy *= 1 + 0.08 * q; } else { sy *= 1 - 0.14 * q; sx *= 1 + 0.08 * q; } }
    }
    const f = flashOf.get(y * N + x);
    if (f) {
      const k = f.t / 0.5; const j = Math.sin(k * Math.PI) * cell * 0.07 * (1 - k);
      cx += DX[f.d] * j; cy += DY[f.d] * j; red = Math.max(red, 1 - k);
    }
    drawKey(cache.key[d], cx, cy, sx, sy, alpha);
    if (red > 0) drawKey(cache.red[d], cx, cy, sx, sy, red);
  }
  if (hint && clearAt < 0 && grid[hint.y] && grid[hint.y][hint.x] >= 0) {
    hint.t += dt;
    if (hint.t < 3) {
      const [hx, hy2] = cellC(hint.x, hint.y); const k = (hint.t * 1.6) % 1;
      ctx.strokeStyle = rgba('#ffd166', 0.9 * (1 - k * 0.6)); ctx.lineWidth = 3;
      rr(ctx, hx - cell * 0.5 - k * 5, hy2 - cell * 0.5 - k * 5, cell + k * 10, cell + k * 10, cell * 0.3); ctx.stroke();
      ctx.fillStyle = rgba('#ffd166', 0.14 + 0.1 * Math.sin(hint.t * 9)); rr(ctx, hx - cell * 0.44, hy2 - cell * 0.44, cell * 0.88, cell * 0.88, cell * 0.28); ctx.fill();
    } else hint = null;
  }
  ctx.restore(); // 뒤집기 끝

  // 빠져나가는 건반: 늘어나며 휙, 꼬리 빛
  for (const f of flies) {
    const T0 = 0.06; let off; let along;
    if (f.t < T0) { const k = f.t / T0; off = -Math.sin(k * Math.PI) * cell * 0.05; along = 1 - 0.1 * Math.sin(k * Math.PI); }
    else { const k = clamp01((f.t - T0) / 0.36); off = easeInCubic(k) * f.travel; along = 1 + 0.5 * Math.min(1, k * 2.5); }
    const alpha = Math.max(0, f.t < 0.3 ? 1 : 1 - (f.t - 0.3) / 0.15);
    const cx = f.x + DX[f.d] * off; const cy = f.y + DY[f.d] * off;
    if (off > cell * 0.1) {
      const tail = Math.min(off, cell * 2.6);
      const ex = cx - DX[f.d] * tail; const ey = cy - DY[f.d] * tail;
      const gr = ctx.createLinearGradient(ex, ey, cx, cy);
      gr.addColorStop(0, rgba(DCOL[f.d], 0)); gr.addColorStop(1, rgba(DCOL[f.d], 0.5 * alpha));
      ctx.fillStyle = gr;
      const wdt = cell * 0.5;
      if (DX[f.d]) rr(ctx, Math.min(ex, cx), cy - wdt / 2, Math.abs(cx - ex), wdt, wdt / 2);
      else rr(ctx, cx - wdt / 2, Math.min(ey, cy), wdt, Math.abs(cy - ey), wdt / 2);
      ctx.fill();
      for (let k = 1; k <= 2; k += 1) {
        const go = off - k * cell * 0.35; if (go < 0) continue;
        drawKey(cache.key[f.d], f.x + DX[f.d] * go, f.y + DY[f.d] * go, DX[f.d] ? along : 1 / along, DY[f.d] ? along : 1 / along, (0.18 * alpha) / k);
      }
    }
    const sx = DX[f.d] ? along : 1 / Math.sqrt(along); const sy = DY[f.d] ? along : 1 / Math.sqrt(along);
    drawKey(cache.key[f.d], cx, cy, sx, sy, alpha);
  }

  // 파동 고리
  for (const q of rings) {
    const k = q.t / q.life;
    ctx.strokeStyle = rgba(q.col, q.a * (1 - k)); ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(q.x, q.y, q.r0 + (q.r1 - q.r0) * easeOutCubic(k), 0, Math.PI * 2); ctx.stroke();
  }
  // 파티클
  for (const p of parts) {
    p.vx -= p.vx * p.drag * dt; p.vy -= p.vy * p.drag * dt; p.vy += p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    const k = p.t / p.life; const r = p.r + p.grow * k;
    ctx.globalAlpha = (1 - k) * (p.star ? 1 : 0.55);
    ctx.fillStyle = p.col;
    if (p.star) {
      const s = r * (k < 0.3 ? k / 0.3 : 1) * 1.6;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - s); ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s);
      ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s); ctx.fill();
    } else { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.globalAlpha = 1;

  // 마스코트: 판 윗가장자리에 앉아 마지막으로 빠진 쪽을 본다
  const ms = Math.min(54, cell * 0.95);
  ctx.save(); ctx.translate(W / 2, plateTop - ms * 0.4);
  drawBuddy(ctx, ms, buddy.mood, clock, buddy.lx, buddy.ly, buddy.hop * 0.08);
  ctx.restore();

  // 떠오르는 글
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of floats) {
    const k = f.t / f.life;
    if (f.big) {
      const sc = easeOutBack(clamp01(f.t / 0.35)); const a = 1 - clamp01((k - 0.7) / 0.3);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(f.x, f.y - k * 10); ctx.scale(sc, sc);
      ctx.font = '900 34px system-ui, sans-serif';
      const w = Math.max(180, ctx.measureText(f.text).width + 56);
      ctx.fillStyle = 'rgba(10,16,40,.78)'; rr(ctx, -w / 2, -34, w, 68, 34); ctx.fill();
      ctx.strokeStyle = 'rgba(252,163,17,.5)'; ctx.lineWidth = 2; rr(ctx, -w / 2 + 1, -33, w - 2, 66, 33); ctx.stroke();
      ctx.fillStyle = '#ffc04d'; ctx.fillText(f.text, 0, 2);
      ctx.restore();
    } else {
      const sc = easeOutBack(clamp01(f.t / 0.25));
      ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ctx.translate(f.x, f.y - easeOutCubic(k) * 34); ctx.scale(sc, sc);
      ctx.font = '900 22px system-ui, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,16,40,.7)'; ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = '#ffd166'; ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
  }
  ctx.restore(); // 흔들림 끝
}

ui = mountShell({
  id: 'arrows', name: 'Unarrow', color: '#17244c', accent: '#fca311', strings: STR,
  demo: 'tap-cell',
  music: { bpm: 104, key: 'C', scale: 'major', mood: 'bright' }, events: ['combo', 'clear'], hitstop: true,
  drawMascot(g, s, mood, t) { drawBuddy(g, s, mood, t, mood === 'hello' ? Math.sin(t * 1.3) * 0.6 : 0, mood === 'sad' ? 0.6 : 0.2); },
  onStart() { resize(); reset(); },
  drawCardArt(g, CW) {
    // 마스코트 둘레에 기울어진 건반 몇 개(글과 겹치지 않는 위쪽만)
    [[90, 150, 130, 1, -0.22, 0.75], [CW - 230, 120, 120, 0, 0.2, 0.75], [170, 380, 96, 2, 0.16, 0.55], [CW - 250, 360, 104, 3, -0.18, 0.55], [40, 1150, 90, 1, 0.2, 0.35], [CW - 140, 1120, 96, 0, -0.2, 0.35]]
      .forEach(([x, y, s, d, rot, a]) => { g.save(); g.globalAlpha = a; g.translate(x + s / 2, y + s / 2); g.rotate(rot); g.translate(-s / 2, -s / 2); paintKey(g, s, d); g.restore(); });
  },
});
resize();
window.addEventListener('resize', resize);
onTap(ui.canvas, tap);
requestAnimationFrame(frame);
// 자동 시험용 읽기 창(?notrack 일 때만)
if (new URLSearchParams(location.search).has('notrack')) window.__unarrow = () => ({ grid, geo, N, level, hearts, hintLeft });
