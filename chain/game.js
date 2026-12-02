import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: {
    subtitle: '한 번 탭, 연쇄 폭발',
    how: '판마다 탭은 딱 한 번! 빛에 닿은 점도 같이 터져요. 목표만큼 터뜨리면 통과예요.',
    level: '{n}판', tapOnce: '한 번만 탭!', clear: '통과!', miss: '아깝다!',
    bestChain: '최고 연쇄 {n}', record: '연쇄 신기록!', chainOf: '연쇄 {n}',
  },
  en: {
    subtitle: 'One tap. Big chain.',
    how: 'One tap per level. Any dot that hits a blast blasts too. Pop enough to clear!',
    level: 'Lv {n}', tapOnce: 'One tap only!', clear: 'Clear!', miss: 'So close!',
    bestChain: 'Best chain {n}', record: 'New best chain!', chainOf: 'Chain {n}',
  },
  zh: {
    subtitle: '点一下，连环开花',
    how: '每关只能点一次，碰到光圈的点也会炸开，炸够数量就过关！',
    level: '第{n}关', tapOnce: '只能点一次！', clear: '过关！', miss: '差一点！',
    bestChain: '最高连锁 {n}', record: '连锁新纪录！', chainOf: '连锁 {n}',
  },
};

const TAU = Math.PI * 2;
const COLORS = ['#3bceac', '#ee4266', '#ffd23f', '#7b9cff', '#c77dff', '#ff9f43'];
const GROW = 0.28; const HOLD = 1.2; const SHRINK = 0.32;
const TOP = 46; // 위쪽 글자 자리
const GOLD = '#ffd23f'; const BG = '#0b2027';
const DPR = Math.min(window.devicePixelRatio || 1, 3);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PMAX = RM ? 80 : 250;

