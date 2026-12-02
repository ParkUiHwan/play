import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '탭해서 방향을 바꿔요', how: '탭하면 방향이 바뀌어요. 까만 수정에 부딪히지 말고 초록 불꽃을 모으세요! 수정 옆을 아슬하게 지나면 보너스!', near: '아슬!', stage: '속도' },
  en: { subtitle: 'Tap to flip, dodge to live', how: 'Tap to reverse. Dodge the dark crystals, grab the green sparks! Pass a crystal by a hair for a bonus.', near: 'Close!', stage: 'Speed' },
  zh: { subtitle: '点一下，反着转', how: '点击换方向，别撞上黑色水晶，收集绿色火花！擦着水晶过去有奖励。', near: '擦边！', stage: '速度' },
};

const TAU = Math.PI * 2;
const rmq = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = rmq.matches;
try { rmq.addEventListener('change', (e) => { reduce = e.matches; }); } catch { /* 옛 브라우저 */ }
const maxParts = () => (reduce ? 60 : 250);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const easeOutBack = (x) => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const easeOutCubic = (x) => 1 - (1 - x) ** 3;
const rnd = (a, b) => a + Math.random() * (b - a);

let ui; let ctx; let W = 360; let H = 640; let cx; let cy; let R;
let ang = -Math.PI / 2; let dir = 1; let speed = 1.6; let spikes = null; let sparks = []; let score = 0; let alive = false; let t = 0; let trail = []; let nextSpike = 1.2; let pulse = 0;
// 그림·움직임 전용 상태(규칙과 무관)
let T = 0; let parts = []; let waves = []; let flashA = 0; let flashRGB = '255,255,255'; let shake = 0;
let sq = 0; let sqV = 0; let scorePop = 0; let happyT = 0; let deadT = 0; let idleFlip = 2; let rot1 = 0; let rot2 = 0;
let caught = 0; let streak = 0; let streakT = 0; let stage = 1; let stageT = 0; let pops = []; let feverOn = false;
let bgC = null; let dotsA = null; let dotsB = null; let motes = [];

const adiff = (a, b) => { let d = (a - b) % TAU; if (d < -Math.PI) d += TAU; if (d > Math.PI) d -= TAU; return Math.abs(d); };
const sdiff = (a, b) => { let d = (a - b) % TAU; if (d < -Math.PI) d += TAU; if (d > Math.PI) d -= TAU; return d; };

// ---------- 미리 그려 두는 것 ----------
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return [c, c.getContext('2d')]; }
function makeGlow(rgb) {
  const [c, g] = mk(64, 64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.25, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
}
const glowOrange = makeGlow('255,150,60');
const glowLime = makeGlow('190,255,110');
const glowWarn = makeGlow('255,96,72');
const glowWhite = makeGlow('255,255,255');

function buildSized() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  // 바탕 + 고리(한 번만 그림)
  let g; [bgC, g] = mk(Math.round(W * dpr), Math.round(H * dpr)); g.scale(dpr, dpr);
  let gr = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.78);
  gr.addColorStop(0, '#1c5a50'); gr.addColorStop(0.4, '#123d37'); gr.addColorStop(1, '#061614');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(200,255,230,.045)';
  for (let y = 11; y < H; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < W; x += 22) g.fillRect(x, y, 1.4, 1.4);
  // 고리 안 원판
  gr = g.createRadialGradient(cx, cy - R * 0.2, R * 0.1, cx, cy, R);
  gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(0.75, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R - 8, 0, TAU); g.fill();
  // 고리: 빛무리 → 홈 → 위 빛줄
  g.save(); g.shadowColor = 'rgba(184,243,90,.45)'; g.shadowBlur = 22;
  g.strokeStyle = '#0d332e'; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); g.restore();
  gr = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  gr.addColorStop(0, '#2f7a6b'); gr.addColorStop(0.5, '#1b5348'); gr.addColorStop(1, '#2a6d60');
  g.strokeStyle = gr; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R + 4.5, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(214,255,160,.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, R - 5, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(214,255,160,.18)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R + 2, 0, TAU); g.stroke();
  // 둘레 어둡게
  gr = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.45, cx, cy, Math.max(W, H) * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);

  // 천천히 도는 점무늬 고리 두 겹
  const d2 = Math.min(dpr, 2);
  const mkDots = (radii, n, a) => {
    const side = Math.ceil(Math.max(...radii) * 2 + 8); const [c, q] = mk(Math.round(side * d2), Math.round(side * d2)); q.scale(d2, d2);
    q.fillStyle = `rgba(200,255,220,${a})`;
    radii.forEach((r, j) => { const m = Math.round(n * r / R); for (let i = 0; i < m; i += 1) { const aa = (i / m) * TAU; const big = i % 6 === 0; q.beginPath(); q.arc(side / 2 + Math.cos(aa) * r, side / 2 + Math.sin(aa) * r, big ? 1.8 : 1 + j * 0.2, 0, TAU); q.fill(); } });
    return { c, side };
  };
  dotsA = mkDots([R * 0.6, R * 1.34], 48, 0.22);
  dotsB = mkDots([R * 0.78, R * 1.62, R * 1.95], 30, 0.14);
  motes = Array.from({ length: 36 }, () => newMote(true));
}
function newMote(any) { return { a: rnd(0, TAU), r: any ? rnd(R * 0.2, Math.max(W, H) * 0.7) : rnd(R * 0.1, R * 0.4), v: rnd(6, 18), s: rnd(0.8, 2) }; }

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  cx = W / 2; cy = H * 0.5; R = Math.min(W, H) * 0.36;
  buildSized();
}

