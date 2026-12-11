// 「Glimjar」 반딧불 병 정렬 퍼즐 — 그리기·입력·흐름. 규칙 계산은 rules.js.
// 우리만의 규칙: 레벨마다 이동 횟수가 정해져 있고 다 쓰면 끝. 잠든 무리는 위가 비면 깨어난다. 빈 병 더하기는 이동 3을 쓴다.
// 그림은 모두 캔버스로 직접 그린다. 게임 중 shadowBlur 없음, 파티클 200 이하, dt 기준, 줄어든 움직임 존중.
import { mountShell, fitCanvas, onTap } from '../shared/core.js';
import * as R from './rules.js';

const STR = {
  ko: { subtitle: '반딧불을 색깔별로 병에 모아요', how: '병을 탭하고 다른 병을 탭하면 맨 위 반딧불이 날아가요. 같은 색 위나 빈 병으로만 옮길 수 있어요. 잠든 반딧불은 위가 비면 깨어나요. 정해진 이동 횟수 안에 한 병에 한 색씩 모아 보세요!',
    level: '레벨 {n}', moves: '남은 이동 {n}', undo: '되돌리기', addJar: '빈 병 +1', cost: '이동 -3', cleared: '레벨 {n} 클리어!', jarDone: '한 병 완성!', woke: '깨어났어요!', noMove: '여기로는 못 가요', lastMoves: '3번 남았어요!', outOfMoves: '이동 횟수를 다 썼어요', usedJar: '빈 병은 레벨마다 한 번만', noUndo: '되돌리기를 다 썼어요', stuck: '길이 막혔어요! 되돌리기나 빈 병을 써 보세요', stuckOver: '더 옮길 수 없어요' },
  en: { subtitle: 'Sort the fireflies into jars', how: 'Tap a jar, then another. Same-color fireflies on top fly over onto a matching color or an empty jar. Sort one color per jar before you run out of moves!',
    level: 'Level {n}', moves: 'Moves: {n}', undo: 'Undo', addJar: '+1 jar', cost: '-3 moves', cleared: 'Level {n} complete!', jarDone: 'Sorted!', woke: 'Awake!', noMove: "Can't move there", lastMoves: 'Only 3 moves left!', outOfMoves: 'Out of moves', usedJar: 'Only one extra jar per level', noUndo: 'No undos left', stuck: 'Stuck! Try Undo or +1 jar', stuckOver: 'No moves left to make' },
  zh: { subtitle: '把萤火虫按颜色装进瓶子', how: '先点一个瓶子，再点另一个，最上面的萤火虫就会飞过去，只能落在同色萤火虫上或空瓶里。步数用完前，让每个瓶子只装一种颜色！',
    level: '第 {n} 关', moves: '步数 {n}', undo: '撤销', addJar: '空瓶 +1', cost: '-3 步', cleared: '第 {n} 关完成！', jarDone: '装满一瓶！', woke: '醒啦！', noMove: '飞不过去哦', lastMoves: '步数快用完了', outOfMoves: '步数用完了', usedJar: '每关只能加一次空瓶', noUndo: '撤销次数用完了', stuck: '没路可走了！试试撤销或加空瓶', stuckOver: '已经没法再移动了' },
};

// 반딧불 색 9가지(어두운 바탕에서 서로 다르게) + 색을 못 가리는 사람을 위한 무늬 9가지
const FCOL = ['#ffd84a', '#7cf27a', '#59d6ff', '#ff7aa8', '#c08cff', '#ff9a3d', '#f4f1e6', '#3df0c8', '#ff5a5a'];
const GLYPH = ['dot', 'tri', 'sq', 'dia', 'star', 'ring', 'plus', 'bar', 'x'];
const BG = '#0d1630'; const ACC = '#ffd86b';
const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAXP = REDUCED ? 60 : 200;
const UNDO_START = 3; const UNDO_MAX = 5; const JAR_COST = 3; const REVIVE_MOVES = 8;