let ui; let ctx; let W = 0; let H = 0;
let dots; let blooms; let parts; let floats;
let level; let lives; let score; let popped; let need; let total;
let state = 'idle'; // idle | aim | chain | result | dead
let resultT = 0; let resultOk = false; let allPop = false; let chainK = 0; let lastBeep = 0; let t = 0;
let dotR; let bloomR;
let bestChain = 0; let newChainRec = false; let bigFired = 0;
const BCKEY = 'mg.chain.bestChain';
const loadBest = () => { try { return Number(JSON.parse(localStorage.getItem(BCKEY))) || 0; } catch { return 0; } };
const saveBest = (v) => { try { localStorage.setItem(BCKEY, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
// 보기 전용
let bgImg = null; let vigImg = null; let seedSpr = {}; let flowerSpr = {};
let bokeh = []; let motes = []; let waves = []; let links = []; let petals = [];
let vineK = 0; let goalPop = 0; let mKick = 0; let shake = 0; let burstT = -1; let wflash = 0; let rflash = 0; let msgT = 0; let gt = 0;

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const mixW = (hex, k) => { // 흰색 쪽으로 섞기
  const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const backOut = (x) => { const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * DPR)); c.height = Math.max(1, Math.ceil(h * DPR));
  const g = c.getContext('2d'); g.scale(DPR, DPR);
  return { c, g };
}
function radial(stops, size = 64) {
  const { c, g } = mk(size, size);
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return c;
}
const BOKEH = {}; const GLOW = {};
[...COLORS, '#ffffff', '#9be8ff'].forEach((c) => {
  BOKEH[c] = radial([[0, rgba(c, 0.18)], [0.75, rgba(c, 0.22)], [0.9, rgba(c, 0.3)], [1, rgba(c, 0)]]);
  GLOW[c] = radial([[0, rgba(c, 0.9)], [0.25, rgba(c, 0.4)], [1, rgba(c, 0)]]);
});
const spr = (img, x, y, s) => ctx.drawImage(img, x - s / 2, y - s / 2, s, s);

// 빛나는 씨앗(점) 하나: 바깥 빛 + 안쪽 그라데이션 + 반짝 점
function bakeSeed(col) {
  const S = dotR * 6; const { c, g } = mk(S, S); const m = S / 2;
  const glow = g.createRadialGradient(m, m, dotR * 0.5, m, m, m);
  glow.addColorStop(0, rgba(col, 0.55)); glow.addColorStop(0.4, rgba(col, 0.18)); glow.addColorStop(1, rgba(col, 0));
  g.fillStyle = glow; g.fillRect(0, 0, S, S);
  const core = g.createRadialGradient(m - dotR * 0.3, m - dotR * 0.35, 0, m, m, dotR);
  core.addColorStop(0, '#ffffff'); core.addColorStop(0.35, mixW(col, 0.55)); core.addColorStop(1, col);
  g.fillStyle = core; g.beginPath(); g.arc(m, m, dotR, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(0.8, dotR * 0.12);
  g.beginPath(); g.arc(m, m, dotR * 0.92, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
  return c;
}
// 꽃 모양 빛(터짐): 꽃잎 두 겹 + 가운데 빛 + 테두리. 반지름 1 기준으로 그려 두고 키워 쓴다.
function bakeFlower(col) {
  const S = 128; const { c, g } = mk(S, S); const m = S / 2; const r = m;
  g.globalCompositeOperation = 'lighter';
  const fill = g.createRadialGradient(m, m, 0, m, m, r);
  fill.addColorStop(0, rgba(col, 0.38)); fill.addColorStop(0.6, rgba(col, 0.16)); fill.addColorStop(0.92, rgba(col, 0.12)); fill.addColorStop(1, rgba(col, 0));
  g.fillStyle = fill; g.beginPath(); g.arc(m, m, r, 0, TAU); g.fill();
  const petal = (n, len, wid, off, a0, alpha) => {
    for (let i = 0; i < n; i += 1) {
      g.save(); g.translate(m, m); g.rotate(a0 + (i / n) * TAU);
      const pg = g.createLinearGradient(0, -off, 0, -off - len);
      pg.addColorStop(0, rgba(col, alpha * 0.4)); pg.addColorStop(0.6, rgba(col, alpha)); pg.addColorStop(1, `rgba(255,255,255,${alpha * 0.6})`);
      g.fillStyle = pg; g.beginPath();
      g.moveTo(0, -off); g.bezierCurveTo(wid, -off - len * 0.3, wid * 0.8, -off - len * 0.85, 0, -off - len);
      g.bezierCurveTo(-wid * 0.8, -off - len * 0.85, -wid, -off - len * 0.3, 0, -off);
      g.fill(); g.restore();
    }
  };
  petal(8, r * 0.78, r * 0.2, r * 0.12, 0, 0.42);
  petal(8, r * 0.48, r * 0.14, r * 0.08, Math.PI / 8, 0.5);
  const core = g.createRadialGradient(m, m, 0, m, m, r * 0.28);
  core.addColorStop(0, 'rgba(255,255,255,.95)'); core.addColorStop(0.4, rgba(col, 0.6)); core.addColorStop(1, rgba(col, 0));
  g.fillStyle = core; g.beginPath(); g.arc(m, m, r * 0.28, 0, TAU); g.fill();
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = rgba(col, 0.85); g.lineWidth = 1.5;
  g.beginPath(); g.arc(m, m, r * 0.955, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.8;
  g.beginPath(); g.arc(m, m, r * 0.93, 0, TAU); g.stroke();
  return c;
}

function bakeBg() {
  const { c, g } = mk(W, H);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#030b16'); sky.addColorStop(0.45, '#06192a'); sky.addColorStop(1, '#0b2c33');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // 물 위에서 내려오는 달빛 기둥
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i += 1) {
    const x = W * (0.15 + i * 0.25) + Math.sin(i * 7) * 20; const w = 40 + i * 12;
    const rg = g.createLinearGradient(0, 0, 0, H * 0.75);
    rg.addColorStop(0, 'rgba(120,220,230,.07)'); rg.addColorStop(1, 'rgba(120,220,230,0)');
    g.fillStyle = rg; g.beginPath(); g.moveTo(x - w * 0.3, 0); g.lineTo(x + w * 0.3, 0); g.lineTo(x + w * 1.4, H * 0.75); g.lineTo(x - w * 0.6, H * 0.75); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  // 밤 정원: 바닥 풀잎 실루엣 두 겹
  const blades = (n, hMax, col, rim, seed) => {
    for (let i = 0; i < n; i += 1) {
      const x = ((i + 0.5) / n) * W + Math.sin(i * 12.9 + seed) * 14; const hh = hMax * (0.45 + 0.55 * Math.abs(Math.sin(i * 3.7 + seed)));
      const bend = Math.sin(i * 1.7 + seed) * hh * 0.35; const wd = 5 + (i % 3) * 3;
      g.beginPath(); g.moveTo(x - wd, H); g.quadraticCurveTo(x - wd * 0.3, H - hh * 0.5, x + bend, H - hh);
      g.quadraticCurveTo(x + wd * 0.5, H - hh * 0.5, x + wd, H); g.closePath();
      g.fillStyle = col; g.fill(); g.strokeStyle = rim; g.lineWidth = 1; g.stroke();
    }
  };
  blades(Math.ceil(W / 22), H * 0.13, '#061a20', 'rgba(59,206,172,.12)', 1);
  blades(Math.ceil(W / 30), H * 0.08, '#03100f', 'rgba(255,210,63,.08)', 5);
  bgImg = c;
  const v = mk(W, H);
  const vg = v.g.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.72);
  vg.addColorStop(0, 'rgba(0,5,10,0)'); vg.addColorStop(1, 'rgba(0,5,10,.55)');
  v.g.fillStyle = vg; v.g.fillRect(0, 0, W, H);
  vigImg = v.c;
  bokeh = [];
  const bc = ['#3bceac', '#7b9cff', '#9be8ff', '#c77dff', '#ffd23f'];
  for (let i = 0; i < 16; i += 1) {
    bokeh.push({ x: Math.random() * W, y: Math.random() * H, r: 18 + Math.random() * 46, c: bc[i % bc.length], v: 6 + Math.random() * 14, ph: Math.random() * TAU, a: 0.2 + Math.random() * 0.35 });
  }
  motes = [];
  for (let i = 0; i < 40; i += 1) motes.push({ x: Math.random() * W, y: Math.random() * H, v: 4 + Math.random() * 10, ph: Math.random() * TAU });
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  const s = Math.min(W, H - TOP);
  dotR = Math.max(6, s * 0.018);
  bloomR = s * 0.13;
  if (W > 0 && H > 0) {
    bakeBg();
    seedSpr = {}; COLORS.forEach((c) => { seedSpr[c] = bakeSeed(c); });
    if (!flowerSpr.ffffff) { [...COLORS, '#ffffff'].forEach((c) => { flowerSpr[c.slice(1)] = bakeFlower(c); }); }
  }
}

// 목표 개수: 점이 얼마나 촘촘한지(터짐 하나가 평균 몇 점에 닿는지)로 정한다.
// 가볍게 아무 데나 눌러도 열 번에 세 번쯤(30~44%)은 통과하도록 시뮬레이션(화면 4종, 판 1~14)으로 맞춘 표.
// 옛 목표(N의 13%→86%)는 아무 데나 눌렀을 때 통과가 6~10%여서 너무 높았다.
const FILL = [[0.4, 0.07], [0.6, 0.11], [1.0, 0.17], [1.35, 0.26], [1.6, 0.41], [1.9, 0.63], [2.1, 0.8], [2.6, 0.9]];
function goalFor(N) {
  const b = (N * Math.PI * bloomR * bloomR) / Math.max(1, W * (H - TOP));
  let f = FILL[FILL.length - 1][1];
  if (b <= FILL[0][0]) f = FILL[0][1];
  else for (let i = 1; i < FILL.length; i += 1) {
    if (b <= FILL[i][0]) { const [a0, f0] = FILL[i - 1]; const [a1, f1] = FILL[i]; f = f0 + ((f1 - f0) * (b - a0)) / (a1 - a0); break; }
  }
  return Math.max(2, Math.min(N, Math.round(N * f)));
}
function levelSpec(n) {
  const N = Math.min(14 + n * 4, 60);
  return { N, K: goalFor(N) };
}

function setupLevel() {
  const { N, K } = levelSpec(level);
  total = N; need = K; popped = 0; chainK = 0; allPop = false; bigFired = 0; newChainRec = false;
  dots = []; blooms = []; floats = []; waves = []; links = []; vineK = 0; goalPop = 0; burstT = -1;
  const sp = Math.min(W, H) * 0.1; // 초당 픽셀
  for (let i = 0; i < N; i += 1) {
    const a = Math.random() * TAU; const v = sp * (0.6 + Math.random() * 0.8) * (1 + level * 0.03);
    dots.push({
      x: dotR + Math.random() * (W - dotR * 2), y: TOP + dotR + Math.random() * (H - TOP - dotR * 2),
      vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: COLORS[i % COLORS.length], ph: Math.random() * TAU, born: t + Math.random() * 0.3,
    });
  }
  state = 'aim';
}

function reset() {
  level = 1; lives = 3; score = 0; parts = []; petals = []; t = 0; bestChain = loadBest();
  ui.setScore(0);
  setupLevel();
}

function addBloom(x, y, c, gen) {
  blooms.push({ x, y, c, gen, age: 0, r: 0, rot: Math.random() * TAU });
  waves.push({ x, y, c, age: 0 });
  if (waves.length > 60) waves.shift();
}

function tap(e) {
  if (state !== 'aim') return;
  const r = ui.canvas.getBoundingClientRect();
  addBloom(e.clientX - r.left, e.clientY - r.top, '#ffffff', 0);
  state = 'chain'; mKick = 1;
  sound.beep(240, 0.1, 'triangle', 0.1); buzz(10);
  ui.feel('tap', { sound: false });
}

function pop(d, gen, from) {
  popped += 1; chainK += 1;
  if (chainK === 10) ui.fever(true);
  addBloom(d.x, d.y, d.c, gen);
  if (from) { links.push({ x1: from.x, y1: from.y, x2: d.x, y2: d.y, c: d.c, life: 0.5 }); if (links.length > 80) links.shift(); }
  const n = RM ? 3 : 8;
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * TAU; const v = 40 + Math.random() * 90;
    parts.push({ x: d.x, y: d.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.3, c: d.c });
  }
  if (parts.length > PMAX) parts.splice(0, parts.length - PMAX);
  floats.push({ x: d.x, y: d.y, n: popped, life: 0.8 });
  ui.setScore(score + popped);
  mKick = Math.min(1.5, mKick + 0.25);
  if (popped === need) goalPop = 1;
  if (t - lastBeep > 0.045) {
    lastBeep = t;
    sound.beep(Math.min(330 * 1.06 ** chainK, 2400), 0.07, 'sine', 0.09);
  }
  if (popped % 4 === 0) buzz(6);
  // 큰 연쇄 손맛: 10, 20, 30개째마다 크게 한 번(10개째는 화면 톡, 20개째부터 번쩍임)
  if (popped === 10 || popped === 20 || popped === 30) { bigFired += 1; ui.feel(bigFired >= 2 ? 'big' : 'combo', { n: popped, sound: bigFired >= 2 }); }
}

function spawnPetals(x, y, n, sp, cols) {
  if (RM) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * TAU; const v = sp * (0.4 + Math.random());
    petals.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 8, s: 4 + Math.random() * 5, life: 1.2 + Math.random() * 0.8, c: cols[i % cols.length] });
  }
  if (petals.length > 160) petals.splice(0, petals.length - 160);
}