// ---------- 규칙(그대로) ----------
function reset() {
  ang = -Math.PI / 2; dir = 1; speed = 1.6; spikes = []; sparks = []; score = 0; alive = true; t = 0; trail = []; nextSpike = 1.2;
  caught = 0; streak = 0; streakT = 0; stage = 1; stageT = 0; pops = []; feverOn = false; ui.fever(false); ui.setIntensity(0);
  parts = []; waves = []; deadT = 0; happyT = 0; sq = 0; sqV = 0;
  addSpark();
}

function freeAngle(minFromPlayer) {
  for (let i = 0; i < 40; i += 1) {
    const a = Math.random() * TAU;
    if (adiff(a, ang) < minFromPlayer) continue;
    if (spikes.some((s) => adiff(a, s.a) < 0.35) || sparks.some((s) => adiff(a, s.a) < 0.3)) continue;
    return a;
  }
  return null;
}

function addSpark() { const a = freeAngle(0.9); if (a !== null) sparks.push({ a, life: 7, born: T }); }
function addSpike() {
  const a = freeAngle(1.0); if (a === null) return;
  spikes.push({ a, warn: 0.9, life: 4.5 + Math.random() * 3, side: Math.random() < 0.5 ? -1 : 1, armed: false, seed: Math.random() });
}

function flip() {
  if (!alive) return;
  dir = -dir; pulse = 1; sound.beep(620, 0.04, 'square', 0.05);
  // 손맛: 눌림 + 작은 파동 + 뒤로 튀는 빛
  sq = 1; sqV = 0;
  const [x, y] = pos(ang);
  waves.push({ x, y, r0: 10, r1: 38, life: 0, max: 0.32, rgb: '255,190,110', w: 2.5 });
  const tg = ang - dir * Math.PI / 2; // 이전 진행 방향
  for (let i = 0; i < 6; i += 1) {
    const a = tg + rnd(-0.6, 0.6); const v = rnd(60, 160);
    addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.25, 0.45), s: rnd(1.5, 3), col: '#ffd08a', kind: 'dot' });
  }
}

let last = 0;
function frame(ts) {
  const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts;
  if (ctx) {
    T += dt;
    if (alive && spikes) step(dt);
    else idle(dt);
    fx(dt);
    draw();
  }
  requestAnimationFrame(frame);
}