let ui; let ctx; let W = 0; let H = 0;
let state = null; let level = 1; let movesLeft = 0; let score = 0; let undos = UNDO_START; let history = [];
let sel = -1; let alive = false; let busy = 0; let extraUsed = false; let clock = 0; let last = 0;
let geo = null; let flies = []; let parts = []; let floats = []; let lids = []; let shake = []; let wobble = [];
let demo = true; let demoT = 1; let runSeed = 1;
let btnUndo = null; let btnJar = null; let pressed = null; let pressedT = 0;
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };

// ---------- 흐름 ----------
function newLevel() {
  const lv = R.makeLevel(level, runSeed + level * 101);
  state = { jars: lv.jars, hidden: lv.hidden };
  movesLeft = lv.moves; history = []; stuckHint = false; sel = -1; extraUsed = false; flies = []; lids = state.jars.map((j) => (R.isDone(j) ? 1 : 0));
  shake = state.jars.map(() => 0); wobble = state.jars.map(() => 0);
  layout();
}
function reset() {
  demo = false; alive = true; level = 1; timers = []; flies = []; busy = 0; score = 0; undos = UNDO_START; parts = []; floats = [];
  runSeed = (Date.now() & 0xffff) * 7 + 3;
  ui.setScore(0); newLevel();
}
function float(key, vars, x, y, col = '#fff') { floats.push({ text: ui.t(key, vars), x, y, t: 0, col }); }

function tapJar(i) {
  if (!alive || busy > 0) return;
  if (sel < 0) {
    if (!state.jars[i].length || R.isDone(state.jars[i])) { ui.feel('tap', { sound: false }); return; }
    sel = i; ui.feel('tap'); return;
  }
  if (sel === i) { sel = -1; ui.feel('tap', { sound: false }); return; }
  const from = sel; sel = -1;
  const nx = R.pour(state, from, i);
  if (!nx) {
    shake[i] = 0.35; ui.feel('fail', { shake: 2, flash: false, vibrate: 20 });
    const c = jarCenter(i); float('noMove', {}, c.x, c.y - geo.jh * 0.7, '#ffb3b3');
    return;
  }
  history.push({ jars: state.jars, hidden: state.hidden, extra: false });
  if (history.length > 40) history.shift();
  launch(from, i, nx.n, state.jars[from][state.jars[from].length - 1]);
  state = { jars: nx.jars, hidden: nx.hidden };
  movesLeft -= 1;
  if (nx.woke) { const c = jarCenter(from); later(0.3, () => float('woke', {}, c.x, c.y - geo.jh * 0.6, '#cfe8ff')); }
  if (movesLeft === 3) later(0.4, () => float('lastMoves', {}, W / 2, geo.top - 8, '#ffcf7a'));
}

function launch(a, b, n, color) {
  const A = jarCenter(a); const B = jarCenter(b);
  const fromLen = state.jars[a].length; const toLen = state.jars[b].length;
  busy += 1;
  for (let k = 0; k < n; k += 1) {
    const s = slotPos(a, fromLen - 1 - k); const e = slotPos(b, toLen + k);
    flies.push({ b, color, sx: s.x, sy: s.y, ex: e.x, ey: e.y, t: -k * 0.06, dur: REDUCED ? 0.18 : 0.34, lift: Math.max(40, Math.abs(A.x - B.x) * 0.25 + 30) });
  }
  later(n * 0.06 + (REDUCED ? 0.2 : 0.36), () => {
    busy -= 1; wobble[b] = 0.4;
    ui.feel('tap', { sfx: 'good', n: Math.min(4, n) });
    afterMove(b);
  });
}

function afterMove(b) {
  const j = state.jars[b];
  if (R.isDone(j) && !lids[b]) {
    lids[b] = 0.0001; const c = jarCenter(b);
    burst(c.x, c.y - geo.jh * 0.2, FCOL[j[0]], 26);
    if (!demo) ui.feel('good', { sfx: 'combo', n: 2 });
    float('jarDone', {}, c.x, c.y - geo.jh * 0.75, FCOL[j[0]]);
  }
  if (demo) return;
  if (R.solved(state.jars)) { levelDone(); return; }
  const stuck = movesLeft > 0 && !anyPour();
  if (movesLeft <= 0 || (stuck && !canRescue())) {
    alive = false;
    later(0.5, () => { float(movesLeft <= 0 ? 'outOfMoves' : 'stuckOver', {}, W / 2, H * 0.45, '#ffb3b3'); ui.feel('fail'); });
    later(1.3, () => ui.over(score));
  } else if (stuck) {
    stuckHint = true; later(0.4, () => float('stuck', {}, W / 2, geo.top - 8, '#ffcf7a'));
  }
}

