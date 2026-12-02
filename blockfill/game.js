import { mountShell, fitCanvas, sound, buzz } from '../shared/core.js';

// Rowburst: 7x9 세로 판에 조각 3개를 끌어다 놓아 줄을 지운다. 우리 규칙: 씨앗 위 줄을 지우면 꽃이 피고, 꽃이 모일수록 점수 배수가 오른다.
const STR = {
  ko: { subtitle: '씨앗 위 줄을 지우면 꽃이 펴요', how: '조각을 끌어다 놓아 줄을 채우세요. 씨앗이 있는 줄을 지우면 꽃이 피고, 점수 배수가 올라가요! 위쪽 상자에 조각 하나를 맡겨 둘 수 있어요.', combo: '콤보', goal: '줄' },
  en: { subtitle: 'Clear lines, grow flowers', how: 'Drag pieces to fill rows and columns. Clear a line over a seed to grow a flower and boost your score! You can park one piece in the box up top.', combo: 'Combo', goal: 'Lines' },
  zh: { subtitle: '消除一行，种出花朵', how: '拖动方块填满一行或一列。消除压着种子的那一行就会开花，得分加成！上方的格子可以暂存一块方块。', combo: '连击', goal: '消行' },
};

const C = 7; const R = 9; const MAXF = 8; const SEEDS = 3;
// 조각 모양(돌리기 없음). [x, y] 칸 목록
const SHAPES = [
  [[0, 0]],
  [[0, 0], [1, 0]], [[0, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
  [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [1, 2], [0, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [0, 2]], [[1, 0], [0, 1], [1, 1], [1, 2]],
  [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[1, 0], [1, 1], [0, 1], [0, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
];
// 사탕·점토 색(낮 햇살 아래 파스텔)
const COLORS = ['#ff7b8a', '#ffa94d', '#ffd84d', '#62d6a4', '#5cb8f6', '#a98bf6', '#ff93cf', '#9fdc4f'];
const PETALS = ['#ff8fb8', '#ffb347', '#ff7b8a', '#c79bff', '#ffe066', '#ff9ad5'];
const GRAY = '#b8b0a4';
const TAU = Math.PI * 2;
const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
const FONT = 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Apple SD Gothic Neo", sans-serif';
const TUT_KEY = 'mg.bf.tut';

let ui; let ctx; let W; let H; let geo; let DPR = 1;
let board; let seed; let tray; let score; let streak; let alive; let gray; let drag; let clearing = []; let pops = []; let parts = []; let shake = 0;

// ---------- 보이는 것만의 상태 ----------
let slots = [null, null, null, null]; let sweeps = []; let badge = null; let floats = []; let lineFlash = [];
let garden = []; let blooms = []; let slotPop = Array.from({ length: MAXF }, () => ({ p: 0, v: 0 })); let chipPop = { p: 0, v: 0 };
let movesLeft = 99;
let goal = { lvl: 0, n: 0, need: 4, pop: { p: 0, v: 0 } }; let holdPop = { p: 0, v: 0 }; let feverV = 0; let vigCan = null; let stuck = { sig: '', n: 0 };
const goalNeed = (l) => Math.min(20, 4 + 2 * l);
let tut = { on: false, t: 0, idle: 0, need: 0.8, hand: null };
const mascot = { cheer: 0, hop: { p: 0, v: 0 }, look: 0, nerv: 0 };
const spr = new Map();
let bgCan = null; let boardCan = null; let trayCan = null; let layerA = null; let cloudCan = null;

const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (h, t, a, al = 1) => { const c = rgb(h); return `rgba(${c.map((x, i) => Math.round(x + (t[i] - x) * a)).join(',')},${al})`; };
const light = (h, a, al) => mix(h, [255, 255, 255], a, al);
const dark = (h, a, al) => mix(h, [110, 50, 40], a, al);
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const easeOutBack = (t, s = 1.7) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const follow = (cur, to, k, dt) => cur + (to - cur) * (1 - Math.exp(-k * dt));
function spring(o, k, d, dt, target = 0) { const a = k * (target - o.p) - d * o.v; o.v += a * dt; o.p += o.v * dt; }
const multOf = (n) => 1 + 0.25 * Math.min(n, MAXF);
const multNow = () => multOf(garden.length);
const tutSeen = () => { try { return !!localStorage.getItem(TUT_KEY); } catch { return false; } };

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  const cell = Math.min((W - 24) / C, (H - 40) / 12.9);
  const trayH = cell * 2.4; const trayY = H - 8 - trayH;
  const stripY = 8; const stripH = cell * 0.85;
  const gh = cell * 0.58;
  const L = Math.max(0, trayY - (stripY + stripH) - cell * R - 24 - gh);
  const y0 = stripY + stripH + 12 + gh + L / 2;
  const sx = 8 + cell * 1.05; const chipW = cell * 1.5; const sd = (W - 8 - sx - chipW - 14) / MAXF;
  const hw = cell * 1.55; const hs = Math.min(hw - 12, trayH - 22);
  const hold = { x: W - 12 - hw / 2 - hs / 2, y: trayY + (trayH - hs) / 2, w: hs, h: hs };
  const gw = Math.min(cell * 5, W - 2 * (8 + cell * 1.2 + 10));
  const goalR = { x: (W - gw) / 2 + cell * 0.5, y: stripY + stripH + 6, w: gw, h: gh };
  const pieceW = (W - 24 - hw) / 3;
  geo = {
    hold, goalR, hw, pieceW, cell, x0: (W - cell * C) / 2, y0, trayY, trayH, SW: cell * C, SH: cell * R,
    strip: { x: sx, y: stripY, w: W - 8 - sx, h: stripH, sx: sx + 8, sd, chip: { x: W - 8 - chipW - 4, y: stripY + stripH * 0.12, w: chipW, h: stripH * 0.76 } },
  };
  spr.clear();
  buildBg(); buildBoard(); buildTray(); buildLayers();
}

function off(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * DPR)); c.height = Math.max(1, Math.ceil(h * DPR));
  const g = c.getContext('2d'); g.scale(DPR, DPR);
  return [c, g];
}
function blit(c, x, y, w, h) {
  const X = Math.max(0, x); const Y = Math.max(0, y); const Rr = Math.min(W, x + w); const B = Math.min(H, y + h);
  if (Rr <= X || B <= Y) return;
  ctx.drawImage(c, X * DPR, Y * DPR, (Rr - X) * DPR, (B - Y) * DPR, X, Y, Rr - X, B - Y);
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// ---------- 배경: 맑은 낮 하늘 + 햇살 + 풀언덕 ----------
function buildBg() {
  const [c, g] = off(W, H);
  const lg = g.createLinearGradient(0, 0, 0, H);
  lg.addColorStop(0, '#bfe4ff'); lg.addColorStop(0.42, '#e4f3ff'); lg.addColorStop(0.72, '#fff4dc'); lg.addColorStop(1, '#ffe9cc');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  const sun = g.createRadialGradient(W * 0.86, H * 0.05, 4, W * 0.86, H * 0.05, W * 0.85);
  sun.addColorStop(0, 'rgba(255,244,180,.95)'); sun.addColorStop(0.25, 'rgba(255,238,170,.5)'); sun.addColorStop(1, 'rgba(255,238,170,0)');
  g.fillStyle = sun; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,250,215,.95)'; g.beginPath(); g.arc(W * 0.86, H * 0.05, W * 0.07, 0, TAU); g.fill();
  // 풀언덕
  const hill = (y, amp, col, ph) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + Math.sin(x / W * Math.PI * 2 + ph) * amp);
    g.lineTo(W, H); g.closePath(); g.fill();
  };
  hill(H * 0.84, 14, '#d2ecbf', 0.6); hill(H * 0.9, 12, '#bde4a6', 2.2); hill(H * 0.955, 8, '#a8d98d', 4.1);
  // 언덕 위 작은 꽃
  let s = 5; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 26; i += 1) {
    const x = rnd() * W; const y = H * (0.88 + rnd() * 0.11); const k = PETALS[Math.floor(rnd() * PETALS.length)];
    g.fillStyle = k; g.globalAlpha = 0.85; for (let j = 0; j < 5; j += 1) { g.beginPath(); g.arc(x + Math.cos(j * 1.256) * 2.6, y + Math.sin(j * 1.256) * 2.6, 1.9, 0, TAU); g.fill(); }
    g.fillStyle = '#fff6b0'; g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); g.globalAlpha = 1;
  }
  bgCan = c;
}

// 구름 한 장 + 떠다니는 꽃가루
function buildLayers() {
  const [cc, g] = off(170, 80);
  g.fillStyle = 'rgba(255,255,255,.92)';
  for (const [x, y, r] of [[40, 52, 24], [72, 40, 32], [108, 50, 26], [136, 58, 18], [60, 60, 22], [92, 62, 22]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(190,215,245,.35)'; g.beginPath(); g.ellipse(88, 72, 62, 6, 0, 0, TAU); g.fill();
  cloudCan = { c: cc, w: 170, h: 80 };
  const T = 220; const [a, ga] = off(T, T);
  let s = 11; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 9; i += 1) {
    const x = rnd() * T; const y = rnd() * T; const r = 1.3 + rnd() * 2.2;
    ga.fillStyle = i % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,226,120,.75)';
    for (const [dx, dy] of [[0, 0], [T, 0], [-T, 0], [0, T], [0, -T]]) { ga.beginPath(); ga.arc(x + dx, y + dy, r, 0, TAU); ga.fill(); }
  }
  layerA = { c: a, T };
  const [vc, vg] = off(W, H);
  const rg = vg.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.75);
  rg.addColorStop(0, 'rgba(255,200,60,0)'); rg.addColorStop(1, 'rgba(255,170,30,.55)');
  vg.fillStyle = rg; vg.fillRect(0, 0, W, H);
  vigCan = vc;
}
function drawClouds(now) {
  const { c, w, h } = cloudCan;
  [[0.1, 0.07, 1, 7], [0.55, 0.2, 0.7, 4.5], [0.3, 0.52, 0.55, 3]].forEach(([fx, fy, k, v], i) => {
    const span = W + w * k * 2;
    const x = ((fx * W + now * v * (i + 1) * 0.55) % span) - w * k;
    ctx.globalAlpha = 0.9 - i * 0.12; ctx.drawImage(c, x, H * fy, w * k, h * k);
  });
  ctx.globalAlpha = 1;
}
function drawLayer(L, ox, oy) {
  const { c, T } = L;
  const sx = ((ox % T) + T) % T - T; const sy = ((oy % T) + T) % T - T;
  for (let y = sy; y < H; y += T) for (let x = sx; x < W; x += T) ctx.drawImage(c, x, y, T, T);
}

