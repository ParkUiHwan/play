import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '떨어뜨려 합치는 숫자 퍼즐', how: '조약돌을 떨어뜨려 같은 숫자끼리 합쳐 보세요! 칸이 꽉 차면 끝나요.', next: '다음', undo: '되돌리기', codex: '도감', newNum: '새 숫자 {n}!' },
  en: { subtitle: 'Drop, merge, grow', how: 'Drop pebbles. Same numbers merge! Fill the board and it is over.', next: 'Next', undo: 'Undo', codex: 'Biggest', newNum: 'New number {n}!' },
  zh: { subtitle: '丢下去，合起来', how: '丢下石子，相同数字合并！格子满了就结束。', next: '下一个', undo: '撤销', codex: '图鉴', newNum: '新数字 {n}！' },
};

const COLS = 5; const ROWS = 7;
const TAU = Math.PI * 2;
const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
const FONT = 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Apple SD Gothic Neo", sans-serif';

let ui; let ctx; let W; let H; let DPR = 1;
let grid; let ent; let queue; let score; let busy; let alive; let geo; let combo;

// 단계 색: 연보라 → 하늘 → 민트 → 노랑 → 분홍 … 맨 위(2048 이상)는 금색
const TIER = ['#cdb9ff', '#8fd2ff', '#8ef0c6', '#ffe27a', '#ff9fca', '#ffbb8c', '#ff9393', '#66e2d6', '#ab8fff', '#74aaff'];
const GOLD = '#ffd24a';
const tierOf = (v) => Math.round(Math.log2(v)) - 1;
const isGold = (v) => tierOf(v) >= TIER.length;
const col = (v) => (isGold(v) ? GOLD : TIER[Math.max(0, tierOf(v))]);
const label = (v) => (v >= 1e6 ? `${Math.round(v / 1e5) / 10}M` : v >= 1e4 ? `${Math.round(v / 100) / 10}K` : String(v));

// ---------- 색·움직임 도우미 ----------
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (h, t, a, al = 1) => { const c = rgb(h); return `rgba(${c.map((x, i) => Math.round(x + (t[i] - x) * a)).join(',')},${al})`; };
const light = (h, a, al) => mix(h, [255, 255, 255], a, al);
const dark = (h, a, al) => mix(h, [36, 18, 66], a, al);
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const follow = (cur, to, k, dt) => cur + (to - cur) * (1 - Math.exp(-k * dt));
function spring(o, k, d, dt, target = 0) {
  const a = k * (target - o.p) - d * o.v; o.v += a * dt; o.p += o.v * dt;
}

// ---------- 효과 상태 ----------
let parts = []; let rings = []; let floats = []; let pulls = []; let timers = [];
let badge = null; let shakeA = 0; let flashA = 0; let overT = 0;
let aim = 2; let aimX = 2;
// 판마다 되돌리기 1번(무료), 다음 조각 2개 미리보기, 만든 가장 큰 숫자 도감
let undoLeft = 1; let snap = null; let undoBtn = null; let undoFx = 0; let codexPop = null;
const MAXKEY = 'mg.merglet.max';
let recMax = 0;
try { recMax = Number(JSON.parse(localStorage.getItem(MAXKEY))) || 0; } catch { recMax = 0; }
const holder = { p: 1, v: 0 };
const nextPop = { p: 1, v: 0 };
const colWarn = Array(COLS).fill(0);
const mascot = { happy: 0, sprout: { p: 0, v: 0 }, hop: { p: 0, v: 0 }, look: 0, worried: 0 };
const spr = new Map();
let bgCan = null; let trayCan = null; let layerA = null; let layerB = null;

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  const cell = Math.min((W - 36) / COLS, (H - 24) / (ROWS + 2.65));
  const bw = cell * COLS; const bh = cell * ROWS;
  const x0 = (W - bw) / 2; const y0 = H - 18 - bh;
  const holdY = y0 - cell * 0.66;
  const topY = holdY - cell * 0.52;
  geo = { cell, x0, y0, bw, bh, holdY, topY };
  spr.clear();
  buildBg(); buildTray(); buildLayers();
}

function off(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * DPR)); c.height = Math.max(1, Math.ceil(h * DPR));
  const g = c.getContext('2d'); g.scale(DPR, DPR);
  return [c, g];
}
function blit(c, x, y, w, h) {
  const X = Math.max(0, x); const Y = Math.max(0, y); const R = Math.min(W, x + w); const B = Math.min(H, y + h);
  if (R <= X || B <= Y) return;
  ctx.drawImage(c, X * DPR, Y * DPR, (R - X) * DPR, (B - Y) * DPR, X, Y, R - X, B - Y);
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

function buildBg() {
  const [c, g] = off(W, H);
  const lg = g.createLinearGradient(0, 0, 0, H);
  lg.addColorStop(0, '#3a2a5c'); lg.addColorStop(0.45, '#251a3d'); lg.addColorStop(1, '#150e24');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  const { y0, bh } = geo;
  const rg = g.createRadialGradient(W / 2, y0 + bh * 0.45, 10, W / 2, y0 + bh * 0.45, Math.max(W, bh) * 0.8);
  rg.addColorStop(0, 'rgba(150,110,255,.22)'); rg.addColorStop(1, 'rgba(150,110,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  const tg = g.createRadialGradient(W * 0.2, 0, 4, W * 0.2, 0, W * 0.9);
  tg.addColorStop(0, 'rgba(142,240,198,.10)'); tg.addColorStop(1, 'rgba(142,240,198,0)');
  g.fillStyle = tg; g.fillRect(0, 0, W, H);
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,0,15,.45)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  bgCan = c;
}

// 느리게 떠오르는 배경 무늬 두 겹(작은 거품, 큰 고리)
function buildLayers() {
  const mk = (T, n, big, seed) => {
    const [c, g] = off(T, T);
    let s = seed; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < n; i += 1) {
      const x = rnd() * T; const y = rnd() * T; const r = big ? 6 + rnd() * 14 : 1 + rnd() * 2.4; const a = rnd();
      for (const [dx, dy] of [[0, 0], [T, 0], [-T, 0], [0, T], [0, -T]]) {
        if (big) {
          g.strokeStyle = `rgba(205,185,255,${0.05 + a * 0.05})`; g.lineWidth = 1.5;
          g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.stroke();
        } else {
          g.fillStyle = `rgba(230,220,255,${0.12 + a * 0.25})`;
          g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill();
        }
      }
    }
    return { c, T };
  };
  layerA = mk(180, 16, false, 7);
  layerB = mk(300, 7, true, 31);
}
function drawLayer(L, ox, oy) {
  const { c, T } = L;
  const sx = ((ox % T) + T) % T - T; const sy = ((oy % T) + T) % T - T;
  for (let y = sy; y < H; y += T) for (let x = sx; x < W; x += T) ctx.drawImage(c, x, y, T, T);
}

