import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '화살표를 빼내는 퍼즐', how: '화살표를 탭하면 그 방향으로 빠져나가요. 앞이 막혔으면 하트가 줄어요. 판을 다 비워 보세요!', level: '레벨 {n}', clearStat: '{s}초 · {n}번 탭', fast: '최단 기록!', newStage: '레벨 신기록!', best: '최고 레벨 {n}', reached: '레벨 {n}까지',
    modeClassic: '클래식', modeDaily: '오늘', modeSet: '{name} 모드', dailyBest: '오늘 최고 레벨 {n}', shape: '{name} 판',
    ach: '업적 · {name}', themeNew: '새 색 열림 · {name}', themeSet: '{name} 색', themeLock: '레벨 {n}에 닿으면 열려요',
    a_first: '첫 판 비우기', a_l5: '레벨 5', a_l10: '레벨 10', a_l20: '레벨 20', a_c5: '연속 5', a_c10: '연속 10', a_clean: '하트 그대로', a_hint: '힌트 첫 사용', a_fast: '10초 안에', a_daily: '오늘 판 비우기',
    th0: '기본', th1: '노을', th2: '바다', th3: '사탕', sh_diamond: '마름모', sh_cross: '십자', sh_ring: '고리', sh_corners: '모서리', sh_hourglass: '모래시계' },
  en: { subtitle: 'Tap. Slide. Clear.', how: 'Tap an arrow to slide it out. Blocked? You lose a heart. Clear the board!', level: 'Level {n}', clearStat: '{s}s · {n} taps', fast: 'Fastest yet!', newStage: 'New stage!', best: 'Best {n}', reached: 'Reached level {n}',
    modeClassic: 'Classic', modeDaily: 'Daily', modeSet: '{name} mode', dailyBest: 'Today: level {n}', shape: '{name} board',
    ach: 'Badge · {name}', themeNew: 'New colors · {name}', themeSet: '{name} colors', themeLock: 'Reach level {n} to unlock',
    a_first: 'First clear', a_l5: 'Level 5', a_l10: 'Level 10', a_l20: 'Level 20', a_c5: 'Streak 5', a_c10: 'Streak 10', a_clean: 'No hearts lost', a_hint: 'First hint', a_fast: 'Under 10 s', a_daily: 'Daily cleared',
    th0: 'Classic', th1: 'Sunset', th2: 'Ocean', th3: 'Candy', sh_diamond: 'Diamond', sh_cross: 'Cross', sh_ring: 'Ring', sh_corners: 'Corners', sh_hourglass: 'Hourglass' },
  zh: { subtitle: '点箭头，滑出去', how: '点一下箭头，它会朝箭头的方向滑出去。前面被挡住会扣一颗心。把棋盘清空吧！', level: '第 {n} 关', clearStat: '{s} 秒 · 点了 {n} 下', fast: '最快纪录！', newStage: '新关卡！', best: '最高 {n}', reached: '闯到第 {n} 关',
    modeClassic: '经典', modeDaily: '每日', modeSet: '{name}模式', dailyBest: '今天最高第 {n} 关', shape: '{name}棋盘',
    ach: '成就 · {name}', themeNew: '解锁新配色 · {name}', themeSet: '{name}配色', themeLock: '到第 {n} 关解锁',
    a_first: '首次清盘', a_l5: '第 5 关', a_l10: '第 10 关', a_l20: '第 20 关', a_c5: '连击 5', a_c10: '连击 10', a_clean: '一颗心没丢', a_hint: '首次提示', a_fast: '10 秒内', a_daily: '完成每日',
    th0: '默认', th1: '晚霞', th2: '海蓝', th3: '糖果', sh_diamond: '菱形', sh_cross: '十字', sh_ring: '圆环', sh_corners: '切角', sh_hourglass: '沙漏' },
};

// 방향: 0 위, 1 오른쪽, 2 아래, 3 왼쪽
const DX = [0, 1, 0, -1]; const DY = [-1, 0, 1, 0];
// 건반 색 네 벌(2026-12-08): 방향 색 = 화살 색. 화살 색과 윗면 색의 대비를 전부 4.5:1 이상으로 맞춤(기본 벌부터 짙게). 레벨에 닿으면 열린다
const THEMES = [
  ['#1a62c2', '#9c5000', '#0f7551', '#b92c68'],
  ['#a83b25', '#7d5200', '#733a98', '#0b6f7e'],
  ['#0a64a0', '#00706f', '#4256b5', '#62409e'],
  ['#b8267a', '#2a7219', '#6740c8', '#9d4807'],
];
const THEME_NEED = [0, 6, 12, 20]; // 이 레벨에 닿아 본 뒤 그 색이 열린다
let DCOL = THEMES[0];
const BGC = '#17244c'; const ACC = '#fca311';
const HEARTS = 3;
const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAXP = REDUCED ? 60 : 200;