// 옮길 수 있는 수가 하나라도 있나(쓸모없는 수 포함)
function anyPour() { for (let a = 0; a < state.jars.length; a += 1) for (let b = 0; b < state.jars.length; b += 1) if (R.canPour(state.jars, a, b)) return true; return false; }
// 막혔을 때 빠져나갈 길: 되돌리기나 빈 병
const canRescue = () => (undos > 0 && history.length > 0) || (!extraUsed && movesLeft > JAR_COST);
let stuckHint = false;

function levelDone() {
  const gain = 100 + 10 * movesLeft + 20 * (level - 1);
  score += gain; ui.setScore(score);
  ui.feel(level % 5 === 0 ? 'big' : 'clear');
  float('cleared', { n: level }, W / 2, H * 0.4, ACC);
  for (let i = 0; i < state.jars.length; i += 1) if (state.jars[i].length) { const c = jarCenter(i); burst(c.x, c.y - geo.jh * 0.3, FCOL[state.jars[i][0]], 10); }
  busy += 1;
  later(1.3, () => { busy -= 1; level += 1; undos = Math.min(UNDO_MAX, undos + 1); newLevel(); });
}

function doUndo() {
  if (!alive || busy > 0) return;
  if (!history.length) return;
  if (undos <= 0) { float('noUndo', {}, W / 2, geo.top - 8, '#ffb3b3'); ui.feel('fail', { shake: 0, flash: false }); return; }
  const h = history.pop(); undos -= 1; stuckHint = false;
  if (h.extra) { movesLeft += JAR_COST; extraUsed = false; } else movesLeft += 1;
  state = { jars: h.jars, hidden: h.hidden }; sel = -1;
  lids = state.jars.map((j, i) => (R.isDone(j) ? (lids[i] || 1) : 0)); shake = state.jars.map(() => 0); wobble = state.jars.map(() => 0);
  layout(); ui.feel('tap');
}
function doJar() {
  if (!alive || busy > 0) return;
  if (extraUsed) { float('usedJar', {}, W / 2, geo.top - 8, '#ffcf7a'); return; }
  if (movesLeft <= JAR_COST) { ui.feel('fail', { shake: 2, flash: false }); return; }
  history.push({ jars: state.jars, hidden: state.hidden, extra: true });
  state = { jars: [...state.jars.map((j) => j.slice()), []], hidden: [...state.hidden.map((h) => h.slice()), []] };
  lids.push(0); shake.push(0); wobble.push(0.4); extraUsed = true; stuckHint = false; movesLeft -= JAR_COST; sel = -1;
  layout(); ui.feel('good');
}

// ---------- 미뤄 둔 일(게임 시계) ----------
let timers = [];
function later(sec, fn) { timers.push({ at: clock + sec, fn }); }

// ---------- 배치 ----------
function resize() { ({ ctx, w: W, h: H } = fitCanvas(ui.canvas)); layout(); }
function layout() {
  if (!state || !W) return;
  const n = state.jars.length; const rows = n > 6 ? 2 : 1; const per = Math.ceil(n / rows);
  const top = demo ? 30 : 70; const bottom = demo ? 30 : 96;
  const availH = H - top - bottom; const gapX = Math.min(22, W * 0.03);
  let jw = Math.min(70, (W - 24 - gapX * (per - 1)) / per);
  let jh = jw * 2.7;
  const maxJh = (availH - (rows - 1) * 46) / rows - 26;
  if (jh > maxJh) { jh = Math.max(80, maxJh); jw = jh / 2.7; }
  const rowH = jh + 46; const totalH = rows * rowH - 46;
  const y0 = top + (availH - totalH) * 0.45;
  geo = { jw, jh, rows, per, gapX, top: y0, y0, rowH, bottomY: H - 70, neck: jh * 0.12 };
  geo.pos = [];
  for (let i = 0; i < n; i += 1) {
    const r = Math.floor(i / per); const inRow = r < rows - 1 ? per : n - per * (rows - 1); const k = i - r * per;
    const rowW = inRow * jw + (inRow - 1) * gapX; const x = (W - rowW) / 2 + k * (jw + gapX);
    geo.pos.push({ x, y: y0 + r * rowH });
  }
  const bw = Math.min(150, (W - 48) / 2); const by = H - 70;
  btnUndo = { x: W / 2 - bw - 8, y: by, w: bw, h: 50 };
  btnJar = { x: W / 2 + 8, y: by, w: bw, h: 50 };
}
const jarCenter = (i) => ({ x: geo.pos[i].x + geo.jw / 2, y: geo.pos[i].y + geo.jh / 2 });
function slotPos(i, k) {
  const p = geo.pos[i]; const uh = (geo.jh - geo.neck - 10) / R.CAP;
  return { x: p.x + geo.jw / 2, y: p.y + geo.jh - 6 - uh * (k + 0.5) };
}