// 나무 화분 틀 + 모래색 칸
function buildBoard() {
  const [c, g] = off(W, H);
  const { cell, x0, y0, SW, SH } = geo;
  g.save();
  g.shadowColor = 'rgba(150,100,40,.38)'; g.shadowBlur = 22; g.shadowOffsetY = 9;
  const og = g.createLinearGradient(0, y0 - 12, 0, y0 + SH + 12);
  og.addColorStop(0, '#f7dfb4'); og.addColorStop(1, '#dcae70');
  g.fillStyle = og; rr(g, x0 - 12, y0 - 12, SW + 24, SH + 24, 22); g.fill();
  g.restore();
  const hl = g.createLinearGradient(0, y0 - 12, 0, y0 + 16);
  hl.addColorStop(0, 'rgba(255,255,255,.75)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.strokeStyle = hl; g.lineWidth = 2.5; rr(g, x0 - 11, y0 - 11, SW + 22, SH + 22, 21); g.stroke();
  g.fillStyle = '#e8cf9f'; rr(g, x0 - 4, y0 - 4, SW + 8, SH + 8, 15); g.fill();
  g.strokeStyle = 'rgba(150,100,40,.4)'; g.lineWidth = 1.5; rr(g, x0 - 4, y0 - 4, SW + 8, SH + 8, 15); g.stroke();
  g.save(); rr(g, x0 - 4, y0 - 4, SW + 8, SH + 8, 15); g.clip();
  for (let r = 0; r < R; r += 1) for (let q = 0; q < C; q += 1) {
    const x = x0 + q * cell + cell * 0.04; const y = y0 + r * cell + cell * 0.04; const s = cell * 0.92;
    g.fillStyle = (q + r) % 2 ? '#f8ecd1' : '#f2e2bf'; rr(g, x, y, s, s, cell * 0.2); g.fill();
    g.fillStyle = 'rgba(160,110,50,.13)'; rr(g, x, y, s, s * 0.14, [cell * 0.2, cell * 0.2, 0, 0]); g.fill();
  }
  g.restore();
  // 틀 위쪽에 풀잎
  let sd = 3; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  for (let i = 0; i < 16; i += 1) {
    const x = x0 - 6 + rnd() * (SW + 12); const h = 6 + rnd() * 7; const lean = (rnd() - 0.5) * 6;
    g.fillStyle = i % 2 ? '#7fd07a' : '#5fbf63';
    g.beginPath(); g.moveTo(x - 2.2, y0 - 10); g.quadraticCurveTo(x + lean * 0.4, y0 - 10 - h * 0.6, x + lean, y0 - 11 - h); g.quadraticCurveTo(x + 2, y0 - 10 - h * 0.4, x + 2.2, y0 - 10); g.fill();
  }
  boardCan = c;
}

function buildTray() {
  const [c, g] = off(W, H);
  const { trayY, trayH } = geo;
  g.save(); g.shadowColor = 'rgba(150,100,40,.25)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  const tg = g.createLinearGradient(0, trayY, 0, trayY + trayH);
  tg.addColorStop(0, 'rgba(255,255,255,.78)'); tg.addColorStop(1, 'rgba(255,248,230,.6)');
  g.fillStyle = tg; rr(g, 12, trayY, W - 24, trayH, 22); g.fill(); g.restore();
  g.strokeStyle = '#efd7a6'; g.lineWidth = 2; rr(g, 13, trayY + 1, W - 26, trayH - 2, 21); g.stroke();
  g.strokeStyle = 'rgba(190,150,90,.35)'; g.lineWidth = 2; g.setLineDash([2, 7]); g.lineCap = 'round';
  for (let i = 1; i < 4; i += 1) { const x = 12 + geo.pieceW * i; g.beginPath(); g.moveTo(x, trayY + 16); g.lineTo(x, trayY + trayH - 16); g.stroke(); }
  trayCan = c;
}

// ---------- 블록: 말랑한 사탕·점토 타일 ----------
function paintTile(g, x, y, s, color) {
  const p = s * 0.05; const X = x + p; const Y = y + p; const S = s - p * 2; const r = S * 0.3; const d = S * 0.1;
  g.fillStyle = 'rgba(130,80,30,.2)'; rr(g, X + S * 0.02, Y + d + S * 0.06, S * 0.96, S - d, r); g.fill();
  g.fillStyle = dark(color, 0.3); rr(g, X, Y + d, S, S - d, r); g.fill();
  const fg = g.createLinearGradient(0, Y, 0, Y + S - d);
  fg.addColorStop(0, light(color, 0.3)); fg.addColorStop(1, color);
  g.fillStyle = fg; rr(g, X, Y, S, S - d, r); g.fill();
  g.strokeStyle = light(color, 0.55, 0.6); g.lineWidth = S * 0.05; rr(g, X + S * 0.1, Y + S * 0.1, S - S * 0.2, S - d - S * 0.2, r * 0.6); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(X + S * 0.3, Y + S * 0.2, S * 0.13, S * 0.07, -0.5, 0, TAU); g.fill();
  g.beginPath(); g.arc(X + S * 0.16, Y + S * 0.33, S * 0.03, 0, TAU); g.fill();
}
function tileSprite(color) {
  let t = spr.get(color);
  if (!t) {
    const s = geo.cell * 1.05; const M = s * 0.15; const [c, g] = off(s + M * 2, s + M * 2);
    paintTile(g, M, M, s, color); t = { c, s, M }; spr.set(color, t);
  }
  return t;
}
function tile(x, y, s, color, alpha = 1) {
  if (s <= 1) return;
  const t = tileSprite(color); const k = s / t.s;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(t.c, x - t.M * k, y - t.M * k, (t.s + t.M * 2) * k, (t.s + t.M * 2) * k);
  if (alpha < 1) ctx.globalAlpha = 1;
}

// ---------- 씨앗과 꽃 ----------
function seedGlyph(g, x, y, r, now, k, covered, a = 1) {
  g.save(); g.translate(x, y); g.globalAlpha = a;
  if (covered) {
    g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.arc(0, r * 0.05, r * 1.32, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(110,170,70,.9)'; g.lineWidth = Math.max(1.2, r * 0.16); g.stroke();
  }
  g.save(); g.rotate(-0.45);
  g.fillStyle = '#8d5a34'; g.beginPath(); g.ellipse(0, r * 0.4, r * 0.62, r * 0.84, 0, 0, TAU); g.fill();
  g.fillStyle = '#c08a58'; g.beginPath(); g.ellipse(-r * 0.2, r * 0.18, r * 0.16, r * 0.3, 0.2, 0, TAU); g.fill();
  g.restore();
  const sw = Math.sin(now * 3 + k) * r * 0.14;
  g.strokeStyle = '#4aa84f'; g.lineWidth = Math.max(1.4, r * 0.2); g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -r * 0.3); g.quadraticCurveTo(sw, -r * 0.8, sw * 1.3, -r * 1.1); g.stroke();
  g.fillStyle = '#74d674';
  for (const d of [-1, 1]) { g.save(); g.translate(sw * 1.3, -r * 1.1); g.rotate(d * 0.9); g.beginPath(); g.ellipse(d * r * 0.3, -r * 0.05, r * 0.34, r * 0.17, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
function flower(g, x, y, r, col, rot = 0) {
  if (r < 0.5) return;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = col; g.strokeStyle = dark(col, 0.28, 0.7); g.lineWidth = Math.max(0.8, r * 0.07);
  for (let i = 0; i < 6; i += 1) {
    g.save(); g.rotate(i / 6 * TAU);
    g.beginPath(); g.ellipse(0, -r * 0.56, r * 0.33, r * 0.5, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-r * 0.08, -r * 0.7, r * 0.1, r * 0.2, 0, 0, TAU); g.fill(); g.fillStyle = col;
    g.restore();
  }
  g.fillStyle = '#ffd54a'; g.beginPath(); g.arc(0, 0, r * 0.34, 0, TAU); g.fill();
  g.strokeStyle = '#e8941c'; g.lineWidth = Math.max(0.8, r * 0.07); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-r * 0.1, -r * 0.1, r * 0.08, 0, TAU); g.fill();
  g.restore();
}
function leafPair(g, x, y, r) {
  g.fillStyle = '#6fd072'; g.strokeStyle = '#3f9a49'; g.lineWidth = 1;
  for (const d of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(d * 0.7); g.beginPath(); g.ellipse(d * r * 0.5, 0, r * 0.55, r * 0.24, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
}
function starP(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU - Math.PI / 2; const rad = i % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  g.closePath(); g.fill();
}

// ---------- 마스코트: 싹 튼 씨앗 친구(둥근 몸, 점 눈, 머리 위 새싹) ----------
function drawSprout(g, s, mood, t, o = {}) {
  const look = o.look || 0; const breath = Math.sin(t * 2.4) * 0.03;
  let hop = (o.hop || 0) * s; let tilt = 0; let jx = 0;
  if (mood === 'hello') { hop += Math.abs(Math.sin(t * 3.2)) * s * 0.08; tilt = Math.sin(t * 3.2) * 0.06; }
  if (mood === 'happy') { hop += Math.abs(Math.sin(t * 8)) * s * 0.16; tilt = Math.sin(t * 8) * 0.08; }
  if (mood === 'worried') jx = Math.sin(t * 34) * s * 0.014;
  if (mood === 'sad') tilt = 0.1;
  const rx = s * 0.4 * (1 + breath); const ry = s * 0.34 * (1 - breath) * (mood === 'sad' ? 0.94 : 1);
  g.fillStyle = `rgba(110,70,20,${0.24 - Math.min(0.16, hop / s)})`;
  g.beginPath(); g.ellipse(0, s * 0.42, Math.max(1, rx * (1 - hop / s * 0.8)), s * 0.06, 0, 0, TAU); g.fill();
  g.save(); g.translate(jx, s * 0.38 - hop); g.rotate(tilt); g.translate(0, -ry);
  g.fillStyle = '#c98d4c'; g.beginPath(); g.ellipse(-rx * 0.42, ry * 0.95, rx * 0.2, ry * 0.13, 0, 0, TAU); g.ellipse(rx * 0.42, ry * 0.95, rx * 0.2, ry * 0.13, 0, 0, TAU); g.fill();
  // 새싹(몸 뒤)
  const sway = mood === 'worried' ? Math.sin(t * 22) * s * 0.02 : Math.sin(t * 2.1) * s * 0.03;
  const droop = mood === 'sad' ? 1 : 0;
  const tx = sway + droop * s * 0.1; const ty = -ry - s * (0.17 - droop * 0.06);
  g.strokeStyle = '#4aa84f'; g.lineWidth = Math.max(2, s * 0.045); g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -ry + 3); g.quadraticCurveTo(sway * 0.5 + droop * s * 0.02, -ry - s * 0.1, tx, ty); g.stroke();
  // 몸
  const bg = g.createRadialGradient(-rx * 0.35, -ry * 0.4, rx * 0.1, 0, 0, rx * 1.15);
  bg.addColorStop(0, '#fff2d2'); bg.addColorStop(0.55, '#f8d48f'); bg.addColorStop(1, '#eba85c');
  g.fillStyle = bg; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(150,95,35,.45)'; g.lineWidth = Math.max(1, s * 0.02); g.stroke();
  g.strokeStyle = 'rgba(190,125,55,.5)'; g.lineWidth = Math.max(1, s * 0.022); g.lineCap = 'round';
  for (const [a, b] of [[-0.55, 0.55], [0.5, 0.62], [-0.15, 0.78]]) { g.beginPath(); g.moveTo(rx * a, ry * b); g.lineTo(rx * a + s * 0.05, ry * (b + 0.1)); g.stroke(); }
  if (mood === 'hello') {
    g.save(); g.translate(rx * 0.9, -ry * 0.05); g.rotate(-0.4 + Math.sin(t * 9) * 0.5);
    g.fillStyle = '#6fd072'; g.strokeStyle = '#3f9a49'; g.lineWidth = 1; g.beginPath(); g.ellipse(s * 0.02, -s * 0.1, s * 0.07, s * 0.14, 0, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }
  // 잎 또는 꽃
  if (mood === 'happy') {
    flower(g, tx, ty - s * 0.03, s * (0.15 + Math.sin(t * 6) * 0.01), '#ff8fb8', t * 0.8);
  } else {
    const w = mood === 'worried' ? Math.sin(t * 26) * 0.08 : Math.sin(t * 2.4) * 0.07;
    g.save(); g.translate(tx, ty);
    g.fillStyle = '#6fd072'; g.strokeStyle = '#3f9a49'; g.lineWidth = Math.max(1, s * 0.016);
    for (const d of [-1, 1]) {
      g.save(); g.rotate(d * (droop ? 1.35 : 0.85) + w); g.beginPath(); g.ellipse(d * s * 0.1, -s * (droop ? -0.005 : 0.012), s * 0.12, s * 0.058, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
    }
    g.restore();
  }
  // 얼굴
  const ex = rx * 0.4; const ey = -ry * 0.02; const lx = look * rx * 0.1;
  const blink = (t % 3.1) < 0.12 ? 0.15 : 1;
  g.fillStyle = 'rgba(255,125,150,.5)';
  g.beginPath(); g.ellipse(-rx * 0.66, ry * 0.2, rx * 0.15, ry * 0.1, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(rx * 0.66, ry * 0.2, rx * 0.15, ry * 0.1, 0, 0, TAU); g.fill();
  g.fillStyle = '#3a2614'; g.strokeStyle = '#3a2614'; g.lineWidth = Math.max(1.5, s * 0.04); g.lineCap = 'round';
  if (mood === 'happy') {
    for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex + lx, ey + s * 0.02, s * 0.05, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.beginPath(); g.moveTo(-s * 0.08, ry * 0.2); g.quadraticCurveTo(0, ry * 0.2 + s * 0.14, s * 0.08, ry * 0.2); g.closePath(); g.fill();
    g.fillStyle = '#ff7fae'; g.beginPath(); g.ellipse(0, ry * 0.2 + s * 0.06, s * 0.035, s * 0.02, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,232,120,.98)';
    starP(g, -rx * 1.15, -ry * 0.9, s * 0.07 * (1 + Math.sin(t * 10) * 0.3)); starP(g, rx * 1.2, -ry * 0.6, s * 0.05 * (1 + Math.cos(t * 9) * 0.3));
  } else {
    const ey2 = ey + (mood === 'sad' ? s * 0.03 : 0);
    const dx = mood === 'worried' ? Math.sin(t * 3) * rx * 0.08 : lx;
    for (const d of [-1, 1]) {
      g.beginPath(); g.ellipse(d * ex + dx, ey2, s * 0.045, s * 0.056 * blink, 0, 0, TAU); g.fill();
      if (blink > 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + dx - s * 0.013, ey2 - s * 0.02, s * 0.014, 0, TAU); g.fill(); g.fillStyle = '#3a2614'; }
    }
    if (mood === 'sad' || mood === 'worried') {
      g.lineWidth = Math.max(1.2, s * 0.026);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex - d * s * 0.06, ey - s * 0.1); g.lineTo(d * ex + d * s * 0.05, ey - s * (mood === 'sad' ? 0.075 : 0.14)); g.stroke(); }
      g.lineWidth = Math.max(1.5, s * 0.04);
    }
    const my = ry * 0.28;
    if (mood === 'sad') { g.beginPath(); g.arc(0, my + s * 0.05, s * 0.05, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    else if (mood === 'worried') {
      g.beginPath(); g.moveTo(-s * 0.055, my); g.quadraticCurveTo(-s * 0.028, my - s * 0.03, 0, my); g.quadraticCurveTo(s * 0.028, my + s * 0.03, s * 0.055, my); g.stroke();
      const dy = ((t * 0.9) % 1) * s * 0.1;
      g.fillStyle = 'rgba(130,200,255,.95)';
      g.beginPath(); g.moveTo(rx * 0.95, -ry * 0.7 + dy); g.quadraticCurveTo(rx * 1.1, -ry * 0.35 + dy, rx * 0.95, -ry * 0.25 + dy); g.quadraticCurveTo(rx * 0.8, -ry * 0.35 + dy, rx * 0.95, -ry * 0.7 + dy); g.fill();
    } else { g.beginPath(); g.arc(0, my - s * 0.03, s * 0.055, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  }
  g.restore();
}

// ---------- 손가락 시범(첫 판) ----------
const HAND = (() => {
  const p = new Path2D();
  p.roundRect(15, 2, 11, 30, 5.5); p.roundRect(25, 20, 9, 16, 4.5); p.roundRect(33, 23, 8.5, 15, 4.25);
  p.addPath(new Path2D('M8 33c-2-3-1-6.5 2-6.8 2-.2 3.2 1.3 5 3.6V26h20.5c3.5 0 6 2.2 6 5.6V40c0 9-6 14-14 14h-3c-5 0-8-2.4-10.5-6.3z'));
  return p;
})();
function drawHand(g, x, y, k, a, press) {
  g.save(); g.globalAlpha = a; g.translate(x - 20 * k, y - 2 * k); g.scale(k * (1 - press * 0.08), k * (1 - press * 0.08));
  g.save(); g.translate(1.4, 2.4); g.fillStyle = 'rgba(110,70,20,.35)'; g.strokeStyle = 'rgba(110,70,20,.35)'; g.lineWidth = 5; g.lineJoin = 'round'; g.fill(HAND); g.stroke(HAND); g.restore();
  g.fillStyle = '#7a4d28'; g.strokeStyle = '#7a4d28'; g.lineWidth = 3.6; g.lineJoin = 'round'; g.fill(HAND); g.stroke(HAND);
  g.fillStyle = '#fff'; g.fill(HAND);
  g.restore();
}

// ---------- 규칙 ----------
const dims = (s) => [Math.max(...s.map((p) => p[0])) + 1, Math.max(...s.map((p) => p[1])) + 1];
function fitsOn(b, s, gx, gy) {
  return s.every(([x, y]) => { const c = gx + x; const r = gy + y; return c >= 0 && c < C && r >= 0 && r < R && !b[r][c]; });
}
const fitsAt = (s, gx, gy) => fitsOn(board, s, gx, gy);
function fitsAnywhere(s) {
  for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) if (fitsAt(s, c, r)) return true;
  return false;
}
function countMoves() {
  let n = 0;
  tray.forEach((p) => { if (!p) return; for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) if (fitsAt(p.s, c, r)) n += 1; });
  return n;
}
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 세 조각을 어떤 순서로든 다 놓을 수 있는지(줄이 지워지는 것까지 따져서) 짧게 어림해 본다
function canPlaceAll(pieces, b0, budget = { n: 500 }) {
  if (!pieces.length) return true;
  for (let k = 0; k < pieces.length; k += 1) {
    const s = pieces[k]; const rest = pieces.filter((_, j) => j !== k);
    const spots = [];
    for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) if (fitsOn(b0, s, c, r)) spots.push([c, r]);
    shuffle(spots);
    for (const [c, r] of spots.slice(0, 8)) {
      if (budget.n-- <= 0) return false;
      const b = b0.map((row) => row.slice());
      s.forEach(([x, y]) => { b[r + y][c + x] = true; });
      const fr = []; const fc = [];
      for (let i = 0; i < R; i += 1) if (b[i].every(Boolean)) fr.push(i);
      for (let i = 0; i < C; i += 1) if (b.every((row) => row[i])) fc.push(i);
      fr.forEach((i) => { for (let q = 0; q < C; q += 1) b[i][q] = false; });
      fc.forEach((i) => { for (let q = 0; q < R; q += 1) b[q][i] = false; });
      if (canPlaceAll(rest, b, budget)) return true;
    }
  }
  return false;
}

function randShape() {
  // 처음엔 작은 조각을 조금 더 자주
  const big = score < 150 ? 0.5 : 1;
  for (;;) { const s = SHAPES[Math.floor(Math.random() * SHAPES.length)]; if (s.length < 5 || Math.random() < big) return s; }
}
// 손패는 늘 놓을 수 있게: 초반엔 세 조각 모두 놓을 수 있는 묶음만, 이후에도 적어도 하나는 반드시 놓인다
function dealSet() {
  const b = board.map((row) => row.map(Boolean));
  for (let i = 0; i < 30; i += 1) {
    const set = [0, 1, 2].map(() => ({ s: randShape(), color: COLORS[Math.floor(Math.random() * COLORS.length)] }));
    if (score >= 250) { if (set.some((p) => fitsAnywhere(p.s))) return set; continue; }
    if (canPlaceAll(set.map((p) => p.s), b, { n: 400 })) return set;
  }
  const set = [0, 1, 2].map(() => ({ s: randShape(), color: COLORS[Math.floor(Math.random() * COLORS.length)] }));
  if (!set.some((p) => fitsAnywhere(p.s))) {
    const fit = shuffle(SHAPES.slice()).find((s) => fitsAnywhere(s));
    if (fit) set[Math.floor(Math.random() * 3)].s = fit;
  }
  return set;
}
function spawnSeeds() {
  let have = 0; seed.forEach((row) => row.forEach((v) => { if (v) have += 1; }));
  const free = [];
  for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) if (!board[r][c] && !seed[r][c]) free.push([c, r]);
  shuffle(free);
  while (have < SEEDS && free.length) { const [c, r] = free.pop(); seed[r][c] = { t: 0 }; have += 1; }
}
function deal(set) {
  const keep = tray && tray[3]; const keepSlot = slots[3];
  tray = set || dealSet(); tray[3] = keep || null;
  slots = [0, 1, 2].map((i) => { const p = tray[i]; const o = trayPos(i); return { x: o.x, y: o.y, s: miniOf(p.s), slide: { t: -i * 0.07, x0: W + 20 + i * 40 }, lift: 0 }; });
  slots[3] = keep ? keepSlot : null;
  spawnSeeds();
  sound.beep(500, 0.04, 'sine', 0.04);
}

function reset() {
  board = Array.from({ length: R }, () => Array(C).fill(null));
  seed = Array.from({ length: R }, () => Array(C).fill(null));
  score = 0; streak = 0; alive = true; gray = 0; drag = null; clearing = []; pops = []; parts = [];
  tray = null; slots = [null, null, null, null]; goal = { lvl: 0, n: 0, need: goalNeed(0), pop: { p: 0, v: 0 } }; holdPop = { p: 0, v: 0 }; feverV = 0; stuck = { sig: '', n: 0 };
  sweeps = []; badge = null; floats = []; lineFlash = []; garden = []; blooms = [];
  slotPop.forEach((o) => { o.p = 0; o.v = 0; }); chipPop = { p: 0, v: 0 };
  mascot.cheer = 0.8;
  tut = { on: false, t: 0, idle: 0, need: 0.8, hand: null };
  if (!tutSeen()) {
    // 첫 판: 맨 아랫줄이 두 칸만 비어 있고 씨앗이 깔려 있다. 가로 두 칸 조각이 딱 맞는다.
    const row = R - 1;
    [0, 1, 2, 3, 4].forEach((c, i) => { board[row][c] = COLORS[(i * 3 + 1) % COLORS.length]; });
    board[row - 1][0] = COLORS[4]; board[row - 1][1] = COLORS[4];
    seed[row][2] = { t: 1 };
    tut.on = true;
    const set = [{ s: [[0, 0], [1, 0]], color: COLORS[0] }, { s: randShape(), color: COLORS[4] }, { s: randShape(), color: COLORS[2] }];
    deal(set);
  } else deal();
  movesLeft = countMoves();
}
function endTut() {
  if (!tut.on) return;
  tut.on = false; tut.hand = null;
  if (drag && drag.demo) drag = null;
  try { localStorage.setItem(TUT_KEY, '1'); } catch { /* */ }
}

function checkOver() {
  if (!alive) return;
  if (tray.some((p) => p && fitsAnywhere(p.s))) return;
  alive = false; gray = 0.01;
  sound.beep(180, 0.3, 'sawtooth', 0.08); buzz(60); ui.feel('fail', { sound: false });
  setTimeout(() => sound.beep(120, 0.4, 'sawtooth', 0.08), 220);
  setTimeout(() => ui.over(score), 1100);
}

const cellXY = (c, r) => [geo.x0 + (c + 0.5) * geo.cell, geo.y0 + (r + 0.5) * geo.cell];
function slotXY(i) { const s = geo.strip; return [s.sx + (i + 0.5) * s.sd, s.y + s.h / 2]; }

function place(i, gx, gy) {
  const p = tray[i];
  const [pw, ph] = dims(p.s);
  endTut();
  const mult = multNow();
  p.s.forEach(([x, y]) => { board[gy + y][gx + x] = p.color; pops.push({ c: gx + x, r: gy + y, t: 0 }); });
  tray[i] = null; slots[i] = null;
  score += Math.round(p.s.length * mult);
  sound.beep(260 + p.s.length * 30, 0.06, 'triangle', 0.1); buzz(8);
  mascot.hop.v += 1.5;
  p.s.forEach(([x, y]) => {
    const [cx, cy] = cellXY(gx + x, gy + y);
    for (let j = 0; j < (RM ? 0 : 2) && parts.length < 180; j += 1) parts.push({ x: cx + (Math.random() - 0.5) * geo.cell, y: cy + (Math.random() - 0.5) * geo.cell, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 40, g: 60, life: 0.6, dec: 1.8, size: 1.5 + Math.random() * 1.5, color: light(p.color, 0.3), kind: 'dot' });
  });
  const rows = []; const cols = [];
  for (let r = 0; r < R; r += 1) if (board[r].every(Boolean)) rows.push(r);
  for (let c = 0; c < C; c += 1) if (board.every((row) => row[c])) cols.push(c);
  const lines = rows.length + cols.length;
  if (lines) {
    streak += 1;
    const combo = lines + streak - 1;
    const cells = new Map();
    rows.forEach((r) => { for (let c = 0; c < C; c += 1) cells.set(`${c},${r}`, [c, r]); });
    cols.forEach((c) => { for (let r = 0; r < R; r += 1) cells.set(`${c},${r}`, [c, r]); });
    const pcx = gx + pw / 2 - 0.5; const pcy = gy + ph / 2 - 0.5;
    let grown = 0; let bonus = 0;
    cells.forEach(([c, r]) => {
      const color = board[r][c];
      const d = Math.hypot(c - pcx, r - pcy);
      clearing.push({ c, r, color, t: -d * 0.05, burst: false });
      if (seed[r][c]) { // 씨앗 위 줄이 지워졌다: 꽃이 핀다
        seed[r][c] = null;
        let slot = -1;
        if (garden.length < MAXF) { slot = garden.length; garden.push({ color: PETALS[(garden.length + grown) % PETALS.length], arrived: false }); } else bonus += 25;
        blooms.push({ c, r, t: -(d * 0.05 + 0.3 + grown * 0.12), slot, color: slot >= 0 ? garden[slot].color : PETALS[grown % PETALS.length], done: false });
        grown += 1;
      }
      board[r][c] = null;
    });
    const gain = Math.round(10 * lines * combo * mult) + bonus;
    score += gain;
    rows.forEach((r) => { sweeps.push({ row: true, i: r, t: 0, from: pcx }); lineFlash.push({ row: true, i: r, a: 1 }); });
    cols.forEach((c) => { sweeps.push({ row: false, i: c, t: 0, from: pcy }); lineFlash.push({ row: false, i: c, a: 1 }); });
    for (let n = 0; n < Math.min(lines + 1, 4); n += 1) setTimeout(() => sound.beep(520 + (combo + n) * 90, 0.1, 'triangle', 0.12), n * 70);
    buzz(20 + lines * 10); if (!RM) shake = Math.min(10, 3 + lines * 2 + combo);
    const cx = geo.x0 + geo.SW / 2; const cy = geo.y0 + geo.SH / 2;
    floats.push({ x: cx, y: cy + geo.cell * 0.6, txt: `+${gain}`, t: 0 });
    if (combo >= 2) badge = { x: cx, y: cy - geo.cell * 0.5, n: combo, t: 0, s: { p: 0, v: 0 } };
    mascot.cheer = 1.2 + combo * 0.2; mascot.hop.v += 3 + combo;
    ui.event('clear', lines); ui.event('combo', combo); if (streak >= 2) ui.fever(true);
    ui.feel(lines >= 3 || combo >= 5 ? 'big' : combo >= 2 ? 'combo' : 'clear', { sound: false, shake: false, n: combo, flash: combo >= 3 ? 'accent' : undefined });
    goal.n += lines;
    if (goal.n >= goal.need) {
      const gb = 40 + 20 * goal.lvl; score += gb; goal.n -= goal.need; goal.lvl += 1; goal.need = goalNeed(goal.lvl); goal.pop.v = 7;
      floats.push({ x: cx, y: cy - geo.cell * 0.9, txt: `★ +${gb}`, t: -0.25 });
      setTimeout(() => { ui.sfx('coin'); ui.feel('perfect', { sound: false, shake: false }); }, 350);
    }
  } else { streak = 0; ui.fever(false); ui.feel('tap', { sound: false, flash: false }); }
  ui.setScore(score);
  if (!tray.slice(0, 3).some(Boolean)) deal();
  movesLeft = countMoves();
  checkOver();
}

// 맡겨 둔 상자: 조각을 상자에 놓으면 맡기고, 이미 있으면 서로 바꾼다
function stash(i) {
  if (i === 3 || !tray[i]) return;
  endTut();
  const prev = tray[3];
  tray[3] = tray[i]; tray[i] = prev || null;
  const a = slots[i]; slots[i] = prev ? slots[3] : null; slots[3] = a;
  holdPop.v = 6; sound.beep(380, 0.05, 'sine', 0.08); buzz(8); ui.feel('tap', { sound: false });
  if (!tray.slice(0, 3).some(Boolean)) deal();
  movesLeft = countMoves();
  checkOver();
}
function inHold() {
  const hd = geo.hold; const pad = geo.cell * 0.45; const cx = drag.x; const cy = drag.y;
  return cx > hd.x - pad && cx < hd.x + hd.w + pad && cy > hd.y - pad && cy < hd.y + hd.h + pad;
}

const miniOf = (s, i = 0) => {
  const [w, h] = dims(s);
  if (i === 3) return Math.min(geo.cell * 0.5, (geo.hold.w - 14) / w, (geo.hold.h - 14) / h);
  return Math.min(geo.cell * 0.6, (geo.pieceW - 22) / w, geo.trayH * 0.74 / h);
};
function trayPos(i) {
  const p = tray[i]; const [w, h] = dims(p.s); const m = miniOf(p.s, i);
  const cx = i === 3 ? geo.hold.x + geo.hold.w / 2 : 12 + geo.pieceW * (i * 2 + 1) / 2; const cy = i === 3 ? geo.hold.y + geo.hold.h / 2 : geo.trayY + geo.trayH / 2;
  return { x: cx - (w * m) / 2, y: cy - (h * m) / 2 };
}

// 끄는 조각은 손가락보다 위로 띄워 보이게
function dragOrigin() {
  const [w, h] = dims(drag.p.s); const s = geo.cell;
  return { x: drag.x - (w * s) / 2, y: drag.y - s * 1.5 - h * s };
}
function snap() {
  const o = dragOrigin();
  const gx = Math.round((o.x - geo.x0) / geo.cell); const gy = Math.round((o.y - geo.y0) / geo.cell);
  return fitsAt(drag.p.s, gx, gy) ? [gx, gy] : null;
}

// ---------- 그리기 ----------
let last = 0;
function frame(ts) {
  let dt = (ts - last) / 1000; if (!last || dt < 0) dt = 1 / 60; dt = Math.min(dt, 0.05); last = ts;
  if (ctx && geo) { update(dt); draw(ts / 1000); }
  requestAnimationFrame(frame);
}

function demoStep() {
  const p = tray && tray[0]; if (!p || !slots[0]) return;
  const [w, h] = dims(p.s); const o = trayPos(0); const m = miniOf(p.s); const c = geo.cell;
  const sx = o.x + (w * m) / 2; const sy = o.y + (h * m) / 2;
  const ex = geo.x0 + 5 * c + (w * c) / 2; const ey = geo.y0 + (R - 1) * c + 1.5 * c + h * c;
  const T = tut.t % 3.9; let x = sx; let y = sy; let a = 1; let press = 0; let on = false;
  if (T < 0.5) a = T / 0.5;
  else if (T < 0.8) { press = (T - 0.5) / 0.3; on = true; } else if (T < 2.2) { const u = easeInOut((T - 0.8) / 1.4); x = sx + (ex - sx) * u; y = sy + (ey - sy) * u; press = 1; on = true; } else if (T < 3.1) { x = ex; y = ey; press = 1; on = true; } else { x = ex; y = ey; a = Math.max(0, 1 - (T - 3.1) / 0.7); on = T < 3.4; }
  if (on) drag = { demo: true, i: 0, p, x, y }; else if (drag && drag.demo) drag = null;
  tut.hand = { x, y, a, press };
}

function update(dt) {
  const f = dt * 60;
  pops.forEach((q) => { q.t += 0.1 * f; }); pops = pops.filter((q) => q.t < 1);
  clearing.forEach((q) => {
    q.t += dt / 0.5;
    if (q.t >= 0 && !q.burst) {
      q.burst = true;
      const [x, y] = cellXY(q.c, q.r);
      const n = RM ? 1 : 4;
      for (let j = 0; j < n && parts.length < 180; j += 1) {
        const a = Math.random() * TAU; const sp = 80 + Math.random() * 180;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 110, g: 520, life: 1, dec: 1.5 + Math.random(), size: 2.5 + Math.random() * 3, color: j === 0 ? '#ffe066' : light(q.color, 0.05), kind: j % 3 === 0 ? 'star' : 'sq', rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 12 });
      }
      if (Math.random() < 0.3) sound.beep(900 + Math.random() * 400, 0.03, 'sine', 0.03);
    }
  });
  clearing = clearing.filter((q) => q.t < 1);
  blooms.forEach((b) => {
    b.t += dt;
    if (b.t > 1.3 && !b.done) {
      b.done = true;
      const [tx, ty] = b.slot >= 0 ? slotXY(b.slot) : [geo.strip.chip.x + geo.strip.chip.w / 2, geo.strip.chip.y + geo.strip.chip.h / 2];
      if (b.slot >= 0) { garden[b.slot].arrived = true; slotPop[b.slot].v = 7; }
      chipPop.v = 6;
      mascot.cheer = Math.max(mascot.cheer, 0.9); mascot.hop.v += 3;
      ui.sfx('coin'); buzz(12);
      for (let j = 0; j < (RM ? 0 : 9) && parts.length < 180; j += 1) {
        const a = Math.random() * TAU; const sp = 40 + Math.random() * 110;
        parts.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, g: 160, life: 1, dec: 1.7, size: 2.5 + Math.random() * 2.5, color: j % 2 ? '#ffe066' : b.color, kind: j % 3 === 0 ? 'star' : 'petal', rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 9 });
      }
    }
  });
  blooms = blooms.filter((b) => b.t < 1.35);
  slotPop.forEach((o) => spring(o, 260, 12, dt)); spring(chipPop, 260, 12, dt);
  parts.forEach((p) => { p.vy += p.g * dt; p.vx *= Math.exp(-1.2 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.dec * dt; if (p.vr) p.rot += p.vr * dt; });
  parts = parts.filter((p) => p.life > 0);
  sweeps.forEach((s) => { s.t += dt / 0.6; }); sweeps = sweeps.filter((s) => s.t < 1);
  lineFlash.forEach((l) => { l.a -= dt * 3; }); lineFlash = lineFlash.filter((l) => l.a > 0);
  floats.forEach((x) => { x.t += dt / 0.9; }); floats = floats.filter((x) => x.t < 1);
  spring(goal.pop, 240, 11, dt); spring(holdPop, 240, 11, dt);
  feverV = follow(feverV, alive && streak >= 2 ? Math.min(1, 0.5 + (streak - 2) * 0.25) : 0, 3, dt);
  if (!RM && feverV > 0.4 && parts.length < 120 && Math.random() < dt * 16 * feverV && geo) {
    parts.push({ x: geo.x0 + Math.random() * geo.SW, y: geo.y0 + geo.SH * (0.6 + Math.random() * 0.4), vx: (Math.random() - 0.5) * 30, vy: -70 - Math.random() * 90, g: -20, life: 1, dec: 0.9, size: 2 + Math.random() * 2.5, color: Math.random() < 0.5 ? '#ffe066' : '#fff6b0', kind: 'star', rot: 0, vr: 3 });
  }
  if (badge) { badge.t += dt; spring(badge.s, 280, 10, dt, 1); if (badge.t > 1.2) badge = null; }
  shake *= Math.exp(-7 * dt); if (shake < 0.1) shake = 0;
  if (gray) gray = Math.min(1, gray + dt * 1.4);
  if (seed) seed.forEach((row) => row.forEach((v) => { if (v) v.t += dt; }));
  // 첫 판 손가락 시범: 손을 대지 않고 잠시 있으면 보여 준다
  if (tut.on && alive && tray) {
    // 공용 틀의 '3초 안 누르면 시범'과 겹치지 않게, 이 게임 시범이 도는 동안은 입력이 있는 것으로 알린다
    tut.ping = (tut.ping || 0) + dt;
    if (tut.ping > 1.5) { tut.ping = 0; try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })); } catch { /* */ } }
    if (drag && !drag.demo) { tut.idle = 0; tut.t = 0; tut.need = 3.5; tut.hand = null; } else {
      tut.idle += dt;
      if (tut.idle > tut.need) { tut.t += dt; demoStep(); } else { tut.hand = null; if (drag && drag.demo) drag = null; }
    }
  }
  // 조각 칸 위치 따라가기
  if (tray) slots.forEach((sl, i) => {
    if (!sl || !tray[i]) return;
    const dragging = drag && drag.i === i;
    let tx; let ty; let ts;
    if (dragging) {
      const o = dragOrigin(); const [w, h] = dims(tray[i].s); ts = geo.cell * 1.05;
      tx = o.x + (w * geo.cell) / 2 - (w * ts) / 2; ty = o.y + (h * geo.cell) / 2 - (h * ts) / 2;
    } else { const o = trayPos(i); tx = o.x; ty = o.y; ts = miniOf(tray[i].s, i); }
    const k = dragging ? 38 : 16;
    if (sl.slide) {
      sl.slide.t += dt;
      const q = clamp01(sl.slide.t / 0.5);
      sl.x = sl.slide.x0 + (tx - sl.slide.x0) * easeOutBack(q, 1.3); sl.y = ty; sl.s = ts;
      if (q >= 1) sl.slide = null;
    } else { sl.x = follow(sl.x, tx, k, dt); sl.y = follow(sl.y, ty, k, dt); sl.s = follow(sl.s, ts, k * 0.8, dt); }
    sl.lift = follow(sl.lift, dragging ? 1 : 0, 18, dt);
  });
  mascot.cheer = Math.max(0, mascot.cheer - dt);
  spring(mascot.hop, 220, 10, dt);
  mascot.nerv = follow(mascot.nerv, alive && board && movesLeft <= 4 ? 1 : 0, 4, dt);
  mascot.look = follow(mascot.look, drag ? Math.max(-1, Math.min(1, (drag.x - geo.cell) / (W * 0.5))) : 0, 6, dt);
}