// 깎아 만든 보라색 쟁반
function buildTray() {
  const [c, g] = off(W, H);
  const { cell, x0, y0, bw, bh } = geo;
  const R = cell * 0.32;
  g.save();
  g.shadowColor = 'rgba(8,0,20,.55)'; g.shadowBlur = 26; g.shadowOffsetY = 12;
  const og = g.createLinearGradient(0, y0 - 14, 0, y0 + bh + 14);
  og.addColorStop(0, '#6a4f9c'); og.addColorStop(0.5, '#4a3675'); og.addColorStop(1, '#30214f');
  g.fillStyle = og; rr(g, x0 - 13, y0 - 13, bw + 26, bh + 26, R + 10); g.fill();
  g.restore();
  g.save(); rr(g, x0 - 13, y0 - 13, bw + 26, bh + 26, R + 10); g.clip();
  const hl = g.createLinearGradient(0, y0 - 13, 0, y0 + 10);
  hl.addColorStop(0, 'rgba(255,255,255,.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.strokeStyle = hl; g.lineWidth = 3; rr(g, x0 - 11.5, y0 - 11.5, bw + 23, bh + 23, R + 9); g.stroke();
  g.restore();
  const wg = g.createLinearGradient(0, y0, 0, y0 + bh);
  wg.addColorStop(0, '#1b1230'); wg.addColorStop(1, '#2a1d47');
  g.fillStyle = wg; rr(g, x0 - 3, y0 - 3, bw + 6, bh + 6, R); g.fill();
  g.save(); rr(g, x0 - 3, y0 - 3, bw + 6, bh + 6, R); g.clip();
  for (let i = 0; i < COLS; i += 1) {
    const cg = g.createLinearGradient(x0 + i * cell, 0, x0 + (i + 1) * cell, 0);
    cg.addColorStop(0, 'rgba(255,255,255,0)'); cg.addColorStop(0.5, `rgba(190,160,255,${i % 2 ? 0.035 : 0.06})`); cg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = cg; g.fillRect(x0 + i * cell, y0 - 3, cell, bh + 6);
    if (i) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x0 + i * cell - 0.5, y0, 1, bh); g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(x0 + i * cell + 0.5, y0, 1, bh); }
  }
  for (let i = 0; i < COLS; i += 1) for (let j = 0; j < ROWS; j += 1) {
    g.fillStyle = 'rgba(0,0,0,.16)';
    g.beginPath(); g.ellipse(x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell + 1, cell * 0.36, cell * 0.33, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(200,175,255,.035)';
    g.beginPath(); g.ellipse(x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell + 2.5, cell * 0.34, cell * 0.3, 0, 0, TAU); g.fill();
  }
  g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 18; g.shadowOffsetY = 7;
  g.beginPath(); g.rect(x0 - 60, y0 - 60, bw + 120, bh + 120); g.roundRect(x0 - 3, y0 - 3, bw + 6, bh + 6, R);
  g.fillStyle = '#000'; g.fill('evenodd');
  g.restore();
  g.strokeStyle = 'rgba(190,160,255,.18)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(x0 + R, y0 + bh + 3.5); g.lineTo(x0 + bw - R, y0 + bh + 3.5); g.stroke();
  trayCan = c;
}

