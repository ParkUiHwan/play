import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '하늘까지 쌓아 보세요', how: '탭해서 블록을 내려 최대한 높이 쌓아 보세요! 딱 맞추면 다시 넓어져요.', floor: '{n}층!', wider: '넓어졌어요!' },
  en: { subtitle: 'Stack it sky-high', how: 'Tap to drop the block. Stack as high as you can! Land it perfectly to grow back.', floor: 'Floor {n}!', wider: 'Wider!' },
  zh: { subtitle: '一直叠到云上去', how: '点击放下方块，尽可能叠高！完美对齐还能变宽。', floor: '{n} 层！', wider: '变宽了！' },
};

// ---------- 정해진 값 ----------
const SLAB_H = 26;           // 블록 앞면 높이(규칙과 같은 값)
const DX = 8; const DY = 7;  // 윗면·옆면 깊이(입체감)
const BASE = 74;             // 땅 높이(화면 아래에서)
const TAU = Math.PI * 2;
const HUES = [196, 262, 318, 18, 158, 228];
const rmq = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = rmq.matches;
try { rmq.addEventListener('change', (e) => { reduce = e.matches; }); } catch { /* 옛 브라우저 */ }
const maxParts = () => (reduce ? 60 : 250);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const easeOutBack = (x) => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const easeOutCubic = (x) => 1 - (1 - x) ** 3;
const rnd = (a, b) => a + Math.random() * (b - a);

let ui; let ctx; let W = 360; let H = 640;
let stack = null; let cur = null; let dir = 1; let speed = 2.2; let combo = 0; let alive = false; let score = 0; let hue0 = 200;
let camY = 0; let camTarget = 0; let skyY = 0; let skyTarget = 0; let zoom = 1; let zoomTarget = 1;
let falling = []; let parts = []; let rings = []; let pops = [];
let flashA = 0; let flashRGB = '255,255,255'; let shake = 0; let T = 0;
// 높이 목표(10·25·50층), 지난 최고 높이 선, 넓어짐 표시
const MILES = [10, 25, 50];
const TINTS = [[0, 0, 0, 0], [70, 200, 225, 0.14], [170, 115, 255, 0.16], [255, 200, 110, 0.18]];
let bestH = 0; let msDone = 0; let beatBest = false; let banner = null; let tags = []; const tint = [0, 0, 0, 0];
let stars = []; let clouds = []; let hills = []; let auroraC = null; let auroraG = null;

const lumi = { x: 0, y: 0, vx: 0, vy: 0, hop: 0, hopV: 0, rot: 0, rotV: 0, sq: 0, spin: 1, mood: 'hello', look: 0, init: false };

// ---------- 미리 그려 두는 것(성능) ----------
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

const SKIES = [
  ['#2b2f72', '#5d4a9c', '#c9769a', '#ffb38a'], // 해 질 녘
  ['#0e1242', '#252a72', '#4b3a8e', '#7b4f9c'], // 어스름
  ['#02030c', '#060a22', '#0d1440', '#19235a'], // 깊은 밤
];
const skyC = SKIES.map((stops) => {
  const [c, g] = mk(2, 256); const gr = g.createLinearGradient(0, 0, 0, 256);
  stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s));
  g.fillStyle = gr; g.fillRect(0, 0, 2, 256); return c;
});

const gloss = (() => {
  const [c, g] = mk(2, 64); const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(255,255,255,.42)'); gr.addColorStop(0.1, 'rgba(255,255,255,.22)');
  gr.addColorStop(0.46, 'rgba(255,255,255,.07)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)');
  gr.addColorStop(0.8, 'rgba(0,0,0,.06)'); gr.addColorStop(1, 'rgba(0,0,0,.24)');
  g.fillStyle = gr; g.fillRect(0, 0, 2, 64); return c;
})();