function drawStrip(now) {
  const s = geo.strip;
  ctx.fillStyle = 'rgba(255,255,255,.62)'; rr(ctx, s.x, s.y, s.w, s.h, s.h / 2); ctx.fill();
  ctx.strokeStyle = '#f0d9a6'; ctx.lineWidth = 2; rr(ctx, s.x + 1, s.y + 1, s.w - 2, s.h - 2, s.h / 2); ctx.stroke();
  for (let i = 0; i < MAXF; i += 1) {
    const [cx, cy] = slotXY(i); const g = garden[i];
    if (g && g.arrived) {
      const pop = 1 + Math.max(-0.4, slotPop[i].p) * 0.28;
      flower(ctx, cx, cy, s.sd * 0.5 * pop, g.color, Math.sin(now * 1.6 + i) * 0.12);
    } else {
      ctx.strokeStyle = 'rgba(170,120,60,.4)'; ctx.lineWidth = 1.6; ctx.setLineDash([2.5, 3.5]);
      ctx.beginPath(); ctx.arc(cx, cy, s.sd * 0.34, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      seedGlyph(ctx, cx, cy + s.sd * 0.02, s.sd * 0.15, now, i, false, 0.4);
    }
  }
  // 배수 알약
  const ch = s.chip; const arrived = garden.filter((g) => g.arrived).length; const m = multOf(arrived);
  const pop = 1 + Math.max(-0.3, chipPop.p) * 0.14;
  ctx.save(); ctx.translate(ch.x + ch.w / 2, ch.y + ch.h / 2); ctx.scale(pop, pop);
  const gg = ctx.createLinearGradient(0, -ch.h / 2, 0, ch.h / 2); gg.addColorStop(0, '#fff0a0'); gg.addColorStop(1, arrived >= MAXF ? '#ff9f43' : '#ffc93c');
  ctx.fillStyle = 'rgba(150,100,30,.25)'; rr(ctx, -ch.w / 2, -ch.h / 2 + 2.5, ch.w, ch.h, ch.h / 2); ctx.fill();
  ctx.fillStyle = gg; rr(ctx, -ch.w / 2, -ch.h / 2, ch.w, ch.h, ch.h / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#7a4010'; ctx.font = `900 ${ch.h * 0.58}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`×${m}`, 0, ch.h * 0.04);
  ctx.restore();
}

function draw(now) {
  const { cell, x0, y0, SW, SH } = geo;
  ctx.drawImage(bgCan, 0, 0, W, H);
  drawClouds(now);
  drawLayer(layerA, now * 5, -now * 9);
  drawStrip(now);
  if (feverV > 0.02 && vigCan) { ctx.globalAlpha = feverV * (0.5 + 0.12 * Math.sin(now * 6)); ctx.drawImage(vigCan, 0, 0, W, H); ctx.globalAlpha = 1; }
  const sx = shake ? Math.sin(now * 57) * shake : 0; const sy = shake ? Math.cos(now * 43) * shake * 0.4 : 0;
  ctx.save(); ctx.translate(sx, sy);
  blit(boardCan, x0 - 40, y0 - 40, SW + 80, SH + 90);
  if (board) {
    const sn = drag && alive ? snap() : null;
    // 놓으면 지워질 줄을 미리 밝힌다
    let hl = null;
    if (sn) {
      const tmp = board.map((row) => row.slice());
      drag.p.s.forEach(([x, y]) => { tmp[sn[1] + y][sn[0] + x] = 1; });
      hl = { rows: [], cols: [] };
      for (let i = 0; i < R; i += 1) if (tmp[i].every(Boolean)) hl.rows.push(i);
      for (let i = 0; i < C; i += 1) if (tmp.every((row) => row[i])) hl.cols.push(i);
      if (!hl.rows.length && !hl.cols.length) hl = null;
    }
    const isLit = (c, r) => !!hl && (hl.rows.includes(r) || hl.cols.includes(c));
    // 빈 칸의 씨앗
    for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) {
      const sd = seed[r][c]; if (!sd || board[r][c]) continue;
      const [cx, cy] = cellXY(c, r); const k = easeOutBack(clamp01(sd.t / 0.4));
      seedGlyph(ctx, cx, cy + cell * 0.04, cell * 0.26 * k, now, c * 2 + r, false);
    }
    const grayRow = gray ? gray * (R + 2) - 1 : -1;
    for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) {
      let colr = board[r][c]; if (!colr) continue;
      const lit = isLit(c, r);
      if (gray && r < grayRow) colr = GRAY;
      const pp = pops.find((q) => q.c === c && q.r === r);
      const s = cell * (pp ? 1 + Math.sin(pp.t * Math.PI) * 0.14 : 1);
      tile(x0 + c * cell - (s - cell) / 2, y0 + r * cell - (s - cell) / 2, s, colr);
      if (pp && pp.t < 0.5) { ctx.globalAlpha = (0.5 - pp.t) * 1.2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x0 + c * cell + cell * 0.06, y0 + r * cell + cell * 0.06, cell * 0.88, cell * 0.8, cell * 0.26); ctx.fill(); ctx.globalAlpha = 1; }
      if (lit) shimmer(x0 + c * cell, y0 + r * cell, cell, now, c + r);
      if (seed[r][c]) { const [cx, cy] = cellXY(c, r); if (lit) { flower(ctx, cx, cy - cell * 0.03, cell * (0.3 + Math.sin(now * 8) * 0.03), PETALS[(c + r) % PETALS.length], now); } else seedGlyph(ctx, cx, cy + cell * 0.02, cell * 0.22, now, c * 2 + r, true); }
    }
    if (sn) {
      // 놓일 자리: 빛나는 그림자
      const pulse = 0.5 + 0.5 * Math.sin(now * 8);
      drag.p.s.forEach(([x, y]) => {
        const gx = x0 + (sn[0] + x) * cell; const gy = y0 + (sn[1] + y) * cell;
        ctx.fillStyle = light(drag.p.color, 0.2, 0.2 + pulse * 0.12);
        ctx.beginPath(); ctx.roundRect(gx + cell * 0.03, gy + cell * 0.03, cell * 0.94, cell * 0.94, cell * 0.28); ctx.fill();
        tile(gx, gy, cell, drag.p.color, 0.5);
        ctx.strokeStyle = dark(drag.p.color, 0.25, 0.55 + pulse * 0.3); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(gx + cell * 0.07, gy + cell * 0.07, cell * 0.86, cell * 0.86, cell * 0.24); ctx.stroke();
        if (seed[sn[1] + y][sn[0] + x]) { const [cx, cy] = cellXY(sn[0] + x, sn[1] + y); seedGlyph(ctx, cx, cy + cell * 0.02, cell * 0.22, now, 1, true); }
      });
      if (hl) { // 지워질 줄 테두리 빛
        ctx.strokeStyle = `rgba(255,170,40,${0.55 + pulse * 0.4})`; ctx.lineWidth = 3;
        hl.rows.forEach((r) => { ctx.beginPath(); ctx.roundRect(x0 + 1, y0 + r * cell + 1, SW - 2, cell - 2, cell * 0.28); ctx.stroke(); });
        hl.cols.forEach((c) => { ctx.beginPath(); ctx.roundRect(x0 + c * cell + 1, y0 + 1, cell - 2, SH - 2, cell * 0.28); ctx.stroke(); });
      }
    }
    // 지워지는 칸: 차례로 부풀었다가 터짐
    clearing.forEach((q) => {
      const x = x0 + q.c * cell; const y = y0 + q.r * cell;
      if (q.t < 0) { tile(x, y, cell, q.color); shimmer(x, y, cell, now * 1.5, q.c + q.r); return; }
      let s; let a;
      if (q.t < 0.25) { s = cell * (1 + easeOutCubic(q.t / 0.25) * 0.22); a = 1; } else { const k = (q.t - 0.25) / 0.75; s = cell * 1.22 * (1 - easeOutCubic(k)); a = 1 - k; }
      tile(x + (cell - s) / 2, y + (cell - s) / 2, s, q.color, a);
      const wa = q.t < 0.3 ? 1 - q.t / 0.3 : 0;
      if (wa > 0 && s > 2) { ctx.globalAlpha = wa * 0.9; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x + (cell - s) / 2 + s * 0.06, y + (cell - s) / 2 + s * 0.06, s * 0.88, s * 0.8, s * 0.26); ctx.fill(); ctx.globalAlpha = 1; }
    });
    // 줄 번쩍 + 빛 훑기(밝은 바탕이라 따뜻한 금빛 + 흰빛)
    lineFlash.forEach((l) => {
      ctx.fillStyle = `rgba(255,236,150,${l.a * 0.55})`;
      if (l.row) ctx.fillRect(x0, y0 + l.i * cell, SW, cell); else ctx.fillRect(x0 + l.i * cell, y0, cell, SH);
    });
    sweeps.forEach((s) => {
      const k = easeOutCubic(s.t); const a = 1 - s.t;
      ctx.save();
      if (s.row) { ctx.beginPath(); ctx.rect(x0, y0 + s.i * cell, SW, cell); } else { ctx.beginPath(); ctx.rect(x0 + s.i * cell, y0, cell, SH); }
      ctx.clip();
      for (const dir of [-1, 1]) {
        const p = (s.from + 0.5) * cell + dir * k * (s.row ? SW : SH);
        const g = s.row ? ctx.createLinearGradient(x0 + p - cell * 1.5, 0, x0 + p + cell * 1.5, 0) : ctx.createLinearGradient(0, y0 + p - cell * 1.5, 0, y0 + p + cell * 1.5);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${0.9 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        if (s.row) ctx.fillRect(x0 + p - cell * 1.5, y0 + s.i * cell, cell * 3, cell); else ctx.fillRect(x0 + s.i * cell, y0 + p - cell * 1.5, cell, cell * 3);
      }
      ctx.restore();
    });
    // 피어나는 꽃(씨앗 칸에서 자라서 위쪽 꽃밭으로 날아간다)
    blooms.forEach((b) => {
      if (b.t < 0) return;
      const [cx, cy] = cellXY(b.c, b.r);
      if (b.t < 0.65) {
        const k = easeOutBack(clamp01(b.t / 0.4)); const bob = Math.sin(b.t * 14) * cell * 0.02;
        ctx.strokeStyle = '#4aa84f'; ctx.lineWidth = Math.max(2, cell * 0.07); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, cy + cell * 0.38); ctx.lineTo(cx, cy + cell * 0.38 - cell * 0.5 * k); ctx.stroke();
        leafPair(ctx, cx, cy + cell * 0.2, cell * 0.2 * k);
        flower(ctx, cx, cy - cell * 0.12 + bob, cell * 0.42 * k, b.color, b.t * 1.5);
      } else {
        const u = easeInOut(clamp01((b.t - 0.65) / 0.65));
        const [tx, ty] = b.slot >= 0 ? slotXY(b.slot) : [geo.strip.chip.x + geo.strip.chip.w / 2, geo.strip.chip.y + geo.strip.chip.h / 2];
        const x = cx + (tx - cx) * u; const y = cy + (ty - cy) * u - Math.sin(u * Math.PI) * cell * 1.3;
        flower(ctx, x, y - cell * 0.12 * (1 - u), (cell * 0.42 + (geo.strip.sd * 0.5 - cell * 0.42) * u), b.color, b.t * 3);
      }
    });
    if (gray) { ctx.fillStyle = `rgba(255,248,230,${0.4 * gray})`; ctx.beginPath(); ctx.roundRect(x0 - 4, y0 - 4, SW + 8, SH + 8, 15); ctx.fill(); }
  }
  ctx.restore();
  drawGoal();
  // 조각 칸
  blit(trayCan, 0, geo.trayY - 14, W, geo.trayH + 30);
  drawHold(now);
  if (tray) tray.forEach((p, i) => {
    const sl = slots[i]; if (!p || !sl || (drag && drag.i === i) || sl.lift > 0.02) return;
    const ok = !alive || fitsAnywhere(p.s);
    const colr = gray || !ok ? GRAY : p.color;
    p.s.forEach(([x, y]) => tile(sl.x + x * sl.s, sl.y + y * sl.s, sl.s, colr, ok ? 1 : 0.6));
  });
  // 마스코트(화분 틀 왼쪽 위에 서 있음)
  const ms = cell * 1.2; const base = y0 - 10;
  const mood = board && !alive ? 'sad' : mascot.cheer > 0 ? 'happy' : mascot.nerv > 0.5 ? 'worried' : board ? 'idle' : 'hello';
  ctx.save(); ctx.translate(8 + ms * 0.46, base - ms * 0.38);
  drawSprout(ctx, ms, mood, now, { look: mascot.look, hop: Math.max(0, mascot.hop.p) * 0.04 });
  ctx.restore();
  // 들어 올린 조각(돌아가는 중 포함): 그림자 + 1.05배
  if (tray) tray.forEach((p, i) => {
    const sl = slots[i]; if (!p || !sl) return;
    const dragging = drag && drag.i === i;
    if (!dragging && sl.lift <= 0.02) return;
    const lf = sl.lift;
    ctx.fillStyle = `rgba(120,70,20,${0.3 * lf})`;
    p.s.forEach(([x, y]) => { ctx.beginPath(); ctx.roundRect(sl.x + x * sl.s + sl.s * 0.04 + 8 * lf, sl.y + y * sl.s + sl.s * 0.1 + 16 * lf, sl.s * 0.92, sl.s * 0.9, sl.s * 0.3); ctx.fill(); });
    p.s.forEach(([x, y]) => tile(sl.x + x * sl.s, sl.y + y * sl.s, sl.s, p.color));
  });
  // 파티클
  parts.forEach((p) => {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life)); ctx.fillStyle = p.color;
    if (p.kind === 'star') starP(ctx, p.x, p.y, p.size * 1.6);
    else if (p.kind === 'sq') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); const z = p.size * (0.5 + p.life * 0.5); ctx.fillRect(-z / 2, -z / 2, z, z); ctx.restore(); }
    else if (p.kind === 'petal') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.7, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); }
  });
  ctx.globalAlpha = 1;
  floats.forEach((f) => {
    if (f.t < 0) return;
    const y = f.y - easeOutCubic(f.t) * cell * 1.2;
    ctx.globalAlpha = f.t < 0.7 ? 1 : (1 - f.t) / 0.3;
    const z = cell * 0.62 * (1 + (1 - Math.min(1, f.t * 5)) * 0.35);
    ctx.font = `900 ${z}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(140,80,20,.9)'; ctx.strokeText(f.txt, f.x, y);
    ctx.fillStyle = '#ffffff'; ctx.fillText(f.txt, f.x, y);
  });
  ctx.globalAlpha = 1;
  if (badge) drawBadge(badge, cell);
  if (tut.on && tut.hand && tut.hand.a > 0.01) drawHand(ctx, tut.hand.x, tut.hand.y, cell * 1.0 / 58 * 1.15, tut.hand.a, tut.hand.press);
}

function drawHold(now) {
  const h = geo.hold; const near = drag && !drag.demo && inHold();
  const k = 1 + Math.max(-0.3, holdPop.p) * 0.1;
  ctx.save(); ctx.translate(h.x + h.w / 2, h.y + h.h / 2); ctx.scale(k, k);
  ctx.fillStyle = near ? 'rgba(255,240,170,.95)' : 'rgba(255,255,255,.72)'; rr(ctx, -h.w / 2, -h.h / 2, h.w, h.h, h.w * 0.22); ctx.fill();
  ctx.strokeStyle = near ? '#ffb020' : '#e6c98a'; ctx.lineWidth = near ? 3 : 2; ctx.setLineDash(tray && tray[3] ? [] : [4, 4]); rr(ctx, -h.w / 2 + 1, -h.h / 2 + 1, h.w - 2, h.h - 2, h.w * 0.22); ctx.stroke(); ctx.setLineDash([]);
  if (!(tray && tray[3]) && !(drag && drag.i === 3)) { // 빈 상자: 위로 들어가는 화살표
    ctx.strokeStyle = 'rgba(170,120,60,.55)'; ctx.lineWidth = Math.max(2, h.w * 0.06); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const a = h.w * 0.17; const bob = Math.sin(now * 3) * 1.5;
    ctx.beginPath(); ctx.moveTo(0, -a * 0.9 + bob); ctx.lineTo(0, a * 0.7 + bob); ctx.moveTo(-a * 0.7, a * 0.0 + bob); ctx.lineTo(0, a * 0.8 + bob); ctx.lineTo(a * 0.7, a * 0.0 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-a * 1.1, a * 1.25); ctx.lineTo(a * 1.1, a * 1.25); ctx.stroke();
  }
  ctx.restore();
}
function drawGoal() {
  const g = geo.goalR; if (g.w < 50) return;
  const k = 1 + Math.max(-0.3, goal.pop.p) * 0.12; const f = clamp01(goal.n / goal.need);
  ctx.save(); ctx.translate(g.x + g.w / 2, g.y + g.h / 2); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(255,255,255,.82)'; rr(ctx, -g.w / 2, -g.h / 2, g.w, g.h, g.h / 2); ctx.fill();
  if (f > 0) { ctx.save(); rr(ctx, -g.w / 2, -g.h / 2, g.w, g.h, g.h / 2); ctx.clip(); ctx.fillStyle = 'rgba(255,201,60,.55)'; ctx.fillRect(-g.w / 2, -g.h / 2, g.w * f, g.h); ctx.restore(); }
  ctx.strokeStyle = '#f0d9a6'; ctx.lineWidth = 2; rr(ctx, -g.w / 2 + 1, -g.h / 2 + 1, g.w - 2, g.h - 2, g.h / 2); ctx.stroke();
  ctx.fillStyle = '#c47a00'; starP(ctx, -g.w / 2 + g.h * 0.55, 0, g.h * 0.3);
  ctx.fillStyle = '#6b3d0a'; ctx.font = `900 ${g.h * 0.5}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${ui.t('goal')} ${goal.n}/${goal.need}`, g.h * 0.35, g.h * 0.04);
  ctx.restore();
}

function shimmer(x, y, s, now, k) {
  const a = 0.2 + 0.18 * Math.sin(now * 10 - k * 0.7);
  ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.roundRect(x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.8, s * 0.26); ctx.fill();
  ctx.globalAlpha = 1;
}

function drawBadge(b, cell) {
  const s = Math.max(0, b.s.p); const Rr = cell * 0.95 * s;
  if (Rr < 1) return;
  const fade = b.t > 0.9 ? Math.max(0, 1 - (b.t - 0.9) / 0.3) : 1;
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(b.x, b.y - b.t * cell * 0.4); ctx.rotate(Math.sin(b.t * 8) * 0.06 - 0.06);
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * TAU + b.t * 1.5;
    ctx.fillStyle = 'rgba(255,200,70,.2)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.12) * Rr * 1.9, Math.sin(a - 0.12) * Rr * 1.9); ctx.lineTo(Math.cos(a + 0.12) * Rr * 1.9, Math.sin(a + 0.12) * Rr * 1.9); ctx.closePath(); ctx.fill();
  }
  const w = Rr * 2.1; const h = Rr * 1.05;
  ctx.fillStyle = 'rgba(140,80,20,.3)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 + 4, w, h, h / 2); ctx.fill();
  const gg = ctx.createLinearGradient(0, -h / 2, 0, h / 2); gg.addColorStop(0, '#fff1a8'); gg.addColorStop(0.5, '#ffd166'); gg.addColorStop(1, '#ff9f1c');
  ctx.fillStyle = gg; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.roundRect(-w / 2 + h * 0.2, -h / 2 + h * 0.1, w - h * 0.4, h * 0.3, h * 0.15); ctx.fill();
  ctx.fillStyle = '#7a3e00'; starP(ctx, -w * 0.26, 0, h * 0.32);
  ctx.font = `900 ${h * 0.68}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`×${b.n}`, w * 0.1, h * 0.04);
  ctx.restore();
}