function finishRound() {
  ui.event('chain', popped); ui.fever(false);
  resultOk = popped >= need;
  allPop = popped === total;
  score += popped + (allPop ? total : 0);
  ui.setScore(score);
  msgT = 0;
  if (popped > bestChain && popped >= 5) { bestChain = popped; newChainRec = true; saveBest(bestChain); }
  if (resultOk) {
    ui.feel(allPop || newChainRec ? 'big' : 'clear', { sound: false });
    sound.beep(660, 0.1, 'triangle'); setTimeout(() => sound.beep(990, 0.14, 'triangle'), 110);
    burstT = 0; wflash = 0.5; // 화면 전체 꽃 터짐
    spawnPetals(W / 2, H / 2, allPop ? 90 : 50, Math.max(W, H) * 0.5, allPop ? COLORS : [GOLD, '#ffffff', '#ff9f43', '#3bceac']);
  } else {
    lives -= 1; sound.beep(180, 0.3, 'sawtooth', 0.1); buzz(60);
    shake = RM ? 0.2 : 1; rflash = 0.6; ui.feel('fail', { sound: false });
  }
  state = 'result'; resultT = 1.1;
}

let last = 0;
function frame(ts) {
  const dt = Math.min((ts - last) / 1000, 0.05) || 0; last = ts;
  if (ctx && W > 0) {
    gt += dt;
    if (dots && state !== 'idle' && state !== 'dead' && ui.timeScale !== 0) step(dt);
    stepFx(dt);
    draw(ts);
  }
  requestAnimationFrame(frame);
}

