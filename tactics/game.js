// 「Scarwall」(5×5 칸 전술) 그리기·입력. 규칙 계산은 rules.js. 부딪힌 칸이 흉터가 되어 다음 층의 벽이 된다.
import { mountShell, fitCanvas, onTap, buzz } from '../shared/core.js';
import { N, DX, DY, cx, cy, cell, newRun, startFloor, restartFloor, previousFloor, undo, play, chooseBoost, reach, adjacentEnemies, target, mulberry, solve } from './rules.js';

const STR = {
  ko: { subtitle: '적의 다음 수가 보이는 5×5 전술 퍼즐', how: '화살표는 적이 갈 칸이에요. 빨간 칸을 피해 적끼리 부딪히게 하고 20층까지 올라가 보세요!', floor: '{n}층', floorOf: '{n}층 / {m}층', undo: '되돌리기', redo: '이 층 다시', back: '이전 층', pick: '강화를 하나 고르세요', heal: '최대 체력 +1 · 모두 회복', step: '이동력 +1', power: '공격력 +1', shield: '보호막 · 층마다 첫 피해 막기', wall: '벽 {n}개', cleared: '{n}층 클리어!', reached: '{n}층까지', lgMove: '이동', lgHit: '공격', lgWait: '대기', hint: '빈 칸: 이동 · 빨간 테두리: 공격 · 내 캐릭터: 대기',
    modeNormal: '20층 도전', modeDaily: '오늘의 탑 10층', modeHint: '위 칩을 누르면 모드·목도리가 바뀌어요', reachedDaily: '오늘의 탑 {n}층까지',
    lookSet: '{name} 목도리', lookNew: '새 목도리 · {name}', lookLock: '{n}층까지 가면 열려요', look0: '이끼', look1: '노을', look2: '물빛', look3: '라일락', look4: '금빛',
    kind_b: '새 적: 거구 · 두 번 쳐야 쓰러져요', kind_p: '새 적: 뿌리 · 제자리에서 안 움직여요', kind_r: '새 적: 돌진이 · 한 줄로만 달려요',
    mend: '회복 · 층을 깰 때마다 체력 +1', shield2: '보호막 하나 더 · 층마다 2번 막기', ach: '업적 · {name}', achN: '업적 {a}/{b}', mascot: '쿵돌이',
    a_first: '첫 층 클리어', a_bump: '첫 충돌', a_combo: '한 번에 둘', a_nohit: '안 다치고 클리어', a_par: '최소 턴 클리어', a_calm: '가만히 있다 이기기', a_root: '뿌리 뽑기', a_f5: '5층 도착', a_f10: '10층 도착', a_f15: '15층 도착', a_win: '20층 완주', a_daily: '오늘의 탑 완주' },
  en: { subtitle: "5×5 tactics: see the enemy's next move", how: 'Arrows show where enemies will move. Dodge the red tiles, make them collide, and climb all 20 floors!', floor: 'Floor {n}', floorOf: 'Floor {n} / {m}', undo: 'Undo', redo: 'Retry floor', back: 'Back a floor', pick: 'Pick an upgrade', heal: 'Max HP +1, full heal', step: 'Move range +1', power: 'Damage +1', shield: 'Shield: blocks 1 hit per floor', wall: 'Walls: {n}', cleared: 'Floor {n} cleared!', reached: 'Reached floor {n}', lgMove: 'Move', lgHit: 'Attack', lgWait: 'Wait', hint: 'Tap a tile to move, an enemy to attack, yourself to wait',
    modeNormal: '20-floor climb', modeDaily: 'Daily tower · 10', modeHint: 'Tap the top chips to switch mode or scarf', reachedDaily: 'Daily tower: floor {n}',
    lookSet: '{name} scarf', lookNew: 'New scarf · {name}', lookLock: 'Reach floor {n} to unlock', look0: 'Moss', look1: 'Sunset', look2: 'Lake', look3: 'Lilac', look4: 'Gold',
    kind_b: 'New foe: Brute. Takes two hits.', kind_p: 'New foe: Rootling. Never moves.', kind_r: 'New foe: Dasher. Runs straight, turns at walls.',
    mend: 'Mend: +1 HP every floor you clear', shield2: 'Extra shield: blocks 2 hits per floor', ach: 'Badge · {name}', achN: 'Badges {a}/{b}', mascot: 'Mossby',
    a_first: 'First floor', a_bump: 'First crash', a_combo: 'Two at once', a_nohit: 'Untouched', a_par: 'Fewest moves', a_calm: 'Win by waiting', a_root: 'Uprooted', a_f5: 'Floor 5', a_f10: 'Floor 10', a_f15: 'Floor 15', a_win: 'Top of 20', a_daily: 'Daily done' },
  zh: { subtitle: '5×5 回合制小战棋，敌人下一步看得见', how: '箭头指向敌人要走的格子。躲开红格，让它们自己撞在一起，一路爬上 20 层！', floor: '第 {n} 层', floorOf: '第 {n}/{m} 层', undo: '撤销', redo: '重置本层', back: '回前一层', pick: '选一个强化', heal: '生命上限 +1，并回满', step: '移动距离 +1 格', power: '攻击力 +1', shield: '护盾：每层挡掉第一次伤害', wall: '{n} 面墙', cleared: '第 {n} 层通关！', reached: '爬到第 {n} 层', lgMove: '移动', lgHit: '攻击', lgWait: '原地等待', hint: '点空地移动，点带红圈的敌人攻击，点自己原地等待',
    modeNormal: '20 层挑战', modeDaily: '今日之塔 10 层', modeHint: '点上方小标签，可换模式和围巾', reachedDaily: '今日之塔：第 {n} 层',
    lookSet: '{name}围巾', lookNew: '新围巾：{name}', lookLock: '爬到第 {n} 层解锁', look0: '苔绿', look1: '晚霞', look2: '湖蓝', look3: '丁香', look4: '金色',
    kind_b: '新敌人：大块头，要打两下', kind_p: '新敌人：树根怪，一步不动', kind_r: '新敌人：冲冲怪，只走直线，碰墙掉头',
    mend: '回血：每过一层生命 +1', shield2: '再加护盾：每层挡两次', ach: '成就 · {name}', achN: '成就 {a}/{b}', mascot: '咚仔',
    a_first: '首层通关', a_bump: '第一次相撞', a_combo: '一次两个', a_nohit: '毫发无伤', a_par: '最少步数', a_calm: '原地等赢', a_root: '拔掉树根', a_f5: '到达第 5 层', a_f10: '到达第 10 层', a_f15: '到达第 15 层', a_win: '登顶 20 层', a_daily: '完成今日之塔' },
};
const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const TICK = 1 / 30;
const qs = new URLSearchParams(location.search);