function makeGlow(rgb) {
  const [c, g] = mk(64, 64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.22, `rgba(${rgb},.5)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
}
const glowW = makeGlow('255,255,255');
const glowGold = makeGlow('255,214,140');

const cloudSprite = (() => {
  const [c, g] = mk(256, 112);
  [[58, 72, 44], [104, 56, 54], [158, 60, 50], [204, 76, 36], [128, 80, 52]].forEach(([x, y, r]) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  });
  return c;
})();

function buildSized() {
  // 별: 화면 기준 위치 + 아주 느린 시차
  stars = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(0.6, 1.9), ph: rnd(0, TAU), sp: rnd(1, 3.2), d: rnd(0.02, 0.09) }));
  // 구름: 하늘 높이에 놓여 탑이 오를수록 아래로 지나간다
  clouds = Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * (W + 260) - 130, y: 140 + i * 120 + rnd(0, 70), v: rnd(5, 14) * (Math.random() < 0.5 ? -1 : 1), k: rnd(0.55, 1.15), a: rnd(0.16, 0.34) }));
  // 먼 언덕 두 겹
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  hills = [
    { top: '#5a3f86', bot: '#2c2258', amp: 46, hgt: 170, par: 0.35, f: [0.011, 0.023, 0.041], lights: 0 },
    { top: '#3a2a68', bot: '#191338', amp: 28, hgt: 120, par: 0.62, f: [0.017, 0.031, 0.057], lights: 14 },
  ].map((L) => {
    const [c, g] = mk(Math.ceil(W * dpr), Math.ceil(L.hgt * dpr)); g.scale(dpr, dpr);
    const ph = [rnd(0, 9), rnd(0, 9), rnd(0, 9)];
    const yAt = (x) => L.amp * 0.5 + Math.sin(x * L.f[0] + ph[0]) * L.amp * 0.32 + Math.sin(x * L.f[1] + ph[1]) * L.amp * 0.16 + Math.sin(x * L.f[2] + ph[2]) * L.amp * 0.07;
    const gr = g.createLinearGradient(0, 0, 0, L.hgt); gr.addColorStop(0, L.top); gr.addColorStop(1, L.bot);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, L.hgt);
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, yAt(x));
    g.lineTo(W, L.hgt); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,190,200,.18)'; g.lineWidth = 1.2; g.beginPath();
    for (let x = 0; x <= W + 8; x += 8) { if (x) g.lineTo(x, yAt(x) + 0.6); else g.moveTo(x, yAt(x) + 0.6); }
    g.stroke();
    for (let i = 0; i < L.lights; i += 1) {
      const x = rnd(10, W - 10); const y = yAt(x) + rnd(14, L.hgt - 30);
      g.fillStyle = `rgba(255,${190 + Math.floor(rnd(0, 50))},120,${rnd(0.45, 0.85)})`; g.fillRect(x, y, 2, 2);
    }
    return { c, hgt: L.hgt, par: L.par };
  });
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  buildSized();
}

// ---------- 게임 상태 ----------
function maxW() { return Math.min(W * 0.62, 260); }
function hueAt(i) { return (hue0 + i * 8) % 360; }

function preview() {
  hue0 = HUES[Math.floor(Math.random() * HUES.length)];
  const baseW = maxW();
  stack = [];
  for (let i = 0; i < 5; i += 1) {
    const w = baseW - i * 6; stack.push({ x: (W - w) / 2 + Math.sin(i * 1.7) * 6, w, y: i * SLAB_H, hue: hueAt(i), land: 1 });
  }
  cur = null; alive = false; camY = 0; camTarget = 0; zoomTarget = 1;
  lumi.mood = 'hello';
}

function reset() {
  hue0 = HUES[Math.floor(Math.random() * HUES.length)];
  const baseW = maxW();
  stack = [{ x: (W - baseW) / 2, w: baseW, y: 0, hue: hueAt(0), land: 1 }];
  try { bestH = Number(JSON.parse(localStorage.getItem('mg.best.sky-slab'))) || 0; } catch { bestH = 0; }
  msDone = 0; beatBest = false; banner = null; tags = [];
  combo = 0; score = 0; speed = 2.2; camTarget = 0; skyTarget = 0; zoomTarget = 1; falling = []; alive = true;
  parts = []; rings = []; pops = []; lumi.mood = 'hello'; lumi.rot = 0; lumi.rotV = 0;
  spawn();
}

function spawn() {
  const top = stack[stack.length - 1];
  dir = stack.length % 2 ? 1 : -1;
  cur = { x: dir > 0 ? -top.w * 0.5 : W - top.w * 0.5, w: top.w, y: top.y + SLAB_H, hue: hueAt(stack.length) };
}

// ---------- 효과 ----------
function addPart(p) { if (parts.length < maxParts()) parts.push(p); }

function sparkle(x, y, n, hue, spread = 1) {
  const m = reduce ? Math.ceil(n * 0.3) : n;
  for (let i = 0; i < m; i += 1) {
    const a = rnd(-Math.PI, 0) + rnd(-0.3, 0.3); const v = rnd(60, 220) * spread;
    addPart({ x: x + rnd(-6, 6), y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v + 40, g: -260, life: 0, max: rnd(0.5, 1), s: rnd(2.5, 5.5), rot: rnd(0, TAU), rv: rnd(-6, 6), kind: Math.random() < 0.55 ? 'star' : 'dot', col: Math.random() < 0.5 ? '#fff6d8' : `hsl(${hue},95%,80%)` });
  }
}

function dust(x, y, n, hue, side) {
  const m = reduce ? Math.ceil(n * 0.3) : n;
  for (let i = 0; i < m; i += 1) {
    addPart({ x, y: y + rnd(0, SLAB_H), vx: side * rnd(20, 120), vy: rnd(-40, 80), g: -420, life: 0, max: rnd(0.35, 0.7), s: rnd(2, 4), rot: rnd(0, TAU), rv: rnd(-8, 8), kind: 'chip', col: `hsl(${hue},70%,${rnd(55, 75)}%)` });
  }
}

function flash(a, rgb = '255,255,255') { flashA = reduce ? a * 0.5 : a; flashRGB = rgb; }
function bump(n) { if (!reduce) shake = Math.max(shake, n); }

const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24];
function perfectTone(c) {
  const f = 523.25 * 2 ** (SCALE[Math.min(c - 1, SCALE.length - 1)] / 12);
  sound.beep(f, 0.12, 'triangle', 0.13);
  if (c >= 3) setTimeout(() => sound.beep(f * 1.5, 0.14, 'sine', 0.08), 70);
}

// ---------- 떨어뜨리기(규칙은 그대로) ----------
function drop() {
  if (!alive || !cur) return;
  const top = stack[stack.length - 1];
  const left = Math.max(cur.x, top.x);
  const right = Math.min(cur.x + cur.w, top.x + top.w);
  const overlap = right - left;
  if (overlap <= 0) {
    falling.push({ x: cur.x, w: cur.w, y: cur.y, vy: 0, vx: dir * 90, rot: 0, rv: dir * rnd(2.4, 3.4), hue: cur.hue });
    alive = false; sound.beep(160, 0.3, 'sawtooth', 0.12);
    bump(9); ui.feel('fail', { sound: false });
    lumi.mood = 'sad'; lumi.rotV += 10; cur = null;
    setTimeout(() => { ui.over(score); reveal(); }, 650);
    return;
  }
  const topY = cur.y + SLAB_H; let grewNow = false;
  if (Math.abs(cur.x - top.x) < 5) {
    combo += 1;
    cur.x = top.x;
    let w = top.w;
    if (combo >= 3) w = Math.min(w + 8, maxW() * 1.1);
    const grew = w > top.w;
    cur.x -= (w - top.w) / 2; cur.w = w;
    perfectTone(Math.min(combo, 12)); ui.feel(combo >= 3 ? 'combo' : 'perfect', { sound: false });
    const cx = cur.x + cur.w / 2;
    rings.push({ x: cx, y: topY, r0: cur.w * 0.3, r1: cur.w * 0.72 + 24, life: 0, max: 0.55, rgb: '255,246,214', w: 3 });
    if (combo >= 3) rings.push({ x: cx, y: topY, r0: cur.w * 0.45, r1: cur.w * 1.0 + 34, life: -0.08, max: 0.7, rgb: '255,214,140', w: 2 });
    sparkle(cur.x, topY, 7, cur.hue); sparkle(cur.x + cur.w, topY, 7, cur.hue); sparkle(cx, topY, 6, cur.hue, 1.4);
    flash(combo >= 3 ? 0.2 : 0.12, combo >= 3 ? '255,220,150' : '255,255,255');
    pops.push({ x: cx, y: topY + SLAB_H + 96, n: combo, life: 0, max: 1.1 });
    if (grew) { grewNow = true; tags.push({ x: cx, y: topY + SLAB_H + 52, txt: ui.t('wider'), life: 0, max: 1.0 }); rings.push({ x: cx, y: topY, r0: cur.w * 0.5, r1: cur.w * 0.5 + 46, life: 0, max: 0.5, rgb: '255,226,150', w: 4 }); }
    lumi.hopV = combo >= 3 ? 470 : 380; if (combo >= 3) lumi.spin = 0;
    lumi.mood = 'happy';
    ui.event('perfect'); ui.event('combo', combo); if (combo >= 3) ui.fever(true);
  } else {
    combo = 0; ui.fever(false);
    const cutX = cur.x < top.x ? cur.x : right;
    const cutW = cur.w - overlap;
    const side = cur.x < top.x ? -1 : 1;
    falling.push({ x: cutX, w: cutW, y: cur.y, vy: 0, vx: side * 72, rot: 0, rv: side * rnd(1.8, 3), hue: cur.hue });
    dust(side < 0 ? left : right, cur.y, 10, cur.hue, side);
    cur.x = left; cur.w = overlap;
    sound.beep(330, 0.06, 'square', 0.08); ui.feel('good', { sound: false });
    bump(3); lumi.rotV += side * 7; lumi.mood = 'hello';
  }
  stack.push({ x: cur.x, w: cur.w, y: cur.y, hue: cur.hue, land: 0, grow: grewNow ? 1 : 0 });
  score = stack.length - 1; ui.setScore(score); checkGoals();
  speed = Math.min(2.2 + score * 0.09, 7.5);
  camTarget = Math.max(0, cur.y - H * 0.45);
  skyTarget = camTarget;
  spawn();
}

// 10·25·50층 도달: 하늘 빛이 바뀌고 작은 축하. 지난 최고 높이를 넘으면 한 번 더.
function say(txt, kind) { banner = { txt, kind, t: 0 }; }
function checkGoals() {
  while (msDone < MILES.length && score >= MILES[msDone]) {
    const n = MILES[msDone]; msDone += 1;
    say(ui.t('floor', { n }), 'floor');
    const y = cur ? cur.y : stack[stack.length - 1].y; const cx = W / 2;
    rings.push({ x: cx, y, r0: 20, r1: W * 0.7, life: 0, max: 0.9, rgb: '255,230,170', w: 4 });
    sparkle(cx - 70, y, 8, 48, 1.3); sparkle(cx + 70, y, 8, 48, 1.3); sparkle(cx, y + 20, 8, 200, 1.5);
    ui.feel('clear', { sound: false });
    sound.beep(659, 0.12, 'triangle', 0.1); setTimeout(() => sound.beep(880, 0.12, 'triangle', 0.09), 90); setTimeout(() => sound.beep(1319, 0.2, 'sine', 0.08), 190);
    lumi.spin = 0; lumi.hopV = 520; lumi.mood = 'happy';
  }
  if (bestH > 0 && !beatBest && score > bestH) {
    beatBest = true; say(ui.t('newBest'), 'best');
    ui.feel('big', { sound: false }); sound.beep(1047, 0.18, 'triangle', 0.1); setTimeout(() => sound.beep(1568, 0.25, 'sine', 0.09), 110);
    lumi.spin = 0; lumi.hopV = 560;
  }
}

// 끝나면 탑 전체가 보이게 천천히 물러난다
function reveal() {
  const top = stack[stack.length - 1];
  const need = top.y + SLAB_H * 4 + 90;
  camTarget = 0;
  zoomTarget = clamp((H - BASE - 60) / need, 0.22, 1);
}

// ---------- 루미(마스코트) ----------
function starPath(g, R, r) {
  g.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r : R;
    if (i) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
}

// anim=true 면 스스로 기분에 맞춰 움직인다(시작·끝 화면용)
function drawLumi(g, s, mood, t, anim = true, look = 0) {
  g.save();
  if (anim) {
    if (mood === 'hello') { g.translate(0, Math.sin(t * 2.4) * s * 0.05); g.rotate(Math.sin(t * 4.2) * 0.2); }
    else if (mood === 'happy') { const b = Math.abs(Math.sin(t * 5.5)); g.translate(0, -b * s * 0.2); g.scale(1 + (1 - b) * 0.08, 1 - (1 - b) * 0.08); g.rotate(Math.sin(t * 2.75) * 0.12); }
    else { g.translate(0, s * 0.05 + Math.sin(t * 1.4) * s * 0.02); g.rotate(-0.12); }
  }
  const R = s * 0.5; const r = R * 0.6;
  // 빛무리
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = mood === 'sad' ? 0.18 : 0.42 + Math.sin(t * 3) * 0.06;
  g.drawImage(glowGold, -s * 0.85, -s * 0.85, s * 1.7, s * 1.7);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // 몸: 둥근 별 조각
  const gr = g.createRadialGradient(-R * 0.25, -R * 0.35, R * 0.05, 0, 0, R * 1.05);
  if (mood === 'sad') { gr.addColorStop(0, '#fbf3e6'); gr.addColorStop(1, '#d9c9b2'); }
  else { gr.addColorStop(0, '#fffdf6'); gr.addColorStop(0.6, '#fff0cc'); gr.addColorStop(1, '#ffd98f'); }
  starPath(g, R * 0.84, r * 0.84);
  g.lineJoin = 'round'; g.lineWidth = s * 0.2; g.strokeStyle = gr; g.fillStyle = gr; g.stroke(); g.fill();
  // 윗빛
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-R * 0.28, -R * 0.42, R * 0.13, R * 0.07, -0.6, 0, TAU); g.fill();
  // 볼터치
  g.fillStyle = 'rgba(255,128,150,.5)';
  g.beginPath(); g.ellipse(-s * 0.2, s * 0.09, s * 0.075, s * 0.045, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(s * 0.2, s * 0.09, s * 0.075, s * 0.045, 0, 0, TAU); g.fill();
  // 눈
  const ex = s * 0.12; const ey = mood === 'sad' ? s * 0.03 : -s * 0.01; const lk = look * s * 0.035;
  g.fillStyle = '#3a2c4f'; g.strokeStyle = '#3a2c4f'; g.lineCap = 'round';
  if (mood === 'happy') {
    g.lineWidth = s * 0.045;
    [-1, 1].forEach((k) => { g.beginPath(); g.arc(k * ex + lk, ey + s * 0.02, s * 0.045, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
  } else {
    const blink = (t % 3.3) > 3.18 ? 0.15 : 1;
    [-1, 1].forEach((k) => {
      g.beginPath(); g.ellipse(k * ex + lk, ey, s * 0.042, s * 0.05 * blink, 0, 0, TAU); g.fill();
      if (blink === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(k * ex + lk - s * 0.012, ey - s * 0.018, s * 0.013, 0, TAU); g.fill(); g.fillStyle = '#3a2c4f'; }
    });
  }
  // 입
  g.lineWidth = s * 0.032;
  g.beginPath();
  if (mood === 'happy') { g.fillStyle = '#7a3b4f'; g.arc(lk, s * 0.08, s * 0.05, 0, Math.PI); g.closePath(); g.fill(); }
  else if (mood === 'sad') { g.arc(lk, s * 0.15, s * 0.04, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else { g.arc(lk, s * 0.06, s * 0.035, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
  g.restore();
}

// ---------- 그리기 도우미 ----------
function slab(g, x, yb, w, hue, alpha = 1, h = SLAB_H) {
  const top = yb - h;
  g.globalAlpha = alpha;
  g.fillStyle = `hsl(${hue},58%,36%)`; // 옆면
  g.beginPath(); g.moveTo(x + w, top); g.lineTo(x + w + DX, top - DY); g.lineTo(x + w + DX, yb - DY); g.lineTo(x + w, yb); g.closePath(); g.fill();
  g.fillStyle = `hsl(${hue},85%,79%)`; // 윗면
  g.beginPath(); g.moveTo(x, top); g.lineTo(x + DX, top - DY); g.lineTo(x + w + DX, top - DY); g.lineTo(x + w, top); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + DX * 0.5, top - DY * 0.5 - 0.5, w, 1);
  g.fillStyle = `hsl(${hue},74%,60%)`; g.fillRect(x, top, w, h); // 앞면
  g.drawImage(gloss, x, top, w, h);
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x, top, w, 1);
  g.globalAlpha = 1;
}

function sparkShape(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  g.moveTo(0, -s); g.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0); g.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
  g.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0); g.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s); g.fill(); g.restore();
}

// ---------- 매 프레임 ----------
function update(dt) {
  T += dt;
  const f = dt * 60;
  if (alive && cur) {
    cur.x += dir * speed * f;
    if (cur.x > W - cur.w * 0.15 && dir > 0) dir = -1;
    if (cur.x < -cur.w * 0.85 && dir < 0) dir = 1;
  }
  camY += (camTarget - camY) * damp(5, dt);
  skyY += (skyTarget - skyY) * damp(alive ? 2.5 : 1.2, dt);
  zoom += (zoomTarget - zoom) * damp(2.2, dt);
  if (stack) stack.forEach((s) => { if (s.land < 1) s.land = Math.min(1, s.land + dt / 0.42); });
  falling.forEach((p) => { p.vy += 1800 * dt; p.y -= p.vy * dt; p.x += p.vx * dt; p.rot += p.rv * dt; });
  falling = falling.filter((p) => p.y > camY - 600);
  parts.forEach((p) => { p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - damp(1.6, dt); p.rot += p.rv * dt; });
  parts = parts.filter((p) => p.life < p.max);
  rings.forEach((r) => { r.life += dt; }); rings = rings.filter((r) => r.life < r.max);
  pops.forEach((p) => { p.life += dt; }); pops = pops.filter((p) => p.life < p.max);
  flashA = Math.max(0, flashA - dt * 1.6);
  if (stack) stack.forEach((s) => { if (s.grow > 0) s.grow = Math.max(0, s.grow - dt / 0.7); });
  tags.forEach((g) => { g.life += dt; }); tags = tags.filter((g) => g.life < g.max);
  if (banner) { banner.t += dt; if (banner.t > 1.9) banner = null; }
  { const tg = TINTS[Math.min(msDone, 3)]; const k = damp(1.4, dt); for (let i = 0; i < 4; i += 1) tint[i] += (tg[i] - tint[i]) * k; }
  shake = Math.max(0, shake - dt * 30);
  clouds.forEach((c) => { c.x += c.v * dt; if (c.x > W + 140) c.x = -270; if (c.x < -270) c.x = W + 140; });

  // 루미: 탑 꼭대기 위에 떠서 스프링으로 따라온다
  if (stack) {
    const top = stack[stack.length - 1];
    const tx = top.x + top.w / 2;
    const ty = top.y + SLAB_H + DY + (cur || (!alive && score > 0) ? SLAB_H + 30 : 22);
    if (!lumi.init) { lumi.x = tx; lumi.y = ty; lumi.init = true; }
    lumi.vx += ((tx - lumi.x) * 46 - lumi.vx * 8.5) * dt; lumi.x += lumi.vx * dt;
    lumi.vy += ((ty - lumi.y) * 60 - lumi.vy * 10) * dt; lumi.y += lumi.vy * dt;
    lumi.hopV -= 1500 * dt; lumi.hop += lumi.hopV * dt;
    if (lumi.hop < 0) { if (lumi.hopV < -150) lumi.sq = 0.22; lumi.hop = 0; lumi.hopV = 0; }
    lumi.rotV += (-lumi.rot * 130 - lumi.rotV * 7) * dt; lumi.rot += lumi.rotV * dt;
    lumi.sq *= 1 - damp(9, dt);
    lumi.spin = Math.min(1, lumi.spin + dt / 0.55);
    const lookT = cur ? clamp((cur.x + cur.w / 2 - lumi.x) / 90, -1, 1) : 0;
    lumi.look += (lookT - lumi.look) * damp(8, dt);
    if (lumi.mood === 'happy' && lumi.hop === 0 && lumi.hopV === 0 && Math.random() < dt * 1.2) lumi.mood = 'hello';
  }
}

function sy(y) { return H - BASE - (y - camY); }

function drawSky() {
  const p = clamp(skyY / 1100, 0, 1.6);
  const a = p < 0.5 ? 0 : 1; const k = p < 0.5 ? p / 0.5 : clamp((p - 0.5) / 0.6, 0, 1);
  ctx.drawImage(skyC[a], 0, 0, W, H);
  if (k > 0) { ctx.globalAlpha = k; ctx.drawImage(skyC[a + 1], 0, 0, W, H); ctx.globalAlpha = 1; }
  if (tint[3] > 0.004) { ctx.fillStyle = `rgba(${Math.round(tint[0])},${Math.round(tint[1])},${Math.round(tint[2])},${tint[3]})`; ctx.fillRect(0, 0, W, H); }
  // 별
  const vis = 0.3 + 0.7 * clamp(p, 0, 1);
  ctx.fillStyle = '#fff';
  for (const s of stars) {
    const yy = ((s.y * H + skyY * s.d) % (H + 20)) - 10;
    const low = 1 - (yy / H) * (1 - clamp(p, 0, 1)) * 0.95;
    const tw = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(T * s.sp + s.ph);
    ctx.globalAlpha = clamp(vis * low * tw, 0, 1);
    ctx.fillRect(s.x * W, yy, s.s, s.s);
    if (s.s > 1.6 && tw > 0.9) { ctx.globalAlpha *= 0.5; ctx.fillRect(s.x * W - 2, yy + s.s / 2 - 0.5, s.s + 4, 1); ctx.fillRect(s.x * W + s.s / 2 - 0.5, yy - 2, 1, s.s + 4); }
  }
  ctx.globalAlpha = 1;
  // 오로라: 높이 오를수록. 작은 판에 그려 크게 늘려서 가장자리가 부드럽다
  const au = clamp((p - 0.35) / 0.5, 0, 1) * 0.85;
  if (au > 0.01) {
    const S = 6; const aw = Math.ceil(W / S) + 2; const ah = Math.ceil((H * 0.5) / S);
    if (!auroraC || auroraC.width !== aw || auroraC.height !== ah) [auroraC, auroraG] = mk(aw, ah);
    const g = auroraG; g.clearRect(0, 0, aw, ah); g.globalCompositeOperation = 'lighter';
    const tt = reduce ? 0 : T;
    [[0, '110,255,190', 0.012, 0.42], [2.1, '150,130,255', 0.018, 0.6]].forEach(([off, rgb, fr, by]) => {
      const base = (H * by * 0.5) / S;
      const gr = g.createLinearGradient(0, base - 70 / S, 0, base + 14 / S);
      gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.75, `rgba(${rgb},.5)`); gr.addColorStop(0.9, `rgba(${rgb},.9)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.globalAlpha = 0.75 + 0.25 * Math.sin(tt * 0.6 + off);
      g.beginPath();
      const cy = (x) => base + (Math.sin(x * S * fr + tt * 0.35 + off) * 20 + Math.sin(x * S * 0.034 - tt * 0.6 + off) * 7) / S;
      for (let x = 0; x <= aw; x += 1) { const y = cy(x) - 70 / S; if (x) g.lineTo(x, y); else g.moveTo(x, y); }
      for (let x = aw; x >= 0; x -= 1) g.lineTo(x, cy(x) + 14 / S);
      g.closePath(); g.fill();
    });
    g.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = au;
    ctx.drawImage(auroraC, 0, 0, aw, ah, 0, 0, aw * S, ah * S);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
}