let ui; let ctx; let W; let H; let geo; let dpr = 1;
let N; let grid; let level; let hearts; let score; let alive; let busy;
let lastHit = 0; let combo = 0;
// 움직임 상태(모두 초 단위 시계 clock 기준)
let clock = 0; let levelAt = 0; let clearAt = -1;
let flies = []; let bumps = []; let flashes = []; let parts = []; let rings = []; let floats = []; let cracks = []; let gains = [];
// 보기 전용(규칙과 무관): 빈 칸 잔광, 반짝 별, 연속 빛
let holes = []; let twinkle = null; let twinkleNext = 1.6; let aura = 0;
let shakeT = 0; let shakeAmp = 0;
// 단계·기록·힌트
const LVKEY = 'mg.arrows.stage'; const RECKEY = 'mg.arrows.rec';
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
let bestStage = 0; let levelStartMs = 0; let taps = 0; let hintLeft = 1; let hint = null; let hintBtn = null;
// 2026-12-08 저장 칸(모두 mg.arrows. 로 시작): mode(0 클래식 1 오늘) ach(업적 목록) theme(고른 색) daily({d, s} 오늘 최고 레벨)
const ACH_IDS = ['first', 'l5', 'l10', 'l20', 'c5', 'c10', 'clean', 'hint', 'fast', 'daily'];
const DAILY_START = 3; // 오늘 모드는 6×6 에서 시작
let mode = Math.max(0, Math.min(1, Number(lsGet('mg.arrows.mode', 0)) || 0));
let achList = (() => { const a = lsGet('mg.arrows.ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
let themeI = Math.max(0, Math.min(3, Number(lsGet('mg.arrows.theme', 0)) || 0));
let toastQ = []; let lostHeart = false; let modeHit = null; let themeHit = null; let curToast = null;
const buddy = { lx: 0, ly: 0, tx: 0, ty: 1, hop: 0, hopV: 0, mood: 'idle', moodUntil: 0 };
// 시작 화면 뒤 살아 있는 장면(규칙과 무관): 혼자 화살표를 하나씩 빼는 판
let demo = true; let demoNext = 1.2;
// 미뤄 둔 일은 게임 시계(clock)로 센다: 일시 정지 동안 멈추고, 다시 시작하면 지운다
let timers = [];
const later = (sec, fn) => { timers.push({ at: clock + sec, fn }); };
function toast(key, vars = {}) { if (toastQ.length < 4) toastQ.push({ key, vars, t: 0 }); }
function unlock(id) { if (achList.includes(id)) return; achList.push(id); lsSet('mg.arrows.ach', achList); toast('ach', { name: `a_${id}` }); ui.feel('good', { flash: false, punch: false }); }
function setTheme(i) { themeI = i; DCOL = THEMES[i]; lsSet('mg.arrows.theme', i); if (geo && ctx) buildBoard(); }
function cycleTheme() {
  let nx = themeI;
  for (let k = 0; k < THEMES.length; k += 1) { nx = (nx + 1) % THEMES.length; if (bestStage >= THEME_NEED[nx]) break; }
  if (nx === themeI) { const lock = THEME_NEED.find((n) => bestStage < n); if (lock) toast('themeLock', { n: lock }); return; }
  setTheme(nx); toast('themeSet', { name: `th${themeI}` });
}
function cycleMode() {
  if (!alive || busy || taps > 0 || level !== (mode ? DAILY_START : 1)) return;
  mode = 1 - mode; lsSet('mg.arrows.mode', mode); reset();
  toast('modeSet', { name: mode ? 'modeDaily' : 'modeClassic' });
  sound.beep(520, 0.05, 'sine', 0.06);
}
const dailyRec = () => { const r = lsGet('mg.arrows.daily', null); return r && r.d === todaySeed() ? Number(r.s) || 0 : 0; };
let dimK = 0.42; let deadAt = -1; let levelTotal = 1; let locks = []; let prog = 0; let rowBtns = null;
// 정보 줄(껍데기 위 띠 아래 첫 줄): 높이 44, 칩 32·둥글기 8, 좌우 여백 14 — docs/디자인 체계.md 4장
const ROW = 44; const CHIP = 32; const MX = 14;
// 2026-12-07 디자인-1 판정: 햇살 드는 역 광장 사진이라 화면 겉(위 띠·표시 칸·글자)은 밝게, 판은 짙은 올리브로(docs/정한 것.md 12-07)
const THEME = { mode: 'light', surface: '#F5F5DF', ink: '#2C311D', onAccent: '#FFFFFF' };
const LIGHT = THEME.mode === 'light'; const UI_ACCENT = '#59642C';
const HUD_INK = LIGHT ? THEME.ink : '#fff'; const FG = LIGHT ? '44,49,29' : '255,255,255'; // 표시 칸 위 선·빈 하트 색(rgb)
const PLATE = LIGHT ? '#2C311D' : mix(BGC, '#000000', 0.27); const HOLE = LIGHT ? 'rgba(10,12,4,.32)' : 'rgba(0,0,20,.24)'; // 판 바닥·칸 홈(밝은 화면은 #22261A 쯤)
// 그늘 색(rgb): 밝은 화면은 사진 바닥과 같은 올리브 먹색. 빛은 사진처럼 왼쪽 위에서 와서 그늘은 살짝 오른쪽 아래로 진다(2026-12-08)
const SH = LIGHT ? '24,28,10' : '0,0,15'; const SHX = 0.015;
const INK2 = LIGHT ?'rgba(44,49,29,.74)' : 'rgba(255,255,255,.74)'; const INK3 = LIGHT ? 'rgba(44,49,29,.5)' : 'rgba(255,255,255,.5)'; const GOLD = '#ffcf4a';
const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "PingFang SC", "Noto Sans SC", sans-serif';
const font = (w, px) => `${w} ${px}px ${FONT}`;

// ---------- 그린 그림(2026-12-06 전문가급 그래픽) ----------
// 배경 한 장, 마스코트 세 표정, 빛 효과 셋. 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
const ART_FILES = ['bg', 'buddy_hello', 'buddy_happy', 'buddy_sad', 'fx_spark', 'fx_rays', 'fx_glitter'];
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
// 그림 파일이 site/arrows/art/ 에 들어오면 true 로 바꾸고 sw.js 파일 목록·aiArt 도 같이 켠다(2026-12-06 아직 못 만듦)
const ART_HAVE = ['bg']; // 지금 있는 그림: 실사 배경 사진(GPT 구독, 2026-12-06). 마스코트·빛 그림은 아직
const ART_ON = true;
if (ART_ON && typeof document !== 'undefined') {
  ART_FILES.filter((n) => ART_HAVE.includes(n)).forEach((n) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg' && ctx && W) buildBg(); };
    im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
    im.src = `art/${n}.webp`;
  });
}
let flares = []; // 빛 그림 효과(별빛·광선·반짝 가루). 그림이 오면 쓰고 없으면 건너뜀

// ---------- 판 만들기 (거꾸로 쌓기: 항상 풀린다) ----------
// 나중에 놓는 화살표일수록 먼저 빠진다. 놓을 때 그 방향 줄이 이미 놓인 것들로부터 비어 있으면,
// 놓은 순서의 거꾸로 빼면 반드시 다 빠진다.
function rayClear(g, n, x, y, d) {
  for (let cx = x + DX[d], cy = y + DY[d]; cx >= 0 && cy >= 0 && cx < n && cy < n; cx += DX[d], cy += DY[d]) {
    if (g[cy][cx] >= 0) return false;
  }
  return true;
}

// 판 모양(2026-12-08): 막힌 칸(-2)은 건반도 홈도 없는 빈 구멍. 화살은 구멍 위로 그냥 지나간다(풀이 규칙은 그대로)
const VOID = -2;
const MASKS = {
  square: () => true,
  diamond: (x, y, n) => { const m = (n - 1) / 2; return Math.abs(x - m) + Math.abs(y - m) <= m + 0.01; },
  cross: (x, y, n) => { const m = (n - 1) / 2; return Math.min(Math.abs(x - m), Math.abs(y - m)) <= (n >= 8 ? 1.5 : 1); },
  ring: (x, y, n) => { const m = (n - 1) / 2; return Math.max(Math.abs(x - m), Math.abs(y - m)) > n / 6; },
  corners: (x, y, n) => { const m = (n - 1) / 2; return !(Math.abs(x - m) > m - 1.2 && Math.abs(y - m) > m - 1.2); },
  hourglass: (x, y, n) => { const m = (n - 1) / 2; return Math.abs(x - m) <= Math.abs(y - m) + 1; },
};
// 단계표: 처음 24단계는 크기·모양이 모두 다르고, 그 뒤는 큰 판 열 개가 돌아간다(전: 크기 4가지뿐)
const LEVELS = [[5, 'square'], [5, 'diamond'], [6, 'square'], [6, 'corners'], [7, 'cross'], [7, 'square'], [7, 'ring'], [7, 'hourglass'], [8, 'diamond'], [8, 'square'], [8, 'corners'], [8, 'ring'],
  [8, 'cross'], [8, 'hourglass'], [9, 'diamond'], [9, 'corners'], [9, 'ring'], [9, 'cross'], [9, 'hourglass'], [9, 'square'], [9, 'ring'], [9, 'diamond'], [9, 'cross'], [9, 'hourglass']];
const LOOP_FROM = 14;

function generate(n, fill, rnd = Math.random, shape = 'square') {
  const g = Array.from({ length: n }, (_, y) => Array.from({ length: n }, (__, x) => (MASKS[shape](x, y, n) ? -1 : VOID)));
  const target = Math.round(g.flat().filter((v) => v === -1).length * fill);
  const mid = (n - 1) / 2;
  let placed = 0;
  for (let guard = 0; guard < n * n * 2 && placed < target; guard += 1) {
    const cand = [];
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
      if (g[y][x] !== -1) continue;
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
  const [n, shape] = lv <= LEVELS.length ? LEVELS[lv - 1] : LEVELS[LOOP_FROM + ((lv - LEVELS.length - 1) % (LEVELS.length - LOOP_FROM))];
  const fill = Math.min(1, 0.72 + lv * 0.05);
  return { n, fill, shape };
}
function seeded(seed) { let q = seed >>> 0; return () => { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; }; }
const todaySeed = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

function makeLevel(lv, rnd = Math.random) {
  const { n, fill, shape } = levelSpec(lv);
  for (let i = 0; i < 20; i += 1) {
    const g = generate(n, fill, rnd, shape);
    if (solvable(g)) return g;
  }
  return generate(n, 0.4, rnd, shape);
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

// 입체 건반 하나(왼쪽 위 0,0, 크기 s). red 면 막힘 번쩍임 색
// 놀이 판단 요소라 단순하게(2026-12-06): 윗면 본색 한 단 + 옆면 그늘 한 단 + 윗모서리 빛 한 줄 + 깔끔한 테두리. 광택·그라데이션 없음.
// 화살표는 방향 색 한 톤으로 또렷하게(방향 = 색 = 판단 근거)
function paintKey(g, s, d, red = false, rad = s * 0.25) {
  const col = red ? '#ff5470' : DCOL[d];
  const depth = Math.max(3, s * 0.1); const top = s - depth; const r = rad;
  const face = red ? '#ffd9df' : mix(col, '#ffffff', 0.84); // 윗면 본색
  const side = mix(col, '#000000', 0.22); // 옆면 그늘
  const line = mix(col, '#000000', 0.5); // 테두리
  const lw = Math.max(1, s * 0.03);
  // 바닥 그림자: 흐림 없이 옅은 판 한 장(게임 중 shadowBlur 금지)
  g.fillStyle = `rgba(${SH},.34)`; rr(g, -s * 0.01 + s * SHX * 2, depth + s * 0.04, s * 1.02, top, r); g.fill();
  g.fillStyle = side; rr(g, 0, depth, s, top, r); g.fill();
  g.fillStyle = face; rr(g, 0, 0, s, top, r); g.fill();
  // 윗모서리 빛 한 줄
  g.save(); rr(g, 0, 0, s, top, r); g.clip();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = Math.max(1.5, s * 0.04);
  rr(g, lw + s * 0.02, lw + s * 0.02, s - (lw + s * 0.02) * 2, top + s * 0.3, r * 0.85); g.stroke();
  g.restore();
  // 깔끔한 테두리: 윗면과 옆면 사이 한 줄 + 바깥 한 줄
  g.lineWidth = lw;
  g.strokeStyle = rgba(line, 0.35); rr(g, lw / 2, lw / 2, s - lw, top - lw, r); g.stroke();
  g.strokeStyle = rgba(line, 0.75); rr(g, lw / 2, lw / 2, s - lw, s - lw, r); g.stroke();
  // 화살표: 방향 색 한 톤
  const cx = s / 2; const cy = top / 2; const as = s * 0.54;
  g.lineJoin = 'round'; g.lineWidth = s * 0.06;
  g.fillStyle = col; g.strokeStyle = col;
  arrowPath(g, cx, cy, as, d); g.fill(); g.stroke();
}

function heartPath(g) {
  g.beginPath(); g.moveTo(0, 10);
  g.bezierCurveTo(-17, -1, -11, -16, 0, -6.5);
  g.bezierCurveTo(11, -16, 17, -1, 0, 10);
  g.closePath();
}
// 하트(가운데 0,0, 대략 너비 34 단위). 단순하게: 본색 + 아래 그늘 한 단 + 윗빛 하나 + 테두리
function paintHeart(g) {
  heartPath(g); g.fillStyle = '#c8263f'; g.fill();
  g.save(); heartPath(g); g.clip();
  g.fillStyle = '#f2506c'; g.beginPath(); g.ellipse(0, -6, 17, 13, 0, 0, Math.PI * 2); g.fill();
  g.restore();
  heartPath(g); g.strokeStyle = 'rgba(110,6,30,.6)'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath(); g.ellipse(-6, -7, 3.6, 2.2, -0.6, 0, Math.PI * 2); g.fill();
}

// ---------- 마스코트 「휙이」: 머리에 화살 깃털 하나(바뀌지 않는 상징)를 꽂은 통통한 박하색 아이 ----------
// 1.5등신 몸, 뭉툭한 손발. 표정 여섯: idle(기다림)·hello(인사)·happy(잘함)·sad(실수)·worried(하트 하나)·record(기록 경신)
// 이름: 웹 검색으로 겹침을 아직 못 봄 [이름 확인 필요]
const MASCOT_NAME = { ko: '휙이', en: 'Nockie', zh: '嗖嗖' };
function star5(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i += 1) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath();
}
function drawBuddy(g, s, mood, t, lx = 0, ly = 0, hop = 0) {
  const u = s / 100;
  const happy = mood === 'happy'; const sad = mood === 'sad'; const hello = mood === 'hello'; const worried = mood === 'worried'; const rec = mood === 'record';
  const joy = happy || rec;
  const bob = joy ? -Math.abs(Math.sin(t * 7)) * 9 * u : Math.sin(t * 2.4) * 1.6 * u;
  const lift = bob - hop * u;
  const OUT = '#1d5e50'; const BODY = '#8fe3c8'; const SIDE = '#5fc4a6'; const BELLY = '#d8f8ec'; const TUFT = '#ff7a59'; const INKE = '#16352f';
  g.save();
  g.fillStyle = `rgba(${SH},.3)`;
  const sw = 30 * u * (1 + lift / (90 * u));
  g.beginPath(); g.ellipse(2 * u, 40 * u, Math.max(8 * u, sw), 6 * u, 0, 0, Math.PI * 2); g.fill();
  g.translate(0, lift);
  g.rotate(hello ? Math.sin(t * 3.2) * 0.07 : lx * 0.07);
  const breathe = 1 + Math.sin(t * 2.4) * 0.018;
  g.scale(1 / breathe, breathe);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // 발
  g.fillStyle = SIDE; g.strokeStyle = OUT; g.lineWidth = 3 * u;
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 16 * u, 36 * u, 11 * u, 6.5 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  // 머리 화살 깃털: 끝이 위. 마지막으로 빠진 쪽으로 살짝 기울고, 풀 죽으면 처진다
  {
    g.save(); g.translate(0, -23 * u);
    let a = lx * 0.3 + Math.sin(t * 2) * 0.05;
    if (hello) a += Math.sin(t * 6) * 0.18;
    if (joy) a += Math.sin(t * 14) * 0.14;
    if (sad) a = 0.95; if (worried) a = -0.45 + Math.sin(t * 5) * 0.04;
    if (rec) a += t * 3;
    g.rotate(a);
    g.fillStyle = TUFT; g.strokeStyle = OUT; g.lineWidth = 3.6 * u;
    g.beginPath(); g.moveTo(0, -30 * u); g.lineTo(13 * u, -14 * u); g.lineTo(5 * u, -14 * u); g.lineTo(5 * u, 3 * u); g.lineTo(-5 * u, 3 * u); g.lineTo(-5 * u, -14 * u); g.lineTo(-13 * u, -14 * u); g.closePath();
    g.stroke(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-1 * u, -25 * u); g.lineTo(-8 * u, -15 * u); g.lineTo(-3 * u, -15 * u); g.closePath(); g.fill();
    g.restore();
  }
  // 몸: 아래 그늘 단 + 본색 + 윗모서리 빛 + 짙은 테두리
  const bw = 72 * u; const bh = 58 * u; const dep = 7 * u; const by = -22 * u;
  g.fillStyle = SIDE; rr(g, -bw / 2, by + dep, bw, bh, 28 * u); g.fill();
  g.fillStyle = BODY; rr(g, -bw / 2, by, bw, bh, 28 * u); g.fill();
  g.strokeStyle = OUT; g.lineWidth = 3.2 * u; rr(g, -bw / 2, by, bw, bh + dep, 28 * u); g.stroke();
  g.fillStyle = BELLY; g.beginPath(); g.ellipse(0, 18 * u, 17 * u, 10 * u, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3 * u; g.beginPath(); g.arc(-12 * u, -8 * u, 25 * u, Math.PI * 1.08, Math.PI * 1.4); g.stroke();
  // 손
  const hand = (x, y) => { g.fillStyle = BODY; g.strokeStyle = OUT; g.lineWidth = 2.8 * u; g.beginPath(); g.arc(x, y, 7 * u, 0, Math.PI * 2); g.fill(); g.stroke(); };
  if (joy) { const w = Math.sin(t * 12) * 3 * u; hand(-38 * u, -16 * u + w); hand(38 * u, -16 * u - w); }
  else if (hello) { hand(-37 * u, 12 * u); hand(40 * u, -12 * u + Math.sin(t * 9) * 5 * u); }
  else if (sad) { hand(-35 * u, 20 * u); hand(35 * u, 20 * u); }
  else if (worried) { hand(-8 * u, 22 * u); hand(8 * u, 22 * u); }
  else { hand(-37 * u, 10 * u); hand(37 * u, 10 * u); }
  // 볼
  g.fillStyle = rec ? 'rgba(255,110,120,.55)' : 'rgba(255,125,115,.42)';
  g.beginPath(); g.ellipse(-24 * u, 9 * u, 6 * u, 4.2 * u, 0, 0, Math.PI * 2); g.ellipse(24 * u, 9 * u, 6 * u, 4.2 * u, 0, 0, Math.PI * 2); g.fill();
  // 눈
  const ex = lx * 5 * u + (worried ? -3 * u : 0); const ey = ly * 4 * u + (sad ? 3 * u : 0);
  g.fillStyle = INKE; g.strokeStyle = INKE; g.lineWidth = 3.6 * u;
  const blink = (t % 3.6) < 0.12 ? 0.15 : 1;
  for (const sd of [-1, 1]) {
    const x = sd * 14 * u + ex; const y = -3 * u + ey;
    if (rec) { g.fillStyle = '#ffd24a'; g.strokeStyle = OUT; g.lineWidth = 1.6 * u; star5(g, x, y, 8.5 * u * (1 + Math.sin(t * 10) * 0.08)); g.fill(); g.stroke(); g.fillStyle = INKE; g.strokeStyle = INKE; continue; }
    if (happy) { g.lineWidth = 3.6 * u; g.beginPath(); g.arc(x, y + 3 * u, 5.5 * u, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    const rx = worried ? 4.4 * u : 5.4 * u;
    g.beginPath(); g.ellipse(x, y, rx, (worried ? 5 : 6.2) * u * blink, 0, 0, Math.PI * 2); g.fill();
    if (blink === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.7 * u, y - 2.2 * u, 1.7 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = INKE; }
    if (sad || worried) { g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(x - sd * 6 * u, y - 11 * u + (worried ? 1 * u : 0)); g.lineTo(x + sd * 4 * u, y - (sad ? 8 : 12) * u); g.stroke(); g.lineWidth = 3.6 * u; }
  }
  // 입
  const mx = lx * 3.5 * u; const my = 12 * u + ly * 2.5 * u;
  g.lineWidth = 3 * u;
  if (joy || hello) {
    g.fillStyle = '#7a2a12'; g.beginPath(); g.arc(mx, my - 1 * u, (joy ? 8 : 5.5) * u, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = '#ff8f9a'; g.beginPath(); g.arc(mx, my + (joy ? 4 : 2.5) * u, (joy ? 4 : 2.6) * u, 0, Math.PI); g.fill();
  } else if (sad) {
    g.beginPath(); g.arc(mx, my + 7 * u, 5.5 * u, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.fillStyle = '#8fd2ff'; g.beginPath(); g.ellipse(-22 * u, 6 * u + ((t * 20) % 14) * u, 2.4 * u, 3.4 * u, 0, 0, Math.PI * 2); g.fill();
  } else if (worried) {
    g.beginPath(); g.moveTo(mx - 6 * u, my + 3 * u); g.quadraticCurveTo(mx - 3 * u, my - 1 * u, mx, my + 3 * u); g.quadraticCurveTo(mx + 3 * u, my + 7 * u, mx + 6 * u, my + 3 * u); g.stroke();
    g.fillStyle = '#8fd2ff'; g.beginPath(); g.moveTo(30 * u, -20 * u); g.quadraticCurveTo(36 * u, -10 * u, 30 * u, -7 * u); g.quadraticCurveTo(24 * u, -10 * u, 30 * u, -20 * u); g.fill();
  } else {
    g.beginPath(); g.arc(mx, my - 2.5 * u, 5 * u, Math.PI * 0.18, Math.PI * 0.82); g.stroke();
  }
  // 기록 경신: 둘레에 별가루
  if (rec) { g.fillStyle = '#ffe27a'; for (let i = 0; i < 4; i += 1) { const a = t * 2.2 + i * 1.57; star5(g, Math.cos(a) * 52 * u, -8 * u + Math.sin(a) * 34 * u, 4.2 * u); g.fill(); } }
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
  if (ART.bg) { // 그린 바탕: 화면을 덮게 맞추고, 가운데(판 자리)는 어둡게 눌러 건반보다 튀지 않게(배경은 화려, 놀이 요소가 먼저)
    const im = ART.bg; const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
    g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
    if (!LIGHT) { g.fillStyle = 'rgba(34,38,22,.22)'; g.fillRect(0, 0, W, H); }
    const cg = g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.62);
    cg.addColorStop(0, LIGHT ? 'rgba(245,245,223,.25)' : 'rgba(34,38,22,.6)'); cg.addColorStop(1, LIGHT ? 'rgba(245,245,223,0)' : 'rgba(34,38,22,0)');
    g.fillStyle = cg; g.fillRect(0, 0, W, H);
  }
  cache.bg = bg;
  // 무늬 두 겹: 작은 화살촉, 점
  const t1 = offscreen(110, 110);
  t1.g.strokeStyle = `rgba(${FG},.055)`; t1.g.lineWidth = 2.4; t1.g.lineCap = 'round'; t1.g.lineJoin = 'round';
  [[24, 30, 0], [80, 84, 1], [78, 26, 2], [30, 82, 3]].forEach(([x, y, d]) => {
    t1.g.save(); t1.g.translate(x, y); t1.g.rotate((d * Math.PI) / 2);
    t1.g.beginPath(); t1.g.moveTo(-6, 3); t1.g.lineTo(0, -4); t1.g.lineTo(6, 3); t1.g.stroke(); t1.g.restore();
  });
  const t2 = offscreen(46, 46);
  t2.g.fillStyle = `rgba(${FG},.05)`; t2.g.beginPath(); t2.g.arc(10, 12, 1.5, 0, Math.PI * 2); t2.g.arc(33, 35, 1.1, 0, Math.PI * 2); t2.g.fill();
  cache.p1 = ctx.createPattern(t1.c, 'repeat'); cache.p2 = ctx.createPattern(t2.c, 'repeat');
  // 연속으로 뺄 때 마스코트 뒤에 피는 금빛(미리 그림)
  const au = offscreen(96, 96); const ag = au.g.createRadialGradient(48, 48, 0, 48, 48, 48);
  ag.addColorStop(0, 'rgba(255,209,102,.75)'); ag.addColorStop(0.35, 'rgba(252,163,17,.3)'); ag.addColorStop(1, 'rgba(252,163,17,0)');
  au.g.fillStyle = ag; au.g.fillRect(0, 0, 96, 96); cache.aura = au.c;
}

// 판: 들어간 쟁반(sunken) + 칸 홈. 칸 사이 6px, 건반 둥글기 14(작은 판은 비례로 줄임)
const GAP = 6; const PAD = 10;
const keyR = (s) => Math.min(14, s * 0.28);
function buildBoard() {
  const { cell, size } = geo; const P = PAD;
  const w = size + P * 2; const m = 16;
  const plate = offscreen(w + m * 2, w + m * 2); const g = plate.g;
  const ox = m; const oy = m - 4;
  const s = cell - GAP; const rk = keyR(s); const pr = Math.min(28, rk + P + GAP);
  geo.pr = pr; geo.rk = rk; geo.s = s;
  // 판 그림자: 흐림 없이 옅은 판 두 장
  g.fillStyle = `rgba(${SH},.16)`; rr(g, ox - 1, oy + 8, w + 6, w + 2, pr + 3); g.fill();
  g.fillStyle = `rgba(${SH},.24)`; rr(g, ox + 2, oy + 4, w, w, pr); g.fill();
  g.fillStyle = PLATE; rr(g, ox, oy, w, w, pr); g.fill(); // 판 바닥 한 색(그라데이션 뺌)
  // 윗가장자리 빛 한 줄 + 바깥 선
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; rr(g, ox + 0.5, oy + 0.5, w - 1, w - 1, pr); g.stroke();
  g.save(); rr(g, ox, oy, w, w, pr); g.clip();
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; rr(g, ox + 1, oy + 1.5, w - 2, w + 4, pr); g.stroke();
  // 쟁반 테: 아래 안쪽 모서리에 그늘 한 줄(들어간 판이 읽히게)
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3; rr(g, ox + 1, oy - 6, w - 2, w + 4.5, pr); g.stroke();
  g.restore();
  // 모서리 하나의 빛: 빛이 오는 왼쪽 위 모서리만 테가 밝게 빛나고 양쪽으로 스러진다(미리 그림)
  const cl = g.createRadialGradient(ox + pr * 0.5, oy + pr * 0.5, 0, ox + pr * 0.5, oy + pr * 0.5, w * 0.46);
  cl.addColorStop(0, 'rgba(255,248,214,.5)'); cl.addColorStop(1, 'rgba(255,248,214,0)');
  g.strokeStyle = cl; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(ox + 1.2, oy + w * 0.46); g.lineTo(ox + 1.2, oy + pr);
  g.arcTo(ox + 1.2, oy + 1.2, ox + pr, oy + 1.2, pr - 1.2); g.lineTo(ox + w * 0.46, oy + 1.2); g.stroke();
  // 칸 자리(오목한 홈)
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
    if (grid[y][x] === VOID) continue; // 구멍 칸엔 홈이 없다
    const px = ox + P + x * cell + GAP / 2; const py = oy + P + y * cell + GAP / 2;
    g.fillStyle = HOLE; rr(g, px, py, s, s, rk); g.fill(); // 홈 한 색 + 위 안쪽 그늘 한 줄
    g.save(); rr(g, px, py, s, s, rk); g.clip();
    g.strokeStyle = 'rgba(0,0,20,.22)'; g.lineWidth = 3; rr(g, px - 1, py + 0.5, s + 2, s + 6, rk); g.stroke(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; rr(g, px + 0.5, py + 1, s - 1, s - 1, rk); g.stroke();
  }
  cache.plate = { ...plate, ox: geo.x0 - P - ox, oy: geo.y0 - P - oy };
  // 건반 그림 4방향 × (보통, 빨강)
  const sp = s * 0.16; const S = s + sp * 2;
  cache.keyS = S; cache.key = []; cache.red = [];
  for (let d = 0; d < 4; d += 1) {
    for (const red of [false, true]) {
      const k = offscreen(S, S); k.g.translate(sp, sp); paintKey(k.g, s, d, red, rk);
      (red ? cache.red : cache.key)[d] = k.c;
    }
  }
  // 빠지는 건반 꼬리: 끝이 가늘어지는 혜성 모양 4색(오른쪽을 보는 그림, 그릴 때 돌림). 매 프레임 그라데이션을 만들지 않게 미리 그림
  const TL = Math.ceil(cell * 2.6); const TW = Math.ceil(cell * 0.5);
  cache.trail = DCOL.map((col) => {
    const t = offscreen(TL, TW); const tg = t.g;
    const lg = tg.createLinearGradient(0, 0, TL, 0); lg.addColorStop(0, rgba(col, 0)); lg.addColorStop(0.55, rgba(col, 0.22)); lg.addColorStop(1, rgba(col, 0.55));
    tg.fillStyle = lg; tg.beginPath(); tg.moveTo(0, TW / 2 - 0.5); tg.quadraticCurveTo(TL * 0.6, TW * 0.12, TL - TW / 2, 0);
    tg.arc(TL - TW / 2, TW / 2, TW / 2, -Math.PI / 2, Math.PI / 2); tg.quadraticCurveTo(TL * 0.6, TW * 0.88, 0, TW / 2 + 0.5); tg.closePath(); tg.fill();
    // 가운데 밝은 심 한 줄(빛 한 줄)
    const cg = tg.createLinearGradient(TL * 0.3, 0, TL, 0); cg.addColorStop(0, 'rgba(255,255,255,0)'); cg.addColorStop(1, 'rgba(255,255,255,.45)');
    tg.fillStyle = cg; rr(tg, TL * 0.3, TW / 2 - TW * 0.07, TL * 0.7 - TW * 0.3, TW * 0.14, TW * 0.07); tg.fill();
    return t.c;
  });
  cache.trailL = TL; cache.trailW = TW;
  // 판 비움 빛줄기(대각선 띠). 그라데이션은 한 번만 만들고 그릴 때 옮겨 쓴다
  const sw = ctx.createLinearGradient(-size * 0.35, 0, size * 0.35, size * 0.5);
  sw.addColorStop(0, 'rgba(255,255,255,0)'); sw.addColorStop(0.5, 'rgba(255,240,200,.32)'); sw.addColorStop(1, 'rgba(255,255,255,0)');
  cache.sweep = sw;
  const hs = offscreen(40, 40); hs.g.translate(20, 21); paintHeart(hs.g); cache.heart = hs.c;
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  dpr = Math.min(window.devicePixelRatio || 1, 2); // 캐시 배율 2 상한(화면 fitCanvas 와 같게)
  buildBg();
  layout();
}
// 위에서부터: 정보 줄(44) → 마스코트 자리 → 판 → 진행 막대. 남는 높이는 판 위쪽에 조금 더 준다(엄지 쪽으로)
function layout() {
  if (!N || !W) return;
  const above = demo ? 12 : ROW + 54; const below = demo ? 20 : 40;
  const size = Math.max(60, Math.min(W - MX * 2 - PAD * 2, H - above - below - PAD * 2, 520));
  const free = Math.max(0, H - above - below - PAD * 2 - size);
  geo = { cell: size / N, x0: (W - size) / 2, y0: above + PAD + (demo ? 0 : free * 0.4), size };
  buildBoard();
}

function startLevel(lv) {
  level = lv; grid = makeLevel(lv, mode === 1 && !demo ? seeded(todaySeed() * 100 + lv) : Math.random); N = grid.length; layout();
  lostHeart = false;
  levelAt = clock; clearAt = -1; levelStartMs = performance.now(); taps = 0; hintLeft = 1; hint = null;
  levelTotal = Math.max(1, grid.flat().filter((v) => v >= 0).length); prog = 0; locks = [];
  if (demo) return;
  if (mode === 1) { if (lv > dailyRec()) lsSet('mg.arrows.daily', { d: todaySeed(), s: lv }); }
  else {
    if (lv > bestStage) {
      const first = bestStage > 0 || lv > 1; // 새 단계에 처음 닿음
      if (lv > 1 && first) { floats.push({ text: ui.t('newStage'), x: W / 2, y: geo.y0 + geo.size / 2 + 56, t: 0, life: 1.4 }); ui.feel('big', { sound: false }); setMood('record', 1.8); }
      const before = bestStage; bestStage = lv; lsSet(LVKEY, bestStage);
      THEME_NEED.forEach((need, i) => { if (i > 0 && before < need && lv >= need) toast('themeNew', { name: `th${i}` }); });
    }
    if (lv >= 5) unlock('l5'); if (lv >= 10) unlock('l10'); if (lv >= 20) unlock('l20');
  }
  if (lv > 1 || mode === 1) floats.push({ text: ui.t('level', { n: lv }), x: W / 2, y: geo.y0 + geo.size / 2, t: 0, life: 1.2, big: true });
  { const sh = levelSpec(lv).shape; if (sh !== 'square') floats.push({ text: ui.t('shape', { name: ui.t(`sh_${sh}`) }), x: W / 2, y: geo.y0 + geo.size / 2 + 52, t: 0, life: 1.3, small: true, col: '#fff' }); }
}

function reset() {
  demo = false; timers = []; deadAt = -1; locks = [];
  score = 0; hearts = HEARTS; alive = true; busy = false; combo = 0; lastHit = 0; bestStage = Number(lsGet(LVKEY, 0)) || 0;
  if (themeI > 0 && bestStage < THEME_NEED[themeI]) themeI = 0;
  flies = []; bumps = []; flashes = []; parts = []; rings = []; floats = []; cracks = []; gains = [];
  holes = []; twinkle = null; aura = 0; flares = [];
  buddy.mood = 'idle'; buddy.tx = 0; buddy.ty = 1;
  toastQ = []; curToast = null; DCOL = THEMES[themeI];
  startLevel(mode === 1 ? DAILY_START : 1);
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
// 빛 그림 효과: 별빛(5연속·판 비움), 광선(판 비움), 반짝 가루(판 비움·최단 기록). 그림이 있을 때만, 한 번에 8개 안. 점수와 무관한 겉 효과
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: REDUCED ? 0.3 : kind === 'rays' ? 0.8 : 0.55, s: size, kind });
}
function drawFlares() {
  if (!flares.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of flares) {
    const k = clamp01(f.t / f.dur); const e = easeOutCubic(k); const a = (1 - k) * (1 - k);
    const img = f.kind === 'rays' ? ART.fx_rays : f.kind === 'glitter' ? ART.fx_glitter : ART.fx_spark;
    if (!img) continue;
    const sz = f.s * (0.45 + e * 0.75); ctx.globalAlpha = Math.min(1, a * 1.1);
    if (f.kind === 'rays' && !REDUCED) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 0.9); ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
    else ctx.drawImage(img, f.x - sz / 2, f.y - sz / 2, sz, sz);
  }
  ctx.restore();
}
const cellC = (x, y) => [geo.x0 + (x + 0.5) * geo.cell, geo.y0 + (y + 0.5) * geo.cell];
function setMood(m, sec) { buddy.mood = m; buddy.moodUntil = clock + sec; }

function tap(e) {
  if (demo || !alive || busy || !grid) return;
  const r = ui.canvas.getBoundingClientRect();
  const px = e.clientX - r.left; const py = e.clientY - r.top;
  // 힌트 칩: 보이는 크기는 32px 지만 누르는 자리는 44px
  if (hintBtn && Math.abs(px - hintBtn.x) <= Math.max(22, hintBtn.w / 2) && Math.abs(py - hintBtn.y) <= 22) { useHint(); return; }
  const inB = (h) => h && px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h;
  if (inB(modeHit)) { cycleMode(); return; }
  if (inB(themeHit)) { cycleTheme(); return; }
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
    flies.push({ x: cx, y: cy, d, t: 0, travel: (steps + 1.6) * geo.cell, exitAt: (steps - 0.5) * geo.cell + PAD, out: false });
    holes.push({ x, y, d, t: 0 });
    puff(cx - DX[d] * geo.cell * 0.38, cy - DY[d] * geo.cell * 0.38, REDUCED ? 3 : 8,
      { dir: Math.atan2(-DY[d], -DX[d]), spread: 1.9, v: 70, life: 0.45, r: geo.cell * 0.07, grow: geo.cell * 0.18, col: '#dfe8ff' });
    rings.push({ x: cx, y: cy, t: 0, life: 0.35, r0: geo.cell * 0.25, r1: geo.cell * 0.62, col: DCOL[d], a: 0.45 });
    buddy.tx = DX[d]; buddy.ty = DY[d]; buddy.hopV = 120;
    const now = performance.now();
    combo = now - lastHit < 900 ? combo + 1 : 1; lastHit = now;
    ui.event('combo', combo);
    if (combo >= 5) unlock('c5'); if (combo >= 10) unlock('c10');
    let gain = 1;
    // 빠르게 이어서 맞히면 5번마다 +1
    if (combo % 5 === 0) {
      gain += 1;
      floats.push({ text: `+${gain}`, x: cx, y: cy - geo.cell * 0.3, t: 0, life: 0.8 });
      puff(cx, cy, REDUCED ? 3 : 10, { v: 110, life: 0.6, r: 3.2, col: '#ffd166', star: true, drag: 2.5 });
      ui.feel('combo', { n: combo });
      addFlare(cx, cy, geo.cell * 1.3, 'spark');
    }
    score += gain; ui.setScore(score);
    sound.beep(520 + Math.min(combo, 12) * 40, 0.06, 'triangle', 0.1); buzz(6);
    if (grid.every((row) => row.every((v) => v < 0))) {
      busy = true; clearAt = clock; hint = null;
      ui.event('clear', 1); ui.feel('clear', { sound: false });
      { const mx = geo.x0 + geo.size / 2; const my = geo.y0 + geo.size / 2; addFlare(mx, my, geo.size * 1.1, 'rays'); addFlare(cx, cy, geo.cell * 1.6, 'spark'); addFlare(mx, my - geo.size * 0.1, geo.size * 0.7, 'glitter'); }
      const secs = (performance.now() - levelStartMs) / 1000; const rec = lsGet(RECKEY, {}); const old = rec[level];
      const fastest = !!old && secs < old.s - 0.05;
      if (!old || secs < old.s) { rec[level] = { s: Math.round(secs * 10) / 10, n: taps }; lsSet(RECKEY, rec); }
      floats.push({ text: ui.t('clearStat', { s: secs.toFixed(1), n: taps }), x: W / 2, y: geo.y0 + geo.size * 0.5, t: 0, life: 1.5, small: true, col: '#fff' });
      if (fastest) { addFlare(W / 2, geo.y0 + geo.size * 0.5 + 34, geo.size * 0.5, 'glitter'); floats.push({ text: ui.t('fast'), x: W / 2, y: geo.y0 + geo.size * 0.5 + 34, t: 0, life: 1.5 }); ui.feel('big', { sound: false }); }
      unlock('first'); if (mode === 1) unlock('daily');
      if (level >= 3 && !lostHeart) unlock('clean');
      if (level >= 3 && secs < 10) unlock('fast');
      if (hearts < HEARTS) { gains.push({ i: hearts, t: 0 }); hearts += 1; }
      setMood('happy', 1.4);
      later(0.12, () => sound.beep(880, 0.1, 'triangle'));
      later(0.24, () => sound.beep(1175, 0.16, 'triangle'));
      later(0.65, () => { busy = false; if (alive) startLevel(level + 1); });
    }
  } else {
    combo = 0;
    let bx = x + DX[d]; let by = y + DY[d];
    while (grid[by][bx] < 0) { bx += DX[d]; by += DY[d]; }
    const gap = Math.abs(bx - x) + Math.abs(by - y) - 1;
    bumps = bumps.filter((b) => b.x !== x || b.y !== y);
    bumps.push({ x, y, d, t: 0, bx, by, travel: gap * geo.cell + GAP, hit: false });
    locks = locks.filter((q) => q.x !== x || q.y !== y); locks.push({ x, y, t: 0 });
    hearts -= 1; lostHeart = true;
    cracks.push({ i: hearts, t: 0 });
    setMood('sad', 0.9); buddy.tx = DX[d]; buddy.ty = DY[d];
    sound.beep(150, 0.18, 'square', 0.08); buzz(60); ui.feel('fail', { sound: false });
    if (hearts <= 0) {
      alive = false; sound.beep(110, 0.4, 'sawtooth', 0.1); ui.feel('fail', { sound: false, shake: 10 });
      setMood('sad', 99); deadAt = clock;
      later(0.9, () => { overLine(); ui.over(score); });
    }
  }
}

// 끝 화면 큰 점수 아래에 '레벨 N까지' 한 줄(껍데기 .final 뒤에 끼워 넣는 약속)
function overLine() {
  const f = document.querySelector('.over .final'); if (!f) return;
  let el = document.querySelector('.over .ar-lv');
  if (!el) { el = document.createElement('p'); el.className = 'ar-lv'; el.style.cssText = 'margin:0;font-size:15px;font-weight:800;color:var(--ink-2);letter-spacing:-.01em'; f.insertAdjacentElement('afterend', el); }
  el.textContent = ui.t('reached', { n: level }) + (mode === 1 ? ` · ${ui.t('dailyBest', { n: dailyRec() })}` : '');
}

// 시작 화면 뒤: 빠질 수 있는 화살표를 혼자 하나씩 빼고, 다 비우면 새 판(점수·기록과 무관)
function demoStep(dt) {
  if (!demo || !grid) return;
  demoNext -= dt;
  if (demoNext > 0) return;
  const open = [];
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) if (grid[y][x] >= 0 && rayClear(grid, N, x, y, grid[y][x])) open.push([x, y]);
  if (!open.length) { grid = makeLevel(1); N = grid.length; layout(); levelAt = clock; demoNext = 1.4; return; }
  const [x, y] = open[Math.floor(Math.random() * open.length)]; const d = grid[y][x];
  const [cx, cy] = cellC(x, y); grid[y][x] = -1;
  const steps = d === 0 ? y + 1 : d === 1 ? N - x : d === 2 ? N - y : x + 1;
  flies.push({ x: cx, y: cy, d, t: 0, travel: (steps + 1.6) * geo.cell, exitAt: (steps - 0.5) * geo.cell + PAD, out: false });
  holes.push({ x, y, d, t: 0 });
  rings.push({ x: cx, y: cy, t: 0, life: 0.35, r0: geo.cell * 0.25, r1: geo.cell * 0.62, col: DCOL[d], a: 0.4 });
  demoNext = (grid.some((row) => row.some((v) => v >= 0)) ? 0.9 + Math.random() * 0.5 : 1.1) * (REDUCED ? 2.5 : 1); // 줄인 움직임이면 천천히
}

// 막혔을 때 한 판에 한 번: 지금 바로 뺄 수 있는 건반 하나를 반짝여 알려 준다
function useHint() {
  if (!alive || busy || !grid || hintLeft <= 0) return;
  const open = [];
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) if (grid[y][x] >= 0 && rayClear(grid, N, x, y, grid[y][x])) open.push([x, y]);
  if (!open.length) return;
  const [x, y] = open[Math.floor(Math.random() * open.length)];
  hintLeft -= 1; hint = { x, y, t: 0 }; unlock('hint');
  ui.feel('good', { flash: false, punch: false });
}

// ---------- 그리기 ----------
function drawKey(spr, cx, cy, sx = 1, sy = 1, alpha = 1) {
  const S = cache.keyS;
  ctx.globalAlpha = alpha * dimK;
  ctx.drawImage(spr, cx - (S * sx) / 2, cy - (S * sy) / 2, S * sx, S * sy);
  ctx.globalAlpha = 1;
}

function drawHeartIcon(x, y, s, i) {
  // 빈 자리
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 34, s / 34);
  heartPath(ctx); ctx.fillStyle = `rgba(${FG},.07)`; ctx.fill();
  ctx.strokeStyle = `rgba(${FG},.18)`; ctx.lineWidth = 1.6; ctx.stroke();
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

function chipBox(x, y, w, on = true) {
  ctx.fillStyle = LIGHT ? (on ? 'rgba(245,245,223,.86)' : 'rgba(245,245,223,.6)') : on ? 'rgba(0,0,0,.24)' : 'rgba(0,0,0,.14)'; rr(ctx, x, y - CHIP / 2, w, CHIP, 8); ctx.fill();
  ctx.strokeStyle = LIGHT ? 'rgba(44,49,29,.16)' : 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; rr(ctx, x + 0.5, y - CHIP / 2 + 0.5, w - 1, CHIP - 1, 8); ctx.stroke();
}
// 작은 건반 두 장(레벨 표시)
function levelIcon(x, y) {
  ctx.fillStyle = rgba(ACC, 0.45); rr(ctx, x + 4, y - 8, 11, 11, 3.5); ctx.fill();
  ctx.fillStyle = ACC; rr(ctx, x, y - 4, 11, 11, 3.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; rr(ctx, x + 1.5, y - 3, 8, 3, 1.5); ctx.fill();
}
function bulb(x, y, on) {
  ctx.fillStyle = on ? GOLD : `rgba(${FG},.3)`;
  ctx.beginPath(); ctx.arc(x, y - 2.5, 5.5, 0, Math.PI * 2); ctx.fill();
  rr(ctx, x - 2.8, y + 2, 5.6, 5.5, 1.8); ctx.fill();
  ctx.fillStyle = on ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(x - 1.8, y - 4.2, 1.5, 0, Math.PI * 2); ctx.fill();
}
// 정보 줄 한 줄: [레벨 n | 최고 m] ……… [힌트 1] [♥♥♥]
function drawRow() {
  const y = ROW / 2;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  // 레벨 칩
  ctx.font = font(800, 15); const lv = ui.t('level', { n: level }); const lw = ctx.measureText(lv).width;
  ctx.font = font(600, 13); const bt = bestStage > level ? ui.t('best', { n: bestStage }) : ''; const bw = bt ? ctx.measureText(bt).width + 17 : 0;
  const showB = bt && W >= 350;
  const cw = 12 + 15 + 7 + lw + (showB ? bw : 0) + 12;
  chipBox(MX, y, cw);
  levelIcon(MX + 12, y);
  ctx.font = font(800, 15); ctx.fillStyle = HUD_INK; ctx.fillText(lv, MX + 34, y + 1);
  if (showB) {
    const dx = MX + 34 + lw + 8;
    ctx.fillStyle = `rgba(${FG},.16)`; ctx.fillRect(dx, y - 7, 1, 14);
    ctx.font = font(600, 13); ctx.fillStyle = INK2; ctx.fillText(bt, dx + 9, y + 1);
  }
  // 하트 칩(오른쪽 끝)
  const hw = 12 + HEARTS * 20 + (HEARTS - 1) * 4;
  const hx = W - MX - hw;
  chipBox(hx, y, hw);
  for (let i = 0; i < HEARTS; i += 1) drawHeartIcon(hx + 6 + 10 + i * 24, y + 1, 21, i);
  // 힌트 칩(하트 왼쪽): 남은 수가 같이 보인다
  const on = hintLeft > 0 && alive && !busy;
  const iw = 54; const ix = hx - 8 - iw;
  chipBox(ix, y, iw, on);
  if (on) { ctx.fillStyle = rgba(GOLD, 0.12); rr(ctx, ix + 1, y - CHIP / 2 + 1, iw - 2, CHIP - 2, 7); ctx.fill(); }
  bulb(ix + 18, y, on);
  ctx.font = font(900, 15); ctx.fillStyle = on ? HUD_INK : INK3; ctx.fillText(String(hintLeft), ix + 31, y + 1);
  hintBtn = { x: ix + iw / 2, y, w: iw };
}

// 판 아래 진행 막대: 몇 개를 뺐는지(글 없이)
// 밝은 화면: 위 표시 칸과 같은 밝은 홈(얇은 테) 안에 짙은 올리브가 차오르고, 앞끝에 빛 한 점. 방금 뺐으면 앞끝이 잠깐 부푼다
function drawProgress(x0, y, w) {
  const h = 8; const fresh = holes.length ? Math.max(0, 1 - holes[holes.length - 1].t / 0.35) : 0;
  ctx.fillStyle = LIGHT ? 'rgba(245,245,223,.78)' : 'rgba(0,0,0,.28)'; rr(ctx, x0, y, w, h, h / 2); ctx.fill();
  if (LIGHT) { ctx.strokeStyle = 'rgba(44,49,29,.2)'; ctx.lineWidth = 1; rr(ctx, x0 + 0.5, y + 0.5, w - 1, h - 1, h / 2); ctx.stroke(); }
  if (prog > 0.003) {
    const fw = Math.max(h - 3, (w - 3) * prog);
    ctx.fillStyle = LIGHT ? UI_ACCENT : ACC; rr(ctx, x0 + 1.5, y + 1.5, fw, h - 3, (h - 3) / 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(ctx, x0 + 3, y + 2.2, Math.max(2, fw - 4), 1.4, 0.7); ctx.fill();
    const hx = x0 + 1.5 + fw - (h - 3) / 2; const hr = (h - 3) / 2 * (0.62 + 0.5 * (REDUCED ? 0 : fresh));
    ctx.fillStyle = `rgba(255,236,170,${0.75 + 0.25 * fresh})`; ctx.beginPath(); ctx.arc(hx, y + h / 2, hr, 0, Math.PI * 2); ctx.fill();
  }
}

// 막혀서 못 나간 건반 위 작은 자물쇠(잠깐만: 무엇이 막혔는지 알려 주는 반응)
function drawLock(x, y, k) {
  const a = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.6) / 0.4);
  const z = k < 0.15 ? 0.6 + 0.4 * easeOutBack(k / 0.15) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(z, z);
  ctx.fillStyle = LIGHT ? 'rgba(27,31,17,.9)' : 'rgba(14,20,44,.86)'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ff8a9a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -2.5, 3.6, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#ff8a9a'; rr(ctx, -5.2, -2, 10.4, 7.5, 2); ctx.fill();
  ctx.restore();
}

// 마스코트 양옆 칩: 왼쪽은 모드(판 시작 전에 누르면 바뀜), 오른쪽은 건반 색 네 점(누르면 열린 색을 돌아가며 바꿈)
function drawChips(plateTop, ms) {
  const cy = plateTop - ms * 0.3;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = font(800, 13);
  const ml = ui.t(mode ? 'modeDaily' : 'modeClassic'); const mw = ctx.measureText(ml).width + 20;
  const room = W / 2 - ms * 0.8 - MX - 6;
  if (mw <= room) {
    chipBox(MX, cy, mw); ctx.fillStyle = HUD_INK; ctx.fillText(ml, MX + 10, cy + 1);
    modeHit = { x: MX - 3, y: cy - 22, w: mw + 6, h: 44 };
  } else modeHit = null;
  const tw = 16 + 4 * 10 + 3 * 4 + 4; const tx = W - MX - tw;
  if (tx >= W / 2 + ms * 0.8 + 6) {
    chipBox(tx, cy, tw);
    DCOL.forEach((c, i) => { ctx.fillStyle = c; rr(ctx, tx + 10 + i * 14, cy - 5, 10, 10, 3); ctx.fill(); });
    themeHit = { x: tx - 3, y: cy - 22, w: tw + 6, h: 44 };
  } else themeHit = null;
}
function drawToast(dt) {
  if (!curToast && toastQ.length) curToast = toastQ.shift();
  const q = curToast; if (!q) return;
  q.t += dt; const life = 2.2;
  if (q.t >= life) { curToast = null; return; }
  const vars = { ...q.vars }; if (vars.name) vars.name = ui.t(vars.name);
  const text = ui.t(q.key, vars);
  const sc = easeOutBack(clamp01(q.t / 0.3)); const a = 1 - clamp01((q.t - 1.7) / 0.5);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, geo.y0 + geo.size * 0.1 + 14 - (1 - sc) * 10); ctx.scale(sc, sc);
  ctx.font = font(800, 15); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(W - 24, ctx.measureText(text).width + 36);
  ctx.fillStyle = LIGHT ? '#1b1f11' : mix(BGC, '#000000', 0.45); rr(ctx, -w / 2, -17, w, 34, 12); ctx.fill();
  ctx.fillStyle = GOLD; rr(ctx, -w / 2 + 12, 13, w - 24, 2, 1); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(text, 0, -1);
  ctx.restore();
}