function step(dt) {
  t += dt;
  ang = (ang + dir * speed * dt + TAU) % TAU;
  pushTrail(dt);
  const maxSpikes = Math.min(2 + Math.floor(caught / 6), 6);
  nextSpike -= dt;
  if (nextSpike <= 0 && spikes.length < maxSpikes) { addSpike(); nextSpike = Math.max(0.5, 1.6 - caught * 0.04); }
  spikes.forEach((s) => { if (s.warn > 0) s.warn -= dt; else s.life -= dt; });
  spikes = spikes.filter((s) => s.life > 0);
  spikes.forEach((s) => { if (s.warn <= 0 && !s.armed) armFx(s); });
  sparks.forEach((s) => { s.life -= dt; });
  sparks = sparks.filter((s) => s.life > 0);
  if (!sparks.length) addSpark();
  // 잡기
  sparks = sparks.filter((s) => {
    if (adiff(s.a, ang) < 0.13) {
      caught += 1; score += feverOn ? 2 : 1; ui.setScore(score); speed = Math.min(1.6 + caught * 0.06, 4.2);
      sound.beep(700 + (caught % 8) * 60, 0.08, 'triangle');
      ui.feel('good', { sound: false, flash: false });
      collectFx(s); chain(1); checkStage();
      return false;
    }
    return true;
  });
  if (sparks.length < 1 + (caught > 15 ? 1 : 0)) addSpark();
  // 아슬: 수정 옆을 가까이 지나가면 보너스(정해진 거리, 운 아님)
  spikes.forEach((s) => {
    if (s.warn > 0 || s.paid) return;
    const d = adiff(s.a, ang);
    if (s.min === undefined || d < s.min) s.min = d;
    if (s.min < 0.2 && d > 0.3) { s.paid = true; nearFx(s); }
  });
  streakT -= dt;
  if (streak > 0 && streakT <= 0) { streak = 0; setFever(false); }
  stageT = Math.max(0, stageT - dt);
  // 부딪힘
  if (spikes.some((s) => s.warn <= 0 && adiff(s.a, ang) < 0.11)) {
    alive = false; sound.beep(150, 0.35, 'sawtooth', 0.12); buzz(80);
    ui.feel('fail', { sound: false, flash: false, vibrate: false }); streak = 0; setFever(false);
    deathFx();
    setTimeout(() => ui.over(score), 600);
  }
  pulse = Math.max(0, pulse - dt * 4);
}

// 시작 전: 톡이 혼자 돌며 가끔 방향을 바꾼다
function idle(dt) {
  if (spikes && !alive) { pulse = Math.max(0, pulse - dt * 4); deadT += dt; trail = trail.filter((p) => (p.age += dt) < 0.25); return; }
  ang = (ang + dir * 1.1 * dt + TAU) % TAU;
  pushTrail(dt);
  idleFlip -= dt;
  if (idleFlip <= 0) { idleFlip = rnd(1.6, 3); dir = -dir; sq = 1; sqV = 0; pulse = 0.6; }
  pulse = Math.max(0, pulse - dt * 4);
}

function pushTrail(dt) {
  trail.forEach((p) => { p.age += dt; });
  trail.push({ a: ang, age: 0 });
  trail = trail.filter((p) => p.age < 0.24);
}

// ---------- 효과 ----------
function addPart(p) { if (parts.length < maxParts()) parts.push(p); }
function bump(n) { if (!reduce) shake = Math.max(shake, n); }
function pos(a, r = R) { return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }

function collectFx(s) {
  const [x, y] = pos(s.a);
  waves.push({ x, y, r0: 6, r1: 46, life: 0, max: 0.45, rgb: '200,255,120', w: 3 });
  const n = reduce ? 5 : 14;
  for (let i = 0; i < n; i += 1) {
    const a = rnd(0, TAU); const v = rnd(70, 210);
    addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.35, 0.7), s: rnd(2, 4), col: i % 3 ? '#d6ff8a' : '#ffffff', kind: i % 2 ? 'star' : 'dot', rot: rnd(0, TAU), rv: rnd(-8, 8) });
  }
  scorePop = 1; happyT = 0.45;
  if (caught % 10 === 0) { flashA = reduce ? 0.06 : 0.12; flashRGB = '210,255,150'; waves.push({ x: cx, y: cy, r0: R * 0.2, r1: R * 0.95, life: 0, max: 0.6, rgb: '200,255,120', w: 2 }); }
}

function setFever(on) { if (on === feverOn) return; feverOn = on; ui.fever(on); }
function chain(n) {
  streak += n; streakT = 3.6; ui.event('combo', streak);
  if (streak >= 5) setFever(true);
}
function nearFx(s) {
  score += 1; ui.setScore(score); ui.event('perfect', 1);
  ui.feel('perfect', { n: streak, flash: false, hitstop: false });
  const [x, y] = pos(ang);
  pops.push({ x, y: y - 26, life: 0.8 });
  waves.push({ x, y, r0: 8, r1: 54, life: 0, max: 0.4, rgb: '255,240,170', w: 3 });
  for (let i = 0; i < (reduce ? 4 : 10); i += 1) { const a = rnd(0, TAU); const v = rnd(60, 190); addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.3, 0.6), s: rnd(1.5, 3.5), col: '#fff6b0', kind: 'star', rot: rnd(0, TAU), rv: rnd(-8, 8) }); }
  scorePop = 1; chain(2);
}
function checkStage() {
  const n = 1 + Math.floor((speed - 1.6) / 0.4);
  if (n > stage) {
    stage = n; stageT = 1.5; ui.setIntensity(Math.min(1, (stage - 1) / 6));
    ui.feel('combo', { n: stage, flash: 'accent', flashMs: 220 });
    waves.push({ x: cx, y: cy, r0: R * 0.3, r1: R * 1.25, life: 0, max: 0.7, rgb: '214,255,160', w: 3 });
  }
}