function drawBackdrop() {
  // 먼 언덕(땅과 같이 내려가지만 더 느리게)
  for (const L of hills) {
    const y = H - BASE - L.hgt + 30 + camY * L.par;
    if (y < H) ctx.drawImage(L.c, 0, y, W, L.hgt);
    if (y + L.hgt < H) { ctx.fillStyle = '#191338'; ctx.fillRect(0, y + L.hgt - 1, W, H - y - L.hgt + 1); }
  }
  // 뒤 구름
  for (const c of clouds) {
    const y = H - BASE - (c.y - camY * 0.8);
    if (y < -80 || y > H + 40) continue;
    ctx.globalAlpha = c.a; ctx.drawImage(cloudSprite, c.x, y - 56 * c.k, 256 * c.k, 112 * c.k);
  }
  ctx.globalAlpha = 1;
}

function drawWorld() {
  // 땅: 둥근 떠 있는 섬처럼
  const gy = sy(0);
  if (gy < H / zoom + 40) {
    const gr = ctx.createLinearGradient(0, gy, 0, gy + BASE);
    gr.addColorStop(0, '#2d2160'); gr.addColorStop(1, '#120c2a');
    ctx.fillStyle = gr; ctx.fillRect(-W, gy, W * 3, BASE + H);
    ctx.fillStyle = 'rgba(255,200,220,.22)'; ctx.fillRect(-W, gy, W * 3, 1);
    const b = stack[0];
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2 + DX / 2, gy + 6, b.w * 0.7, 9, 0, 0, TAU); ctx.fill();
  }
  // 지난 최고 높이 선
  if (alive && bestH > 0) {
    const ly = sy(bestH * SLAB_H) - SLAB_H;
    if (ly > -30 && ly < H + 10) {
      ctx.save(); ctx.globalAlpha = beatBest ? 0.3 : 0.7; ctx.strokeStyle = '#ffe6a6'; ctx.lineWidth = 1.5; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke(); ctx.setLineDash([]);
      const txt = `${ui.t('best')} ${bestH}`;
      ctx.font = '800 12px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(txt).width + 16;
      ctx.fillStyle = 'rgba(40,28,80,.7)'; ctx.beginPath(); ctx.roundRect(W - tw - 6, ly - 22, tw, 18, 9); ctx.fill();
      ctx.fillStyle = '#ffe6a6'; ctx.fillText(txt, W - 14, ly - 13);
      ctx.restore();
    }
  }
  // 탑: 보이는 것만
  const lim = (H - BASE) / zoom + SLAB_H * 2;
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    const s = stack[i]; const y = sy(s.y);
    if (H - BASE - y > lim) continue;
    if (y - SLAB_H > H + 20) break;
    if (s.land < 1) {
      const e = easeOutBack(s.land); const q = 1 - e; // 착지 눌림
      const sxv = 1 + q * 0.07; const syv = 1 - q * 0.22;
      ctx.save(); ctx.translate(s.x + s.w / 2, y); ctx.scale(sxv, syv);
      slab(ctx, -s.w / 2, 0, s.w, s.hue); ctx.restore();
      if (s.land < 0.5) { ctx.globalAlpha = (0.5 - s.land) * 1.4; ctx.fillStyle = '#fff'; ctx.fillRect(s.x, y - SLAB_H, s.w, SLAB_H); ctx.globalAlpha = 1; }
    } else slab(ctx, s.x, y, s.w, s.hue);
    if (s.grow > 0) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = s.grow * 0.55; ctx.fillStyle = '#ffd98f';
      ctx.fillRect(s.x - 3, y - SLAB_H - 2, s.w + 6, SLAB_H + 4); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  }
  // 움직이는 블록 + 맞출 자리 안내선
  if (alive && cur) {
    const top = stack[stack.length - 1]; const y = sy(cur.y);
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
    ctx.strokeRect(top.x + 0.5, y - SLAB_H + 0.5, top.w - 1, SLAB_H - 1); ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18;
    ctx.drawImage(glowW, cur.x - 20, y - SLAB_H - 30, cur.w + 40, SLAB_H + 60);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    slab(ctx, cur.x, y, cur.w, cur.hue);
  }
  // 떨어지는 조각: 굴러 떨어짐
  falling.forEach((p) => {
    const y = sy(p.y);
    ctx.save(); ctx.translate(p.x + p.w / 2, y - SLAB_H / 2); ctx.rotate(p.rot);
    slab(ctx, -p.w / 2, SLAB_H / 2, p.w, p.hue, 0.95); ctx.restore();
  });
  // 링 파동(블록 윗면에 납작하게)
  rings.forEach((r) => {
    if (r.life < 0) return;
    const k = r.life / r.max; const e = easeOutCubic(k); const rad = r.r0 + (r.r1 - r.r0) * e;
    ctx.strokeStyle = `rgba(${r.rgb},${(1 - k) * 0.9})`; ctx.lineWidth = r.w * (1 - k) + 0.5;
    ctx.beginPath(); ctx.ellipse(r.x + DX / 2, sy(r.y) - DY / 2, rad, rad * 0.28, 0, 0, TAU); ctx.stroke();
  });
  // 파티클
  parts.forEach((p) => {
    const k = p.life / p.max; const y = sy(p.y);
    ctx.globalAlpha = 1 - k * k; ctx.fillStyle = p.col;
    if (p.kind === 'star') sparkShape(ctx, p.x, y, p.s * (1 - k * 0.5) * 1.4, p.rot);
    else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot); ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, y, p.s * 0.55 * (1 - k * 0.6), 0, TAU); ctx.fill(); }
  });
  ctx.globalAlpha = 1;
  // 루미
  {
    const y = sy(lumi.y + lumi.hop);
    const s = 36;
    ctx.save(); ctx.translate(lumi.x, y);
    ctx.rotate(lumi.rot + (lumi.spin < 1 ? easeOutCubic(lumi.spin) * TAU : 0));
    const st = clamp(-lumi.hopV / 2000, -0.12, 0.12);
    ctx.scale(1 + lumi.sq - st * 0.5, 1 - lumi.sq + st);
    ctx.translate(0, Math.sin(T * 2.2) * 2);
    drawLumi(ctx, s, lumi.mood, T, false, lumi.look);
    ctx.restore();
  }
  // 점수 팝업: 별 + 연속 수
  pops.forEach((p) => {
    const k = p.life / p.max; const sc = easeOutBack(Math.min(1, p.life / 0.28)); const rise = easeOutCubic(k) * 34;
    const y = sy(p.y) - rise;
    const al = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.save(); ctx.translate(p.x, y); ctx.scale(sc, sc);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * 0.6; ctx.drawImage(glowGold, -40, -40, 80, 80);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = al;
    const off = p.n > 1 ? -14 : 0;
    ctx.save(); ctx.translate(off, 0); ctx.rotate(p.life * 2); starPath(ctx, 12, 5.2);
    ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#ffe6a6'; ctx.fillStyle = '#ffe6a6'; ctx.stroke(); ctx.fill(); ctx.restore();
    if (p.n > 1) {
      ctx.font = '900 22px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(40,20,70,.55)'; ctx.strokeText(`×${p.n}`, 2, 1); ctx.fillStyle = '#fff'; ctx.fillText(`×${p.n}`, 2, 1);
    }
    ctx.restore();
  });
  tags.forEach((g) => {
    const k = g.life / g.max; const y = sy(g.y) - easeOutCubic(k) * 22;
    ctx.save(); ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.translate(W / 2, y);
    const sc = easeOutBack(Math.min(1, g.life / 0.22)); ctx.scale(sc, sc);
    ctx.font = '900 17px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(40,20,70,.6)'; ctx.strokeText(`\u25C2 ${g.txt} \u25B8`, 0, 0);
    ctx.fillStyle = '#ffe6a6'; ctx.fillText(`\u25C2 ${g.txt} \u25B8`, 0, 0); ctx.restore();
  });
  ctx.globalAlpha = 1;
}