function step(dt) {
  t += dt;
  dots.forEach((d) => {
    d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.x < dotR) { d.x = dotR; d.vx = Math.abs(d.vx); }
    if (d.x > W - dotR) { d.x = W - dotR; d.vx = -Math.abs(d.vx); }
    if (d.y < TOP + dotR) { d.y = TOP + dotR; d.vy = Math.abs(d.vy); }
    if (d.y > H - dotR) { d.y = H - dotR; d.vy = -Math.abs(d.vy); }
  });
  blooms.forEach((b) => {
    b.age += dt;
    if (b.age < GROW) b.r = bloomR * (1 - (1 - b.age / GROW) ** 3);
    else if (b.age < GROW + HOLD) b.r = bloomR * (1 + Math.sin((b.age - GROW) * 9) * 0.025);
    else b.r = bloomR * Math.max(0, 1 - (b.age - GROW - HOLD) / SHRINK);
  });
  if (state === 'chain') {
    const hit = [];
    dots = dots.filter((d) => {
      for (const b of blooms) {
        if (b.r <= 0) continue;
        const dx = d.x - b.x; const dy = d.y - b.y; const rr = b.r + dotR;
        if (dx * dx + dy * dy < rr * rr) { hit.push([d, b.gen + 1, b]); return false; }
      }
      return true;
    });
    hit.forEach(([d, g, b]) => pop(d, g, b));
  }
  blooms = blooms.filter((b) => b.age < GROW + HOLD + SHRINK);
  if (state === 'chain' && blooms.length === 0) finishRound();
  parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94 ** (dt * 60); p.vy *= 0.94 ** (dt * 60); p.life -= dt; });
  parts = parts.filter((p) => p.life > 0);
  floats.forEach((f) => { f.y -= 28 * dt; f.life -= dt; });
  floats = floats.filter((f) => f.life > 0);
  if (state === 'result') {
    resultT -= dt;
    if (resultT <= 0) {
      if (lives <= 0) { state = 'dead'; ui.over(score); return; }
      if (resultOk) level += 1;
      setupLevel();
    }
  }
}

function stepFx(dt) {
  for (const b of bokeh) { b.y -= b.v * dt; b.x += Math.sin(gt * 0.3 + b.ph) * 4 * dt; if (b.y < -b.r) { b.y = H + b.r; b.x = Math.random() * W; } }
  for (const m of motes) { m.y -= m.v * dt; m.x += Math.sin(gt + m.ph) * 6 * dt; if (m.y < 0) { m.y = H; m.x = Math.random() * W; } }
  for (const w of waves) w.age += dt;
  waves = waves.filter((w) => w.age < 0.6);
  for (const l of links) l.life -= dt;
  links = links.filter((l) => l.life > 0);
  for (const p of petals) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97 ** (dt * 60); p.vy = p.vy * 0.97 ** (dt * 60) + 60 * dt; p.rot += p.vr * dt; p.life -= dt; }
  petals = petals.filter((p) => p.life > 0);
  if (dots) vineK += (Math.min(1, popped / need) - vineK) * ease(9, dt);
  goalPop = Math.max(0, goalPop - dt * 1.5);
  mKick = Math.max(0, mKick - dt * 2);
  shake = Math.max(0, shake - dt * 3);
  wflash = Math.max(0, wflash - dt * 1.4);
  rflash = Math.max(0, rflash - dt * 2);
  msgT += dt;
  if (burstT >= 0) { burstT += dt; if (burstT > 1.2) burstT = -1; }
}