// ---------- 입력 ----------
function tap(e) {
  if (demo || !geo) return;
  const r = ui.canvas.getBoundingClientRect(); const x = e.clientX - r.left; const y = e.clientY - r.top;
  const inB = (b) => b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  if (inB(btnUndo)) { pressed = 'undo'; pressedT = 0.15; doUndo(); return; }
  if (inB(btnJar)) { pressed = 'jar'; pressedT = 0.15; doJar(); return; }
  for (let i = 0; i < geo.pos.length; i += 1) {
    const p = geo.pos[i];
    if (x >= p.x - geo.gapX / 2 && x <= p.x + geo.jw + geo.gapX / 2 && y >= p.y - 30 && y <= p.y + geo.jh + 16) { tapJar(i); return; }
  }
  if (sel >= 0) sel = -1;
}

// ---------- 효과 ----------
function burst(x, y, col, n) {
  for (let i = 0; i < n && parts.length < MAXP; i += 1) {
    const a = Math.random() * Math.PI * 2; const v = 40 + Math.random() * 140;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: 0.7 + Math.random() * 0.6, col, r: 1.5 + Math.random() * 2.5 });
  }
}

// ---------- 그리기 ----------
function frame(ts) {
  const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts;
  const step = ui && ui.timeScale === 0 ? 0 : dt;
  clock += step;
  if (timers.length) { const due = timers.filter((q) => q.at <= clock); if (due.length) { timers = timers.filter((q) => q.at > clock); due.forEach((q) => q.fn()); } }
  update(step);
  if (ctx && geo) draw();
  requestAnimationFrame(frame);
}
function update(dt) {
  flies.forEach((f) => { f.t += dt; }); flies = flies.filter((f) => f.t < f.dur);
  parts.forEach((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.vx *= 1 - dt; });
  parts = parts.filter((p) => p.t < p.life);
  floats.forEach((f) => { f.t += dt; f.y -= 26 * dt; }); floats = floats.filter((f) => f.t < 1.4);
  lids = lids.map((l) => (l > 0 && l < 1 ? Math.min(1, l + dt * 3) : l));
  shake = shake.map((s) => Math.max(0, s - dt)); wobble = wobble.map((s) => Math.max(0, s - dt));
  if (pressedT > 0) pressedT -= dt;
  if (demo) demoStep(dt);
}