function armFx(s) {
  s.armed = true;
  const [x, y] = pos(s.a);
  waves.push({ x, y, r0: 4, r1: 26, life: 0, max: 0.3, rgb: '210,225,240', w: 1.5 });
  sound.beep(1250, 0.03, 'sine', 0.025);
}

function deathFx() {
  const [x, y] = pos(ang);
  waves.push({ x, y, r0: 10, r1: 90, life: 0, max: 0.6, rgb: '255,170,90', w: 4 });
  waves.push({ x, y, r0: 6, r1: 50, life: -0.06, max: 0.45, rgb: '255,120,90', w: 2 });
  const n = reduce ? 10 : 30;
  for (let i = 0; i < n; i += 1) {
    const a = rnd(0, TAU); const v = rnd(60, 280);
    addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.5, 1.1), s: rnd(2, 5), col: ['#ffb347', '#ffd98a', '#ff8a3d', '#ffffff'][i % 4], kind: i % 3 ? 'dot' : 'shard', rot: rnd(0, TAU), rv: rnd(-10, 10) });
  }
  bump(10); flashA = reduce ? 0.08 : 0.16; flashRGB = '255,100,90';
}

function fx(dt) {
  parts.forEach((p) => { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - damp(3, dt); p.vx *= k; p.vy *= k; if (p.rv) p.rot += p.rv * dt; });
  parts = parts.filter((p) => p.life < p.max);
  waves.forEach((w) => { w.life += dt; }); waves = waves.filter((w) => w.life < w.max);
  flashA = Math.max(0, flashA - dt * 1.4);
  shake = Math.max(0, shake - dt * 32);
  sqV += (-sq * 320 - sqV * 13) * dt; sq += sqV * dt;
  scorePop = Math.max(0, scorePop - dt * 3.2);
  pops.forEach((q) => { q.life -= dt; q.y -= 40 * dt; }); pops = pops.filter((q) => q.life > 0);
  happyT = Math.max(0, happyT - dt);
  const sp = alive ? speed : 1.2;
  rot1 += dt * 0.05 * sp; rot2 -= dt * 0.03 * sp;
  const rate = reduce ? 0.4 : (0.5 + sp * 0.6);
  const maxR = Math.max(W, H) * 0.75;
  motes.forEach((m, i) => { m.r += m.v * rate * dt * (1 + m.r / R); if (m.r > maxR) motes[i] = newMote(false); });
}