let last = 0;
function frame(ts) {
  let dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts;
  if (ui && ui.timeScale === 0) dt = 0; // 히트스톱
  clock += dt;
  if (timers.length) {
    const due = timers.filter((q) => q.at <= clock);
    if (due.length) { timers = timers.filter((q) => q.at > clock); due.forEach((q) => q.fn()); }
  }
  demoStep(dt);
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
  if (cache.p1) { if (ART.bg) ctx.globalAlpha = 0.6; ctx.fillStyle = cache.p2; ctx.fillRect(0, 0, W, H); ctx.fillStyle = cache.p1; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (!grid || !geo || !cache.plate) return;
  const { cell, x0, y0, size } = geo;
  // 시작 화면 장면은 옅게: 위에 껍데기 손가락 시범이 또렷하게 읽히도록
  dimK = follow(dimK, demo ? 0.42 : deadAt >= 0 && clock - deadAt > 0.8 ? 0.3 : 1, 6, dt);

  // 시간 흐름
  [flies, bumps, flashes, parts, rings, floats, cracks, gains, holes, locks].forEach((a) => a.forEach((q) => { q.t += dt; }));
  flares.forEach((f) => { f.t += dt; }); flares = flares.filter((f) => f.t < f.dur);
  holes = holes.filter((q) => q.t < 0.7); locks = locks.filter((q) => q.t < 1.3);
  if (!demo) { let left = 0; for (const row of grid) for (const v of row) if (v >= 0) left += 1; prog = follow(prog, 1 - left / levelTotal, 14, dt); }
  // 연속 빛: 빠르게 이어 뺄수록 커지고, 끊기면 천천히 꺼진다
  const comboLive = combo >= 3 && performance.now() - lastHit < 900;
  aura = follow(aura, comboLive ? Math.min(1, (combo - 2) / 6) : 0, comboLive ? 8 : 3, dt);
  // 가끔 건반 하나가 반짝(줄인 움직임이면 끔)
  if (!REDUCED && alive && clearAt < 0) {
    twinkleNext -= dt;
    if (twinkleNext <= 0) {
      twinkleNext = 1.8 + Math.random() * 1.6;
      const full = [];
      for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) if (grid[y][x] >= 0) full.push([x, y]);
      if (full.length) { const [x, y] = full[Math.floor(Math.random() * full.length)]; twinkle = { x, y, t: 0 }; }
    }
  }
  if (twinkle) { twinkle.t += dt; if (twinkle.t > 0.7 || !grid[twinkle.y] || grid[twinkle.y][twinkle.x] < 0) twinkle = null; }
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

  // 위: 정보 줄 한 줄(시작 화면 장면에서는 숨김)
  const plateTop = y0 - PAD;
  if (!demo) { drawRow(); drawProgress(x0, y0 + size + PAD + 14, size); drawChips(plateTop, Math.min(54, cell * 0.95)); }

  // 판 뒤집기(판 비움 → 다음 판)
  const sinceLv = clock - levelAt;
  let flipX = 1;
  if (clearAt >= 0) { const k = clamp01((clock - clearAt - 0.38) / 0.24); flipX = Math.max(0.02, Math.cos((k * Math.PI) / 2)); }
  else if (level > 1) flipX = Math.max(0.02, easeOutBack(clamp01(sinceLv / 0.4)));
  ctx.save();
  if (flipX !== 1) { ctx.translate(W / 2, 0); ctx.scale(flipX, 1); ctx.translate(-W / 2, 0); }
  const P = cache.plate;
  ctx.globalAlpha = dimK; ctx.drawImage(P.c, P.ox, P.oy, P.w, P.h); ctx.globalAlpha = 1;
  // 방금 빠진 칸: 그 색이 홈에 잠깐 남았다가 스며든다
  for (const q of holes) {
    const k = q.t / 0.7; const [hx, hy2] = cellC(q.x, q.y); const s = geo.s * (1 - 0.08 * k); const r = geo.rk;
    ctx.fillStyle = rgba(DCOL[q.d], 0.45 * (1 - k)); rr(ctx, hx - s / 2, hy2 - s / 2, s, s, r); ctx.fill();
    ctx.strokeStyle = rgba(mix(DCOL[q.d], '#ffffff', 0.5), 0.75 * (1 - k)); ctx.lineWidth = 2; rr(ctx, hx - s / 2 + 1, hy2 - s / 2 + 1, s - 2, s - 2, r); ctx.stroke();
  }

  // 판 비움 빛줄기
  if (clearAt >= 0) {
    const k = clamp01((clock - clearAt) / 0.5);
    ctx.save(); rr(ctx, x0 - PAD, y0 - PAD, size + PAD * 2, size + PAD * 2, geo.pr); ctx.clip();
    const bx = x0 - size * 0.6 + k * size * 2.2;
    ctx.translate(bx, y0); ctx.fillStyle = cache.sweep; ctx.fillRect(x0 - cell - bx, -cell, size + cell * 2, size + cell * 2);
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
  if (twinkle) {
    const k = twinkle.t / 0.7; const [tx, ty] = cellC(twinkle.x, twinkle.y);
    const px = tx - cell * 0.26; const py = ty - cell * 0.3; const z = Math.sin(k * Math.PI) * cell * 0.13;
    ctx.save(); ctx.translate(px, py); ctx.rotate(k * 1.2); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.95; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, -z); ctx.quadraticCurveTo(0, 0, z, 0); ctx.quadraticCurveTo(0, 0, 0, z); ctx.quadraticCurveTo(0, 0, -z, 0); ctx.quadraticCurveTo(0, 0, 0, -z); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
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
  for (const q of locks) {
    if (!grid[q.y] || grid[q.y][q.x] < 0) continue;
    const [lx, ly] = cellC(q.x, q.y);
    drawLock(lx + geo.s * 0.32, ly - geo.s * 0.36, q.t / 1.3);
  }
  ctx.restore(); // 뒤집기 끝

  // 빠져나가는 건반: 늘어나며 휙, 꼬리 빛
  for (const f of flies) {
    const T0 = 0.06; let off; let along;
    if (f.t < T0) { const k = f.t / T0; off = -Math.sin(k * Math.PI) * cell * 0.05; along = 1 - 0.1 * Math.sin(k * Math.PI); }
    else { const k = clamp01((f.t - T0) / 0.36); off = easeInCubic(k) * f.travel; along = 1 + 0.5 * Math.min(1, k * 2.5); }
    const alpha = Math.max(0, f.t < 0.3 ? 1 : 1 - (f.t - 0.3) / 0.15);
    const cx = f.x + DX[f.d] * off; const cy = f.y + DY[f.d] * off;
    if (!f.out && off >= f.exitAt) {
      // 판 가장자리를 넘는 순간: 테두리에 그 색 불티와 작은 물결
      f.out = true;
      const ex2 = f.x + DX[f.d] * f.exitAt; const ey2 = f.y + DY[f.d] * f.exitAt;
      puff(ex2, ey2, REDUCED ? 2 : 6, { dir: Math.atan2(DY[f.d], DX[f.d]), spread: 2.4, v: 90, life: 0.4, r: 2.4, col: mix(DCOL[f.d], '#ffffff', 0.35), drag: 4 });
      rings.push({ x: ex2, y: ey2, t: 0, life: 0.3, r0: cell * 0.1, r1: cell * 0.45, col: DCOL[f.d], a: 0.4 });
    }
    if (off > cell * 0.1) {
      const tail = Math.min(off, cell * 2.6);
      if (cache.trail) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate([-Math.PI / 2, 0, Math.PI / 2, Math.PI][f.d]); ctx.globalAlpha = alpha;
        ctx.drawImage(cache.trail[f.d], -tail, -cache.trailW / 2, tail, cache.trailW); ctx.restore();
      }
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
  drawFlares();

  // 마스코트: 판 윗가장자리에 앉아 마지막으로 빠진 쪽을 본다
  const ms = Math.min(54, cell * 0.95);
  // 시작 화면·끝 화면에서는 껍데기가 마스코트를 그리므로 판 위 마스코트는 숨긴다(두 마리가 되지 않게)
  const showBuddy = !demo && !(deadAt >= 0 && clock - deadAt > 0.8);
  if (showBuddy && aura > 0.02 && cache.aura) {
    const az = ms * (1.5 + aura * 1.1) * (1 + Math.sin(clock * 9) * 0.04 * aura);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, aura * 1.2);
    ctx.drawImage(cache.aura, W / 2 - az / 2, plateTop - ms * 0.45 - az / 2, az, az);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  if (showBuddy) {
    ctx.save(); ctx.translate(W / 2, plateTop - ms * 0.4);
    drawBuddy(ctx, ms, buddy.mood === 'idle' && alive && hearts === 1 ? 'worried' : buddy.mood, clock, buddy.lx, buddy.ly, buddy.hop * 0.08);
    ctx.restore();
  }

  // 떠오르는 글
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of floats) {
    const k = f.t / f.life;
    if (f.big) {
      const sc = easeOutBack(clamp01(f.t / 0.35)); const a = 1 - clamp01((k - 0.7) / 0.3);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(f.x, f.y - k * 10); ctx.scale(sc, sc);
      // 판 번호 띠: 단단한 판(둥글기 18) + 아래 모서리 한 줄, 글은 흰색 34/900
      ctx.font = font(900, 34);
      const w = Math.max(176, ctx.measureText(f.text).width + 56);
      ctx.fillStyle = LIGHT ? '#1b1f11' : mix(BGC, '#000000', 0.45); rr(ctx, -w / 2, -30, w, 66, 18); ctx.fill();
      ctx.fillStyle = LIGHT ? '#3a4126' : mix(BGC, '#ffffff', 0.1); rr(ctx, -w / 2, -34, w, 64, 18); ctx.fill();
      ctx.fillStyle = ACC; rr(ctx, -w / 2 + 18, 24, w - 36, 3, 1.5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(f.text, 0, -2);
      ctx.restore();
    } else {
      const sc = easeOutBack(clamp01(f.t / 0.25));
      ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ctx.translate(f.x, f.y - easeOutCubic(k) * 34); ctx.scale(sc, sc);
      ctx.font = font(f.small ? 800 : 900, f.small ? 18 : 24); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = LIGHT ? 'rgba(27,31,17,.8)' : 'rgba(10,16,40,.75)'; ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.col || GOLD; ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
  }
  if (!demo && geo) drawToast(dt);
  ctx.restore(); // 흔들림 끝
}

ui = mountShell({
  id: 'arrows', name: 'Unarrow', color: '#E2E3B9', accent: UI_ACCENT, theme: THEME, aiArt: true, strings: STR,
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
// 시작 화면 뒤 장면: 1레벨 크기 판을 미리 깔아 두고 혼자 풀게 한다
grid = makeLevel(1); N = grid.length; levelAt = 0; levelTotal = grid.flat().filter((v) => v >= 0).length;
resize();
window.addEventListener('resize', resize);
onTap(ui.canvas, tap);
requestAnimationFrame(frame);
// 자동 시험용 읽기 창(?notrack 일 때만)
if (new URLSearchParams(location.search).has('notrack')) window.__unarrow = () => ({ grid, geo, N, level, hearts, hintLeft, mode, achList });