// ---------- 그리기 ----------
function drawVine(ts) {
  const x0 = 104; const x1 = W - 82; const vy = TOP - 12;
  if (x1 - x0 < 40) return;
  const yAt = (x) => vy + Math.sin(x * 0.09) * 2.5;
  // 바탕 줄기(옅게)
  ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); for (let x = x0; x <= x1; x += 4) (x === x0 ? ctx.moveTo(x, yAt(x)) : ctx.lineTo(x, yAt(x))); ctx.stroke();
  const xe = x0 + (x1 - x0) * vineK;
  const done = popped >= need;
  if (vineK > 0.005) {
    const path = () => { ctx.beginPath(); for (let x = x0; x <= xe; x += 3) (x === x0 ? ctx.moveTo(x, yAt(x)) : ctx.lineTo(x, yAt(x))); ctx.lineTo(xe, yAt(xe)); };
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba(done ? GOLD : '#3bceac', 0.25); ctx.lineWidth = 8; path(); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    const vg = ctx.createLinearGradient(x0, 0, x1, 0); vg.addColorStop(0, '#1f8f74'); vg.addColorStop(1, done ? GOLD : '#8ff0c8');
    ctx.strokeStyle = vg; ctx.lineWidth = 3; path(); ctx.stroke();
    // 잎: 덩굴이 지나간 자리에 돋는다
    for (let x = x0 + 12, i = 0; x < xe - 4; x += 16, i += 1) {
      const k = Math.min(1, (xe - x) / 20); const up = i % 2 ? -1 : 1;
      ctx.save(); ctx.translate(x, yAt(x)); ctx.rotate(up * -0.7 + Math.sin(ts / 700 + i) * 0.12); ctx.scale(k, k);
      ctx.fillStyle = done ? '#e8c440' : '#3bceac';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -up * 3, 9, 0); ctx.quadraticCurveTo(4, up * 3, 0, 0); ctx.fill();
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'lighter'; spr(GLOW[done ? GOLD : '#3bceac'], xe, yAt(xe), 18 + Math.sin(ts / 120) * 2); ctx.globalCompositeOperation = 'source-over';
  }
  // 끝의 꽃: 목표에 닿으면 피어난다
  const fx = x1 + 10; const fy = yAt(x1);
  if (done) {
    const s = 22 * (1 + goalPop * 0.5);
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(ts / 2000); ctx.drawImage(flowerSpr[GOLD.slice(1)], -s / 2, -s / 2, s, s); ctx.restore();
    ctx.globalCompositeOperation = 'lighter'; spr(GLOW[GOLD], fx, fy, 30 + goalPop * 30); ctx.globalCompositeOperation = 'source-over';
  } else {
    ctx.strokeStyle = 'rgba(255,210,63,.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(fx, fy - 6); ctx.bezierCurveTo(fx + 5, fy - 2, fx + 4, fy + 4, fx, fy + 5); ctx.bezierCurveTo(fx - 4, fy + 4, fx - 5, fy - 2, fx, fy - 6); ctx.stroke();
  }
  // 숫자
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const s = 1 + goalPop * 0.3;
  ctx.font = `900 ${Math.round(17 * s)}px system-ui, sans-serif`;
  ctx.fillStyle = done ? GOLD : '#fff';
  ctx.fillText(`${popped}/${need}`, (x0 + x1) / 2, 14);
}