function draw() {
  const g = ctx;
  // 밤하늘 + 먼 반딧불
  const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#0a1129'); grd.addColorStop(1, '#16244a');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 97.3 + Math.sin(clock * 0.2 + i) * 14) % W; const y = (i * 53.7) % (H * 0.9) + Math.cos(clock * 0.3 + i * 1.7) * 10;
    const a = REDUCED ? 0.25 : 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(clock * 1.3 + i * 2.1));
    g.fillStyle = `rgba(255,230,140,${a})`; g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill();
  }
  // 풀숲 선반
  for (let r = 0; r < geo.rows; r += 1) {
    const y = geo.y0 + r * geo.rowH + geo.jh + 4;
    g.fillStyle = 'rgba(8,14,32,.75)'; rr(g, 10, y, W - 20, 10, 5); g.fill();
    g.fillStyle = 'rgba(120,150,210,.18)'; g.fillRect(14, y, W - 28, 1.5);
  }
  if (!demo) drawHud(g);
  // 날아가는 중인 칸은 도착 병에서 빼고 그린다
  const pending = state.jars.map(() => 0);
  flies.forEach((f) => { pending[f.b] += 1; });
  for (let i = 0; i < state.jars.length; i += 1) drawJar(g, i, pending[i]);
  flies.forEach((f) => drawFly(g, f));
  parts.forEach((p) => { g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); });
  g.globalAlpha = 1;
  floats.forEach((f) => {
    g.globalAlpha = Math.max(0, Math.min(1, 1.6 - f.t * 1.2)); g.font = '800 17px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(f.text, f.x + 1, f.y + 2); g.fillStyle = f.col; g.fillText(f.text, f.x, f.y);
  });
  g.globalAlpha = 1;
  if (!demo) drawButtons(g);
}