function pt(e) { const r = ui.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

ui = mountShell({
  id: 'blockfill', name: 'Rowburst', color: '#3b8560', accent: '#ffc93c', strings: STR,
  demo: 'drag',
  music: { bpm: 108, key: 'A', scale: 'pentatonic', mood: 'bright' }, events: ['clear', 'combo'],
  drawMascot(g, s, mood, t) { g.save(); g.translate(0, -s * 0.1); drawSprout(g, s, mood, t); g.restore(); },
  drawCardArt(g, CW) {
    const s = 100; const x0 = (CW - s * C) / 2;
    const put = (cells, y0, alpha) => cells.forEach(([c, r, k]) => { g.globalAlpha = alpha; paintTile(g, x0 + c * s, y0 + r * s, s, COLORS[k]); });
    put([[0, 0, 0], [1, 0, 0], [2, 0, 0], [5, 0, 1], [6, 0, 1], [6, 1, 1], [0, 1, 3]], 380, 0.55);
    put([[0, 0, 2], [1, 0, 2], [1, 1, 2], [3, 1, 4], [4, 1, 4], [5, 1, 4], [4, 0, 4], [6, 0, 5], [6, 1, 5], [5, 1, 6]], 1060, 0.55);
    g.globalAlpha = 1;
    [[110, 760, 46, 0], [960, 820, 56, 1], [210, 1010, 40, 4], [880, 1000, 44, 2]].forEach(([x, y, r, k]) => flower(g, x, y, r, PETALS[k]));
    g.save(); g.translate(CW / 2, 400); drawSprout(g, 190, 'happy', 0.2); g.restore();
  },
  onStart() { resize(); reset(); },
});
resize();
window.addEventListener('resize', () => { if (ui) resize(); });
ui.canvas.style.touchAction = 'none';
// 자동 시험용(tools/smoke.mjs): 지금 놓을 수 있는 자리 하나를 손가락 좌표(무대 안 픽셀)로 알려 준다
if (/^(localhost|127.0.0.1)$/.test(location.hostname) || new URLSearchParams(location.search).has("notrack")) window.__mgMove = () => {
  if (!alive || !tray || !geo) return null;
  const all = [];
  tray.forEach((p, i) => {
    if (!p || !slots[i]) return; // 들어오는 중(slide)이어도 누르면 바로 잡히므로 막지 않는다
    const [w, h] = dims(p.s);
    for (let r = 0; r + h <= R; r += 1) for (let c = 0; c + w <= C; c += 1) if (fitsAt(p.s, c, r)) all.push({ i, c, r, w, h, n: p.s.length });
  });
  if (!all.length) return null;
  // 한 판이 늘 끝나도록: 줄이 지워지지 않는 자리와 큰 조각을 먼저 고른다(많이 채울수록 빨리 끝남)
  const clears = (m) => {
    const tmp = board.map((row) => row.map(Boolean)); tray[m.i].s.forEach(([x, y]) => { tmp[m.r + y][m.c + x] = true; });
    return tmp.some((row) => row.every(Boolean)) || tmp[0].some((_, q) => tmp.every((row) => row[q]));
  };
  const quiet = all.filter((m) => !clears(m)); const pool = quiet.length ? quiet : all;
  const top = Math.max(...pool.map((m) => m.n)); const big = pool.filter((m) => m.n >= top - 1);
  const m = big[Math.floor(Math.random() * big.length)];
  // 같은 판이 여러 번 연달아 안 바뀌면(손가락 입력이 막힌 경우) 훅이 직접 놓아 판이 멈추지 않게 한다
  const sig = `${score}|${tray.map((p) => (p ? p.s.length : 0)).join('')}|${board.flat().filter(Boolean).length}`;
  stuck.n = stuck.sig === sig ? stuck.n + 1 : 0; stuck.sig = sig;
  if (stuck.n >= 4) { stuck.n = 0; drag = null; place(m.i, m.c, m.r); return null; }
  const sx = m.i === 3 ? geo.hold.x + geo.hold.w / 2 : 12 + geo.pieceW * (m.i * 2 + 1) / 2; const sy = m.i === 3 ? geo.hold.y + geo.hold.h / 2 : geo.trayY + geo.trayH / 2;
  return { sx, sy, x: geo.x0 + (m.c + m.w / 2) * geo.cell, y: geo.y0 + m.r * geo.cell + geo.cell * 1.5 + m.h * geo.cell };
};
ui.canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (!alive || !tray || !geo) return;
  const [x, y] = pt(e);
  const hd = geo.hold; let i;
  if (tray[3] && x > hd.x - 6 && x < hd.x + hd.w + 6 && y > hd.y - 6 && y < hd.y + hd.h + 6) i = 3;
  else {
    if (y < geo.trayY - geo.cell * 0.5) return;
    if (x > 12 + geo.pieceW * 3) return;
    i = Math.max(0, Math.min(2, Math.floor((x - 12) / geo.pieceW)));
  }
  if (!tray[i]) return;
  drag = { i, p: tray[i], x, y, id: e.pointerId };
  if (slots[i]) slots[i].slide = null;
  try { ui.canvas.setPointerCapture(e.pointerId); } catch { /* */ }
  sound.beep(420, 0.03, 'sine', 0.05); buzz(5);
}, { passive: false });
ui.canvas.addEventListener('pointermove', (e) => {
  if (!drag || drag.demo || e.pointerId !== drag.id) return;
  e.preventDefault(); [drag.x, drag.y] = pt(e);
}, { passive: false });
ui.canvas.addEventListener('pointerup', (e) => {
  if (!drag || drag.demo || e.pointerId !== drag.id) return;
  [drag.x, drag.y] = pt(e);
  const toHold = alive && inHold(); const sn = alive && !toHold ? snap() : null; const { i } = drag;
  drag = null;
  if (toHold) stash(i);
  else if (sn) place(i, sn[0], sn[1]);
  else sound.beep(160, 0.05, 'square', 0.04);
});
ui.canvas.addEventListener('pointercancel', (e) => { if (drag && !drag.demo && e.pointerId === drag.id) drag = null; });
requestAnimationFrame(frame);