function drawBanner() {
  if (!banner) return;
  const b = banner; const sc = easeOutBack(Math.min(1, b.t / 0.32)); const al = b.t > 1.5 ? Math.max(0, 1 - (b.t - 1.5) / 0.4) : 1;
  ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, H * 0.12 - Math.min(1, b.t) * 6); ctx.scale(sc, sc);
  ctx.font = '900 30px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(b.txt).width + 56; const ph = 54;
  ctx.fillStyle = 'rgba(24,18,70,.72)'; ctx.beginPath(); ctx.roundRect(-tw / 2, -ph / 2, tw, ph, ph / 2); ctx.fill();
  ctx.strokeStyle = b.kind === 'best' ? '#ffd24a' : '#ffe6a6'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillText(b.txt, 0, 2);
  ctx.restore();
}

function drawFront() {
  // 앞 구름(탑 앞을 지나간다)
  for (let i = 0; i < clouds.length; i += 4) {
    const c = clouds[i]; const y = H - BASE - (c.y * 1.35 - camY * 1.25);
    if (y < -80 || y > H + 40) continue;
    ctx.globalAlpha = c.a * 0.45; ctx.drawImage(cloudSprite, W - c.x - 200, y - 70, 320 * c.k, 140 * c.k);
  }
  ctx.globalAlpha = 1;
  drawBanner();
  if (flashA > 0) { ctx.fillStyle = `rgba(${flashRGB},${flashA})`; ctx.fillRect(0, 0, W, H); }
}