// ---------- 조약돌 ----------
function paintPebble(g, cx, cy, cell, v, num = true) {
  const rx = cell * 0.44; const ry = cell * 0.41; const base = col(v); const gold = isGold(v);
  g.fillStyle = 'rgba(10,2,25,.32)';
  g.beginPath(); g.ellipse(cx, cy + ry * 0.86, rx * 0.84, ry * 0.26, 0, 0, TAU); g.fill();
  const bg = g.createRadialGradient(cx - rx * 0.35, cy - ry * 0.5, rx * 0.08, cx, cy + ry * 0.1, rx * 1.15);
  bg.addColorStop(0, light(base, gold ? 0.6 : 0.5)); bg.addColorStop(0.5, base); bg.addColorStop(1, gold ? '#c27a12' : dark(base, 0.38));
  g.fillStyle = bg; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip();
  g.fillStyle = 'rgba(40,16,80,.16)';
  g.beginPath(); g.ellipse(cx, cy + ry * 0.7, rx * 1.2, ry * 0.62, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = cell * 0.022;
  g.beginPath(); g.ellipse(cx, cy + ry * 0.02, rx * 0.84, ry * 0.84, 0, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke();
  g.restore();
  const hg = g.createLinearGradient(0, cy - ry * 0.92, 0, cy - ry * 0.12);
  hg.addColorStop(0, 'rgba(255,255,255,.85)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hg; g.beginPath(); g.ellipse(cx - rx * 0.1, cy - ry * 0.5, rx * 0.6, ry * 0.33, -0.12, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)';
  g.beginPath(); g.ellipse(cx - rx * 0.5, cy - ry * 0.36, rx * 0.075, ry * 0.055, -0.7, 0, TAU); g.fill();
  g.strokeStyle = gold ? 'rgba(120,60,0,.45)' : dark(base, 0.6, 0.45); g.lineWidth = Math.max(1, cell * 0.018);
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke();
  if (gold) {
    g.fillStyle = 'rgba(255,255,240,.95)';
    star(g, cx + rx * 0.55, cy - ry * 0.55, cell * 0.09); star(g, cx - rx * 0.62, cy + ry * 0.35, cell * 0.05);
  }
  if (!num) return;
  const L = label(v); const fs = cell * (L.length > 3 ? 0.27 : L.length > 2 ? 0.31 : 0.37);
  g.font = `900 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(L, cx, cy + fs * 0.08 + Math.max(1, cell * 0.02));
  g.fillStyle = gold ? '#5a3300' : '#2a1744'; g.fillText(L, cx, cy + fs * 0.08);
}
function star(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU - Math.PI / 2; const rad = i % 2 ? r * 0.28 : r; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  g.closePath(); g.fill();
}
function pebbleSprite(v) {
  let s = spr.get(v);
  if (!s) {
    const S = geo.cell * 1.3; const [c, g] = off(S, S);
    paintPebble(g, S / 2, S / 2, geo.cell, v); s = { c, S }; spr.set(v, s);
  }
  return s;
}
// x, y: 가운데. sx, sy: 가로·세로 크기 배율(아래를 붙인 채 찌그러짐)
function pebble(x, y, v, sx = 1, sy = 1, alpha = 1) {
  if (sx <= 0.01 || sy <= 0.01) return;
  const { c, S } = pebbleSprite(v);
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(c, x - (S * sx) / 2, y - (S * sy) / 2 + (1 - sy) * geo.cell * 0.4, S * sx, S * sy);
  if (alpha < 1) ctx.globalAlpha = 1;
}

// ---------- 마스코트 「뽀글」: 연보라 조약돌 + 민트 새싹 ----------
function drawPuggle(g, s, mood, t, o = {}) {
  const sproutK = o.sprout ?? 1; const look = o.look || 0; const bounce = o.bounce || 0;
  const breath = Math.sin(t * 2.3) * 0.025;
  let hop = 0; let jx = 0; let tilt = 0;
  if (mood === 'hello') { hop = Math.abs(Math.sin(t * 3.2)) * s * 0.07; tilt = Math.sin(t * 3.2) * 0.06; }
  if (mood === 'happy') hop = Math.abs(Math.sin(t * 7.5)) * s * 0.13;
  if (mood === 'worried') { jx = Math.sin(t * 31) * s * 0.012; tilt = Math.sin(t * 2.1) * 0.05; }
  if (mood === 'sad') tilt = -0.08;
  hop += (o.hop || 0) * s;
  const cy = s * 0.1;
  const rx = s * 0.44 * (1 + breath); const ry = s * 0.36 * (1 - breath);
  g.fillStyle = `rgba(5,0,20,${0.28 - Math.min(0.15, hop / s)})`;
  g.beginPath(); g.ellipse(0, cy + ry * 0.98, Math.max(1, rx * (0.85 - hop / s)), ry * 0.2, 0, 0, TAU); g.fill();
  g.save(); g.translate(jx, -hop); g.rotate(tilt);
  // 새싹
  const sad = mood === 'sad';
  const sway = Math.sin(t * 2) * 0.12 + bounce * 0.5 + (sad ? 0.55 : 0);
  const stemL = s * 0.2 * sproutK;
  g.save(); g.translate(0, cy - ry * 0.92); g.rotate(sway * 0.5);
  g.strokeStyle = '#3fbf8a'; g.lineWidth = Math.max(1.5, s * 0.045); g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.03, -stemL * 0.5, 0, -stemL); g.stroke();
  g.translate(0, -stemL);
  const leaf = (dir) => {
    g.save(); g.rotate(dir * ((sad ? 1.7 : 0.95) + Math.sin(t * 2.6 + dir) * 0.08 - bounce * 0.4));
    const L = s * 0.17 * sproutK;
    const lg = g.createLinearGradient(0, 0, dir * L, -L * 0.3);
    lg.addColorStop(0, '#5fe0a8'); lg.addColorStop(1, '#a8ffd8');
    g.fillStyle = lg; g.beginPath(); g.ellipse(dir * L * 0.55, 0, L * 0.58, L * 0.3, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(30,120,80,.45)'; g.lineWidth = Math.max(1, s * 0.012);
    g.beginPath(); g.moveTo(dir * L * 0.1, 0); g.lineTo(dir * L * 0.95, 0); g.stroke();
    g.restore();
  };
  leaf(-1); leaf(1);
  g.restore();
  // 몸
  const bg = g.createRadialGradient(-rx * 0.35, cy - ry * 0.5, rx * 0.1, 0, cy + ry * 0.1, rx * 1.2);
  bg.addColorStop(0, '#f6f0ff'); bg.addColorStop(0.45, '#cbb6ff'); bg.addColorStop(1, '#8a6bd6');
  g.fillStyle = bg; g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.clip();
  g.fillStyle = 'rgba(70,30,140,.14)'; g.beginPath(); g.ellipse(0, cy + ry * 0.75, rx * 1.2, ry * 0.6, 0, 0, TAU); g.fill();
  g.restore();
  const hg = g.createLinearGradient(0, cy - ry, 0, cy - ry * 0.25);
  hg.addColorStop(0, 'rgba(255,255,255,.8)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hg; g.beginPath(); g.ellipse(-rx * 0.12, cy - ry * 0.55, rx * 0.55, ry * 0.3, -0.1, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(70,30,140,.35)'; g.lineWidth = Math.max(1, s * 0.016);
  g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.stroke();
  if (mood === 'hello') { // 손 흔들기
    g.save(); g.translate(rx * 0.96, cy - ry * 0.05); g.rotate(-0.9 + Math.sin(t * 9) * 0.45);
    g.fillStyle = '#c3acff'; g.strokeStyle = 'rgba(70,30,140,.35)'; g.lineWidth = Math.max(1, s * 0.014);
    g.beginPath(); g.ellipse(0, -s * 0.08, s * 0.045, s * 0.085, 0, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }
  // 얼굴
  const ex = s * 0.13; const ey = cy - s * 0.02; const lx = look * s * 0.04;
  const blink = (t % 3.4) < 0.12 ? 0.15 : 1;
  g.fillStyle = 'rgba(255,130,180,.45)';
  g.beginPath(); g.ellipse(-s * 0.24, cy + s * 0.07, s * 0.07, s * 0.04, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(s * 0.24, cy + s * 0.07, s * 0.07, s * 0.04, 0, 0, TAU); g.fill();
  g.fillStyle = '#2a1744'; g.strokeStyle = '#2a1744'; g.lineWidth = Math.max(1.5, s * 0.035); g.lineCap = 'round';
  if (mood === 'happy') {
    for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex + lx, ey + s * 0.02, s * 0.045, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  } else {
    for (const d of [-1, 1]) {
      g.beginPath(); g.ellipse(d * ex + lx, ey + (sad ? s * 0.02 : 0), s * 0.042, s * 0.05 * blink, 0, 0, TAU); g.fill();
      if (blink > 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + lx - s * 0.012, ey - s * 0.018, s * 0.013, 0, TAU); g.fill(); g.fillStyle = '#2a1744'; }
    }
    if (sad || mood === 'worried') { // 눈썹
      g.lineWidth = Math.max(1.2, s * 0.025);
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(d * ex - d * s * 0.05 + lx, ey - s * 0.085);
        g.lineTo(d * ex + d * s * 0.05 + lx, ey - s * (sad ? 0.06 : 0.125));
        g.stroke();
      }
      g.lineWidth = Math.max(1.5, s * 0.035);
    }
  }
  const my = cy + s * 0.1;
  if (mood === 'happy') {
    g.beginPath(); g.moveTo(-s * 0.07, my - s * 0.01); g.quadraticCurveTo(0, my + s * 0.13, s * 0.07, my - s * 0.01); g.closePath(); g.fill();
    g.fillStyle = '#ff7fae'; g.beginPath(); g.ellipse(0, my + s * 0.05, s * 0.032, s * 0.02, 0, 0, TAU); g.fill();
  } else if (sad) {
    g.beginPath(); g.arc(0, my + s * 0.06, s * 0.05, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
  } else if (mood === 'worried') {
    g.beginPath(); g.moveTo(-s * 0.05, my + s * 0.01);
    g.quadraticCurveTo(-s * 0.025, my - s * 0.02, 0, my + s * 0.01); g.quadraticCurveTo(s * 0.025, my + s * 0.04, s * 0.05, my + s * 0.01); g.stroke();
    const dy = ((t * 0.8) % 1) * s * 0.08; // 식은땀
    g.fillStyle = 'rgba(150,215,255,.9)';
    g.beginPath(); g.moveTo(rx * 0.78, cy - ry * 0.55 + dy); g.quadraticCurveTo(rx * 0.9, cy - ry * 0.25 + dy, rx * 0.78, cy - ry * 0.2 + dy); g.quadraticCurveTo(rx * 0.66, cy - ry * 0.25 + dy, rx * 0.78, cy - ry * 0.55 + dy); g.fill();
  } else {
    g.beginPath(); g.arc(0, my - s * 0.02, s * 0.05, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  }
  g.restore();
}

// ---------- 규칙(그대로) ----------
function maxOnBoard() { let m = 2; grid.forEach((c) => c.forEach((v) => { if (v > m) m = v; })); return m; }
function nextValue() {
  const top = Math.max(1, Math.min(6, Math.log2(maxOnBoard()) - 2));
  const r = Math.random();
  const p = Math.floor(Math.pow(r, 1.8) * top) + 1; // 낮은 수가 더 자주
  return 2 ** p;
}

function reset() {
  grid = Array.from({ length: COLS }, () => Array(ROWS).fill(0)); // grid[c][r], r=0 이 바닥
  ent = Array.from({ length: COLS }, () => Array(ROWS).fill(null));
  queue = [nextValue(), nextValue(), nextValue()]; score = 0; undoLeft = 1; snap = null; undoFx = 0; codexPop = null; busy = false; alive = true; combo = 0;
  parts = []; rings = []; floats = []; pulls = []; timers = []; badge = null; overT = 0; flashA = 0;
  holder.p = 0; holder.v = 0; nextPop.p = 0; nextPop.v = 0;
  mascot.happy = 0.6;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function lowest(c) { return grid[c].indexOf(0); }
const mkEnt = (v, x, y, c, r) => ({ v, shown: v, x, y, c, r, tw: null, sq: { p: 0, v: 0 }, ps: { p: 0, v: 0 }, fl: 0 });

async function dropAt(c) {
  if (!alive || busy) return;
  aim = c;
  const r = lowest(c);
  if (r < 0) {
    if (!RM) shakeA = Math.max(shakeA, 7);
    colWarn[c] = 1; buzz(30); sound.beep(140, 0.08, 'square', 0.06); return;
  }
  busy = true;
  snap = { g: grid.map((cc) => cc.slice()), q: queue.slice(), s: score };
  const v = queue.shift(); queue.push(nextValue());
  const e = mkEnt(v, aimX, ROWS + 0.16, c, r);
  const dur = 0.1 + Math.sqrt(e.y - r) * 0.07;
  e.tw = { x0: aimX, y0: e.y, x1: c, y1: r, t: 0, dur, kind: 'drop' };
  grid[c][r] = v; ent[c][r] = e;
  aimX = c; holder.p = 0; holder.v = 0; nextPop.p = 0.3; nextPop.v = 0;
  sound.beep(300, 0.05, 'sine', 0.08);
  await wait(dur * 1000 + 20);
  combo = 0; ui.fever(false);
  await resolve(c, r);
  busy = false;
  if (grid.every((cc) => cc[ROWS - 1] !== 0)) {
    alive = false; sound.beep(150, 0.35, 'sawtooth', 0.1); buzz(70); ui.feel('fail', { sound: false });
    if (!RM) shakeA = 9;
    setTimeout(() => ui.over(score), 500);
  }
}

const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
async function resolve(c0, r0) {
  let focus = [[c0, r0]];
  for (let guard = 0; guard < 60 && focus.length; guard += 1) {
    let merged = null;
    for (const [c, r] of focus) {
      const v = grid[c][r]; if (!v) continue;
      const same = NB.map(([dc, dr]) => [c + dc, r + dr]).filter(([x, y]) => x >= 0 && x < COLS && y >= 0 && y < ROWS && grid[x][y] === v);
      if (same.length) { merged = { c, r, same, v }; break; }
    }
    if (!merged) {
      // 둘레 전체 다시 보기(떨어진 돌이 새로 닿았을 수 있음)
      const all = [];
      for (let c = 0; c < COLS; c += 1) for (let r = 0; r < ROWS; r += 1) if (grid[c][r]) all.push([c, r]);
      const hit = all.find(([c, r]) => NB.some(([dc, dr]) => { const x = c + dc; const y = r + dr; return x >= 0 && x < COLS && y >= 0 && y < ROWS && grid[x][y] === grid[c][r]; }));
      if (!hit) break;
      focus = [hit]; continue;
    }
    const { c, r, same, v } = merged;
    const tgt = ent[c][r];
    same.forEach(([x, y]) => {
      const g = ent[x][y]; grid[x][y] = 0; ent[x][y] = null;
      if (g) { g.tw = { x0: g.x, y0: g.y, x1: c, y1: r, t: 0, dur: 0.13, kind: 'pull' }; pulls.push(g); }
    });
    const nv = v * 2 ** same.length;
    grid[c][r] = nv; combo += 1;
    ui.event('merge'); ui.event('combo', combo); if (combo >= 3) ui.fever(true);
    score += nv; ui.setScore(score);
    noteRecord(nv);
    if (tgt) { tgt.v = nv; tgt.sq.p = -0.18; const k = combo; timers.push({ t: 0.13, fn: () => mergeFx(tgt, k) }); }
    sound.beep(360 + Math.min(combo, 10) * 70, 0.09, 'triangle'); buzz(10);
    await wait(150);
    // 떨어뜨리기
    const moved = [];
    for (let x = 0; x < COLS; x += 1) {
      const vals = []; const es = [];
      for (let y = 0; y < ROWS; y += 1) if (grid[x][y]) { vals.push(grid[x][y]); es.push(ent[x][y]); }
      const before = grid[x].slice();
      grid[x] = vals.concat(Array(ROWS - vals.length).fill(0));
      ent[x] = es.concat(Array(ROWS - es.length).fill(null));
      for (let y = 0; y < ROWS; y += 1) {
        if (grid[x][y] && grid[x][y] !== before[y]) moved.push([x, y]);
        const e = ent[x][y];
        if (e && e.r !== y) { const d = Math.abs(e.y - y); e.tw = { x0: e.x, y0: e.y, x1: x, y1: y, t: 0, dur: 0.08 + Math.sqrt(d) * 0.06, kind: 'drop' }; e.r = y; e.c = x; }
      }
    }
    const cr = grid[c].indexOf(nv) >= 0 ? [c, grid[c].lastIndexOf(nv)] : null;
    focus = (cr ? [cr] : []).concat(moved);
    await wait(60);
  }
}

function noteRecord(nv) {
  if (nv <= recMax) return;
  recMax = nv;
  try { localStorage.setItem(MAXKEY, JSON.stringify(nv)); } catch { /* 저장 못 해도 게임은 돈다 */ }
  if (nv >= 16) {
    codexPop = { v: nv, t: 0, s: { p: 0, v: 0 } };
    timers.push({ t: 0.2, fn: () => { ui.feel('big', { sound: false }); sound.beep(880, 0.14, 'triangle', 0.08); setTimeout(() => sound.beep(1175, 0.18, 'sine', 0.07), 90); } });
  }
}

function undo() {
  if (!alive || busy || !snap || undoLeft <= 0) return;
  undoLeft -= 1;
  grid = snap.g.map((cc) => cc.slice()); queue = snap.q.slice(); score = snap.s; snap = null; combo = 0;
  ent = grid.map((col2, c) => col2.map((v, r) => (v ? mkEnt(v, c, r, c, r) : null)));
  ent.forEach((col2) => col2.forEach((e) => { if (e) e.ps.p = -0.22; }));
  pulls = []; floats = []; badge = null;
  ui.setScore(score); ui.fever(false);
  holder.p = 0; holder.v = 0; nextPop.p = 0.3; nextPop.v = 0; undoFx = 1;
  ui.feel('tap', { sound: false }); sound.beep(520, 0.06, 'sine', 0.07); setTimeout(() => sound.beep(390, 0.08, 'sine', 0.06), 60);
}

// ---------- 효과 ----------
const cellXY = (c, r) => [geo.x0 + (c + 0.5) * geo.cell, geo.y0 + (ROWS - r - 0.5) * geo.cell];
function burst(x, y, color, n, speed = 1, kind = 'dot') {
  const cnt = RM ? Math.ceil(n * 0.3) : n;
  for (let i = 0; i < cnt && parts.length < 250; i += 1) {
    const a = Math.random() * TAU; const sp = (60 + Math.random() * 220) * speed;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 380, life: 1, dec: 1.4 + Math.random() * 1.2, size: 2 + Math.random() * 3.5, color, kind: Math.random() < 0.25 ? 'star' : kind });
  }
}
function mergeFx(e, k) {
  e.shown = e.v; e.ps.p = 0.32 + Math.min(k, 6) * 0.05; e.ps.v = 0; e.fl = 1;
  const [x, y] = cellXY(e.c, e.r); const color = col(e.v);
  rings.push({ x, y, r0: geo.cell * 0.3, r1: geo.cell * (1.05 + Math.min(k, 6) * 0.22), t: 0, dur: 0.42 + k * 0.03, color });
  if (k >= 3) rings.push({ x, y, r0: geo.cell * 0.2, r1: geo.cell * (1.7 + k * 0.2), t: -0.15, dur: 0.6, color: '#ffffff' });
  burst(x, y, color, 12 + Math.min(k, 8) * 4, 1 + k * 0.08);
  if (isGold(e.v)) burst(x, y, GOLD, 30, 1.6, 'star');
  if (!RM) shakeA = Math.max(shakeA, Math.min(12, 1.5 + k * 1.8));
  if (k >= 4) flashA = Math.min(0.3, 0.1 + k * 0.03);
  floats.push({ x, y: y - geo.cell * 0.3, txt: `+${label(e.v)}`, color, t: 0 });
  if (k >= 2) badge = { x: Math.max(geo.x0 + geo.cell * 0.6, Math.min(geo.x0 + geo.bw - geo.cell * 0.6, x)), y: Math.max(geo.y0 + geo.cell * 0.5, y - geo.cell * 0.8), n: k, t: 0, s: { p: 0, v: 0 } };
  if (k >= 4) ui.feel('clear', { sound: false, flash: false }); else if (k >= 2) ui.feel('combo', { sound: false }); else ui.feel('good', { sound: false });
  mascot.sprout.v += 7 + k * 3; mascot.hop.v += 1.2 + k * 0.3; mascot.happy = 0.8 + k * 0.15;
  sound.beep(760 + Math.min(k, 8) * 110, 0.07, 'sine', 0.06);
}

function updateEnt(e, dt) {
  if (e.tw) {
    const w = e.tw; w.t += dt / w.dur; const k = clamp01(w.t);
    if (w.kind === 'drop') {
      e.x = w.x0 + (w.x1 - w.x0) * easeOutCubic(Math.min(1, k * 1.6));
      e.y = w.y0 + (w.y1 - w.y0) * k * k;
      if (k >= 1) {
        const d = Math.abs(w.y0 - w.y1);
        e.sq.p = Math.min(0.55, 0.16 + d * 0.07); e.sq.v = 0; e.tw = null;
        if (d > 0.6) {
          const [x, y] = cellXY(w.x1, w.y1);
          for (let i = 0; i < (RM ? 1 : 5) && parts.length < 250; i += 1) parts.push({ x: x + (Math.random() - 0.5) * geo.cell * 0.6, y: y + geo.cell * 0.36, vx: (Math.random() - 0.5) * 120, vy: -20 - Math.random() * 50, g: 120, life: 0.7, dec: 2.2, size: 1.5 + Math.random() * 2, color: 'rgba(220,200,255,.8)', kind: 'dot' });
          sound.beep(200 + Math.random() * 30, 0.04, 'sine', 0.05);
        }
      }
    } else { // 끌려와 합쳐짐
      const q = k * k * k;
      e.x = w.x0 + (w.x1 - w.x0) * q; e.y = w.y0 + (w.y1 - w.y0) * q;
      if (k >= 1) e.dead = true;
    }
  }
  spring(e.sq, 420, 13, dt); spring(e.ps, 360, 11, dt);
  e.fl = Math.max(0, e.fl - dt * 4);
}

function drawEnt(e, alpha = 1) {
  const x = geo.x0 + (e.x + 0.5) * geo.cell; const y = geo.y0 + (ROWS - e.y - 0.5) * geo.cell;
  const sq = e.sq.p; const ps = e.ps.p;
  const shrink = e.tw && e.tw.kind === 'pull' ? 1 - clamp01(e.tw.t) * 0.35 : 1;
  const sx = (1 + sq * 0.24 + ps) * shrink; const sy = (1 - sq * 0.24 + ps) * shrink;
  pebble(x, y, e.shown, sx, sy, alpha);
  if (e.fl > 0) {
    ctx.globalAlpha = e.fl * 0.75; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(x, y + (1 - sy) * geo.cell * 0.4, geo.cell * 0.44 * sx, geo.cell * 0.41 * sy, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function danger() {
  if (!grid) return false;
  let full = 0; let high = 0;
  for (let c = 0; c < COLS; c += 1) { if (grid[c][ROWS - 1]) full += 1; if (grid[c][ROWS - 2]) high += 1; }
  return full >= 2 || high >= 4;
}

// ---------- 그리기 ----------
let last = 0;
function frame(ts) {
  let dt = (ts - last) / 1000; if (!last || dt < 0) dt = 1 / 60; dt = Math.min(dt, 0.05); last = ts;
  if (ctx && geo) { update(dt * (ui && ui.timeScale === 0 ? 0 : 1)); draw(ts / 1000); }
  requestAnimationFrame(frame);
}

function update(dt) {
  timers.forEach((tm) => { tm.t -= dt; if (tm.t <= 0 && !tm.done) { tm.done = true; tm.fn(); } });
  timers = timers.filter((tm) => !tm.done);
  aimX = follow(aimX, aim, 22, dt);
  spring(holder, 300, 14, dt, 1); spring(nextPop, 300, 14, dt, 1);
  if (grid) for (let c = 0; c < COLS; c += 1) for (let r = 0; r < ROWS; r += 1) if (ent[c][r]) updateEnt(ent[c][r], dt);
  pulls.forEach((e) => updateEnt(e, dt)); pulls = pulls.filter((e) => !e.dead);
  parts.forEach((p) => { p.vy += p.g * dt; p.vx *= Math.exp(-1.5 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.dec * dt; });
  parts = parts.filter((p) => p.life > 0);
  rings.forEach((r) => { r.t += dt / r.dur; }); rings = rings.filter((r) => r.t < 1);
  floats.forEach((f) => { f.t += dt / 0.8; }); floats = floats.filter((f) => f.t < 1);
  if (badge) { badge.t += dt; spring(badge.s, 260, 11, dt, 1); if (badge.t > 1.1) badge = null; }
  shakeA *= Math.exp(-9 * dt); if (shakeA < 0.05) shakeA = 0;
  flashA = Math.max(0, flashA - dt * 1.2);
  for (let c = 0; c < COLS; c += 1) colWarn[c] = Math.max(0, colWarn[c] - dt * 2.5);
  mascot.happy = Math.max(0, mascot.happy - dt);
  undoFx = Math.max(0, undoFx - dt * 2.2);
  if (codexPop) { codexPop.t += dt; spring(codexPop.s, 260, 12, dt, 1); if (codexPop.t > 2) codexPop = null; }
  spring(mascot.sprout, 200, 7, dt); spring(mascot.hop, 220, 10, dt);
  mascot.worried = follow(mascot.worried, alive && danger() ? 1 : 0, 4, dt);
  mascot.look = follow(mascot.look, (aimX - 2) / 2, 6, dt);
  if (grid && !alive) overT += dt;
}

function draw(now) {
  const { cell, x0, y0, bw, bh, holdY, topY } = geo;
  ctx.drawImage(bgCan, 0, 0, W, H);
  drawLayer(layerB, Math.sin(now * 0.07) * 30, -now * 7);
  drawLayer(layerA, Math.sin(now * 0.11) * 14, -now * 15);
  const sx = shakeA ? Math.sin(now * 61) * shakeA : 0; const sy = shakeA ? Math.cos(now * 47) * shakeA * 0.5 : 0;
  ctx.save(); ctx.translate(sx, sy);
  blit(trayCan, x0 - 50, y0 - 50, bw + 100, bh + 90);
  // 위험할 때 테두리가 산호빛으로 숨쉰다
  const wr = mascot.worried;
  if (wr > 0.02) {
    ctx.globalAlpha = wr * (0.35 + 0.25 * Math.sin(now * 6));
    ctx.strokeStyle = '#ff8f8f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x0 - 11, y0 - 11, bw + 22, bh + 22, cell * 0.32 + 9); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // 꽉 찬 줄 위쪽 경고
  if (grid) for (let c = 0; c < COLS; c += 1) {
    const full = grid[c][ROWS - 1] !== 0;
    const a = Math.max(colWarn[c], full && alive ? 0.25 + 0.15 * Math.sin(now * 5 + c) : 0);
    if (a > 0.01) {
      const gg = ctx.createLinearGradient(0, y0 - 3, 0, y0 + cell * 0.9);
      gg.addColorStop(0, `rgba(255,120,130,${a})`); gg.addColorStop(1, 'rgba(255,120,130,0)');
      ctx.fillStyle = gg; ctx.fillRect(x0 + c * cell + 2, y0 - 3, cell - 4, cell * 0.9);
    }
  }
  if (grid) {
    // 겨냥 빛줄기 + 놓일 자리
    const hv = queue[0]; const ax = x0 + (aimX + 0.5) * cell;
    const lr = lowest(Math.max(0, Math.min(COLS - 1, Math.round(aimX))));
    if (alive) {
      const endY = lr >= 0 ? y0 + (ROWS - lr - 0.5) * cell : y0 + cell * 0.4;
      const bc = lr >= 0 ? col(hv) : '#ff8f8f';
      const bgd = ctx.createLinearGradient(0, holdY, 0, endY);
      bgd.addColorStop(0, light(bc, 0.2, busy ? 0.08 : 0.22)); bgd.addColorStop(1, light(bc, 0.2, 0.02));
      ctx.fillStyle = bgd;
      for (const wq of [0.74, 0.52, 0.3]) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.roundRect(ax - cell * wq / 2, holdY, cell * wq, Math.max(0, endY - holdY), cell * wq / 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (lr >= 0 && !busy) {
        const gy = y0 + (ROWS - lr - 0.5) * cell;
        ctx.save(); ctx.globalAlpha = 0.5 + 0.2 * Math.sin(now * 5);
        ctx.setLineDash([5, 5]); ctx.lineDashOffset = -now * 16;
        ctx.strokeStyle = light(bc, 0.4); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(ax, gy, cell * 0.4, cell * 0.37, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }
    for (let c = 0; c < COLS; c += 1) for (let r = 0; r < ROWS; r += 1) if (ent[c][r]) drawEnt(ent[c][r]);
    pulls.forEach((e) => drawEnt(e, 1 - clamp01(e.tw ? e.tw.t : 1) * 0.3));
    rings.forEach((r) => {
      if (r.t < 0) return; const k = easeOutCubic(r.t);
      ctx.globalAlpha = (1 - r.t) * 0.85; ctx.strokeStyle = r.color; ctx.lineWidth = Math.max(1, cell * 0.12 * (1 - r.t));
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * k, 0, TAU); ctx.stroke();
    });
    ctx.globalAlpha = 1;
    if (alive) { // 들고 있는 돌
      const bob = Math.sin(now * 2.6) * 2;
      const hs = Math.max(0, holder.p);
      pebble(ax, holdY + bob, hv, hs, hs);
    }
  }
  ctx.restore();
  // 파티클(빛나게)
  ctx.globalCompositeOperation = 'lighter';
  parts.forEach((p) => {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life)); ctx.fillStyle = p.color;
    if (p.kind === 'star') star(ctx, p.x, p.y, p.size * 1.8);
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.5 + p.life * 0.5), 0, TAU); ctx.fill(); }
  });
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  floats.forEach((f) => {
    const k = easeOutCubic(f.t); const y = f.y - k * cell * 0.8;
    ctx.globalAlpha = f.t < 0.7 ? 1 : (1 - f.t) / 0.3;
    ctx.font = `900 ${cell * 0.3 * (1 + (1 - Math.min(1, f.t * 5)) * 0.4)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(30,12,55,.8)'; ctx.strokeText(f.txt, f.x, y);
    ctx.fillStyle = light(f.color, 0.35); ctx.fillText(f.txt, f.x, y);
  });
  ctx.globalAlpha = 1;
  if (badge) drawBadge(badge, cell);
  // 위쪽: 마스코트와 다음 돌
  const ms = Math.min(cell * 1.15, Math.max(36, topY * 0.95));
  const my = Math.max(ms * 0.5 + 4, topY - ms * 0.5);
  const mood = grid && !alive ? 'sad' : mascot.happy > 0 ? 'happy' : mascot.worried > 0.5 ? 'worried' : grid ? 'idle' : 'hello';
  ctx.save(); ctx.translate(x0 + ms * 0.5, my);
  drawPuggle(ctx, ms, mood, now, { sprout: 1 + mascotGrow() + mascot.sprout.p * 0.04, bounce: mascot.sprout.p * 0.03, look: mascot.look, hop: Math.max(0, mascot.hop.p) * 0.05 });
  ctx.restore();
  if (grid && queue) {
    const nx = x0 + bw - cell * 0.5; const ny = my;
    const R = cell * 0.4;
    const gg = ctx.createRadialGradient(nx - R * 0.3, ny - R * 0.4, 2, nx, ny, R);
    gg.addColorStop(0, 'rgba(255,255,255,.16)'); gg.addColorStop(1, 'rgba(255,255,255,.04)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(nx, ny, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(220,200,255,.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    // 그다음 조각(더 작고 흐리게)
    const n2x = nx - cell * 0.8; const R2 = cell * 0.3;
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(n2x, ny, R2, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(220,200,255,.16)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(220,200,255,.45)';
    const ax = n2x - R2 - 8; ctx.beginPath(); ctx.moveTo(ax + 5, ny - 5); ctx.lineTo(ax - 2, ny); ctx.lineTo(ax + 5, ny + 5); ctx.closePath(); ctx.fill();
    const k = Math.max(0, nextPop.p) * 0.6;
    pebble(nx, ny, queue[1], k, k, 0.9);
    if (queue[2]) { const k2 = Math.max(0, nextPop.p) * 0.42; pebble(n2x, ny, queue[2], k2, k2, 0.7); }
    drawTopButtons(my, ms, cell);
  }
  if (codexPop) drawCodexPop(codexPop);
  if (flashA > 0) { ctx.fillStyle = `rgba(255,240,255,${flashA})`; ctx.fillRect(0, 0, W, H); }
  if (grid && !alive) { ctx.fillStyle = `rgba(15,8,30,${Math.min(0.35, overT * 0.6)})`; ctx.fillRect(0, 0, W, H); }
}

function drawTopButtons(my, ms, cell) {
  const { x0, bw } = geo;
  const ux = x0 + bw * 0.5; const uy = my - cell * 0.1; const R = cell * 0.3;
  const can = alive && !busy && snap && undoLeft > 0;
  const has = undoLeft > 0;
  undoBtn = { x: ux, y: uy, r: R };
  const pop = 1 + Math.sin(undoFx * Math.PI) * 0.18;
  ctx.save(); ctx.translate(ux, uy); ctx.scale(pop, pop);
  ctx.globalAlpha = can ? 1 : has ? 0.5 : 0.25;
  const gg = ctx.createRadialGradient(-R * 0.3, -R * 0.4, 2, 0, 0, R);
  gg.addColorStop(0, can ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.14)'); gg.addColorStop(1, 'rgba(255,255,255,.06)');
  ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
  ctx.strokeStyle = can ? 'rgba(255,200,180,.7)' : 'rgba(220,200,255,.3)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = can ? '#ffd9cc' : 'rgba(230,220,255,.7)'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = Math.max(2, R * 0.16); ctx.lineCap = 'round';
  const a0 = Math.PI * 1.15; const ir = R * 0.46;
  ctx.beginPath(); ctx.arc(0, 0, ir, a0, a0 + Math.PI * 1.6); ctx.stroke();
  const px = Math.cos(a0) * ir; const py = Math.sin(a0) * ir; const dx = Math.sin(a0); const dy = -Math.cos(a0);
  ctx.beginPath(); ctx.moveTo(px + dx * R * 0.34, py + dy * R * 0.34); ctx.lineTo(px - dy * R * 0.26, py + dx * R * 0.26); ctx.lineTo(px + dy * R * 0.26, py - dx * R * 0.26); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (has) {
    ctx.font = `900 ${R * 0.62}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffb4a2'; ctx.beginPath(); ctx.arc(ux + R * 0.8, uy - R * 0.8, R * 0.38, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a1d2e'; ctx.fillText(String(undoLeft), ux + R * 0.8, uy - R * 0.78);
  }
  ctx.font = `800 ${Math.max(9, cell * 0.15)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = `rgba(230,220,255,${can ? 0.7 : 0.35})`; ctx.fillText(ui.t('undo'), ux, uy + R + cell * 0.16);
  // 도감: 만든 가장 큰 숫자
  if (recMax >= 4) {
    const cx = x0 + ms + cell * 0.55; const k = 0.5;
    pebble(cx, my - cell * 0.24, recMax, k, k, 0.95);
    ctx.fillStyle = 'rgba(230,220,255,.6)'; ctx.fillText(ui.t('codex'), cx, uy + R + cell * 0.16);
  }
}

function drawCodexPop(p) {
  const { x0, y0, bw, bh, cell } = geo;
  const s = Math.max(0, p.s.p); const fade = p.t > 1.6 ? Math.max(0, 1 - (p.t - 1.6) / 0.4) : 1;
  const txt = ui.t('newNum', { n: label(p.v) });
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(x0 + bw / 2, y0 + bh * 0.3 - Math.min(1, p.t) * cell * 0.15); ctx.scale(s, s);
  ctx.font = `900 ${cell * 0.3}px ${FONT}`;
  const tw = ctx.measureText(txt).width; const pw = tw + cell * 1.3; const ph = cell * 0.82;
  ctx.fillStyle = 'rgba(30,14,55,.88)'; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.strokeStyle = col(p.v); ctx.lineWidth = 2.5; ctx.stroke();
  pebble(-pw / 2 + cell * 0.5, 0, p.v, 0.6, 0.6, 1);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, -pw / 2 + cell * 0.95, cell * 0.02);
  ctx.restore();
}

function mascotGrow() { return grid ? Math.min(0.6, (Math.log2(maxOnBoard()) - 1) * 0.05) : 0; }

function drawBadge(b, cell) {
  const s = Math.max(0, b.s.p); const R = cell * 0.42 * s;
  if (R < 1) return;
  const fade = b.t > 0.85 ? Math.max(0, 1 - (b.t - 0.85) / 0.25) : 1;
  const y = b.y - b.t * cell * 0.35;
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(b.x, y); ctx.rotate(Math.sin(b.t * 9) * 0.08);
  const spikes = 12; ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) { const a = (i / (spikes * 2)) * TAU + b.t; const r = i % 2 ? R * 0.8 : R; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath();
  const gg = ctx.createLinearGradient(0, -R, 0, R); gg.addColorStop(0, '#fff3b0'); gg.addColorStop(1, '#ffb43a');
  ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = 'rgba(120,60,0,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = `900 ${R * 0.78}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5a2e00'; ctx.fillText(`×${b.n}`, 0, R * 0.06);
  ctx.restore();
}

ui = mountShell({
  id: 'merglet', name: 'Merglet', color: '#2a1f3d', accent: '#ffb4a2', strings: STR,
  demo: 'tap', hitstop: true,
  music: { bpm: 92, key: 'F', scale: 'pentatonic', mood: 'calm' }, events: ['merge', 'combo'],
  drawMascot(g, s, mood, t) { drawPuggle(g, s, mood, t); },
  onStart() { resize(); reset(); },
  drawCardArt(g) {
    [[2, 150, 1170, 150], [4, 300, 1215, 120], [8, 790, 1190, 135], [16, 935, 1225, 115], [32, 130, 420, 130], [2048, 950, 430, 150]].forEach(([v, x, y, sz]) => {
      g.globalAlpha = 0.55; paintPebble(g, x, y, sz, v); g.globalAlpha = 1;
    });
    g.save(); g.translate(540, 425); drawPuggle(g, 190, 'happy', 0.3); g.restore();
  },
});
resize();
window.addEventListener('resize', () => { if (ui) resize(); });
const colAt = (e) => { const rect = ui.canvas.getBoundingClientRect(); return Math.floor((e.clientX - rect.left - geo.x0) / geo.cell); };
onTap(ui.canvas, (e) => {
  if (!geo) return;
  if (undoBtn && alive) {
    const rect = ui.canvas.getBoundingClientRect();
    if (Math.hypot(e.clientX - rect.left - undoBtn.x, e.clientY - rect.top - undoBtn.y) < undoBtn.r * 1.45) { undo(); return; }
  }
  const c = colAt(e);
  if (c >= 0 && c < COLS) dropAt(c);
});
ui.canvas.addEventListener('pointermove', (e) => {
  if (!geo || e.pointerType !== 'mouse') return;
  const c = colAt(e); if (c >= 0 && c < COLS) aim = c;
});
document.addEventListener('keydown', (e) => { if (e.key === 'u' || e.key === 'U') { undo(); return; } const n = Number(e.key); if (n >= 1 && n <= COLS) dropAt(n - 1); });
requestAnimationFrame(frame);