function drawHud(g) {
  g.textAlign = 'left'; g.font = '800 17px system-ui, sans-serif'; g.fillStyle = '#e8eeff';
  g.fillText(ui.t('level', { n: level }), 16, 36);
  // 날갯짓: 날개 아이콘 + 수. 3 아래면 주황
  const low = movesLeft <= 3; const txt = ui.t('moves', { n: movesLeft });
  g.textAlign = 'right'; g.fillStyle = low ? '#ffb05a' : ACC;
  const pulse = low && !REDUCED ? 1 + 0.06 * Math.sin(clock * 8) : 1;
  g.save(); g.translate(W - 16, 36); g.scale(pulse, pulse); g.fillText(txt, 0, 0); g.restore();
  const tw = g.measureText(txt).width; wing(g, W - 30 - tw, 30, low ? '#ffb05a' : ACC);
}
function wing(g, x, y, col) {
  g.fillStyle = col; g.globalAlpha = 0.9;
  g.beginPath(); g.ellipse(x - 5, y - 2, 7, 4, -0.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(x + 3, y - 2, 7, 4, 0.5, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
}

function drawButtons(g) {
  const items = [[btnUndo, 'undo', `${ui.t('undo')} ×${undos}`, history.length > 0 && undos > 0], [btnJar, 'jar', ui.t('addJar'), !extraUsed && movesLeft > JAR_COST]];
  for (const [b, id, label, on] of items) {
    const down = pressed === id && pressedT > 0 ? 2 : 0;
    if (stuckHint && on && !REDUCED) { g.globalAlpha = 0.35 + 0.25 * Math.sin(clock * 6); g.fillStyle = ACC; rr(g, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 20); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, b.x, b.y + 4, b.w, b.h, 16); g.fill();
    g.fillStyle = on ? '#24356a' : '#1a2448'; rr(g, b.x, b.y + down, b.w, b.h, 16); g.fill();
    g.strokeStyle = on ? 'rgba(255,216,107,.55)' : 'rgba(255,255,255,.12)'; g.lineWidth = 1.5; rr(g, b.x + 0.75, b.y + down + 0.75, b.w - 1.5, b.h - 1.5, 15); g.stroke();
    g.fillStyle = on ? '#fff' : 'rgba(255,255,255,.4)'; g.textAlign = 'center'; g.font = '700 15px system-ui, sans-serif';
    g.fillText(label, b.x + b.w / 2, b.y + down + (id === 'jar' ? 22 : 30));
    if (id === 'jar') { g.font = '600 11px system-ui, sans-serif'; g.fillStyle = on ? 'rgba(255,216,107,.85)' : 'rgba(255,255,255,.3)'; g.fillText(ui.t('cost'), b.x + b.w / 2, b.y + down + 39); }
  }
}

function drawJar(g, i, pend) {
  const p = geo.pos[i]; const { jw, jh, neck } = geo;
  const j = state.jars[i]; const hid = state.hidden[i]; const done = R.isDone(j);
  let ox = 0; let oy = 0;
  if (shake[i] > 0) ox = Math.sin(shake[i] * 60) * 4 * (shake[i] / 0.35);
  if (sel === i) oy = -16;
  if (wobble[i] > 0 && !REDUCED) oy += -Math.sin((0.4 - wobble[i]) * 16) * 3 * (wobble[i] / 0.4);
  const x = p.x + ox; const y = p.y + oy;
  // 바닥 빛 웅덩이(완성 병은 진하게)
  if (j.length && done) {
    const c = FCOL[j[0]]; const rg = g.createRadialGradient(x + jw / 2, y + jh * 0.55, 4, x + jw / 2, y + jh * 0.55, jw * 1.2);
    rg.addColorStop(0, hexA(c, 0.35)); rg.addColorStop(1, hexA(c, 0));
    g.fillStyle = rg; g.fillRect(x - jw, y - 10, jw * 3, jh + 30);
  }
  // 병 몸
  const bodyY = y + neck; const bodyH = jh - neck;
  g.fillStyle = 'rgba(160,200,255,.07)'; rr(g, x, bodyY, jw, bodyH, jw * 0.28); g.fill();
  // 칸(아래→위)
  const uh = (jh - neck - 10) / R.CAP; const show = j.length - pend;
  for (let k = 0; k < show; k += 1) {
    const uy = y + jh - 6 - uh * (k + 1); const ux = x + 5; const uw = jw - 10;
    if (hid[k]) drawSleepy(g, ux, uy, uw, uh, k);
    else drawSwarm(g, ux, uy, uw, uh, j[k], i * 10 + k, k === 0, k === show - 1 && sel === i);
  }
  // 유리 테두리·빛
  g.strokeStyle = sel === i ? 'rgba(255,216,107,.9)' : 'rgba(190,215,255,.45)'; g.lineWidth = sel === i ? 2.5 : 1.8;
  rr(g, x, bodyY, jw, bodyH, jw * 0.28); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.16)'; rr(g, x + jw * 0.14, bodyY + 10, jw * 0.1, bodyH * 0.55, jw * 0.05); g.fill();
  // 목·입구
  g.strokeStyle = 'rgba(190,215,255,.45)'; g.lineWidth = 1.8;
  rr(g, x + jw * 0.18, y + 2, jw * 0.64, neck, 5); g.stroke();
  // 코르크 뚜껑(완성 병)
  if (lids[i] > 0) {
    const e = 1 - (1 - lids[i]) ** 3; const ly = y - 26 + 26 * e;
    g.globalAlpha = Math.min(1, lids[i] * 2);
    g.fillStyle = '#8a5a35'; rr(g, x + jw * 0.16, ly, jw * 0.68, neck + 4, 5); g.fill();
    g.fillStyle = '#b07a4c'; rr(g, x + jw * 0.16, ly, jw * 0.68, 4, 2); g.fill();
    g.globalAlpha = 1;
  }
}

// 반딧불 무리 한 칸: 색 빛 + 작은 몸 여럿이 반짝인다 + 무늬
function drawSwarm(g, x, y, w, h, c, seed, bottom, lifted) {
  const col = FCOL[c];
  const rg = g.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 0.75);
  rg.addColorStop(0, hexA(col, lifted ? 0.75 : 0.55)); rg.addColorStop(1, hexA(col, 0.1));
  g.fillStyle = rg; rr(g, x, y + 1, w, h - 2, bottom ? Math.min(12, w * 0.25) : 6); g.fill();
  for (let d = 0; d < 5; d += 1) {
    const s = seed * 13 + d * 7;
    const fx = x + 6 + ((s * 37) % 100) / 100 * (w - 12) + (REDUCED ? 0 : Math.sin(clock * 1.7 + s) * 2.5);
    const fy = y + 5 + ((s * 61) % 100) / 100 * (h - 10) + (REDUCED ? 0 : Math.cos(clock * 1.3 + s) * 2);
    const a = REDUCED ? 0.9 : 0.55 + 0.45 * Math.sin(clock * 3 + s * 1.9);
    g.fillStyle = hexA('#ffffff', a * 0.9); g.beginPath(); g.arc(fx, fy, 1.6, 0, Math.PI * 2); g.fill();
  }
  glyph(g, GLYPH[c], x + w / 2, y + h / 2, Math.min(w, h) * 0.18, 'rgba(10,18,40,.55)');
}
function drawSleepy(g, x, y, w, h, k) {
  g.fillStyle = 'rgba(70,82,120,.55)'; rr(g, x, y + 1, w, h - 2, 6); g.fill();
  g.strokeStyle = 'rgba(160,175,220,.5)'; g.lineWidth = 1.5;
  const cy = y + h / 2;
  for (const ex of [x + w * 0.38, x + w * 0.62]) { g.beginPath(); g.arc(ex, cy - 1, 3.5, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  if (!REDUCED) { g.fillStyle = `rgba(200,210,240,${0.3 + 0.3 * Math.sin(clock * 2 + k)})`; g.font = '700 10px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('z', x + w * 0.82, y + h * 0.35); }
}
function drawFly(g, f) {
  const t = Math.max(0, Math.min(1, f.t / f.dur)); if (f.t < 0) return;
  const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const x = f.sx + (f.ex - f.sx) * e; const y = f.sy + (f.ey - f.sy) * e - Math.sin(Math.PI * e) * f.lift;
  const col = FCOL[f.color];
  const rg = g.createRadialGradient(x, y, 1, x, y, 18); rg.addColorStop(0, hexA(col, 0.9)); rg.addColorStop(1, hexA(col, 0));
  g.fillStyle = rg; g.beginPath(); g.arc(x, y, 18, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill();
  if (parts.length < MAXP && !REDUCED && Math.random() < 0.5) parts.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, t: 0, life: 0.35, col, r: 1.4 });
}

function glyph(g, kind, x, y, s, col) {
  g.fillStyle = col; g.strokeStyle = col; g.lineWidth = Math.max(1.5, s * 0.35);
  g.beginPath();
  if (kind === 'dot') { g.arc(x, y, s * 0.7, 0, Math.PI * 2); g.fill(); return; }
  if (kind === 'ring') { g.arc(x, y, s * 0.8, 0, Math.PI * 2); g.stroke(); return; }
  if (kind === 'tri') { g.moveTo(x, y - s); g.lineTo(x + s, y + s * 0.8); g.lineTo(x - s, y + s * 0.8); g.closePath(); g.fill(); return; }
  if (kind === 'sq') { g.rect(x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6); g.fill(); return; }
  if (kind === 'dia') { g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); g.fill(); return; }
  if (kind === 'plus') { g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke(); return; }
  if (kind === 'x') { g.moveTo(x - s * 0.8, y - s * 0.8); g.lineTo(x + s * 0.8, y + s * 0.8); g.moveTo(x + s * 0.8, y - s * 0.8); g.lineTo(x - s * 0.8, y + s * 0.8); g.stroke(); return; }
  if (kind === 'bar') { g.rect(x - s, y - s * 0.35, s * 2, s * 0.7); g.fill(); return; }
  if (kind === 'star') { for (let k = 0; k < 10; k += 1) { const r = k % 2 ? s * 0.45 : s; const a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
}

function rr(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

// ---------- 시작 화면 뒤: 혼자 푸는 판 ----------
let demoSol = [];
function demoStep(dt) {
  demoT -= dt; if (demoT > 0 || busy > 0) return;
  if (!demoSol.length) { level = 2; newLevel(); demoSol = R.solve(state.jars) || []; demoT = 1.2; return; }
  const [a, b] = demoSol.shift(); const nx = R.pour(state, a, b);
  if (nx) { launch(a, b, nx.n, state.jars[a][state.jars[a].length - 1]); state = { jars: nx.jars, hidden: nx.hidden }; }
  demoT = 0.9;
}

// ---------- 마스코트: 반딧불 '깜박이' ----------
function drawFirefly(g, s, mood, t) {
  const bob = Math.sin(t * 2.2) * s * 0.04;
  g.save(); g.translate(0, bob);
  const rg = g.createRadialGradient(0, s * 0.18, 2, 0, s * 0.18, s * 0.75); rg.addColorStop(0, 'rgba(255,216,107,.55)'); rg.addColorStop(1, 'rgba(255,216,107,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(0, s * 0.18, s * 0.75, 0, Math.PI * 2); g.fill();
  const flap = Math.sin(t * 14) * 0.25;
  g.fillStyle = 'rgba(210,230,255,.75)';
  g.beginPath(); g.ellipse(-s * 0.3, -s * 0.18, s * 0.28, s * 0.14, -0.6 - flap, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(s * 0.3, -s * 0.18, s * 0.28, s * 0.14, 0.6 + flap, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd84a'; g.beginPath(); g.ellipse(0, s * 0.22, s * 0.26, s * 0.24, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#3b3256'; g.beginPath(); g.arc(0, -s * 0.12, s * 0.27, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#3b3256'; g.lineWidth = s * 0.04; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-s * 0.1, -s * 0.36); g.quadraticCurveTo(-s * 0.2, -s * 0.55, -s * 0.28, -s * 0.52); g.stroke();
  g.beginPath(); g.moveTo(s * 0.1, -s * 0.36); g.quadraticCurveTo(s * 0.2, -s * 0.55, s * 0.28, -s * 0.52); g.stroke();
  g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(-s * 0.28, -s * 0.52, s * 0.04, 0, Math.PI * 2); g.arc(s * 0.28, -s * 0.52, s * 0.04, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff';
  if (mood === 'sad') { g.strokeStyle = '#fff'; g.lineWidth = s * 0.035; g.beginPath(); g.arc(-s * 0.1, -s * 0.1, s * 0.05, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(s * 0.1, -s * 0.1, s * 0.05, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { g.beginPath(); g.arc(-s * 0.1, -s * 0.13, s * 0.06, 0, Math.PI * 2); g.arc(s * 0.1, -s * 0.13, s * 0.06, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1b1530'; g.beginPath(); g.arc(-s * 0.09, -s * 0.12, s * 0.03, 0, Math.PI * 2); g.arc(s * 0.11, -s * 0.12, s * 0.03, 0, Math.PI * 2); g.fill(); }
  if (mood === 'happy') { g.strokeStyle = '#fff'; g.lineWidth = s * 0.03; g.beginPath(); g.arc(0, -s * 0.04, s * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  g.restore();
}

ui = mountShell({
  id: 'glimjar', name: 'Glimjar', color: BG, accent: ACC, aiArt: false, strings: STR,
  demo: 'tap', music: { bpm: 84, key: 'F', scale: 'pentatonic', mood: 'dreamy' }, events: [],
  drawMascot(g, s, mood, t) { drawFirefly(g, s, mood, t); },
  onStart() { resize(); reset(); },
  reward: { continue() { alive = true; movesLeft += REVIVE_MOVES; busy = 0; } },
  drawCardArt(g, CW) {
    for (let i = 0; i < 18; i += 1) { const x = (i * 211) % CW; const y = 120 + (i * 137) % 1100; const rg = g.createRadialGradient(x, y, 1, x, y, 26); rg.addColorStop(0, hexA(FCOL[i % 9], 0.8)); rg.addColorStop(1, hexA(FCOL[i % 9], 0)); g.fillStyle = rg; g.beginPath(); g.arc(x, y, 26, 0, Math.PI * 2); g.fill(); }
  },
});
newLevel();
resize();
window.addEventListener('resize', resize);
onTap(ui.canvas, tap);
requestAnimationFrame(frame);
// 자동 시험용: 다음에 탭할 자리 하나(아무 옮길 수 있는 수). 화면에는 영향 없음
{
  window.__mgGlimjar = {
    state: () => ({ level, movesLeft, score, alive, busy, jars: state.jars }),
    next() {
      if (!alive || busy > 0 || !geo) return null;
      if (!anyPour()) { const bt = undos > 0 && history.length ? btnUndo : btnJar; return { x: bt.x + bt.w / 2, y: bt.y + bt.h / 2 }; }
      if (sel >= 0) { const ms = R.legalMoves(state.jars).filter((m) => m[0] === sel); const m = ms[Math.floor(Math.random() * ms.length)]; const c = jarCenter(m ? m[1] : sel); return { x: c.x, y: c.y }; }
      const ms = R.legalMoves(state.jars); if (!ms.length) return null; const m = ms[Math.floor(Math.random() * ms.length)]; const c = jarCenter(m[0]); return { x: c.x, y: c.y };
    },
  };
}