// ---------- 톡(마스코트) ----------
// lx,ly: 보는 방향(-1~1), anim=true 면 시작·끝 화면용 혼자 움직임 + 짧은 빛 꼬리
function drawTok(g, s, mood, tt, anim = true, lx = 0, ly = 0) {
  g.save();
  if (anim) {
    let th = Math.PI * 0.78 + Math.sin(tt * 3) * 0.28;
    if (mood === 'hello') g.translate(Math.sin(tt * 1.6) * s * 0.06, Math.sin(tt * 3.2) * s * 0.06);
    else if (mood === 'happy') { const b = Math.abs(Math.sin(tt * 5.5)); g.translate(0, -b * s * 0.22); th = Math.PI / 2 + Math.sin(tt * 5.5) * 0.15; }
    else { g.translate(0, s * 0.06); th = Math.PI * 0.6; }
    // 짧은 빛 꼬리
    g.globalCompositeOperation = 'lighter';
    for (let i = 5; i >= 1; i -= 1) {
      const k = 1 - i / 6; const d = i * s * 0.17;
      g.globalAlpha = (mood === 'sad' ? 0.12 : 0.28) * k;
      g.drawImage(glowOrange, Math.cos(th) * d - s * 0.5 * k - s * 0.1, Math.sin(th) * d - s * 0.5 * k - s * 0.1, s * k + s * 0.2, s * k + s * 0.2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (lx === 0 && ly === 0 && mood !== 'sad') { lx = -Math.cos(th) * 0.6; ly = -Math.sin(th) * 0.4; }
  }
  const r = s * 0.5;
  // 빛무리
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = mood === 'sad' ? 0.2 : 0.6 + Math.sin(tt * 4) * 0.08;
  g.drawImage(glowOrange, -s * 0.9, -s * 0.9, s * 1.8, s * 1.8);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // 몸
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r);
  if (mood === 'sad') { gr.addColorStop(0, '#f6dcc0'); gr.addColorStop(0.6, '#c98a58'); gr.addColorStop(1, '#8a5530'); }
  else { gr.addColorStop(0, '#fff7da'); gr.addColorStop(0.4, '#ffc45e'); gr.addColorStop(0.85, '#ff8a26'); gr.addColorStop(1, '#ee6a1c'); }
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  // 아래 테두리 빛
  g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = s * 0.04; g.beginPath(); g.arc(0, 0, r * 0.9, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  // 윗빛
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.45, r * 0.2, r * 0.11, -0.6, 0, TAU); g.fill();
  // 볼
  g.fillStyle = 'rgba(255,90,90,.28)';
  g.beginPath(); g.ellipse(-s * 0.24 + lx * s * 0.05, s * 0.1, s * 0.08, s * 0.05, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(s * 0.24 + lx * s * 0.05, s * 0.1, s * 0.08, s * 0.05, 0, 0, TAU); g.fill();
  // 눈
  const ox = lx * s * 0.08; const oy = ly * s * 0.06 + (mood === 'sad' ? s * 0.04 : 0);
  const ex = s * 0.14;
  g.fillStyle = '#4a2410'; g.strokeStyle = '#4a2410'; g.lineCap = 'round';
  if (mood === 'happy') {
    g.lineWidth = s * 0.055;
    [-1, 1].forEach((k) => { g.beginPath(); g.arc(k * ex + ox, oy + s * 0.01, s * 0.05, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
  } else {
    const blink = (tt % 2.9) > 2.78 ? 0.15 : 1;
    const ey = mood === 'sad' ? 0.8 : 1;
    [-1, 1].forEach((k) => {
      g.beginPath(); g.ellipse(k * ex + ox, oy - s * 0.02, s * 0.052, s * 0.064 * blink * ey, 0, 0, TAU); g.fill();
      if (blink === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(k * ex + ox - s * 0.016, oy - s * 0.045, s * 0.017, 0, TAU); g.fill(); g.fillStyle = '#4a2410'; }
    });
    if (mood === 'sad') { g.lineWidth = s * 0.03; [-1, 1].forEach((k) => { g.beginPath(); g.moveTo(k * ex + ox - k * s * 0.07, oy - s * 0.13); g.lineTo(k * ex + ox + k * s * 0.03, oy - s * 0.16); g.stroke(); }); }
  }
  g.lineWidth = s * 0.035; g.beginPath();
  if (mood === 'happy') { g.fillStyle = '#8a3214'; g.arc(ox, oy + s * 0.1, s * 0.06, 0, Math.PI); g.closePath(); g.fill(); }
  else if (mood === 'sad') { g.arc(ox, oy + s * 0.18, s * 0.05, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else { g.arc(ox, oy + s * 0.07, s * 0.045, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  g.restore();
}

// ---------- 수정(가시): 짙은 흑연빛 결정 ----------
// 기둥 모양 결정 여러 개가 한 덩어리: [각도, 길이, 너비] (x=바깥). 뒤에 있는 것부터
const SHARDS = [[-1.0, 14, 9], [0.95, 13, 8.5], [-0.44, 23, 11], [0.4, 21, 10.5], [0.02, 31, 14]];
function drawCrystal(g, k) {
  for (const [a, L0, w0] of SHARDS) {
    const L = L0 * k; const w = w0 * k / 2;
    g.save(); g.rotate(a);
    const body = L * 0.66;
    // 왼쪽 면(밝음), 오른쪽 면(어두움), 가운데 모서리
    g.fillStyle = '#6d7b89';
    g.beginPath(); g.moveTo(-3 * k, -w); g.lineTo(body, -w); g.lineTo(L, 0); g.lineTo(-3 * k, 0); g.closePath(); g.fill();
    g.fillStyle = '#242b33';
    g.beginPath(); g.moveTo(-3 * k, 0); g.lineTo(L, 0); g.lineTo(body, w); g.lineTo(-3 * k, w); g.closePath(); g.fill();
    g.fillStyle = 'rgba(160,200,230,.22)';
    g.beginPath(); g.moveTo(body, -w); g.lineTo(L, 0); g.lineTo(body, 0); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(205,235,255,.45)'; g.lineWidth = 1; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-3 * k, -w); g.lineTo(body, -w); g.lineTo(L, 0); g.lineTo(body, w); g.lineTo(-3 * k, w); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(-3 * k, 0); g.lineTo(L, 0); g.stroke();
    g.restore();
  }
}

function star4(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  g.moveTo(0, -s); g.quadraticCurveTo(s * 0.16, -s * 0.16, s, 0); g.quadraticCurveTo(s * 0.16, s * 0.16, 0, s);
  g.quadraticCurveTo(-s * 0.16, s * 0.16, -s, 0); g.quadraticCurveTo(-s * 0.16, -s * 0.16, 0, -s); g.fill(); g.restore();
}

// ---------- 그리기 ----------
function draw() {
  ctx.drawImage(bgC, 0, 0, W, H);
  ctx.save();
  if (shake > 0) ctx.translate(rnd(-shake, shake) * 0.6, rnd(-shake, shake) * 0.6);
  // 도는 점무늬(시차)
  if (dotsA) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot1); ctx.drawImage(dotsA.c, -dotsA.side / 2, -dotsA.side / 2, dotsA.side, dotsA.side); ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot2); ctx.drawImage(dotsB.c, -dotsB.side / 2, -dotsB.side / 2, dotsB.side, dotsB.side); ctx.restore();
  }
  // 떠다니는 먼지
  ctx.fillStyle = '#d8ffe8';
  motes.forEach((m) => {
    const x = cx + Math.cos(m.a) * m.r; const y = cy + Math.sin(m.a) * m.r;
    ctx.globalAlpha = clamp((m.r - R * 0.1) / R, 0, 1) * 0.28; ctx.fillRect(x, y, m.s, m.s);
  });
  ctx.globalAlpha = 1;
  // 가운데 점수
  if (spikes) {
    const k = 1 + easeOutBack(1 - scorePop) * 0 + scorePop * 0.22;
    ctx.save(); ctx.translate(cx, cy + 4); ctx.scale(k, k);
    ctx.font = `900 ${Math.round(R * 0.7)}px system-ui, -apple-system, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(184,243,90,${0.16 + scorePop * 0.4})`; ctx.fillText(String(score), 0, 0);
    ctx.restore();
  }
  // 고리 반응: 뒤집을 때 번쩍 + 톡 주변 길이 밝아짐
  ctx.globalCompositeOperation = 'lighter';
  if (pulse > 0) { ctx.strokeStyle = `rgba(214,255,160,${pulse * 0.35})`; ctx.lineWidth = 10 + pulse * 6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); }
  const lit = alive || !spikes ? 1 : Math.max(0, 1 - deadT * 2);
  [[0.7, 0.07], [0.38, 0.12], [0.16, 0.2]].forEach(([span, a]) => {
    ctx.strokeStyle = `rgba(255,170,80,${a * lit})`; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx, cy, R, ang - span, ang + span); ctx.stroke();
  });
  // 속도 줄: 빨라질수록
  const spd = clamp((speed - 2) / 2.2, 0, 1);
  if (alive && spikes && spd > 0 && !reduce) {
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i += 1) {
      const ph = (T * (0.9 + speed * 0.35) + i / 9) % 1;
      const off = [-30, 24, -44, 36, -20, 48, -56, 16, 60][i];
      const a0 = ang - dir * (0.12 + ph * 1.1); const len = 0.06 + 0.16 * spd;
      ctx.strokeStyle = `rgba(220,255,235,${spd * 0.32 * (1 - ph)})`; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, R + off, Math.min(a0, a0 - dir * len), Math.max(a0, a0 - dir * len)); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  ctx.globalCompositeOperation = 'source-over';

  if (spikes) {
    // 불꽃(초록): 가까우면 톡 쪽으로 끌려가는 모습
    sparks.forEach((s) => {
      const d = sdiff(ang, s.a); const near = Math.abs(d) < 0.5 && alive ? 1 - Math.abs(d) / 0.5 : 0;
      const a = s.a + d * near * 0.45;
      const [x, y] = pos(a, R - near * 3);
      const born = clamp((T - (s.born ?? -9)) / 0.35, 0, 1); const sc = easeOutBack(born) * (1 + Math.sin(T * 8 + s.a * 5) * 0.12) * (1 + near * 0.3);
      const blink = s.life < 1.5 && Math.floor(T * 8) % 2;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = blink ? 0.3 : 0.75;
      ctx.drawImage(glowLime, x - 24 * sc, y - 24 * sc, 48 * sc, 48 * sc);
      if (near > 0) {
        const [px, py] = pos(ang);
        ctx.strokeStyle = `rgba(210,255,140,${near * 0.4})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px, py); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = blink ? 0.45 : 1;
      ctx.fillStyle = '#c8ff6a'; star4(ctx, x, y, 10 * sc, T * 1.6 + s.a);
      ctx.fillStyle = '#ffffff'; star4(ctx, x, y, 4.5 * sc, -T * 2 + s.a);
      ctx.globalAlpha = 1;
    });
    // 수정
    const k0 = clamp(R / 140, 0.8, 1.3);
    spikes.forEach((s) => {
      const [x, y] = pos(s.a);
      let k = k0; let al = 1;
      if (s.warn > 0) { const p = 1 - s.warn / 0.9; k *= 0.35 + 0.65 * easeOutBack(clamp(p, 0, 1)) * 0.85; al = 0.42; }
      if (s.life < 0.35) k *= Math.max(0.01, s.life / 0.35);
      // 경고 빛(짧게, 부드럽게)
      ctx.globalCompositeOperation = 'lighter';
      const blinkA = s.warn > 0 ? 0.3 + 0.3 * (Math.sin(T * 22) * 0.5 + 0.5) : 0.13 + 0.04 * Math.sin(T * 3 + s.seed * 9);
      ctx.globalAlpha = blinkA; const gs = 70 * k0;
      ctx.drawImage(glowWarn, x - gs / 2, y - gs / 2, gs, gs);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = al;
      ctx.save(); ctx.translate(x, y); ctx.rotate(s.a + (s.side < 0 ? Math.PI : 0) + (s.seed - 0.5) * 0.4);
      drawCrystal(ctx, k); ctx.restore();
      ctx.globalAlpha = 1;
    });
  }

  // 빛 꼬리(호 모양): 고리를 따라 가늘어지는 띠
  if (trail.length > 1) {
    ctx.globalCompositeOperation = 'lighter';
    const dead = spikes && !alive;
    [[17, 0.16, '255,140,50'], [9, 0.3, '255,190,90'], [3.5, 0.55, '255,240,190']].forEach(([wd, al, rgb]) => {
      ctx.fillStyle = `rgba(${rgb},${al * (dead ? 0.4 : 1)})`; ctx.beginPath();
      for (let i = 0; i < trail.length; i += 1) { const p = trail[i]; const [x, y] = pos(p.a, R - wd * (1 - p.age / 0.24) / 2); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      for (let i = trail.length - 1; i >= 0; i -= 1) { const p = trail[i]; const [x, y] = pos(p.a, R + wd * (1 - p.age / 0.24) / 2); ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
  }

  // 톡
  {
    const [px, py] = pos(ang);
    const th = ang + dir * Math.PI / 2; // 진행 방향
    const s = 30;
    const dead = spikes && !alive;
    const mood = dead ? 'sad' : happyT > 0 ? 'happy' : 'hello';
    ctx.save(); ctx.translate(px, py);
    const st = alive ? Math.min(0.14, (speed - 1.6) * 0.05) : 0;
    const a = 1 - 0.3 * sq + st; const b = 1 + 0.24 * sq - st * 0.6;
    ctx.rotate(th); ctx.scale(a, b); ctx.rotate(-th);
    if (dead) { const k = Math.max(0.55, 1 - deadT * 0.8); ctx.scale(k, k); }
    drawTok(ctx, s, mood, T, false, Math.cos(th), Math.sin(th));
    ctx.restore();
  }

  // 파동
  waves.forEach((w) => {
    if (w.life < 0) return;
    const k = w.life / w.max; const r = w.r0 + (w.r1 - w.r0) * easeOutCubic(k);
    ctx.strokeStyle = `rgba(${w.rgb},${(1 - k) * 0.85})`; ctx.lineWidth = w.w * (1 - k) + 0.5;
    ctx.beginPath(); ctx.arc(w.x, w.y, r, 0, TAU); ctx.stroke();
  });
  // 파티클
  parts.forEach((p) => {
    const k = p.life / p.max; ctx.globalAlpha = 1 - k * k; ctx.fillStyle = p.col;
    if (p.kind === 'star') star4(ctx, p.x, p.y, p.s * 1.5 * (1 - k * 0.5), p.rot);
    else if (p.kind === 'shard') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.moveTo(-p.s, 0); ctx.lineTo(0, -p.s * 0.5); ctx.lineTo(p.s, 0); ctx.lineTo(0, p.s * 0.5); ctx.fill(); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 - k * 0.6), 0, TAU); ctx.fill(); }
  });
  ctx.globalAlpha = 1;
  if (spikes) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (alive) {
      // 속도 단계: 점 7개(켜진 만큼이 지금 단계)
      for (let i = 0; i < 7; i += 1) { ctx.fillStyle = i < stage ? 'rgba(214,255,160,.85)' : 'rgba(214,255,160,.18)'; ctx.beginPath(); ctx.arc(cx + (i - 3) * 14, cy + R + 36, 3.2, 0, TAU); ctx.fill(); }
      ctx.font = '800 12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(214,255,160,.6)'; ctx.fillText(`${ui.t('stage')} ${stage}`, cx, cy + R + 54);
      if (feverOn) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,214,120,${0.25 + Math.sin(T * 9) * 0.1})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R + 12, 0, TAU); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    }
    if (stageT > 0 && alive) { const k = Math.min(1, stageT / 0.3); ctx.globalAlpha = k; ctx.font = '900 24px system-ui, sans-serif'; ctx.fillStyle = '#e6ffb8'; ctx.fillText(`${ui.t('stage')} ${stage}`, cx, cy - R - 38 - (1.5 - stageT) * 8); ctx.globalAlpha = 1; }
    pops.forEach((q) => { ctx.globalAlpha = Math.min(1, q.life * 2.5); ctx.font = '900 18px system-ui, sans-serif'; ctx.fillStyle = '#fff2a6'; ctx.fillText(`${ui.t('near')} +1`, q.x, q.y); });
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (flashA > 0) { ctx.fillStyle = `rgba(${flashRGB},${flashA})`; ctx.fillRect(0, 0, W, H); }
}

ui = mountShell({
  id: 'ringflip', name: 'Ringflip', color: '#10302c', accent: '#b8f35a', strings: STR,
  demo: 'tap',
  music: { bpm: 118, key: 'A', scale: 'minor', mood: 'drive' }, events: ['perfect', 'combo'],
  drawMascot(g, s, mood, tt) { drawTok(g, s, mood, tt, true); },
  onStart() { resize(); reset(); },
  drawCardArt(g, CW, CH) {
    g.save();
    g.shadowColor = 'rgba(184,243,90,.5)'; g.shadowBlur = 40;
    g.strokeStyle = 'rgba(47,122,107,.75)'; g.lineWidth = 30;
    g.beginPath(); g.arc(CW / 2, CH - 60, 380, Math.PI, TAU); g.stroke();
    g.shadowBlur = 0; g.strokeStyle = 'rgba(214,255,160,.4)'; g.lineWidth = 3;
    g.beginPath(); g.arc(CW / 2, CH - 60, 368, Math.PI, TAU); g.stroke();
    g.restore();
    const a = Math.PI * 1.22; const x = CW / 2 + Math.cos(a) * 380; const y = CH - 60 + Math.sin(a) * 380;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 1; i <= 12; i += 1) { const k = i / 12; const a0 = a - 0.04 * (13 - i); const a1 = a - 0.04 * (12 - i); g.strokeStyle = `rgba(255,170,70,${k * 0.45})`; g.lineWidth = 6 + k * 40; g.beginPath(); g.arc(CW / 2, CH - 60, 380, a0, a1); g.stroke(); }
    g.restore();
    g.save(); g.translate(x, y); drawTok(g, 96, 'happy', 0.3, false, 0.6, -0.4); g.restore();
  },
});
resize();
window.addEventListener('resize', resize);
onTap(ui.canvas, flip);
document.addEventListener('keydown', (e) => { if (e.code === 'Space') flip(); });
requestAnimationFrame(frame);
// 자동 시험용(주소에 ?auto 가 있을 때만)
if (new URLSearchParams(location.search).has('auto')) window.__mgAuto = () => ({ alive, ang, dir, speed, spikes: (spikes || []).map((s) => ({ a: s.a, warn: s.warn })), sparks: sparks.map((s) => s.a) });