function drawLives() {
  for (let i = 0; i < 3; i += 1) {
    const x = W - 20 - i * 20; const y = TOP / 2 - 2; const on = i < lives;
    if (on) { ctx.globalCompositeOperation = 'lighter'; spr(GLOW['#ff9f43'], x, y, 22); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = on ? '#ff8a4a' : 'rgba(255,255,255,.16)';
    ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.bezierCurveTo(x + 4, y - 4, x + 7, y + 1, x + 6, y + 3);
    ctx.bezierCurveTo(x + 5, y + 7, x - 5, y + 7, x - 6, y + 3); ctx.bezierCurveTo(x - 7, y + 1, x - 4, y - 4, x, y - 8); ctx.fill();
    if (on) { ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.arc(x, y + 2, 2.2, 0, TAU); ctx.fill(); }
  }
}

function mascotMood() {
  if (state === 'result') return resultOk ? 'happy' : 'sad';
  if (state === 'chain' && popped >= need) return 'happy';
  return 'hello';
}

function draw(ts) {
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * 10 * shake, (Math.random() - 0.5) * 6 * shake);
  if (bgImg) ctx.drawImage(bgImg, -6, -6, W + 12, H + 12);
  // 흐르는 보케와 떠다니는 티끌
  ctx.globalCompositeOperation = 'lighter';
  for (const b of bokeh) { ctx.globalAlpha = b.a * (0.7 + 0.3 * Math.sin(gt * 0.8 + b.ph)); spr(BOKEH[b.c], b.x, b.y, b.r * 2); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(190,255,240,.35)';
  for (const m of motes) { const a = 0.5 + 0.5 * Math.sin(gt * 2 + m.ph); ctx.globalAlpha = a * 0.6; ctx.fillRect(m.x, m.y, 1.5, 1.5); }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if (!dots) { if (vigImg) ctx.drawImage(vigImg, 0, 0, W, H); ctx.restore(); return; }

  ctx.globalCompositeOperation = 'lighter';
  // 터짐: 꽃잎 고리 + 가운데 빛
  blooms.forEach((b) => {
    if (b.r <= 0) return;
    const fade = b.age > GROW + HOLD ? Math.max(0, b.r / bloomR) : 1;
    const open = Math.min(1, b.age / GROW);
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot + (1 - open) ** 3 * 1.3 + b.age * 0.35);
    ctx.globalAlpha = (0.62 * fade + 0.1) * (b.c === '#ffffff' ? 0.75 : 1);
    const img = flowerSpr[b.c.slice(1)] || flowerSpr.ffffff;
    ctx.drawImage(img, -b.r, -b.r, b.r * 2, b.r * 2);
    ctx.restore();
    if (b.age < 0.25) { ctx.globalAlpha = (1 - b.age / 0.25) * 0.6; spr(GLOW[b.c] || GLOW['#ffffff'], b.x, b.y, bloomR * 1.2); }
  });
  ctx.globalAlpha = 1;
  // 퍼지는 고리 파동
  ctx.lineWidth = 2;
  for (const w of waves) {
    const k = w.age / 0.6; const r = bloomR * (0.3 + 1.3 * (1 - (1 - k) ** 3));
    ctx.strokeStyle = rgba(w.c, (1 - k) * 0.5); ctx.beginPath(); ctx.arc(w.x, w.y, r, 0, TAU); ctx.stroke();
  }
  // 연쇄 빛 실: 부모 꽃에서 자식 점으로
  ctx.lineCap = 'round';
  for (const l of links) {
    const k = 1 - l.life / 0.5; const a = l.life / 0.5;
    const hx = l.x1 + (l.x2 - l.x1) * Math.min(1, k * 3); const hyy = l.y1 + (l.y2 - l.y1) * Math.min(1, k * 3);
    ctx.strokeStyle = rgba(l.c, a * 0.7); ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(hx, hyy); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${a * 0.6})`; ctx.lineWidth = 0.8; ctx.stroke();
    if (k < 0.4) spr(GLOW['#ffffff'], hx, hyy, 10);
  }
  parts.forEach((p) => {
    ctx.globalAlpha = Math.min(1, p.life * 2); spr(GLOW[p.c], p.x, p.y, 9);
  });
  ctx.globalAlpha = 1;
  // 씨앗(점)
  dots.forEach((d) => {
    const born = Math.min(1, Math.max(0, (t - d.born) / 0.35));
    const k = (1 + Math.sin(ts / 260 + d.ph) * 0.08) * (born < 1 ? backOut(born) : 1);
    if (k <= 0) return;
    const S = dotR * 6 * k;
    ctx.drawImage(seedSpr[d.c], d.x - S / 2, d.y - S / 2, S, S);
  });
  ctx.globalCompositeOperation = 'source-over';
  // 꽃잎 조각
  for (const p of petals) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, p.life * 1.5);
    ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.45, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  floats.forEach((f) => {
    const a = Math.min(1, f.life * 2); const s = 1 + Math.max(0, f.life - 0.6) * 1.5;
    ctx.globalAlpha = a; ctx.font = `900 ${Math.round(14 * s)}px system-ui, sans-serif`;
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3,12,20,.6)'; ctx.strokeText(String(f.n), f.x, f.y - dotR - 8);
    ctx.fillStyle = '#fff'; ctx.fillText(String(f.n), f.x, f.y - dotR - 8);
  });
  ctx.globalAlpha = 1;

  // 화면 전체 꽃 터짐(통과)
  if (burstT >= 0) {
    const k = Math.min(1, burstT / 1.2); const big = Math.max(W, H) * 1.3 * (1 - (1 - k) ** 3);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * 0.9;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(k * 0.8);
    ctx.drawImage(flowerSpr[(allPop ? '#ffffff' : GOLD).slice(1)], -big / 2, -big / 2, big, big); ctx.restore();
    ctx.strokeStyle = rgba(GOLD, (1 - k) * 0.7); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, big * 0.55, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  if (vigImg) ctx.drawImage(vigImg, -6, -6, W + 12, H + 12);
  ctx.restore();

  // 위쪽 띠: 마스코트·판 | 덩굴 목표 | 목숨
  const bar = ctx.createLinearGradient(0, 0, 0, TOP);
  bar.addColorStop(0, 'rgba(2,10,18,.7)'); bar.addColorStop(1, 'rgba(2,10,18,.25)');
  ctx.fillStyle = bar; ctx.fillRect(0, 0, W, TOP);
  ctx.fillStyle = 'rgba(155,232,255,.12)'; ctx.fillRect(0, TOP - 1, W, 1);
  ctx.save(); ctx.translate(22, TOP / 2 + 1);
  const mk2 = 1 + mKick * 0.18; ctx.scale(mk2, 2 - mk2 > 0.8 ? 2 - mk2 : 0.8);
  drawMascot(ctx, 34, mascotMood(), gt);
  ctx.restore();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '800 13px system-ui, sans-serif';
  const hasBC = bestChain > 0;
  ctx.fillText(ui.t('level', { n: level }), 44, hasBC ? TOP / 2 - 7 : TOP / 2);
  if (hasBC) { ctx.fillStyle = newChainRec ? GOLD : 'rgba(255,255,255,.5)'; ctx.font = '700 10.5px system-ui, sans-serif'; ctx.fillText(ui.t('bestChain', { n: bestChain }), 44, TOP / 2 + 8); }
  drawVine(ts);
  drawLives();

  ctx.textAlign = 'center';
  if (state === 'aim') {
    // 손가락 탭 시범: 겹쳐 퍼지는 고리 + 짧은 글
    const cx = W / 2; const cy = H - 58;
    for (let i = 0; i < 2; i += 1) {
      const k = ((gt * 0.9 + i * 0.5) % 1);
      ctx.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.55})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 8 + k * 22, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(cx, cy, 6 + Math.sin(gt * 6) * 1, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.6 + Math.sin(ts / 300) * 0.25; ctx.fillStyle = '#fff';
    ctx.font = '700 14px system-ui, sans-serif'; ctx.fillText(ui.t('tapOnce'), cx, H - 22);
    ctx.globalAlpha = 1;
  }
  if (state === 'result') {
    const msg = resultOk ? (allPop ? ui.t('perfect') : ui.t('clear')) : ui.t('miss');
    const k = Math.min(1, msgT / 0.35); const s = backOut(k);
    const g = ctx.createLinearGradient(0, H / 2 - 50, 0, H / 2 + 50);
    g.addColorStop(0, 'rgba(3,12,20,0)'); g.addColorStop(0.5, 'rgba(3,12,20,.55)'); g.addColorStop(1, 'rgba(3,12,20,0)');
    ctx.fillStyle = g; ctx.fillRect(0, H / 2 - 50, W, 100);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s);
    if (resultOk) { ctx.globalCompositeOperation = 'lighter'; spr(GLOW[GOLD], 0, 0, 200); ctx.globalCompositeOperation = 'source-over'; }
    ctx.font = '900 42px system-ui, sans-serif';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(3,12,20,.7)'; ctx.strokeText(msg, 0, 0);
    ctx.fillStyle = resultOk ? GOLD : '#ff8a9a'; ctx.fillText(msg, 0, 0);
    // 이번 연쇄 수(신기록이면 금색 한 줄 더)
    ctx.font = '800 15px system-ui, sans-serif'; ctx.lineWidth = 3;
    const sub = newChainRec ? ui.t('record') : ui.t('chainOf', { n: popped });
    ctx.strokeStyle = 'rgba(3,12,20,.7)'; ctx.strokeText(sub, 0, 32); ctx.fillStyle = newChainRec ? GOLD : 'rgba(255,255,255,.85)'; ctx.fillText(sub, 0, 32);
    ctx.restore();
    // 단계 점: 지금 판 둘레 일곱 칸(채운 것 = 지나온 판, 큰 점 = 지금)
    const base = Math.max(1, level - 3);
    for (let i = 0; i < 7; i += 1) {
      const lv = base + i; const px = W / 2 + (i - 3) * 16; const py = H / 2 + 70;
      ctx.fillStyle = lv < level || (lv === level && resultOk) ? GOLD : 'rgba(255,255,255,.22)';
      ctx.beginPath(); ctx.arc(px, py, lv === level ? 5 : 3.2, 0, TAU); ctx.fill();
    }
  }
  if (wflash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = wflash * 0.5; ctx.fillStyle = '#fff3c4'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (rflash > 0) { ctx.globalAlpha = rflash * 0.25; ctx.fillStyle = '#ee4266'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

// ---------- 마스코트 「불씨」: 꽃봉오리 모양 불씨 ----------
function drawMascot(g, s, mood, tt) {
  const u = s / 2;
  const happy = mood === 'happy'; const sad = mood === 'sad';
  const bob = happy ? -Math.abs(Math.sin(tt * 6)) * u * 0.16 : Math.sin(tt * 2) * u * 0.04;
  g.save(); g.translate(0, bob + u * 0.05);
  if (sad) g.rotate(Math.sin(tt * 1.5) * 0.04 - 0.12);
  // 빛 번짐
  const glow = g.createRadialGradient(0, u * 0.1, u * 0.1, 0, u * 0.1, u * 1.15);
  glow.addColorStop(0, `rgba(255,170,70,${sad ? 0.3 : 0.55})`); glow.addColorStop(1, 'rgba(255,120,60,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(0, u * 0.1, u * 1.15, 0, TAU); g.fill();
  // 줄기와 흔드는 잎
  g.strokeStyle = '#2fae86'; g.lineWidth = Math.max(1.2, u * 0.09); g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, u * 0.62); g.quadraticCurveTo(u * 0.04, u * 0.8, 0, u * 0.95); g.stroke();
  const wave = mood === 'hello' ? Math.sin(tt * 7) * 0.45 : (happy ? Math.sin(tt * 10) * 0.3 : 0.5);
  g.save(); g.translate(u * 0.02, u * 0.8); g.rotate(-0.5 - wave);
  g.fillStyle = '#3bceac'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(u * 0.22, -u * 0.16, u * 0.42, 0); g.quadraticCurveTo(u * 0.22, u * 0.12, 0, 0); g.fill();
  g.restore();
  // 몸(봉오리 불꽃): 끝이 살랑인다
  const sway = Math.sin(tt * 3.2) * u * (sad ? 0.03 : 0.09) + (sad ? u * 0.12 : 0);
  const tipY = -u * (happy ? 1.0 : sad ? 0.78 : 0.92);
  const body = () => {
    g.beginPath(); g.moveTo(sway, tipY);
    g.bezierCurveTo(sway * 0.6 + u * 0.32, -u * 0.55, u * 0.66, -u * 0.12, u * 0.6, u * 0.22);
    g.bezierCurveTo(u * 0.55, u * 0.55, u * 0.26, u * 0.68, 0, u * 0.68);
    g.bezierCurveTo(-u * 0.26, u * 0.68, -u * 0.55, u * 0.55, -u * 0.6, u * 0.22);
    g.bezierCurveTo(-u * 0.66, -u * 0.12, sway * 0.6 - u * 0.32, -u * 0.55, sway, tipY);
    g.closePath();
  };
  const bg = g.createRadialGradient(0, u * 0.25, u * 0.05, 0, u * 0.1, u * 0.95);
  bg.addColorStop(0, sad ? '#ffe2b0' : '#fff6d0'); bg.addColorStop(0.35, sad ? '#f2a860' : '#ffc04a'); bg.addColorStop(0.75, sad ? '#d8704a' : '#ff7a3a'); bg.addColorStop(1, sad ? '#a84a5a' : '#e0406a');
  g.fillStyle = bg; body(); g.fill();
  // 꽃받침 두 장
  [-1, 1].forEach((sd) => {
    g.save(); g.scale(sd, 1);
    const sg = g.createLinearGradient(u * 0.6, 0, 0, u * 0.7); sg.addColorStop(0, '#ff6a7e'); sg.addColorStop(1, '#b8284e');
    g.fillStyle = sg; g.beginPath(); g.moveTo(u * 0.02, u * 0.68);
    g.bezierCurveTo(u * 0.5, u * 0.66, u * 0.72, u * 0.3, u * 0.62, -u * 0.02);
    g.bezierCurveTo(u * 0.5, u * 0.3, u * 0.3, u * 0.5, u * 0.02, u * 0.68); g.fill();
    g.restore();
  });
  // 반짝 하이라이트
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-u * 0.22, -u * 0.2, u * 0.08, u * 0.16, -0.4, 0, TAU); g.fill();
  // 볼
  g.fillStyle = 'rgba(238,66,102,.45)';
  g.beginPath(); g.ellipse(-u * 0.34, u * 0.36, u * 0.1, u * 0.06, 0, 0, TAU); g.ellipse(u * 0.34, u * 0.36, u * 0.1, u * 0.06, 0, 0, TAU); g.fill();
  // 눈·입
  g.fillStyle = '#3a1020'; g.strokeStyle = '#3a1020'; g.lineWidth = Math.max(1.2, u * 0.08); g.lineCap = 'round';
  const ex = u * 0.2; const ey = u * (sad ? 0.28 : 0.22); const blink = (tt % 3.1) > 2.96;
  if (happy) {
    g.beginPath(); g.arc(-ex, ey + u * 0.04, u * 0.08, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(ex, ey + u * 0.04, u * 0.08, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(0, u * 0.38, u * 0.1, 0.1 * Math.PI, 0.9 * Math.PI); g.fill();
  } else {
    if (blink) { g.beginPath(); g.moveTo(-ex - u * 0.06, ey); g.lineTo(-ex + u * 0.06, ey); g.moveTo(ex - u * 0.06, ey); g.lineTo(ex + u * 0.06, ey); g.stroke(); } else {
      g.beginPath(); g.arc(-ex, ey, u * 0.075, 0, TAU); g.arc(ex, ey, u * 0.075, 0, TAU); g.fill();
    }
    if (sad) { g.beginPath(); g.arc(0, u * 0.5, u * 0.08, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); } else { g.beginPath(); g.arc(0, u * 0.36, u * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  }
  // 기쁠 때 올라가는 불티
  if (happy) {
    for (let i = 0; i < 4; i += 1) {
      const k = (tt * 0.9 + i / 4) % 1; const x = Math.sin(i * 2.3 + tt * 2) * u * 0.6; const y = -u * 0.8 - k * u * 0.7;
      g.fillStyle = `rgba(255,${180 + i * 15},80,${1 - k})`; g.beginPath(); g.arc(x, y, u * 0.06 * (1 - k * 0.5), 0, TAU); g.fill();
    }
  }
  g.restore();
}

ui = mountShell({
  id: 'chain', name: 'Chainbloom', color: BG, accent: GOLD, strings: STR,
  demo: 'tap', drawMascot, hitstop: true,
  music: { bpm: 100, key: 'G', scale: 'pentatonic', mood: 'bright' }, events: ['chain'],
  onStart() { resize(); reset(); },
  drawCardArt(g, CW, CH) {
    g.save(); g.globalCompositeOperation = 'lighter';
    const rings = [[0.3, 0.68, 200, '#3bceac'], [0.62, 0.62, 240, '#ffd23f'], [0.48, 0.82, 180, '#ee4266'], [0.78, 0.86, 140, '#7b9cff'], [0.2, 0.9, 120, '#c77dff']];
    rings.forEach(([fx, fy, r, c]) => {
      const img = flowerSpr[c.slice(1)];
      if (img) { g.globalAlpha = 0.8; g.drawImage(img, CW * fx - r, CH * fy - r, r * 2, r * 2); g.globalAlpha = 1; return; }
      const x = CW * fx; const y = CH * fy;
      const grd = g.createRadialGradient(x, y, r * 0.1, x, y, r);
      grd.addColorStop(0, rgba(c, 0.33)); grd.addColorStop(1, rgba(c, 0));
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    });
    g.restore();
  },
});
resize();
window.addEventListener('resize', () => {
  const oW = W; const oH = H; resize();
  if (dots && oW && oH > TOP) dots.forEach((d) => { d.x *= W / oW; d.y = TOP + (d.y - TOP) * ((H - TOP) / (oH - TOP)); });
});
onTap(ui.canvas, tap);
requestAnimationFrame(frame);