// ---------- 2026-12-08 전면 업그레이드: 모드·업적·목도리(해금)·새 적 알림. 저장 칸은 mg.tactics. 로 시작 ----------
const KP = 'mg.tactics.';
const ld = (k, d) => { try { const v = localStorage.getItem(KP + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const sv = (k, v) => { try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
const ACH_IDS = ['first', 'bump', 'combo', 'nohit', 'par', 'calm', 'root', 'f5', 'f10', 'f15', 'win', 'daily'];
let achList = (() => { const a = ld('ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
// 목도리 색: 가장 높이 오른 층(bestFl)으로 열림. 다 깨면 21
const LOOKS = [{ c: '#9ad15c', need: 0 }, { c: '#ff8a5c', need: 5 }, { c: '#5ab8f0', need: 10 }, { c: '#c49bf0', need: 15 }, { c: '#ffd23f', need: 21 }];
let bestFl = Number(ld('bestFl', 0)) || 0;
let look = Math.max(0, Math.min(LOOKS.length - 1, Number(ld('look', 0)) || 0)); if (LOOKS[look].need > bestFl) look = 0;
let mode = qs.has('daily') ? 1 : (ld('mode', 0) === 1 ? 1 : 0); // 0: 20층 도전, 1: 오늘의 탑
let seenKinds = ld('seen', {}); if (!seenKinds || typeof seenKinds !== 'object') seenKinds = {};
let toastQ = []; let lastInput = 0; let moodHold = null; let curSeen = null; let hintShown = false;
const todaySeed = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function toast(key, vars = {}) { if (toastQ.length < 4) toastQ.push({ key, vars, t: 0 }); }
function unlock(id) { if (achList.includes(id)) return; achList.push(id); sv('ach', achList); toast('ach', { name: `a_${id}` }); }
function reachFloor(f) { // 오른 층 기록 → 업적·목도리 해금
  if (f >= 5) unlock('f5'); if (f >= 10 && !run?.daily) unlock('f10'); if (f >= 15) unlock('f15');
  const fl = run && run.daily ? Math.min(f, 9) : f; // 오늘의 탑은 목도리 해금에 9층까지만 친다
  if (fl > bestFl) { LOOKS.forEach((q, i) => { if (i > 0 && q.need <= fl && q.need > bestFl) toast('lookNew', { name: `look${i}` }); }); bestFl = fl; sv('bestFl', bestFl); }
}
// 층이 바뀌면 한 번: 처음 보는 적 종류 알림
function onFloor() {
  if (!run || !run.cur || run.cur === curSeen) return; curSeen = run.cur; run.cur.hurt = 0;
  run.cur.s.en.forEach((e) => { if (e.k !== 'g' && !seenKinds[e.k]) { seenKinds[e.k] = 1; sv('seen', seenKinds); toast(`kind_${e.k}`); } });
}

let ui; let ctx; let W; let H; let geo; let run = null; let preview = null; let lastRun = null; let nextSeed = 0; let lastT = 0; let acc = 0; let simT = 0;
let anim = null; // { t0, dur, prev, ev, out }
let parts = []; let shakeUntil = 0; let msg = null; let btns = []; let pickT0 = -1;
let boardC = null; let hatch = null; // 미리 그린 판(크기 바뀔 때만 다시), 위험 칸 빗금 무늬
let bgC = null; // 바탕 그림(ART.bg 가 있을 때만, 크기 바뀔 때만 다시). 없으면 껍데기 바탕색 그대로
let flares = []; // 빛 그림 효과(별빛·광선·반짝 가루). 그림이 오면 쓰고 없으면 건너뜀
const clamp01 = (k) => (k < 0 ? 0 : k > 1 ? 1 : k);
const ease = (k) => 1 - (1 - clamp01(k)) ** 3;
const easeOutBack = (x) => { const c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- 그린 그림(2026-12-06 전문가급 그래픽) ----------
// 배경 한 장, 이마에 흉터 있는 영웅 세 표정, 빛 효과 셋. 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
const ART_FILES = ['bg', 'fx_spark', 'fx_rays', 'fx_glitter']; // 마스코트는 2026-12-08부터 코드 그림(drawChar)
// 검은 바탕 빛 그림을 밝기 = 투명도인 그림으로 바꿔 둔다(가장자리가 자연스럽다)
function lumaToAlpha(im) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height); const a = d.data;
    for (let j = 0; j < a.length; j += 4) {
      const m = Math.max(a[j], a[j + 1], a[j + 2]);
      if (m < 2) { a[j + 3] = 0; continue; }
      const k = 255 / m; a[j] = Math.min(255, a[j] * k); a[j + 1] = Math.min(255, a[j + 1] * k); a[j + 2] = Math.min(255, a[j + 2] * k); a[j + 3] = m;
    }
    g.putImageData(d, 0, 0);
  } catch { return null; }
  return c;
}
// 그림 파일이 site/tactics/art/ 에 들어오면 true 로 바꾸고 sw.js 파일 목록·aiArt 도 같이 켠다(2026-12-06 아직 못 만듦)
const ART_HAVE = ['bg']; // 지금 있는 그림: 실사 배경 사진(GPT 구독, 2026-12-06). 마스코트·빛 그림은 아직
const ART_ON = true;
if (ART_ON && typeof document !== 'undefined') {
  ART_FILES.filter((n) => ART_HAVE.includes(n)).forEach((n) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg') bgC = null; };
    im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
    im.src = `art/${n}.webp`;
  });
}

function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

function resize() {
  const f = fitCanvas(ui.canvas); ctx = f.ctx; W = f.w; H = f.h;
  // 짜임(위→아래): 정보 줄 40 · 판 · 조작 단추 52 · 그림 안내 줄. 판과 단추는 남는 높이 가운데에 한 덩어리로.
  const ROW = 44; const below = 16 + 52 + 14 + 24;
  const size = Math.max(150, Math.min(W - 36, H - ROW - below - 28));
  const free = Math.max(0, H - ROW - below - size - PAD * 2);
  geo = { size, cs: size / N, x0: (W - size) / 2, y0: ROW + PAD + Math.min(free * 0.3, 24) + 4 };
  boardC = null; hatch = null; bgC = null;
}
const cellXY = (c) => ({ x: geo.x0 + (cx(c) + 0.5) * geo.cs, y: geo.y0 + (cy(c) + 0.5) * geo.cs });

const pickSeed = () => Number(qs.get('seed')) || Math.floor(Math.random() * 1e9);
// 시작 화면 뒤에는 곧 하게 될 첫 층을 미리 깔아 둔다(같은 씨앗이라 눌러서 시작하면 그 판 그대로)
function makePreview() { nextSeed = mode === 1 ? todaySeed() : pickSeed(); preview = newRun(nextSeed, mode === 1); startFloor(preview); }
function reset() {
  if (!nextSeed || (mode === 1) !== !!preview?.daily) nextSeed = mode === 1 ? todaySeed() : pickSeed();
  run = newRun(nextSeed, mode === 1); startFloor(run); anim = null; msg = null; lastRun = null; preview = null; flares = []; moodHold = null; lastInput = simT;
  ui.setScore(0); onFloor();
  if (!hintShown) { hintShown = true; toast('modeHint'); }
}
function switchMode() {
  mode = 1 - mode; sv('mode', mode); nextSeed = mode === 1 ? todaySeed() : pickSeed(); preview = { daily: mode === 1 }; reset();
  toast(mode === 1 ? 'modeDaily' : 'modeNormal');
}
function switchLook() {
  let n = look;
  for (let i = 1; i <= LOOKS.length; i += 1) { const k = (look + i) % LOOKS.length; if (LOOKS[k].need <= bestFl) { n = k; break; } }
  if (n === look) { const nx = LOOKS.find((q) => q.need > bestFl); if (nx) toast('lookLock', { n: Math.min(20, nx.need) }); return; }
  look = n; sv('look', look); toast('lookSet', { name: `look${look}` });
}

// ---------- 입력 ----------
function tap(e) {
  if (!run || !geo || anim) return;
  const r = ui.canvas.getBoundingClientRect(); const px = e.clientX - r.left; const py = e.clientY - r.top;
  const hit = (q) => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h;
  lastInput = simT;
  if (run.pend) { const b = btns.find((q) => q.k === 'boost' && hit(q)); if (b) { chooseBoost(run, b.id); ui.feel('good'); onFloor(); } return; }
  const b = btns.find(hit);
  if (b) {
    if (b.k === 'undo') { if (undo(run)) ui.feel('tap'); }
    else if (b.k === 'redo') { restartFloor(run); run.cur.hurt = 0; ui.feel('tap'); }
    else if (b.k === 'back') { previousFloor(run); ui.setScore(run.score); ui.feel('tap'); onFloor(); }
    else if (b.k === 'mode') { switchMode(); ui.feel('tap'); }
    else if (b.k === 'look') { switchLook(); ui.feel('tap'); }
    return;
  }
  const gx = Math.floor((px - geo.x0) / geo.cs); const gy = Math.floor((py - geo.y0) / geo.cs);
  if (gx < 0 || gy < 0 || gx >= N || gy >= N) return;
  const c = cell(gx, gy); const s = run.cur.s;
  let a = null;
  if (c === s.hero) a = { k: 'wait' };
  else {
    const ei = s.en.findIndex((en) => en.c === c);
    if (ei >= 0) { if (adjacentEnemies(s).includes(ei)) a = { k: 'hit', i: ei }; }
    else if (reach(s).includes(c)) a = { k: 'move', c };
  }
  if (!a) { shakeUntil = simT + 0.18; ui.feel('fail', { sound: false }); return; }
  const prev = run.cur.s; const c0 = run.cur; const out = play(run, a);
  const hasEnemy = out.ev.some((v) => v.t === 'enemy');
  // 업적 판단(겉 기록, 점수와 상관없음)
  c0.hurt = (c0.hurt || 0) + out.hurt;
  const evE = out.ev.find((v) => v.t === 'enemy'); const evH = out.ev.find((v) => v.t === 'hit');
  const diedE = evE ? evE.died.filter(Boolean).length : 0; const diedH = evH && evH.dead ? 1 : 0;
  if (evE && evE.bumps.length) unlock('bump');
  if (diedE + diedH >= 2) unlock('combo');
  if (a.k === 'wait' && diedE > 0) unlock('calm');
  if ((evH && evH.dead && prev.en[evH.i].k === 'p') || (evE && evE.died.some((d, j) => d && evE.kinds[j] === 'p'))) unlock('root');
  if (diedE + diedH > 0) moodHold = { m: 'happy', until: simT + 1.1 };
  if (out.cleared) {
    unlock('first'); if (c0.hurt === 0) unlock('nohit'); if (c0.turns <= c0.par) unlock('par');
    reachFloor(out.won ? run.goal + (run.daily ? 0 : 1) : run.floor);
    if (out.won) unlock(run.daily ? 'daily' : 'win');
    if (out.won && run.daily) { const dd = ld('daily', null); if (!dd || dd.d !== todaySeed() || run.score > dd.s) sv('daily', { d: todaySeed(), s: run.score }); }
  }
  anim = { t0: simT, dur: hasEnemy ? 0.8 : 0.4, prev, ev: out.ev, out };
  ui.feel(a.k === 'hit' ? 'good' : 'tap');
  if (out.hurt) { buzz(30); moodHold = { m: 'ouch', until: simT + 0.9 }; }
  ui.setScore(run.score);
}

function finishAnim() {
  const o = anim.out; anim = null;
  if (o.dead || o.won) {
    if (o.won && geo) { const mx = geo.x0 + geo.size / 2; const my = geo.y0 + geo.size / 2; addFlare(mx, my, geo.size * 1.1, 'rays'); addFlare(mx, my, geo.size * 0.8, 'glitter'); addFlare(mx - geo.cs, my - geo.cs, geo.cs * 1.2, 'spark'); addFlare(mx + geo.cs, my + geo.cs * 0.6, geo.cs * 1.2, 'spark'); }
    ui.feel(o.won ? 'big' : 'fail'); const r = run; lastRun = r; run = null;
    ui.over(r.score, o.won ? { titleKey: 'cleared', n: r.goal, won: true } : {});
    overLine(`${ui.t(r.daily ? 'reachedDaily' : 'reached', { n: o.won ? r.goal : r.floor })} · ${ui.t('achN', { a: achList.length, b: ACH_IDS.length })}`, o.won);
    makePreview(); return;
  }
  if (o.cleared) {
    ui.feel('clear');
    { const mx = geo.x0 + geo.size / 2; const my = geo.y0 + geo.size / 2; addFlare(mx, my, geo.size * 0.9, 'rays'); addFlare(mx, my, geo.size * 0.6, 'glitter'); } // 빛 그림 효과(겉 효과, 점수와 상관없음)
    msg = { text: ui.t('cleared', { n: run.floor - 1 }), t0: simT, until: simT + 1.2 };
    moodHold = { m: 'cheer', until: simT + 1.4 };
    onFloor();
  }
}

// 끝 화면 큰 점수 아래 한 줄: 몇 층까지 갔는지(다 깼으면 강조색)
function overLine(text, won) {
  const f = document.querySelector('.over .final'); if (!f) return;
  let q = document.querySelector('.over .tc-reach');
  if (!q) { q = document.createElement('p'); q.className = 'tc-reach'; f.insertAdjacentElement('afterend', q); }
  q.style.cssText = `margin:6px 0 2px;font-size:15px;font-weight:800;letter-spacing:-.01em;color:${won ? 'var(--accent)' : 'var(--ink-2)'}`;
  q.textContent = text;
}

// ---------- 그리기 ----------
// 판·칸 색은 디자인 체계 2장 역할로: surface = bg 86%+흰, surface-2 = bg 76%+흰, sunken = bg 70%+검정 (bg #241c17)
const UI = { surface: '#433c38', surface2: '#58524f', sunken: '#191410', line: 'rgba(255,255,255,.12)', ink2: 'rgba(255,255,255,.74)', ink3: 'rgba(255,255,255,.5)' };
// 2026-12-08 색 다듬기: 적 넷이 흙 칸(#4a3a2e) 위에서 3:1 넘게 보이게(거구는 어두운 보라 → 장밋빛), 종류마다 색이 다르다
const KCOL = { g: ['#b98be0', '#9468bd'], b: ['#e07aa8', '#b55682'], p: ['#6fc2b0', '#4a9585'], r: ['#6cc6ff', '#3f97d4'] };
const COL = { grunt: '#b98be0', gruntLo: '#9468bd', brute: '#e07aa8', bruteLo: '#b55682', hero: '#ffd166', heroLo: '#e8a93c', wall: '#6d7364', wallHi: '#8b917f', wallLo: '#43473c', moss: '#9ad15c', tileA: '#4a3a2e', tileB: '#42332a', crack: '#140e0a', dust: '#e8d6a8', warn: '#ff4d4d' };
// 칸마다 정해진 금 모양(같은 칸은 늘 같은 모양)
const crackCache = {};
function crackPts(c) {
  if (crackCache[c]) return crackCache[c];
  const r = mulberry(c * 7919 + 13); const pts = []; let x = 0.28 + r() * 0.3; let y = 0.12;
  for (let i = 0; i < 5; i += 1) { pts.push([x, y]); x = Math.max(0.15, Math.min(0.85, x + (r() - 0.5) * 0.4)); y += 0.19; }
  const br = [pts[2][0], pts[2][1], pts[2][0] + (r() < 0.5 ? -1 : 1) * (0.2 + r() * 0.12), pts[2][1] + 0.1 + r() * 0.1];
  return (crackCache[c] = { pts, br });
}
function strokeCrack(g, px, py, cs, c, col, w) {
  const k = crackPts(c); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); k.pts.forEach(([x, y], i) => (i ? g.lineTo(px + x * cs, py + y * cs) : g.moveTo(px + x * cs, py + y * cs)));
  g.moveTo(px + k.br[0] * cs, py + k.br[1] * cs); g.lineTo(px + k.br[2] * cs, py + k.br[3] * cs); g.stroke();
}
// 흉터가 굳은 돌벽. 놀이 판단 요소라 단순하게(2026-12-06): 아래 그늘 턱 한 단 + 본색 면 한 단 + 윗모서리 빛 한 줄 + 짙은 테두리 + 흉터 금 한 줄(이 칸이 흉터였다는 표시).
// 돌 이음매·이끼 얼룩 같은 속 질감은 뺐다.
function drawWall(g, px, py, cs, c) {
  const m = 4; const w = cs - m * 2; const x = px + m; const y = py + m;
  g.fillStyle = COL.wallLo; rr(g, x, y, w, w, 10); g.fill(); // 그늘 단(아래 턱으로 보임)
  g.fillStyle = COL.wall; rr(g, x, y, w, w - 6, 10); g.fill(); // 본색 면
  g.strokeStyle = COL.wallHi; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 9, y + 2.5); g.lineTo(x + w - 9, y + 2.5); g.stroke(); // 윗모서리 빛
  g.strokeStyle = '#23261f'; g.lineWidth = 1.5; rr(g, x + 0.75, y + 0.75, w - 1.5, w - 1.5, 9.5); g.stroke(); // 테두리
  strokeCrack(g, px, py, cs, c, COL.crack, 2.6);
}
// 흙바닥 판을 한 번만 그려 둔다: 칸마다 아래 턱, 면, 윗모서리 빛, 테두리. 게임 중에는 drawImage 한 번.
const PAD = 10;
function buildBoard() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2); const { size, cs } = geo; const full = size + PAD * 2;
  const c = document.createElement('canvas'); c.width = Math.ceil(full * dpr); c.height = Math.ceil(full * dpr);
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // 판 그림자: 흐림(shadowBlur) 대신 아래로 밀린 반투명 판 두 겹
  g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, 3, 7, full - 6, full - 6, 18); g.fill(); g.fillStyle = 'rgba(0,0,0,.28)'; rr(g, 3, 5, full - 6, full - 6, 17); g.fill();
  g.fillStyle = '#17110d'; rr(g, 3, 3, full - 6, full - 6, 16); g.fill();
  g.strokeStyle = 'rgba(232,214,168,.08)'; g.lineWidth = 1.5; rr(g, 3.75, 3.75, full - 7.5, full - 7.5, 15.5); g.stroke();
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
    // 칸은 놀이 판단 요소라 단순하게(2026-12-06): 아래 턱(그늘 한 단) + 본색 면 + 윗모서리 빛 한 줄 + 깔끔한 테두리. 흙 알갱이·자갈·이끼·여러 단 그라데이션은 뺐다.
    const px = PAD + x * cs; const py = PAD + y * cs;
    const base = (x + y) % 2 ? COL.tileA : COL.tileB;
    g.fillStyle = '#2a1f18'; rr(g, px + 1.5, py + 1.5, cs - 3, cs - 3, 8); g.fill(); // 그늘 단(아래 턱)
    g.fillStyle = base; rr(g, px + 1.5, py + 1.5, cs - 3, cs - 5.5, 8); g.fill(); // 본색 면
    g.strokeStyle = 'rgba(255,236,200,.16)'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(px + 9, py + 2.6); g.lineTo(px + cs - 9, py + 2.6); g.stroke(); // 윗모서리 빛
    g.strokeStyle = 'rgba(12,8,6,.55)'; g.lineWidth = 1; rr(g, px + 2, py + 2, cs - 4, cs - 4, 7.5); g.stroke(); // 테두리
  }
  return c;
}
function dangerFill(g, x, y, s, a) { // 위험 칸: 붉은 바탕 + 빗금(무늬는 한 번만 만듦)
  if (!hatch) { const pc = document.createElement('canvas'); pc.width = 14; pc.height = 14; const q = pc.getContext('2d'); q.strokeStyle = 'rgba(255,170,150,.22)'; q.lineWidth = 3; q.beginPath(); q.moveTo(-2, 16); q.lineTo(16, -2); q.moveTo(12, 16); q.lineTo(16, 12); q.moveTo(-2, 2); q.lineTo(2, -2); q.stroke(); hatch = g.createPattern(pc, 'repeat'); }
  g.fillStyle = `rgba(255,77,77,${0.3 * a})`; rr(g, x, y, s, s, 8); g.fill();
  g.save(); g.globalAlpha = a; g.fillStyle = hatch; rr(g, x, y, s, s, 8); g.fill(); g.restore();
}
function boostIcon(g, id, x, y, r) { // 강화 카드 왼쪽 동그라미 안의 그림(코드로 그림)
  g.fillStyle = 'rgba(43,45,42,.55)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(154,209,92,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r - 1, 0, 7); g.stroke();
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (id === 'heal') { drawHeart(g, x, y + r * 0.12, r * 1.05, true); g.fillStyle = '#fff'; g.fillRect(x - r * 0.07, y - r * 0.3, r * 0.14, r * 0.4); g.fillRect(x - r * 0.2, y - r * 0.17, r * 0.4, r * 0.14); }
  else if (id === 'step') { g.strokeStyle = '#ffd166'; g.lineWidth = r * 0.17; [-0.26, 0.14].forEach((o) => { g.beginPath(); g.moveTo(x + (o - 0.16) * r, y - r * 0.36); g.lineTo(x + (o + 0.16) * r, y); g.lineTo(x + (o - 0.16) * r, y + r * 0.36); g.stroke(); }); }
  else if (id === 'power') { g.strokeStyle = '#e8d6a8'; g.lineWidth = r * 0.15; g.beginPath(); g.moveTo(x - r * 0.42, y + r * 0.42); g.lineTo(x + r * 0.4, y - r * 0.4); g.stroke(); g.strokeStyle = '#ffd166'; g.beginPath(); g.moveTo(x - r * 0.42, y - r * 0.02); g.lineTo(x + r * 0.02, y + r * 0.42); g.stroke(); }
  else if (id === 'mend') { drawHeart(g, x - r * 0.08, y + r * 0.05, r * 0.85, true); g.strokeStyle = '#d8f5a2'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(x, y, r * 0.62, -0.6, Math.PI * 1.1); g.stroke(); headAtG(g, x + Math.cos(-0.6) * r * 0.62, y + Math.sin(-0.6) * r * 0.62, -0.6 + Math.PI / 2, r * 0.22, '#d8f5a2'); }
  else { g.fillStyle = 'rgba(216,245,162,.95)'; g.beginPath(); g.moveTo(x, y - r * 0.5); g.lineTo(x + r * 0.42, y - r * 0.32); g.quadraticCurveTo(x + r * 0.4, y + r * 0.28, x, y + r * 0.52); g.quadraticCurveTo(x - r * 0.4, y + r * 0.28, x - r * 0.42, y - r * 0.32); g.closePath(); g.fill(); }
}
// ---------- 마스코트 「쿵돌이 / Mossby / 咚仔」(2026-12-08, 코드 그림) ----------
// 큰 둥근 머리 + 작은 몸 + 짧은 손발(약 1.5등신). 바뀌지 않는 표시는 이마의 번개 모양 흉터, 목도리 색은 해금해서 바꾼다.
// 표정: hello(손 흔듦) idle(눈 깜빡, 적 쪽을 봄) happy(적 쓰러뜨림) cheer(층 클리어·완주) worried(내 칸이 위험) ouch(맞음) sad(끝) sleepy(오래 가만히)
const OL = '#4a3214';
function drawChar(g, u, mood, t, opt = {}) {
  const lk = LOOKS[opt.look ?? look] || LOOKS[0]; const lw = Math.max(1.2, u * 0.08);
  const up = mood === 'happy' || mood === 'cheer';
  const bob = REDUCED ? 0 : up ? -Math.abs(Math.sin(t * (mood === 'cheer' ? 9 : 6.5))) * u * 0.2 : mood === 'worried' ? Math.sin(t * 30) * u * 0.025 : mood === 'sleepy' ? Math.sin(t * 1.6) * u * 0.04 : Math.sin(t * 2.6) * u * 0.035;
  g.save(); g.translate(0, bob);
  if (mood === 'sad') g.rotate(-0.08); else if (mood === 'ouch') g.rotate(0.13);
  g.lineWidth = lw; g.strokeStyle = OL; g.lineJoin = 'round'; g.lineCap = 'round';
  // 발
  g.fillStyle = '#8a5a2b'; [-1, 1].forEach((sd) => { g.beginPath(); g.ellipse(sd * u * 0.32, u * 1.4, u * 0.24, u * 0.13, 0, 0, 7); g.fill(); g.stroke(); });
  // 몸
  g.fillStyle = COL.heroLo; g.beginPath(); g.ellipse(0, u * 1.02, u * 0.58, u * 0.46, 0, 0, 7); g.fill(); g.stroke();
  // 팔: 아래로 뻗은 타원을 돌린다(0 = 내림, 2.5 = 듦)
  const wave = REDUCED ? 0 : Math.sin(t * 8) * 0.35;
  const arm = (sd, ang) => { g.save(); g.translate(sd * u * 0.5, u * 0.88); g.rotate(-sd * ang); g.fillStyle = COL.hero; g.beginPath(); g.ellipse(0, u * 0.2, u * 0.13, u * 0.22, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
  const aR = mood === 'hello' ? 2.5 + wave : up ? 2.6 + wave * 0.4 : mood === 'worried' ? 1.2 : mood === 'sad' ? 0.1 : 0.4;
  const aL = mood === 'cheer' ? 2.6 - wave * 0.4 : mood === 'worried' ? 1.2 : mood === 'sad' ? 0.1 : 0.4;
  arm(-1, aL); arm(1, aR);
  // 목도리(색 해금) + 펄럭이는 끝
  const flap = REDUCED ? 0 : Math.sin(t * 5) * u * 0.06;
  g.fillStyle = lk.c; g.beginPath(); g.moveTo(-u * 0.32, u * 0.74); g.quadraticCurveTo(-u * 0.62, u * 1.0 + flap, -u * 0.6, u * 1.22 + flap); g.lineTo(-u * 0.36, u * 1.14); g.quadraticCurveTo(-u * 0.3, u * 0.95, -u * 0.12, u * 0.8); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, u * 0.74, u * 0.6, u * 0.16, 0, 0, 7); g.fill(); g.stroke();
  // 머리
  g.fillStyle = opt.flash ? '#fff' : COL.hero; g.beginPath(); g.arc(0, 0, u, 0, 7); g.fill();
  if (!opt.flash) { g.fillStyle = COL.heroLo; g.beginPath(); g.arc(0, 0, u, 0.15, Math.PI - 0.15); g.ellipse(0, u * 0.12, u * 0.99, u * 0.62, 0, Math.PI - 0.12, 0.12, true); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = Math.max(1.2, u * 0.08); g.beginPath(); g.arc(0, 0, u * 0.84, Math.PI * 1.18, Math.PI * 1.5); g.stroke();
  g.strokeStyle = OL; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, u, 0, 7); g.stroke();
  // 이마의 번개 흉터(늘 같은 표시)
  g.strokeStyle = 'rgba(122,72,24,.9)'; g.lineWidth = Math.max(1.2, u * 0.1);
  g.beginPath(); g.moveTo(u * 0.18, -u * 0.9); g.lineTo(u * 0.34, -u * 0.64); g.lineTo(u * 0.18, -u * 0.52); g.lineTo(u * 0.32, -u * 0.3); g.stroke();
  // 볼
  g.fillStyle = 'rgba(255,128,110,.45)'; [-1, 1].forEach((sd) => { g.beginPath(); g.ellipse(sd * u * 0.6, u * 0.28, u * 0.15, u * 0.09, 0, 0, 7); g.fill(); });
  // 얼굴
  const ex = u * 0.34; const ey = -u * 0.04; const ink = '#2b2440'; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = Math.max(1.4, u * 0.1);
  const lx = (opt.lx || 0) * u * 0.06; const ly = (opt.ly || 0) * u * 0.05;
  if (mood === 'happy' || mood === 'cheer') {
    [-1, 1].forEach((sd) => { g.beginPath(); g.arc(sd * ex, ey + u * 0.05, u * 0.12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
    g.fillStyle = '#7a2f2a'; g.beginPath(); g.arc(0, u * 0.2, u * (mood === 'cheer' ? 0.3 : 0.24), 0.05, Math.PI - 0.05); g.closePath(); g.fill(); g.stroke();
    if (mood === 'cheer' && !REDUCED) for (let i = 0; i < 3; i += 1) { const a = t * 2 + i * 2.1; spark4(g, Math.cos(a) * u * 1.35, -u * 0.6 + Math.sin(a) * u * 0.35, u * 0.14, '#ffe27a'); }
  } else if (mood === 'worried') {
    [-1, 1].forEach((sd) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(sd * ex, ey, u * 0.16, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(sd * ex + lx, ey + ly, u * 0.08, 0, 7); g.fill(); g.beginPath(); g.moveTo(sd * u * 0.52, -u * 0.32); g.lineTo(sd * u * 0.18, -u * 0.4); g.stroke(); });
    g.beginPath(); g.moveTo(-u * 0.2, u * 0.3); for (let i = 1; i <= 4; i += 1) g.lineTo(-u * 0.2 + i * u * 0.1, u * 0.3 + (i % 2 ? -1 : 1) * u * 0.05); g.stroke();
    g.fillStyle = '#9fdcff'; g.beginPath(); g.moveTo(u * 0.82, -u * 0.5); g.quadraticCurveTo(u * 0.95, -u * 0.28, u * 0.82, -u * 0.22); g.quadraticCurveTo(u * 0.69, -u * 0.28, u * 0.82, -u * 0.5); g.fill();
  } else if (mood === 'ouch') {
    [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(sd * ex - sd * u * 0.1, ey - u * 0.1); g.lineTo(sd * ex + sd * u * 0.06, ey); g.lineTo(sd * ex - sd * u * 0.1, ey + u * 0.1); g.stroke(); });
    g.beginPath(); g.ellipse(0, u * 0.3, u * 0.1, u * 0.13, 0, 0, 7); g.fill();
    spark4(g, -u * 0.95, -u * 0.75, u * 0.2, '#fff3b0');
  } else if (mood === 'sad') {
    [-1, 1].forEach((sd) => { g.beginPath(); g.arc(sd * ex, ey - u * 0.02, u * 0.12, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); g.beginPath(); g.moveTo(sd * u * 0.55, -u * 0.26); g.lineTo(sd * u * 0.2, -u * 0.36); g.stroke(); });
    g.beginPath(); g.arc(0, u * 0.5, u * 0.22, Math.PI + 0.35, Math.PI * 2 - 0.35); g.stroke();
    g.fillStyle = '#9fdcff'; g.beginPath(); g.ellipse(-ex, ey + u * 0.26, u * 0.06, u * 0.1, 0, 0, 7); g.fill();
  } else if (mood === 'sleepy') {
    [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(sd * ex - u * 0.1, ey + u * 0.02); g.lineTo(sd * ex + u * 0.1, ey + u * 0.02); g.stroke(); });
    g.beginPath(); g.ellipse(0, u * 0.3, u * 0.07, u * 0.09, 0, 0, 7); g.fill();
    g.font = `900 ${Math.max(8, u * 0.5)}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#e8d6a8'; const zk = REDUCED ? 0.5 : (t * 0.6) % 1;
    g.globalAlpha = 1 - zk; g.fillText('z', u * 0.9 + zk * u * 0.3, -u * 0.8 - zk * u * 0.5); g.globalAlpha = 1;
  } else { // hello · idle
    const blink = !REDUCED && Math.sin(t * 2.1 + 1) > 0.97;
    [-1, 1].forEach((sd) => { if (blink) { g.beginPath(); g.moveTo(sd * ex - u * 0.1, ey); g.lineTo(sd * ex + u * 0.1, ey); g.stroke(); } else { g.beginPath(); g.ellipse(sd * ex + lx, ey + ly, u * 0.12, u * 0.15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sd * ex + lx - u * 0.04, ey + ly - u * 0.05, u * 0.04, 0, 7); g.fill(); g.fillStyle = ink; } });
    g.beginPath(); g.arc(0, u * 0.2, u * 0.2, 0.25, Math.PI - 0.25); g.stroke();
  }
  g.restore();
}
function spark4(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
// 껍데기(시작·끝 화면·공유 카드)용: 원점 가운데, 한 변 s 상자 안에
function mascot(g, s, mood, t, variant) {
  const u = s * 0.27; const m = mood === 'happy' ? 'cheer' : mood === 'sad' ? 'sad' : 'hello';
  g.save(); g.translate(0, -u * 0.3);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, u * 1.56, u * 0.8, u * 0.14, 0, 0, 7); g.fill();
  drawChar(g, u, m, t, { look: typeof variant === 'number' ? variant : look });
  g.restore();
}
function spawnDust(x, y, n) {
  if (REDUCED) return;
  for (let i = 0; i < n && parts.length < 120; i += 1) { const a = Math.random() * 6.28; const v = 40 + Math.random() * 90; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 0, max: 0.45 + Math.random() * 0.3, r: 2 + Math.random() * 2.5 }); }
}
function stepParts(dt) {
  for (let i = parts.length - 1; i >= 0; i -= 1) { const p = parts[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 0.96; if (p.life >= p.max) parts.splice(i, 1); }
}
// 빛 그림 효과: 층 클리어(광선·반짝 가루), 다 깸(광선·반짝 가루·별빛 둘), 적 쓰러뜨림·적끼리 부딪힘(별빛). 그림이 있을 때만, 한 번에 8개 안. 점수와 상관없는 겉 효과
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: REDUCED ? 0.3 : kind === 'rays' ? 0.8 : 0.55, s: size, kind });
}
function stepFlares(dt) { if (!flares.length) return; flares.forEach((f) => { f.t += dt / f.dur; }); flares = flares.filter((f) => f.t < 1); }
function drawFlares() {
  if (!flares.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of flares) {
    const k = f.t; const e = ease(k); const a = (1 - k) * (1 - k);
    const img = f.kind === 'rays' ? ART.fx_rays : f.kind === 'glitter' ? ART.fx_glitter : ART.fx_spark;
    if (!img) continue;
    const sz = f.s * (0.45 + e * 0.75); ctx.globalAlpha = Math.min(1, a * 1.1);
    if (f.kind === 'rays' && !REDUCED) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 0.9); ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
    else ctx.drawImage(img, f.x - sz / 2, f.y - sz / 2, sz, sz);
  }
  ctx.restore();
}
// 바탕 그림(있을 때만): 화면을 덮게 맞추고, 판 자리는 어둡게 눌러 칸·말보다 튀지 않게(배경은 화려, 놀이 요소가 먼저)
function buildBg() {
  const im = ART.bg; const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr);
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
  g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
  g.fillStyle = 'rgba(43,45,42,.25)'; g.fillRect(0, 0, W, H);
  const mx = geo.x0 + geo.size / 2; const my = geo.y0 + geo.size / 2;
  const cg = g.createRadialGradient(mx, my, geo.size * 0.45, mx, my, Math.max(W, H) * 0.65);
  cg.addColorStop(0, 'rgba(43,45,42,.6)'); cg.addColorStop(1, 'rgba(43,45,42,0)');
  g.fillStyle = cg; g.fillRect(0, 0, W, H);
  return c;
}
function headAtG(g, x, y, ang, sz, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x + Math.cos(ang) * sz, y + Math.sin(ang) * sz); g.lineTo(x + Math.cos(ang + 2.4) * sz, y + Math.sin(ang + 2.4) * sz); g.lineTo(x + Math.cos(ang - 2.4) * sz, y + Math.sin(ang - 2.4) * sz); g.closePath(); g.fill(); }
function drawHeart(g, x, y, s, fill) {
  g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 0.9, y - s * 0.3, x - s * 0.35, y - s * 0.75, x, y - s * 0.25);
  g.bezierCurveTo(x + s * 0.35, y - s * 0.75, x + s * 0.9, y - s * 0.3, x, y + s * 0.35); g.closePath();
  g.fillStyle = fill ? '#ff5d73' : 'rgba(255,255,255,.18)'; g.fill();
}
function arrow(g, x1, y1, x2, y2, w, col) {
  const a = Math.atan2(y2 - y1, x2 - x1); const hl = w * 2.6;
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * hl * 0.5, y2 - Math.sin(a) * hl * 0.5); g.stroke();
  g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.5) * hl, y2 - Math.sin(a - 0.5) * hl); g.lineTo(x2 - Math.cos(a + 0.5) * hl, y2 - Math.sin(a + 0.5) * hl); g.closePath(); g.fill();
}
// 적 넷(2026-12-08): 종류마다 색·모양이 다르다. 졸개 둥근 네모 · 거구 큰 네모+뿔 · 뿌리 둥근 지붕+뿌리 발 · 돌진이 가는 쪽 코+바람 줄
function drawEnemy(g, e, x, y, cs, alpha) {
  const k = e.k || (e.b ? 'b' : 'g'); const [c1, c0] = KCOL[k];
  const r = cs * (k === 'b' ? 0.36 : k === 'p' ? 0.34 : 0.31);
  g.save(); g.globalAlpha = alpha * 0.9; g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(x, y + r * 0.98, r * 0.95, r * 0.24, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.globalAlpha = alpha; g.translate(x, y);
  const lw = Math.max(1.5, r * 0.07); const ink = '#231a2b';
  if (k === 'p') { // 뿌리: 아래가 넓은 둥근 지붕, 발치에 뿌리 셋, 머리에 새싹
    g.strokeStyle = '#5a3d22'; g.lineWidth = Math.max(2, r * 0.12); g.lineCap = 'round';
    [-0.7, 0, 0.7].forEach((o) => { g.beginPath(); g.moveTo(o * r * 0.8, r * 0.8); g.quadraticCurveTo(o * r * 1.2, r * 1.0, o * r * 1.35, r * 1.05); g.stroke(); });
    const dome = () => { g.beginPath(); g.moveTo(-r, r * 0.9); g.lineTo(-r, 0); g.arc(0, 0, r, Math.PI, 0); g.lineTo(r, r * 0.9); g.closePath(); };
    g.fillStyle = c0; dome(); g.fill(); g.save(); dome(); g.clip(); g.fillStyle = c1; g.fillRect(-r, -r, r * 2, r * 1.6); g.restore();
    g.strokeStyle = ink; g.lineWidth = lw; dome(); g.stroke();
    g.fillStyle = '#9ad15c'; g.strokeStyle = ink; g.beginPath(); g.ellipse(r * 0.2, -r * 1.12, r * 0.24, r * 0.12, -0.5, 0, 7); g.fill(); g.stroke();
    [-1, 1].forEach((sx) => { g.strokeStyle = ink; g.lineWidth = Math.max(1.8, r * 0.1); g.beginPath(); g.arc(sx * r * 0.38, -r * 0.05, r * 0.15, 0.1, Math.PI - 0.1); g.stroke(); });
  } else {
    const rad = r * (k === 'b' ? 0.35 : 0.5);
    if (k === 'b') { g.fillStyle = '#f3e1c8'; g.strokeStyle = ink; g.lineWidth = lw; [-1, 1].forEach((sx) => { g.beginPath(); g.moveTo(sx * r * 0.75, -r * 0.8); g.lineTo(sx * r * 0.95, -r * 1.3); g.lineTo(sx * r * 0.4, -r * 0.95); g.closePath(); g.fill(); g.stroke(); }); }
    const hd = e.h ?? 0;
    if (k === 'r') { // 바람 줄(뒤쪽) + 코(가는 쪽)
      const bx = -DX[hd]; const by = -DY[hd];
      if (!REDUCED) { g.strokeStyle = 'rgba(200,236,255,.55)'; g.lineWidth = 2; [-0.4, 0.3].forEach((o) => { g.beginPath(); g.moveTo(bx * r * 1.1 + by * o * r, by * r * 1.1 + bx * o * r); g.lineTo(bx * r * 1.55 + by * o * r, by * r * 1.55 + bx * o * r); g.stroke(); }); }
      g.fillStyle = c1; g.strokeStyle = ink; g.lineWidth = lw; const fx = DX[hd]; const fy = DY[hd];
      g.beginPath(); g.moveTo(fx * r * 1.35, fy * r * 1.35); g.lineTo(fx * r * 0.7 - fy * r * 0.45, fy * r * 0.7 + fx * r * 0.45); g.lineTo(fx * r * 0.7 + fy * r * 0.45, fy * r * 0.7 - fx * r * 0.45); g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = c0; rr(g, -r, -r, r * 2, r * 2, rad); g.fill();
    g.fillStyle = c1; rr(g, -r, -r, r * 2, r * 1.72, rad); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(1.5, r * 0.08); g.lineCap = 'round'; g.beginPath(); g.moveTo(-r + rad, -r + r * 0.1); g.lineTo(r - rad, -r + r * 0.1); g.stroke();
    g.strokeStyle = ink; g.lineWidth = lw; rr(g, -r, -r, r * 2, r * 2, rad); g.stroke();
    const dd = e.d >= 0 ? [DX[e.d], DY[e.d]] : k === 'r' ? [DX[hd], DY[hd]] : [0, 0];
    [-1, 1].forEach((sx) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(sx * r * 0.4, -r * 0.1, r * 0.22, 0, 7); g.fill(); g.fillStyle = ink; g.beginPath(); g.arc(sx * r * 0.4 + dd[0] * r * 0.08, -r * 0.1 + dd[1] * r * 0.08, r * 0.1, 0, 7); g.fill(); });
    g.strokeStyle = ink; g.lineWidth = Math.max(1.8, r * 0.09); g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * 0.6, -r * 0.45); g.lineTo(-r * 0.15, -r * 0.3); g.moveTo(r * 0.6, -r * 0.45); g.lineTo(r * 0.15, -r * 0.3); g.stroke();
  }
  for (let i = 0; i < e.hp; i += 1) { g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.arc((i - (e.hp - 1) / 2) * r * 0.45, r * 0.55, r * 0.14, 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
function drawHero(g, x, y, cs, shieldOn, t, flash, lift = 0, sx = 1, sy = 1, mood = 'idle', lx = 0, ly = 0) {
  const r = cs * 0.32;
  const sk = 1 - Math.min(0.35, lift / (cs * 0.6)); // 뜰수록 그림자는 작고 옅게
  g.fillStyle = `rgba(0,0,0,${0.3 * sk})`; g.beginPath(); g.ellipse(x, y + r * 0.98, r * 0.9 * sk, r * 0.22 * sk, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y - lift); g.translate(0, r); g.scale(sx, sy); g.translate(0, -r);
  if (shieldOn) { g.strokeStyle = 'rgba(216,245,162,.95)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r + 6, 0, 7); g.stroke(); if (shieldOn > 1) { g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r + 11, 0, 7); g.stroke(); } }
  const u = cs * 0.25; g.translate(0, -u * 0.42); drawChar(g, u, mood, t, { flash, lx, ly });
  g.restore();
}

// ---------- 정보 줄(40px): 왼쪽 층 칩(글 + 10칸 진행) · 가운데 벽 칩 · 오른쪽 체력 칩 ----------
function chipBox(x, w) { ctx.fillStyle = 'rgba(0,0,0,.26)'; rr(ctx, x, 6, w, 32, 8); ctx.fill(); ctx.strokeStyle = UI.line; ctx.lineWidth = 1; rr(ctx, x + 0.5, 6.5, w - 1, 31, 7.5); ctx.stroke(); }
function wallGlyph(x, y, s) { ctx.fillStyle = COL.wallLo; rr(ctx, x - s / 2, y - s / 2 + 2, s, s - 1, 3); ctx.fill(); ctx.fillStyle = COL.wall; rr(ctx, x - s / 2, y - s / 2, s, s - 2, 3); ctx.fill(); ctx.fillStyle = COL.moss; ctx.beginPath(); ctx.ellipse(x - s * 0.22, y - s * 0.3, s * 0.2, s * 0.13, 0, 0, 7); ctx.fill(); }
function shieldGlyph(x, y, r, on) { ctx.fillStyle = on ? 'rgba(216,245,162,.95)' : 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.85, y - r * 0.62); ctx.quadraticCurveTo(x + r * 0.8, y + r * 0.55, x, y + r); ctx.quadraticCurveTo(x - r * 0.8, y + r * 0.55, x - r * 0.85, y - r * 0.62); ctx.closePath(); ctx.fill(); }
function drawInfoRow(R, s) {
  ctx.textBaseline = 'middle'; const cy = 22; const L = 14;
  ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'left';
  // 첫 층 첫 수 전에는 층 칩이 모드 칩(눌러서 20층 도전 ↔ 오늘의 탑), 가운데에 목도리 칩
  const pick = !!run && R === run && R.floor === 1 && R.turns === 0 && !R.pend && !anim;
  const label = pick ? `${ui.t(R.daily ? 'modeDaily' : 'modeNormal')} ⇄` : ui.t('floor', { n: R.floor }); const tw = Math.min(W * 0.42, ctx.measureText(label).width);
  const G = R.goal || 20; const segW = G > 10 ? 3 : 5; const segG = G > 10 ? 2 : 3; const segs = pick ? 0 : G * segW + (G - 1) * segG; const lw = 12 + tw + (pick ? 0 : 10 + segs) + 12;
  chipBox(L, lw); ctx.fillStyle = pick ? COL.hero : '#fff'; ctx.fillText(label, L + 12, cy + 1, tw);
  if (R.daily && !pick) { ctx.fillStyle = COL.hero; ctx.beginPath(); ctx.arc(L + lw - 5, 10, 3, 0, 7); ctx.fill(); }
  if (pick) btns.push({ k: 'mode', x: L, y: 0, w: lw, h: 44 });
  for (let i = 0; i < (pick ? 0 : G); i += 1) { const x = L + 12 + tw + 10 + i * (segW + segG); const done = i < R.floor - 1; const cur = i === R.floor - 1; ctx.fillStyle = done ? COL.moss : cur ? '#fff' : 'rgba(255,255,255,.16)'; rr(ctx, x, cur ? cy - 7 : cy - 5, segW, cur ? 14 : 10, 2); ctx.fill(); }
  const maxHp = s.perks.maxHp; const sh = s.perks.shield || 0; const hs = maxHp > 4 ? 16 : 20; const hw = 12 + maxHp * hs + sh * 20 + 8; const hx = W - L - hw;
  chipBox(hx, hw);
  for (let i = 0; i < maxHp; i += 1) drawHeart(ctx, hx + 12 + hs / 2 - 1 + i * hs, cy + 1, hs * 0.47, i < s.hp);
  for (let i = 0; i < sh; i += 1) shieldGlyph(hx + hw - 18 - i * 20, cy, 8, (s.shieldUsed || 0) < sh - i);
  if (pick) { // 목도리 칩: 작은 쿵돌이 얼굴 + 목도리 색
    const mw = 52; const mx = Math.max(L + lw + 8, Math.min(hx - mw - 8, (W - mw) / 2));
    if (mx + mw <= hx - 6) {
      chipBox(mx, mw); ctx.save(); ctx.translate(mx + 18, cy - 1); drawChar(ctx, 7.5, 'idle', 0); ctx.restore();
      ctx.fillStyle = LOOKS[look].c; ctx.beginPath(); ctx.arc(mx + mw - 13, cy, 6, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      btns.push({ k: 'look', x: mx, y: 0, w: mw, h: 44 });
    }
    return;
  }
  if (s.walls.length) { // 벽 칩: 그림 + 숫자(층이 오를수록 쌓이는 흉터 벽)
    ctx.font = '900 15px system-ui, sans-serif'; const n = String(s.walls.length); const ww = 10 + 18 + 6 + ctx.measureText(n).width + 10;
    const mx = Math.max(L + lw + 8, Math.min(hx - ww - 8, (W - ww) / 2));
    if (mx + ww <= hx - 6) { chipBox(mx, ww); wallGlyph(mx + 10 + 9, cy, 16); ctx.fillStyle = UI.ink2; ctx.textAlign = 'left'; ctx.fillText(n, mx + 10 + 18 + 6, cy + 1); }
  }
}
// ---------- 조작 단추 셋(52px, 둥글기 14) + 그림 안내 줄 ----------
function headAt(x, y, ang, sz) { ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * sz, y + Math.sin(ang) * sz); ctx.lineTo(x + Math.cos(ang + 2.4) * sz, y + Math.sin(ang + 2.4) * sz); ctx.lineTo(x + Math.cos(ang - 2.4) * sz, y + Math.sin(ang - 2.4) * sz); ctx.closePath(); ctx.fill(); }
function btnIcon(k, x, y, col) { // 단추 그림: 같은 굵기(2.4px) 획 + 채운 화살촉
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (k === 'undo') { // 되돌리기: 오른쪽으로 돌아 왼쪽 위로 돌아오는 굽은 화살표
    const r = 6.5; const a0 = -Math.PI * 0.8; ctx.beginPath(); ctx.arc(x + 1, y + 1, r, a0 + 0.25, Math.PI * 0.7); ctx.stroke();
    headAt(x + 1 + Math.cos(a0) * r, y + 1 + Math.sin(a0) * r, a0 - Math.PI / 2, 6);
  } else if (k === 'redo') { // 이 층 다시: 한 바퀴 도는 화살표
    const r = 6.5; const a1 = Math.PI * 1.25; ctx.beginPath(); ctx.arc(x, y + 1, r, -Math.PI * 0.3, a1 - 0.35); ctx.stroke();
    headAt(x + Math.cos(a1) * r, y + 1 + Math.sin(a1) * r, a1 + Math.PI / 2, 6);
  } else { // 이전 층: 아래 바닥으로 내려가는 화살표
    ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 2); ctx.stroke(); headAt(x, y + 4, Math.PI / 2, 5);
    ctx.beginPath(); ctx.moveTo(x - 7, y + 8.5); ctx.lineTo(x + 7, y + 8.5); ctx.stroke();
  }
}
function drawControls(R, c, now, live) {
  const by = geo.y0 + geo.size + PAD + 16; const gap = 8; const bw = Math.min(124, (W - 28 - gap * 2) / 3); const bh = 52; const bx0 = (W - (bw * 3 + gap * 2)) / 2;
  [['undo', ui.t('undo'), c.undo.length > 0], ['redo', ui.t('redo'), true], ['back', ui.t('back'), R.floor > 1]].forEach(([k, label, on0], i) => {
    const on = on0 && live; const x = bx0 + i * (bw + gap);
    ctx.fillStyle = on ? UI.sunken : 'rgba(0,0,0,.12)'; rr(ctx, x, by + 3, bw, bh, 14); ctx.fill();
    ctx.fillStyle = on ? UI.surface2 : UI.surface; rr(ctx, x, by, bw, bh, 14); ctx.fill();
    const col = on ? '#fff' : 'rgba(255,255,255,.35)';
    let fs = 15; ctx.font = `800 ${fs}px system-ui, sans-serif`; while (fs > 12 && ctx.measureText(label).width > bw - 44) { fs -= 1; ctx.font = `800 ${fs}px system-ui, sans-serif`; }
    const tw = Math.min(bw - 44, ctx.measureText(label).width); const sx = x + (bw - (tw + 26)) / 2;
    btnIcon(k, sx + 9, by + bh / 2, col); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(label, sx + 26, by + bh / 2 + 1, bw - 44);
    if (on) btns.push({ k, x, y: by, w: bw, h: bh });
  });
  // 그림 안내: 이끼 고리 = 이동, 빨간 고리 = 공격, 내 캐릭터 = 대기 (첫 판 손가락 시범과 같은 그림)
  const ly = by + bh + 3 + 20; const items = [['move', ui.t('lgMove')], ['hit', ui.t('lgHit')], ['wait', ui.t('lgWait')]];
  ctx.font = '600 13px system-ui, sans-serif'; const ws = items.map(([, t]) => 22 + ctx.measureText(t).width); const tot = ws.reduce((a, b) => a + b, 0) + 18 * 2;
  let x = (W - tot) / 2;
  items.forEach(([k, t], i) => {
    const cx0 = x + 8;
    if (k === 'move') { ctx.fillStyle = 'rgba(154,209,92,.16)'; ctx.beginPath(); ctx.arc(cx0, ly, 7, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(154,209,92,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx0, ly, 7, 0, 7); ctx.stroke(); }
    else if (k === 'hit') { ctx.fillStyle = COL.grunt; rr(ctx, cx0 - 5.5, ly - 5.5, 11, 11, 4); ctx.fill(); ctx.strokeStyle = COL.warn; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx0, ly, 8, 0, 7); ctx.stroke(); }
    else { ctx.fillStyle = COL.hero; ctx.beginPath(); ctx.arc(cx0, ly, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#2b2440'; ctx.beginPath(); ctx.arc(cx0 - 2.5, ly - 0.5, 1.2, 0, 7); ctx.arc(cx0 + 2.5, ly - 0.5, 1.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = UI.ink2; ctx.textAlign = 'left'; ctx.fillText(t, x + 22, ly + 1);
    x += ws[i] + 18;
    if (i < 2) { ctx.fillStyle = UI.ink3; ctx.beginPath(); ctx.arc(x - 9, ly, 1.5, 0, 7); ctx.fill(); }
  });
}

function viewEnemies(now, s) {
  const out = [];
  if (!anim) { s.en.forEach((e) => { const p = cellXY(e.c); out.push({ e, x: p.x, y: p.y, alpha: 1 }); }); return out; }
  const k = (now - anim.t0) / anim.dur;
  const evEnemy = anim.ev.find((v) => v.t === 'enemy'); const evHit = anim.ev.find((v) => v.t === 'hit');
  anim.prev.en.forEach((e, i) => {
    let c0 = e.c; let c1 = e.c; let alpha = 1; let kk = 0;
    if (evHit && evHit.i === i && evHit.dead) alpha = 1 - clamp01(k / 0.3);
    else if (evEnemy) {
      const j = evEnemy.ids.indexOf(e.id);
      if (j >= 0) { c0 = evEnemy.from[j]; c1 = evEnemy.to[j]; kk = ease((k - 0.4) / 0.3); if (evEnemy.died[j]) alpha = 1 - clamp01((k - 0.75) / 0.25); }
    }
    if (alpha <= 0) return;
    const a = cellXY(c0); const b = cellXY(c1);
    out.push({ e: { ...e, d: -1 }, i, x: lerp(a.x, b.x, kk), y: lerp(a.y, b.y, kk), alpha });
  });
  return out;
}

function draw(now) {
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  if (ART.bg && geo) { if (!bgC) bgC = buildBg(); ctx.drawImage(bgC, 0, 0, W, H); }
  btns = [];
  const R = run || lastRun || preview; // 게임 중 → 끝난 판 그대로 → 시작 화면 미리보기
  if (!R) return;
  const live = !!run; const idle = !run && R === preview;
  const cs = geo.cs; const c = R.cur; const s = c.s;
  if (!idle) drawInfoRow(R, s); // 시작 화면에서는 언어 고르기와 겹치지 않게 정보 줄을 숨김
  const busy = !!anim;
  ctx.save();
  if (now < shakeUntil && !REDUCED) ctx.translate(Math.sin(now * 70) * 4, 0);
  if (!boardC) boardC = buildBoard();
  ctx.drawImage(boardC, geo.x0 - PAD, geo.y0 - PAD, geo.size + PAD * 2, geo.size + PAD * 2);
  s.walls.forEach((cc) => drawWall(ctx, geo.x0 + cx(cc) * cs, geo.y0 + cy(cc) * cs, cs, cc));
  s.scars.forEach((sc) => {
    const p = cellXY(sc); const px = p.x - cs / 2; const py = p.y - cs / 2;
    ctx.fillStyle = 'rgba(43,45,42,.35)'; rr(ctx, px + 4, py + 4, cs - 8, cs - 8, 8); ctx.fill();
    strokeCrack(ctx, px, py, cs, sc, 'rgba(154,209,92,.55)', 6.5); strokeCrack(ctx, px, py, cs, sc, COL.crack, 3.2);
  });
  if (!busy) s.en.forEach((e) => {
    if (e.d < 0) return;
    const t1 = target(e); const p1 = cellXY(t1); const p0 = cellXY(e.c);
    const sx = cx(t1) + DX[e.d]; const sy = cy(t1) + DY[e.d];
    if (sx >= 0 && sy >= 0 && sx < N && sy < N) { const p2 = cellXY(cell(sx, sy)); dangerFill(ctx, p2.x - cs * 0.46, p2.y - cs * 0.46, cs * 0.92, 1); }
    if (t1 === s.hero) dangerFill(ctx, p1.x - cs * 0.46, p1.y - cs * 0.46, cs * 0.92, 1);
    ctx.strokeStyle = 'rgba(255,208,160,.9)'; ctx.lineWidth = 2; rr(ctx, p1.x - cs * 0.44, p1.y - cs * 0.44, cs * 0.88, cs * 0.88, 8); ctx.stroke();
    arrow(ctx, p0.x, p0.y, p0.x + (p1.x - p0.x) * 0.8, p0.y + (p1.y - p0.y) * 0.8, 4, 'rgba(255,225,190,.95)');
  });
  if (!busy && !R.pend) {
    // 갈 수 있는 칸: 흙 자갈과 헷갈리지 않게 이끼색 고리가 천천히 숨 쉰다
    reach(s).forEach((cc) => { const p = cellXY(cc); const br = REDUCED ? 0 : Math.sin(now * 3.2 + cc * 0.7) * 0.018; ctx.fillStyle = 'rgba(154,209,92,.16)'; ctx.beginPath(); ctx.arc(p.x, p.y, cs * (0.15 + br), 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(154,209,92,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, cs * (0.15 + br), 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(216,245,162,.75)'; ctx.beginPath(); ctx.arc(p.x, p.y, cs * 0.035, 0, 7); ctx.fill(); });
    adjacentEnemies(s).forEach((i) => { const p = cellXY(s.en[i].c); ctx.strokeStyle = COL.warn; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, cs * 0.44, 0, 7); ctx.stroke(); });
  }
  let hp = cellXY(s.hero); let lift = 0; let hsx = 1; let hsy = 1; let recoil = null;
  if (busy) {
    const at = now - anim.t0; const kAll = at / anim.dur;
    const mv = anim.ev.find((v) => v.t === 'move'); const hv = anim.ev.find((v) => v.t === 'hit');
    if (mv) {
      const a = cellXY(mv.from); const b = cellXY(mv.to); const raw = clamp01(kAll / 0.4); const k = ease(raw); hp = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
      if (!REDUCED) { // 한 칸 폴짝: 뜨는 동안 길쭉, 내려앉을 때 납작
        const arc = Math.sin(Math.PI * raw); lift = arc * cs * 0.16; hsx = 1 - arc * 0.06; hsy = 1 + arc * 0.08;
        const land = clamp01((at - anim.dur * 0.4) / 0.13); if (raw >= 1 && land < 1) { const q = Math.sin(Math.PI * land) * 0.12; hsx = 1 + q; hsy = 1 - q; }
      }
    }
    if (hv && anim.prev.en[hv.i]) { // 치는 쪽으로 몸을 내밀었다가 돌아옴, 맞은 적은 뒤로 밀림
      const ep = cellXY(anim.prev.en[hv.i].c); const dx = ep.x - hp.x; const dy = ep.y - hp.y; const dl = Math.hypot(dx, dy) || 1;
      const kk = clamp01(kAll / 0.32); const push = REDUCED ? 0 : Math.sin(Math.PI * kk);
      hp = { x: hp.x + (dx / dl) * cs * 0.24 * push, y: hp.y + (dy / dl) * cs * 0.24 * push };
      recoil = { i: hv.i, x: (dx / dl) * cs * 0.1 * push, y: (dy / dl) * cs * 0.1 * push };
      if (!anim.hitFx && kk > 0.45) { anim.hitFx = true; spawnDust(ep.x, ep.y, 12); if (hv.dead) addFlare(ep.x, ep.y, cs * 1.1, 'spark'); }
    }
  }
  viewEnemies(now, s).forEach((v) => { const o = recoil && recoil.i === v.i ? recoil : null; drawEnemy(ctx, v.e, v.x + (o ? o.x : 0), v.y + (o ? o.y : 0), cs, v.alpha); });
  const flash = !REDUCED && busy && anim.out.hurt > 0 && (now - anim.t0) / anim.dur > 0.6 && Math.floor(now * 16) % 2 === 0;
  const shOn = Math.max(0, (s.perks.shield || 0) - (s.shieldUsed || 0));
  const hm = heroMood(now, R, s, busy); const near = nearestEnemy(s);
  drawHero(ctx, hp.x, hp.y, cs, shOn, now, flash, lift, hsx, hsy, hm, near.x, near.y);
  if (busy) {
    const ev = anim.ev.find((v) => v.t === 'enemy'); const k = (now - anim.t0) / anim.dur;
    if (ev && k > 0.65) {
      const kk = clamp01((k - 0.65) / 0.35);
      if (!anim.dust) { anim.dust = true; ev.bumps.forEach((b) => { const p = cellXY(b.cell); spawnDust(p.x, p.y, 10); addFlare(p.x, p.y, cs * 1.3, 'spark'); }); }
      ev.bumps.forEach((b) => { const p = cellXY(b.cell); ctx.strokeStyle = `rgba(232,214,168,${1 - kk})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, cs * (0.2 + kk * 0.45), 0, 7); ctx.stroke(); });
      ev.strikes.forEach((st) => { const p = cellXY(st.cell); dangerFill(ctx, p.x - cs * 0.46, p.y - cs * 0.46, cs * 0.92, Math.min(1, 1.8 * (1 - kk))); });
    }
  }
  parts.forEach((p) => { ctx.globalAlpha = 1 - p.life / p.max; ctx.fillStyle = COL.dust; ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); });
  ctx.globalAlpha = 1;
  drawFlares();
  ctx.restore();
  if (live || idle) drawControls(R, c, now, live);
  // 강화 고르기 덮개가 뜰 때는 그 뒤로 「N층 클리어!」가 비치지 않게 그리지 않는다.
  if (live && msg && simT < msg.until && !(run.pend && !busy)) { // 층 클리어: 돌판 위에 글자가 톡 튀어나왔다가 옅어짐
    const k = now - (msg.t0 ?? now); const sc = REDUCED ? 1 : easeOutBack(clamp01(k / 0.32)); const al = clamp01((msg.until - now) / 0.3) * clamp01(k / 0.08);
    ctx.font = '900 22px system-ui, sans-serif'; const tw = Math.min(W - 40, ctx.measureText(msg.text).width + 52); const my = geo.y0 + geo.size / 2;
    ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, my); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(ctx, -tw / 2, -22, tw, 50, 16); ctx.fill();
    ctx.fillStyle = 'rgba(28,21,16,.94)'; rr(ctx, -tw / 2, -26, tw, 50, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(154,209,92,.75)'; ctx.lineWidth = 2; rr(ctx, -tw / 2 + 1, -25, tw - 2, 48, 15); ctx.stroke();
    ctx.fillStyle = 'rgba(154,209,92,.8)'; [[-tw / 2 + 14, 13, 5], [-tw / 2 + 22, 16, 3.4], [tw / 2 - 16, -15, 4]].forEach(([mx, my2, mr]) => { ctx.beginPath(); ctx.ellipse(mx, my2, mr, mr * 0.65, 0, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#ffd166'; ctx.textAlign = 'center'; ctx.fillText(msg.text, 0, -1, tw - 24);
    ctx.restore();
  }
  if (live && run.pend && !busy) {
    if (pickT0 < 0) pickT0 = now;
    const pk = now - pickT0;
    ctx.fillStyle = `rgba(43,45,42,${0.9 * (REDUCED ? 1 : clamp01(pk / 0.18))})`; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = '900 24px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(ui.t('pick'), W / 2, geo.y0 + 18, W - 32);
    run.pend.forEach((id, i) => { // 강화 카드: 왼쪽 그림 · 이름(왼쪽 정렬) · 오른쪽 고르기 화살표, 아래 단단한 턱(누르는 것)
      const x = 16; const w = W - 32; const h = 76; const y = geo.y0 + 52 + i * (h + 14);
      const e = REDUCED ? 1 : ease((pk - 0.06 - i * 0.07) / 0.3); const oy = (1 - e) * 26; // 카드가 차례로 밀려 올라옴
      ctx.save(); ctx.globalAlpha = clamp01(e * 1.4);
      ctx.fillStyle = UI.sunken; rr(ctx, x, y + oy + 4, w, h, 18); ctx.fill();
      ctx.fillStyle = UI.surface; rr(ctx, x, y + oy, w, h, 18); ctx.fill();
      ctx.strokeStyle = UI.line; ctx.lineWidth = 1; rr(ctx, x + 0.5, y + oy + 0.5, w - 1, h - 1, 17.5); ctx.stroke();
      boostIcon(ctx, id, x + 40, y + oy + h / 2, 22);
      ctx.fillStyle = '#fff'; ctx.font = '800 18px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(ui.t(id === 'shield' && run.perks.shield >= 1 ? 'shield2' : id), x + 76, y + oy + h / 2, w - 76 - 44);
      ctx.strokeStyle = COL.moss; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const ax = x + w - 24; const ay = y + oy + h / 2;
      ctx.beginPath(); ctx.moveTo(ax - 5, ay - 8); ctx.lineTo(ax + 3, ay); ctx.lineTo(ax - 5, ay + 8); ctx.stroke();
      ctx.restore();
      btns.push({ k: 'boost', id, x, y, w, h });
    });
  } else pickT0 = -1;
  drawToast();
}
// 쿵돌이 표정 고르기: 끝 → 맞음 → 기쁨(잠깐) → 위험 → 졸림 → 보통
function heroMood(now, R, s, busy) {
  if (!run && R === lastRun) return R.won ? 'cheer' : 'sad';
  if (!run) return 'idle';
  if (busy && anim.out.hurt > 0 && (now - anim.t0) / anim.dur > 0.6) return 'ouch';
  if (moodHold && simT < moodHold.until) return moodHold.m;
  if (!busy && !run.pend && s.en.some((e) => { if (e.d < 0) return false; const t1 = target(e); if (t1 === s.hero) return true; const x = cx(t1) + DX[e.d]; const y = cy(t1) + DY[e.d]; return x >= 0 && y >= 0 && x < N && y < N && cell(x, y) === s.hero; })) return 'worried';
  if (simT - lastInput > 8) return 'sleepy';
  return 'idle';
}
function nearestEnemy(s) {
  let b = null; let bd = 99;
  s.en.forEach((e) => { const d = Math.abs(cx(e.c) - cx(s.hero)) + Math.abs(cy(e.c) - cy(s.hero)); if (d < bd) { bd = d; b = e; } });
  if (!b) return { x: 0, y: 0 };
  const dx = cx(b.c) - cx(s.hero); const dy = cy(b.c) - cy(s.hero); const l = Math.hypot(dx, dy) || 1; return { x: dx / l, y: dy / l };
}
// 알림 띠(업적·새 적·목도리·모드): 판 위쪽에 하나씩 2.4초
function drawToast() {
  if (!toastQ.length || !geo) return;
  const p = toastQ[0]; if (p.t0 == null) p.t0 = simT; p.t = simT - p.t0; if (p.t > 2.4) { toastQ.shift(); return; }
  const vars = { ...p.vars }; if (vars.name && /^(a_|look)/.test(vars.name)) vars.name = ui.t(vars.name);
  const txt = ui.t(p.key, vars); const a = clamp01(p.t / 0.15) * clamp01((2.4 - p.t) / 0.3);
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(W - 24, ctx.measureText(txt).width + 36); const x = (W - w) / 2; const y = geo.y0 + geo.size + PAD + 16 + 52 + 7 - (1 - clamp01(p.t / 0.2)) * 8; // 그림 안내 줄 자리(판을 가리지 않게)
  ctx.fillStyle = 'rgba(20,15,12,.92)'; rr(ctx, x, y, w, 32, 16); ctx.fill();
  const gold = p.key === 'ach' || p.key === 'lookNew'; const warnK = p.key.startsWith('kind_');
  ctx.strokeStyle = gold ? 'rgba(255,209,102,.85)' : warnK ? 'rgba(255,138,92,.8)' : 'rgba(154,209,92,.6)'; ctx.lineWidth = 1.5; rr(ctx, x + 0.75, y + 0.75, w - 1.5, 30.5, 15.5); ctx.stroke();
  ctx.fillStyle = gold ? '#ffd166' : '#fff'; ctx.fillText(txt, W / 2, y + 17, w - 24);
  ctx.restore();
}

// ---------- 고정 30틱, 한 프레임에 계산 최대 2번, 그림은 보간 ----------
function frame(ts) {
  const dt = Math.min(0.1, (ts - (lastT || ts)) / 1000); lastT = ts; acc += dt;
  let n = 0;
  while (acc >= TICK && n < 2) { acc -= TICK; simT += TICK; n += 1; stepParts(TICK); stepFlares(TICK); if (anim && simT - anim.t0 >= anim.dur) finishAnim(); }
  if (acc > TICK * 2) acc = 0;
  draw(simT + acc);
  requestAnimationFrame(frame);
}

ui = mountShell({
  id: 'tactics', name: 'Scarwall', color: '#2B2D2A', accent: '#DCE1D2', theme: { mode: 'dark', surface: '#41443E', ink: '#FFFFFF', onAccent: '#2B2D2A' }, aiArt: true, strings: STR, demo: 'tap-cell', drawMascot: mascot,
  music: { bpm: 92, key: 'D', scale: 'minor', mood: 'calm' },
  onStart() { resize(); reset(); },
});
makePreview();
resize();
window.addEventListener('resize', resize);
onTap(ui.canvas, tap);
requestAnimationFrame(frame);
if (qs.has('notrack')) window.__tactics = () => ({ run, geo, busy: !!anim });
window.__mgTactics = { // 자동 시험용: 다음에 눌러야 할 자리(화면 좌표)
  next() {
    if (!run || anim || !geo) return null;
    const at = (c) => ({ x: geo.x0 + (cx(c) + 0.5) * geo.cs, y: geo.y0 + (cy(c) + 0.5) * geo.cs });
    if (run.pend) { const i = btns.findIndex((q) => q.k === 'boost'); return i >= 0 ? { x: btns[i].x + btns[i].w / 2, y: btns[i].y + btns[i].h / 2 } : null; }
    const s = run.cur.s; const r = solve(s, { maxDmg: Math.max(0, Math.min(2, s.hp - 1)), cap: 60000 });
    const a = r.ok ? r.path[0] : { k: 'wait' };
    return a.k === 'wait' ? at(s.hero) : a.k === 'hit' ? at(s.en[a.i].c) : at(a.c);
  },
};