function draw() {
  if (!ctx) return;
  drawSky();
  ctx.save();
  if (shake > 0) ctx.translate(rnd(-shake, shake) * 0.6, rnd(-shake, shake) * 0.6);
  drawBackdrop();
  if (stack) {
    ctx.save();
    if (zoom < 0.999) { ctx.translate(W / 2, H - BASE); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -(H - BASE)); }
    drawWorld();
    ctx.restore();
  }
  drawFront();
  ctx.restore();
}

let last = 0;
function frame(ts) {
  const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts;
  update(dt); draw();
  requestAnimationFrame(frame);
}

ui = mountShell({
  id: 'sky-slab', name: 'Sky Slab', color: '#1b2350', accent: '#7ee0ff', strings: STR,
  demo: 'tap',
  music: { bpm: 96, key: 'D', scale: 'major', mood: 'dreamy' }, events: ['perfect', 'combo'],
  drawMascot(g, s, mood, t) { drawLumi(g, s, mood, t, true); },
  onStart() { resize(); reset(); },
  drawCardArt(g, CW, CH) {
    g.save(); g.translate(CW / 2, CH - 70); g.scale(2.2, 2.2);
    const h0 = HUES[Math.floor(Math.random() * HUES.length)];
    for (let i = 0; i < 6; i += 1) {
      const w = 200 - i * 9; slab(g, -w / 2 + Math.sin(i * 1.3) * 6, -i * SLAB_H, w, (h0 + i * 8) % 360, 0.5);
    }
    g.restore();
  },
});
resize();
preview();
window.addEventListener('resize', () => {
  resize();
  if (!alive) { if (!score) preview(); else reveal(); }
});
onTap(ui.canvas, drop);
document.addEventListener('keydown', (e) => { if (e.code === 'Space') drop(); });
requestAnimationFrame(frame);
// 자동 시험용(주소에 ?auto 가 있을 때만): 움직이는 블록이 아래 블록과 얼마나 어긋났는지
if (new URLSearchParams(location.search).has('auto')) window.__mgAuto = () => (alive && cur ? cur.x - stack[stack.length - 1].x : null);
