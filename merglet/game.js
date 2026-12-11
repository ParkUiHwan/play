import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '떨어뜨려 합치는 숫자 퍼즐', how: '조약돌을 떨어뜨려 같은 숫자끼리 합쳐 보세요! 별돌은 이웃 숫자를 따라 하고, 펑돌은 둘레를 날려요. 칸이 꽉 차면 끝나요.', next: '다음', undo: '되돌리기', codex: '도감', newNum: '새 숫자 {n}!', stat: '가장 큰 숫자 {n} · 업적 {a}/10',
    modeClassic: '클래식', modeDaily: '오늘', modeGoal: '목표', modeSet: '{name} 판', wildTip: '별돌은 이웃 숫자를 따라 해요', bombTip: '펑돌은 둘레를 날려요',
    ach: '업적 · {name}', stageUp: '목표 {n} 달성! 되돌리기 +1', stageNext: '다음 목표 {n}', stageAll: '목표를 모두 달성했어요!',
    themeNew: '새 색 열림 · {name}', themeSet: '{name} 색', themeLock: '{n}을 만들면 열려요',
    a_first: '첫 합치기', a_64: '64 만들기', a_256: '256 만들기', a_1024: '1024 만들기', a_2048: '2048 만들기', a_c4: '연쇄 ×4', a_c7: '연쇄 ×7', a_bomb: '펑돌 첫 사용', a_wild: '별돌 첫 합침', a_daily: '오늘의 판 완주',
    th0: '강변', th1: '단풍', th2: '바다', th3: '별빛' },
  en: { subtitle: 'Drop, merge, grow', how: 'Drop pebbles. Same numbers merge! Star pebbles copy a neighbor, pop pebbles clear around them. Fill the board and it is over.', next: 'Next', undo: 'Undo', codex: 'Biggest', newNum: 'New number {n}!', stat: 'Biggest number {n} · Badges {a}/10',
    modeClassic: 'Classic', modeDaily: 'Daily', modeGoal: 'Goal', modeSet: '{name} mode', wildTip: 'Star pebble copies a neighbor', bombTip: 'Pop pebble clears around it',
    ach: 'Badge · {name}', stageUp: 'Goal {n} reached! Undo +1', stageNext: 'Next goal {n}', stageAll: 'All goals reached!',
    themeNew: 'New colors · {name}', themeSet: '{name} colors', themeLock: 'Make {n} to unlock',
    a_first: 'First merge', a_64: 'Make 64', a_256: 'Make 256', a_1024: 'Make 1024', a_2048: 'Make 2048', a_c4: 'Chain ×4', a_c7: 'Chain ×7', a_bomb: 'First pop', a_wild: 'First star merge', a_daily: 'Daily finished',
    th0: 'River', th1: 'Maple', th2: 'Sea', th3: 'Starlight' },
  zh: { subtitle: '丢下去，合起来', how: '丢下石子，相同数字合并！星石会变成相邻的数字，爆石会炸开四周。格子满了就结束。', next: '下一个', undo: '撤销', codex: '图鉴', newNum: '新数字 {n}！', stat: '最大数字 {n} · 成就 {a}/10',
    modeClassic: '经典', modeDaily: '每日', modeGoal: '目标', modeSet: '{name}模式', wildTip: '星石会变成相邻的数字', bombTip: '爆石会炸开四周',
    ach: '成就 · {name}', stageUp: '达成目标 {n}！撤销 +1', stageNext: '下一个目标 {n}', stageAll: '目标全部达成！',
    themeNew: '解锁新配色 · {name}', themeSet: '{name}配色', themeLock: '合成 {n} 解锁',
    a_first: '首次合并', a_64: '合成 64', a_256: '合成 256', a_1024: '合成 1024', a_2048: '合成 2048', a_c4: '连击 ×4', a_c7: '连击 ×7', a_bomb: '首次爆石', a_wild: '首次星石合并', a_daily: '完成每日',
    th0: '河岸', th1: '枫叶', th2: '海边', th3: '星光' },
};

// 마스코트 이름(2026-12-08 새로 지음): 웹 검색으로 겹침을 아직 못 봄 [이름 확인 필요]
const MASCOT_NAME = { ko: '졸졸', en: 'Rilly', zh: '溪溪' };

const COLS = 5; const ROWS = 7;
const TAU = Math.PI * 2;
const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "PingFang SC", "Noto Sans SC", sans-serif';

let ui; let ctx; let W; let H; let DPR = 1;
let grid; let ent; let queue; let score; let busy; let alive; let geo; let combo;

// 단계 색(2026-12-08): 늦은 오후 강변 오두막 사진에 맞춘 따뜻한 기본 색 + 열리는 색 셋. 숫자 글자색 #2b1810 과 4.5:1 이상(전부 6.5 이상으로 확인)
const PAL = [
  ['#f2c99a', '#9fd6c4', '#f0e08a', '#e9a88c', '#8fc7e8', '#d6e08f', '#f0aaa8', '#7fd4c6', '#e8b36e', '#a7b8ea'],
  ['#f5c98a', '#ee9f7a', '#f2d66e', '#e98c8c', '#d9b38a', '#f0b06a', '#ef9a6a', '#e6c36a', '#dd9fa0', '#f4a65e'],
  ['#a8dcec', '#7fcfd0', '#b8e6c4', '#8fb8f0', '#7fd9b4', '#a4c8ee', '#6fd0e0', '#b0d6f4', '#8fe0c8', '#86b4e8'],
  ['#cdb9ff', '#8fd2ff', '#8ef0c6', '#ffe27a', '#ff9fca', '#ffbb8c', '#ff9393', '#66e2d6', '#ab8fff', '#74aaff'],
];
const THEME_NEED = [0, 64, 256, 1024]; // 이 숫자를 한 번 만들면 그 색이 열린다
let TIER = PAL[0];
const GOLD = '#ffd24a';
const INK = '#2b1810';
const SP_WILD = -1; const SP_BOMB = -2; // 특수 조약돌: 별돌(이웃 숫자를 따라 함), 펑돌(둘레를 날림)
const tierOf = (v) => Math.round(Math.log2(v)) - 1;
const isGold = (v) => tierOf(v) >= TIER.length;
const col = (v) => (v === SP_WILD ? '#ffe08a' : v === SP_BOMB ? '#ff9a4d' : isGold(v) ? GOLD : TIER[Math.max(0, tierOf(v))]);
const label = (v) => (v >= 1e6 ? `${Math.round(v / 1e5) / 10}M` : v >= 1e4 ? `${Math.round(v / 100) / 10}K` : String(v));

// ---------- 색·움직임 도우미 ----------
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (h, t, a, al = 1) => { const c = rgb(h); return `rgba(${c.map((x, i) => Math.round(x + (t[i] - x) * a)).join(',')},${al})`; };
const light = (h, a, al) => mix(h, [255, 255, 255], a, al);
const dark = (h, a, al) => mix(h, [48, 24, 14], a, al);
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const follow = (cur, to, k, dt) => cur + (to - cur) * (1 - Math.exp(-k * dt));
function spring(o, k, d, dt, target = 0) {
  const a = k * (target - o.p) - d * o.v; o.v += a * dt; o.p += o.v * dt;
}

// ---------- 효과 상태 ----------
let parts = []; let rings = []; let floats = []; let pulls = []; let timers = []; let flares = [];
let badge = null; let shakeA = 0; let overT = 0;
let aim = 2; let aimX = 2;
// 판마다 되돌리기 1번(무료), 다음 조각 2개 미리보기, 만든 가장 큰 숫자 도감
let undoLeft = 1; let snap = null; let undoFx = 0; let codexPop = null;
const MAXKEY = 'mg.merglet.max';
let recMax = 0;
try { recMax = Number(JSON.parse(localStorage.getItem(MAXKEY))) || 0; } catch { recMax = 0; }

// 2026-12-08 저장 칸(모두 mg.merglet. 로 시작): mode(0 클래식 1 오늘 2 목표) stage(목표 단계) ach(업적 목록) theme(고른 색) seen(특수 돌 설명 본 것) daily({d, s} 오늘 최고)
const KP = 'mg.merglet.';
const ld = (k, d) => { try { const v = localStorage.getItem(KP + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const sv = (k, v) => { try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
const ACH_IDS = ['first', '64', '256', '1024', '2048', 'c4', 'c7', 'bomb', 'wild', 'daily'];
const STAGES = 12; // 목표 모드: 32, 64, 128 … 65536
let mode = Math.max(0, Math.min(2, Number(ld('mode', 0)) || 0));
let stage = Math.max(0, Math.min(STAGES, Number(ld('stage', 0)) || 0));
let achList = (() => { const a = ld('ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
let themeI = Math.max(0, Math.min(3, Number(ld('theme', 0)) || 0));
let seen = ld('seen', {}); if (!seen || typeof seen !== 'object') seen = {};
let toastQ = []; let pieces = 0; let seedS = 1; let modeHit = null; let mascotHit = null; let recFx = 0; let oopsFx = 0;
const stageTarget = () => (stage >= STAGES ? 0 : 2 ** (stage + 5));
const todaySeed = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function rnd() { if (mode !== 1) return Math.random(); seedS = (seedS * 1664525 + 1013904223) >>> 0; return seedS / 4294967296; } // 오늘 모드: 날짜로 시작하는 같은 수열
function toast(key, vars = {}, v) { if (toastQ.length < 4) toastQ.push({ key, vars, v, t: 0, s: { p: 0, v: 0 } }); }
function unlock(id) {
  if (achList.includes(id)) return;
  achList.push(id); sv('ach', achList);
  toast('ach', { name: `a_${id}` });
}
function setTheme(i) { themeI = i; TIER = PAL[i]; spr.clear(); sv('theme', i); }
const holder = { p: 1, v: 0 };
const nextPop = { p: 1, v: 0 };
let nextSlide = 0; // 1 이면 「그다음」 자리에서 「다음」 자리로 미끄러져 오는 중
const colWarn = Array(COLS).fill(0);
const mascot = { happy: 0, sprout: { p: 0, v: 0 }, hop: { p: 0, v: 0 }, look: 0, worried: 0 };
const spr = new Map();
if (themeI > 0 && recMax < THEME_NEED[themeI]) themeI = 0;
TIER = PAL[themeI];
let bgCan = null; let trayCan = null; let layerA = null; let layerB = null;
// 2026-12-04 구조 개편: 화면 짜임(규칙과 무관)
const ROW_T = 8; const ROW_H = 40; const ROW_B = ROW_T + ROW_H; const PAD = 14; // 위 정보 줄(디자인 체계 4장 공통)
// 2026-12-06 의환 님 '게임마다 현실 공간·실사': 늦은 오후 강변 오두막의 나무 탁자(GPT 색 안). 화면 틀은 밝은 바탕, 돌 통은 짙은 나무 틀(돌이 또렷하게)
const THEME = { mode: 'light', surface: '#FFF3ED', ink: '#40252B', onAccent: '#FFFFFF' };
const C_SURF = '#5b3f36'; const C_SUNK = '#1d162b'; const C_CHIP = 'rgba(255,243,237,.9)'; const C_LINE = 'rgba(64,37,43,.16)'; const C_INK2 = 'rgba(64,37,43,.78)'; const C_INK3 = 'rgba(64,37,43,.5)';
// (2026-12-07) 놓일 자리 점선의 강조색 ACC 는 돌 색 고리로 바꿔 뺌
let rowA = 0;        // 위 정보 줄 보이기(시작·끝 화면은 껍데기가 맡아 숨김)
let demoOn = false; let demo = null; // 시작 화면 뒤 장면: 손가락이 누르면 돌이 떨어져 2→4→8→16 연쇄로 합쳐진다
let waits = [];      // 프레임 시계로 재는 기다림(일시 정지 동안 멈춤. setTimeout 대신)
const view = { k: 1, y: 0 }; let freeB = 0; let freeAt = -1; // 시작·끝 화면: 통 전체를 아래 판 위 빈 자리에 줄여 맞춤

// ---------- 그린 그림(2026-12-05 전문가급 그래픽) ----------
// 배경 한 장, 빛 효과(마스코트는 2026-12-08부터 코드로 그림). 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
const ART_FILES = ['bg', 'fx_spark', 'fx_rays', 'fx_glitter'];
ART_FILES.forEach((n) => {
  const im = new Image(); im.decoding = 'async';
  im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg' && geo && ctx) buildBg(); };
  im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
  im.src = `art/${n}.webp`;
});
// 검은 바탕 빛 그림을 밝기 = 투명도인 그림으로 바꿔 둔다(더하기 합성이 아니어도 가장자리가 자연스럽다)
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

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  DPR = Math.min(window.devicePixelRatio || 1, 2); // 캔버스가 최대 2배라 미리 그림도 2배까지(메모리 절약)
  // 위 정보 줄(40px, 위 8px) → 들고 있는 돌 → 통. 통은 엄지가 닿는 아래에 붙이고, 남는 높이의 40%만 위로 띄운다
  const cell = Math.min((W - 36) / COLS, (H - 18 - ROW_B - 10) / (ROWS + 1.35));
  const bw = cell * COLS; const bh = cell * ROWS;
  const x0 = (W - bw) / 2;
  const slack = Math.max(0, H - 18 - bh - (ROW_B + 10 + cell * 1.25));
  const y0 = H - 18 - bh - slack * 0.4;
  const holdY = y0 - cell * 0.62;
  geo = { cell, x0, y0, bw, bh, holdY };
  spr.clear(); glows.clear();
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
  lg.addColorStop(0, '#f8e3da'); lg.addColorStop(0.45, '#f5d8cf'); lg.addColorStop(1, '#e6c3b6');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  if (ART.bg) { // 강변 오두막 나무 탁자 실사 사진: 화면을 덮게 맞춘다(가운데는 사진이 이미 흐리게 비어 있음)
    const im = ART.bg; const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
    g.imageSmoothingQuality = 'high'; g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
  }
  const { y0, bh } = geo;
  const rg = g.createRadialGradient(W / 2, y0 + bh * 0.45, 10, W / 2, y0 + bh * 0.45, Math.max(W, bh) * 0.8);
  rg.addColorStop(0, 'rgba(255,240,225,.18)'); rg.addColorStop(1, 'rgba(255,240,225,0)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  const tg = g.createRadialGradient(W * 0.2, 0, 4, W * 0.2, 0, W * 0.9);
  tg.addColorStop(0, 'rgba(255,214,150,.12)'); tg.addColorStop(1, 'rgba(255,214,150,0)');
  g.fillStyle = tg; g.fillRect(0, 0, W, H);
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(70,40,25,.25)');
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
          g.strokeStyle = `rgba(255,226,190,${0.04 + a * 0.05})`; g.lineWidth = 1.5;
          g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.stroke();
        } else {
          g.fillStyle = `rgba(255,240,214,${0.12 + a * 0.25})`;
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

// 통: 바깥 테두리 10px(판 색, 둥글기 28) 안에 들어간 우물(들어간 색, 둥글기 18). 미리 한 번만 그린다
const RIM = 10; const R_IN = 18;
function buildTray() {
  const [c, g] = off(W, H);
  const { cell, x0, y0, bw, bh } = geo;
  const ox = x0 - RIM - 3; const oy = y0 - RIM - 3; const ow = bw + (RIM + 3) * 2; const oh = bh + (RIM + 3) * 2;
  // 떠 있는 그림자 + 단단한 바닥 모서리(5px)
  // 2026-12-07 디테일: 창빛이 왼쪽 위에서 오니 그림자는 오른쪽 아래로 + 탁자에 닿는 짧고 짙은 접지 그늘(떠 보이지 않게)
  g.save(); g.shadowColor = 'rgba(60,30,20,.38)'; g.shadowBlur = 24; g.shadowOffsetX = 5; g.shadowOffsetY = 10;
  g.fillStyle = '#3a2724'; rr(g, ox, oy + 5, ow, oh, R_IN + RIM); g.fill(); g.restore();
  g.save(); g.shadowColor = 'rgba(30,14,8,.55)'; g.shadowBlur = 5; g.shadowOffsetX = 1.5; g.shadowOffsetY = 3;
  g.fillStyle = '#2e1f1b'; rr(g, ox + 4, oy + 8, ow - 8, oh - 4, R_IN + RIM); g.fill(); g.restore();
  g.fillStyle = '#3a2724'; rr(g, ox, oy + 5, ow, oh, R_IN + RIM); g.fill();
  // 테두리 면
  const og = g.createLinearGradient(0, oy, 0, oy + oh);
  og.addColorStop(0, '#6e4e43'); og.addColorStop(1, C_SURF);
  g.fillStyle = og; rr(g, ox, oy, ow, oh, R_IN + RIM); g.fill();
  { // 빗면: 왼쪽 위 모서리는 창빛을 받아 밝고, 오른쪽 아래로 갈수록 어두워진다
    const bv = g.createLinearGradient(ox, oy, ox + ow * 0.55, oy + oh * 0.55);
    bv.addColorStop(0, 'rgba(255,226,192,.6)'); bv.addColorStop(0.35, 'rgba(255,226,192,.14)'); bv.addColorStop(1, 'rgba(20,8,4,.3)');
    g.strokeStyle = bv; g.lineWidth = 1.6; rr(g, ox + 0.8, oy + 0.8, ow - 1.6, oh - 1.6, R_IN + RIM - 0.8); g.stroke();
    const sh = g.createLinearGradient(ox, oy, ox, oy + RIM + 3);
    sh.addColorStop(0, 'rgba(255,214,170,.16)'); sh.addColorStop(1, 'rgba(255,214,170,0)');
    g.save(); rr(g, ox, oy, ow, oh, R_IN + RIM); g.clip(); g.fillStyle = sh; g.fillRect(ox, oy, ow, RIM + 3); g.restore();
  }
  // 우물
  const wx = x0 - 3; const wy0 = y0 - 3; const ww = bw + 6; const wh = bh + 6;
  const wg = g.createLinearGradient(0, wy0, 0, wy0 + wh);
  wg.addColorStop(0, '#231811'); wg.addColorStop(1, '#33241b');
  g.fillStyle = wg; rr(g, wx, wy0, ww, wh, R_IN); g.fill();
  g.save(); rr(g, wx, wy0, ww, wh, R_IN); g.clip();
  { // 창빛이 우물 안 왼쪽 위로 살짝 번진다(바닥이 있는 얕은 통으로 읽히게)
    const wl = g.createRadialGradient(wx + ww * 0.15, wy0 + wh * 0.1, 0, wx + ww * 0.15, wy0 + wh * 0.1, Math.max(ww, wh) * 0.85);
    wl.addColorStop(0, 'rgba(255,210,160,.07)'); wl.addColorStop(1, 'rgba(255,210,160,0)');
    g.fillStyle = wl; g.fillRect(wx, wy0, ww, wh);
  }
  // 칸 줄: 다섯 줄을 아주 옅게 번갈아(떨어뜨릴 줄이 보이게)
  for (let i = 0; i < COLS; i += 1) {
    if (i % 2) { g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(x0 + i * cell, wy0, cell, wh); }
    if (i) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x0 + i * cell - 0.5, y0 + 6, 1, bh - 12); }
  }
  // 칸 자리: 옅은 동그란 오목(돌보다 조금 작게)
  for (let i = 0; i < COLS; i += 1) for (let j = 0; j < ROWS; j += 1) {
    const cx = x0 + (i + 0.5) * cell; const cy = y0 + (j + 0.5) * cell;
    // 얕은 오목: 빛이 위에서 오니 위 안쪽은 그늘 초승달, 아래 가장자리는 빛을 받는 얇은 입술(깊은 구멍처럼 보이지 않게)
    const ex = cell * 0.34; const ey = cell * 0.31;
    g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.ellipse(cx, cy, ex, ey, 0, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.ellipse(cx, cy, ex, ey, 0, 0, TAU); g.clip();
    g.fillStyle = 'rgba(255,232,210,.035)'; g.beginPath(); g.ellipse(cx, cy + ey * 0.32, ex * 0.98, ey * 0.92, 0, 0, TAU); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(255,226,196,.09)'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(cx, cy, ex, ey, 0, Math.PI * 0.12, Math.PI * 0.88); g.stroke();
  }
  // 안쪽 위 그늘(우물이 들어가 보이게)
  g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 14; g.shadowOffsetY = 6;
  g.beginPath(); g.rect(wx - 60, wy0 - 60, ww + 120, wh + 120); g.roundRect(wx, wy0, ww, wh, R_IN);
  g.fillStyle = '#000'; g.fill('evenodd');
  g.restore();
  trayCan = c;
}

// ---------- 조약돌 ----------
function paintPebble(g, cx, cy, cell, v, num = true, gray = false) {
  // 놀이 판단 요소라 단순하게(2026-12-05 의환 님 "불필요한 현실감 디테일은 안 살려도 돼"): 또렷한 실루엣 + 면 3단(그늘·본색·윗빛) + 깔끔한 테두리. 속 결·알갱이 없음
  const rx = cell * 0.44; const ry = cell * 0.41; const sp = v < 0; const gold = !gray && !sp && isGold(v);
  const base = gray ? '#a39a8e' : sp ? (v === SP_WILD ? '#fff0bf' : '#3b2c36') : col(v);
  const shade = gold ? '#d08a1a' : dark(base, 0.3);
  const edge = gold ? 'rgba(122,66,0,.8)' : gray ? 'rgba(52,44,66,.85)' : dark(base, 0.62, 0.85);
  g.fillStyle = 'rgba(30,12,6,.32)';
  g.beginPath(); g.ellipse(cx, cy + ry * 0.86, rx * 0.84, ry * 0.26, 0, 0, TAU); g.fill();
  // 1단: 그늘 색으로 몸 전체
  g.fillStyle = shade; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill();
  // 2단: 본색은 위·왼쪽에서 빛을 받는 큰 타원(몸 안으로 잘라 그늘이 오른쪽 아래 초승달로 남는다)
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip();
  g.fillStyle = base; g.beginPath(); g.ellipse(cx - rx * 0.1, cy - ry * 0.12, rx * 1.02, ry * 0.98, 0, 0, TAU); g.fill();
  g.restore();
  // 3단: 윗빛 한 덩어리 + 작은 점 하나
  g.fillStyle = 'rgba(255,255,255,.62)';
  g.beginPath(); g.ellipse(cx - rx * 0.3, cy - ry * 0.52, rx * 0.34, ry * 0.17, -0.35, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.beginPath(); g.ellipse(cx - rx * 0.62, cy - ry * 0.28, rx * 0.06, ry * 0.05, -0.7, 0, TAU); g.fill();
  g.strokeStyle = edge; g.lineWidth = Math.max(1.2, cell * 0.034);
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke();
  if (gold) { g.fillStyle = 'rgba(255,255,240,.95)'; star(g, cx + rx * 0.55, cy - ry * 0.55, cell * 0.09); }
  if (sp) { if (gray) return; // 특수 돌은 숫자 대신 모양: 별돌은 오각별, 펑돌은 터지는 별
    if (v === SP_WILD) { g.fillStyle = '#8a4b00'; star5(g, cx, cy + ry * 0.04, rx * 0.62); } else { g.fillStyle = '#ffb347'; star(g, cx, cy + ry * 0.02, rx * 0.66); g.fillStyle = '#3b2c36'; g.beginPath(); g.arc(cx, cy + ry * 0.02, rx * 0.2, 0, TAU); g.fill(); }
    return;
  }
  if (!num) return;
  const L = label(v); const fs = cell * (L.length > 3 ? 0.27 : L.length > 2 ? 0.31 : 0.37);
  g.font = `900 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(L, cx, cy + fs * 0.08 + Math.max(1, cell * 0.02));
  g.fillStyle = gold ? '#5a3300' : gray ? '#3a3228' : INK; g.fillText(L, cx, cy + fs * 0.08);
}
function star(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU - Math.PI / 2; const rad = i % 2 ? r * 0.28 : r; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  g.closePath(); g.fill();
}
function star5(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i += 1) { const a = (i / 10) * TAU - Math.PI / 2; const rad = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  g.closePath(); g.fill();
}
function pebbleSprite(v, num = true, gray = false) {
  const key = v < 0 ? `s${v}${gray ? 'g' : ''}` : gray ? `g${v}` : num ? v : -v; // 숫자 없는 판(잔상용)은 음수 열쇠, 굳은 돌(끝 화면)은 g
  let s = spr.get(key);
  if (!s) {
    const S = geo.cell * 1.3; const [c, g] = off(S, S);
    paintPebble(g, S / 2, S / 2, geo.cell, v, num, gray); s = { c, S }; spr.set(key, s);
  }
  return s;
}
// x, y: 가운데. sx, sy: 가로·세로 크기 배율(foot=true 면 아래를 붙인 채 찌그러짐, false 면 가운데 기준 — 미리보기 고리 안)
function pebble(x, y, v, sx = 1, sy = 1, alpha = 1, foot = true, num = true, gray = false) {
  if (sx <= 0.01 || sy <= 0.01) return;
  const { c, S } = pebbleSprite(v, num, gray);
  const a0 = ctx.globalAlpha;
  if (alpha < 1) ctx.globalAlpha = a0 * alpha;
  ctx.drawImage(c, x - (S * sx) / 2, y - (S * sy) / 2 + (foot ? (1 - sy) * geo.cell * 0.4 : 0), S * sx, S * sy);
  ctx.globalAlpha = a0;
}

// 미리 그린 부드러운 빛 방울(색마다 한 장). 파티클·합침 빛에 쓴다 — 게임 중 shadowBlur 대신
const glows = new Map();
const toRGB = (s) => (s[0] === '#' ? rgb(s) : (s.match(/[\d.]+/g) || [255, 255, 255]).slice(0, 3).map(Number));
function glowSprite(color) {
  let s = glows.get(color);
  if (!s) {
    const G = 48; const [c, g] = off(G, G); const [r, gg, b] = toRGB(color);
    const L = (k) => [r, gg, b].map((x) => Math.round(x + (255 - x) * k)).join(',');
    const rg = g.createRadialGradient(G / 2, G / 2, 0, G / 2, G / 2, G / 2);
    rg.addColorStop(0, `rgba(${L(0.75)},1)`); rg.addColorStop(0.16, `rgba(${L(0.3)},.9)`);
    rg.addColorStop(0.42, `rgba(${r},${gg},${b},.28)`); rg.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = rg; g.fillRect(0, 0, G, G);
    s = c; glows.set(color, s);
  }
  return s;
}

// 미리 그린 둥근 그늘 한 장(게임 중 shadowBlur 대신)
let shadowCan = null;
function shadowSprite() {
  if (!shadowCan) {
    const G = 64; const [c, g] = off(G, G);
    const rg = g.createRadialGradient(G / 2, G / 2, 0, G / 2, G / 2, G / 2);
    rg.addColorStop(0, 'rgba(25,10,5,.9)'); rg.addColorStop(0.5, 'rgba(25,10,5,.45)'); rg.addColorStop(1, 'rgba(25,10,5,0)');
    g.fillStyle = rg; g.fillRect(0, 0, G, G); shadowCan = c;
  }
  return shadowCan;
}
// 겨눈 줄 입구 빛 띠: 색마다 한 번만 그려 두고(세로 그라데이션, 위 짙음 → 아래 투명) 늘려 쓴다
const mouthCans = new Map();
function mouthSprite(color) {
  let c = mouthCans.get(color);
  if (!c) {
    let g; [c, g] = off(4, 32);
    const lg = g.createLinearGradient(0, 0, 0, 32);
    lg.addColorStop(0, light(color, 0.5, 1)); lg.addColorStop(1, light(color, 0.5, 0));
    g.fillStyle = lg; g.fillRect(0, 0, 4, 32); mouthCans.set(color, c);
  }
  return c;
}

// ---------- 마스코트 「졸졸」(2026-12-08, 코드로 그림) ----------
// 12-08 판정 반영: sad 는 아래 눈꺼풀에 고인 파란 눈물, worried 눈썹은 바깥쪽이 내려가게(화난 얼굴로 안 읽히게).
// 1.5~2등신 통통한 모래빛 조약돌 몸. 바뀌지 않는 상징: 머리 위 파란 물방울. 나무 바탕에 묻히지 않게 외곽선은 짙은 밤색. 표정: hello(인사) idle(기다림) happy(합침 잘함) oops(실수) worried(위험) record(기록 경신) sad(끝)
function drawPuggle(g, s, mood, t, o = {}) {
  const look = o.look || 0; const bounce = o.bounce || 0; const sproutK = o.sprout ?? 1;
  const breath = Math.sin(t * 2.3) * 0.025;
  let hop = 0; let jx = 0; let tilt = 0;
  if (mood === 'hello') { hop = Math.abs(Math.sin(t * 3.2)) * s * 0.07; tilt = Math.sin(t * 3.2) * 0.06; }
  if (mood === 'happy') hop = Math.abs(Math.sin(t * 7.5)) * s * 0.13;
  if (mood === 'record') { hop = Math.abs(Math.sin(t * 9)) * s * 0.16; tilt = Math.sin(t * 9) * 0.07; }
  if (mood === 'worried') { jx = Math.sin(t * 31) * s * 0.012; tilt = Math.sin(t * 2.1) * 0.05; }
  if (mood === 'oops') { jx = Math.sin(t * 40) * s * 0.02; tilt = 0.1; }
  if (mood === 'sad') tilt = -0.08;
  hop += (o.hop || 0) * s;
  const rx = s * 0.42 * (1 + breath); const ry = s * 0.36 * (1 - breath); const cy = s * 0.08;
  const INKC = '#2b1810'; const LINE = 'rgba(58,30,18,.95)';
  g.fillStyle = `rgba(30,12,6,${0.28 - Math.min(0.15, hop / s)})`;
  g.beginPath(); g.ellipse(0, cy + ry + s * 0.04, Math.max(1, rx * (0.85 - hop / s)), s * 0.05, 0, 0, TAU); g.fill();
  g.save(); g.translate(jx, -hop); g.rotate(tilt + look * 0.04);
  g.scale(1 - bounce * 0.8, 1 + bounce * 1.5);
  const up = mood === 'happy' || mood === 'record'; const sad = mood === 'sad';
  const stroke = (w) => { g.strokeStyle = LINE; g.lineWidth = Math.max(1, s * w); };
  // 발 둘(뭉툭)
  for (const d of [-1, 1]) { g.fillStyle = '#d9a36a'; stroke(0.024); g.beginPath(); g.ellipse(d * rx * 0.42, cy + ry * 0.98, s * 0.09, s * 0.055, 0, 0, TAU); g.fill(); g.stroke(); }
  // 팔 둘(뭉툭, 기쁠 땐 위로)
  const arm = (d, ang) => { g.save(); g.translate(d * rx * 0.94, cy + ry * 0.05); g.rotate(ang); g.fillStyle = '#e6b87c'; stroke(0.024); g.beginPath(); g.ellipse(0, s * 0.07, s * 0.055, s * 0.095, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); };
  arm(-1, up ? 2.5 + Math.sin(t * 9) * 0.15 : -0.35 + (sad ? 0.25 : 0));
  if (mood === 'hello') arm(1, -2.3 + Math.sin(t * 9) * 0.45); else arm(1, up ? -2.5 - Math.sin(t * 9) * 0.15 : 0.35 - (sad ? 0.25 : 0));
  // 몸
  const bg = g.createRadialGradient(-rx * 0.35, cy - ry * 0.5, rx * 0.1, 0, cy + ry * 0.1, rx * 1.2);
  bg.addColorStop(0, '#fbebcc'); bg.addColorStop(0.5, '#f0cf9c'); bg.addColorStop(1, '#cf9a62');
  g.fillStyle = bg; g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.clip();
  g.fillStyle = 'rgba(110,60,30,.14)'; g.beginPath(); g.ellipse(rx * 0.1, cy + ry * 0.78, rx * 1.2, ry * 0.6, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(110,60,30,.18)'; for (const [px, py, pr] of [[0.5, 0.35, 0.03], [0.62, 0.15, 0.02], [-0.55, 0.5, 0.025]]) { g.beginPath(); g.arc(rx * px, cy + ry * py, s * pr, 0, TAU); g.fill(); } // 조약돌 점무늬
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-rx * 0.28, cy - ry * 0.62, rx * 0.34, ry * 0.14, -0.3, 0, TAU); g.fill();
  stroke(0.03); g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.stroke();
  // 상징: 머리 위 파란 물방울(언제나 같은 모양, 슬플 땐 한쪽으로 처짐)
  const dl = s * 0.17 * sproutK; const dsw = Math.sin(t * 2) * 0.06 + bounce * 0.5 + (sad ? 0.5 : 0);
  g.save(); g.translate(0, cy - ry * 0.96); g.rotate(dsw);
  g.beginPath(); g.moveTo(0, -dl); g.bezierCurveTo(dl * 0.62, -dl * 0.25, dl * 0.5, dl * 0.2, 0, dl * 0.22); g.bezierCurveTo(-dl * 0.5, dl * 0.2, -dl * 0.62, -dl * 0.25, 0, -dl); g.closePath();
  const dg = g.createLinearGradient(0, -dl, 0, dl * 0.22); dg.addColorStop(0, '#7fe0ee'); dg.addColorStop(1, '#2a9fc0');
  g.fillStyle = dg; g.fill(); g.strokeStyle = 'rgba(14,66,92,.9)'; g.lineWidth = Math.max(1, s * 0.022); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-dl * 0.18, -dl * 0.2, dl * 0.07, dl * 0.16, 0.3, 0, TAU); g.fill();
  g.restore();
  // 얼굴
  const ex = s * 0.13; const ey = cy - s * 0.02; const lx = look * s * 0.04;
  const blink = (t % 3.4) < 0.12 ? 0.15 : 1;
  g.fillStyle = 'rgba(240,120,110,.5)';
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * s * 0.25, cy + s * 0.07, s * 0.065, s * 0.04, 0, 0, TAU); g.fill(); }
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineWidth = Math.max(1.5, s * 0.035); g.lineCap = 'round'; g.lineJoin = 'round';
  if (mood === 'happy') {
    for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex + lx, ey + s * 0.02, s * 0.045, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  } else if (mood === 'record') {
    g.fillStyle = '#e8a000'; for (const d of [-1, 1]) star5(g, d * ex + lx, ey, s * 0.07); g.fillStyle = INKC;
  } else if (mood === 'oops') {
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex + lx - d * s * 0.045, ey - s * 0.04); g.lineTo(d * ex + lx + d * s * 0.03, ey); g.lineTo(d * ex + lx - d * s * 0.045, ey + s * 0.04); g.stroke(); }
  } else {
    for (const d of [-1, 1]) {
      g.beginPath(); g.ellipse(d * ex + lx, ey + (sad ? s * 0.02 : 0), s * 0.042, s * 0.05 * blink, 0, 0, TAU); g.fill();
      if (blink > 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + lx - s * 0.012, ey - s * 0.018, s * 0.013, 0, TAU); g.fill(); g.fillStyle = INKC; }
    }
    if (sad || mood === 'worried') {
      g.lineWidth = Math.max(1.2, s * 0.025);
      // 눈썹: 안쪽이 올라가고 바깥쪽이 내려간다(여덟 팔 자). 걱정은 더 높이 들린다
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex - d * s * 0.05 + lx, ey - s * (sad ? 0.095 : 0.135)); g.lineTo(d * ex + d * s * 0.06 + lx, ey - s * (sad ? 0.05 : 0.085)); g.stroke(); }
      g.lineWidth = Math.max(1.5, s * 0.035);
    }
    if (sad) { // 아래 눈꺼풀에 고인 파란 눈물(두 눈 같게), 천천히 차오른다
      const k = 0.85 + 0.15 * Math.sin(t * 2.2);
      for (const d of [-1, 1]) {
        const tx = d * ex + lx; const ty = ey + s * 0.082;
        g.beginPath(); g.moveTo(tx - s * 0.052, ty - s * 0.012);
        g.quadraticCurveTo(tx, ty - s * 0.034, tx + s * 0.052, ty - s * 0.012);
        g.quadraticCurveTo(tx + s * 0.03, ty + s * 0.05 * k, tx, ty + s * 0.052 * k);
        g.quadraticCurveTo(tx - s * 0.03, ty + s * 0.05 * k, tx - s * 0.052, ty - s * 0.012); g.closePath();
        g.fillStyle = '#4db8f0'; g.fill(); g.strokeStyle = 'rgba(14,66,92,.85)'; g.lineWidth = Math.max(0.8, s * 0.012); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(tx - s * 0.018, ty + s * 0.006, s * 0.012, s * 0.008, 0, 0, TAU); g.fill();
      }
      g.fillStyle = INKC; g.strokeStyle = INKC; g.lineWidth = Math.max(1.5, s * 0.035);
    }
  }
  const my = cy + s * 0.1;
  if (mood === 'happy' || mood === 'record') {
    g.beginPath(); g.moveTo(-s * 0.07, my - s * 0.01); g.quadraticCurveTo(0, my + s * 0.13, s * 0.07, my - s * 0.01); g.closePath(); g.fill();
    g.fillStyle = '#f0788c'; g.beginPath(); g.ellipse(0, my + s * 0.05, s * 0.032, s * 0.02, 0, 0, TAU); g.fill();
  } else if (sad) {
    g.beginPath(); g.arc(0, my + s * 0.06, s * 0.05, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
  } else if (mood === 'oops') {
    g.beginPath(); g.ellipse(0, my + s * 0.02, s * 0.035, s * 0.03, 0, 0, TAU); g.fill();
  } else if (mood === 'worried') {
    g.beginPath(); g.moveTo(-s * 0.05, my + s * 0.01);
    g.quadraticCurveTo(-s * 0.025, my - s * 0.02, 0, my + s * 0.01); g.quadraticCurveTo(s * 0.025, my + s * 0.04, s * 0.05, my + s * 0.01); g.stroke();
  } else {
    g.beginPath(); g.arc(0, my - s * 0.02, s * 0.05, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  }
  if (mood === 'worried' || mood === 'oops') { // 식은땀
    const dy = ((t * 0.8) % 1) * s * 0.08; g.fillStyle = 'rgba(120,200,240,.95)';
    g.beginPath(); g.moveTo(rx * 0.78, cy - ry * 0.55 + dy); g.quadraticCurveTo(rx * 0.9, cy - ry * 0.25 + dy, rx * 0.78, cy - ry * 0.2 + dy); g.quadraticCurveTo(rx * 0.66, cy - ry * 0.25 + dy, rx * 0.78, cy - ry * 0.55 + dy); g.fill();
  }
  if (mood === 'record') { // 반짝 둘
    g.fillStyle = '#ffd24a'; const k = 0.5 + 0.5 * Math.sin(t * 8);
    star(g, -rx * 0.95, cy - ry * 0.9, s * (0.04 + k * 0.03)); star(g, rx * 0.95, cy - ry * 1.0, s * (0.07 - k * 0.03));
  }
  g.restore();
}

// ---------- 규칙(그대로) ----------
function maxOnBoard() { let m = 2; grid.forEach((c) => c.forEach((v) => { if (v > m) m = v; })); return m; }
function nextValue() {
  pieces += 1;
  if (pieces > 6 && !(queue && queue.some((q) => q < 0))) { // 특수 돌: 별돌 약 5%, 펑돌 약 3.5%(판에 16 이상이 있을 때만). 큐에는 한 번에 하나만
    const q = rnd();
    if (q < 0.05) return SP_WILD;
    if (q < 0.085 && maxOnBoard() >= 16) return SP_BOMB;
  }
  const top = Math.max(1, Math.min(6, Math.log2(maxOnBoard()) - 2));
  const r = rnd();
  const p = Math.floor(Math.pow(r, 1.8) * top) + 1; // 낮은 수가 더 자주
  return 2 ** p;
}

function reset() {
  grid = Array.from({ length: COLS }, () => Array(ROWS).fill(0)); // grid[c][r], r=0 이 바닥
  ent = Array.from({ length: COLS }, () => Array(ROWS).fill(null));
  pieces = 0; queue = []; seedS = todaySeed(); toastQ = []; recFx = 0; oopsFx = 0;
  queue = [nextValue(), nextValue(), nextValue()]; score = 0; undoLeft = 1; snap = null; undoFx = 0; codexPop = null; busy = false; alive = true; combo = 0;
  parts = []; rings = []; floats = []; pulls = []; timers = []; flares = []; waits = []; badge = null; overT = 0; demoOn = false; demo = null; setStat(false);
  holder.p = 0; holder.v = 0; nextPop.p = 0; nextPop.v = 0; nextSlide = 0;
  mascot.happy = 0.6;
}

const wait = (ms) => new Promise((r) => { waits.push({ t: ms / 1000, r }); });
function lowest(c) { return grid[c].indexOf(0); }
const mkEnt = (v, x, y, c, r) => ({ v, shown: v, x, y, c, r, tw: null, sq: { p: 0, v: 0 }, ps: { p: 0, v: 0 }, fl: 0 });

const seedToday = todaySeed;
// 별돌: 놓이는 순간 이웃 중 가장 큰 숫자가 된다(이웃이 없으면 2). 이웃과 곧바로 합쳐진다
function wildAt(c, r) {
  let best = 0;
  NB.forEach(([dc, dr]) => { const x = c + dc; const y = r + dr; if (x >= 0 && x < COLS && y >= 0 && y < ROWS && grid[x][y] > best) best = grid[x][y]; });
  const nv = best || 2; grid[c][r] = nv;
  const e = ent[c][r]; if (e) { e.v = nv; e.shown = nv; e.ps.p = 0.3; e.ps.v = 0; }
  const [x, y] = cellXY(c, r); burst(x, y, '#ffe08a', 12, 0.9, 'star'); sound.beep(980, 0.08, 'sine', 0.06);
  if (best) unlock('wild');
}
// 펑돌: 놓이는 순간 둘레 네 칸과 자신을 날린다(1개당 10점). 위 돌은 내려앉고 이어서 합친다
async function bombAt(c, r) {
  const hit = [[c, r]];
  NB.forEach(([dc, dr]) => { const x = c + dc; const y = r + dr; if (x >= 0 && x < COLS && y >= 0 && y < ROWS && grid[x][y] > 0) hit.push([x, y]); });
  hit.forEach(([x, y]) => { const [px, py] = cellXY(x, y); burst(px, py, '#ff9a4d', 14, 1.2); rings.push({ x: px, y: py, r0: geo.cell * 0.2, r1: geo.cell * 1.2, t: 0, dur: 0.4, color: '#ffb347' }); grid[x][y] = 0; ent[x][y] = null; });
  score += (hit.length - 1) * 10; ui.setScore(score); unlock('bomb');
  if (!RM) shakeA = Math.max(shakeA, 10);
  sound.beep(120, 0.18, 'sawtooth', 0.1); buzz(40);
  await wait(160); settle(); await wait(200);
}
async function dropAt(c) {
  if (!alive || busy) return;
  aim = c;
  const r = lowest(c);
  if (r < 0) {
    if (!RM) shakeA = Math.max(shakeA, 7);
    oopsFx = 1.2; colWarn[c] = 1; buzz(30); sound.beep(140, 0.08, 'square', 0.06); return;
  }
  busy = true;
  snap = { g: grid.map((cc) => cc.slice()), q: queue.slice(), s: score, sd: seedS, pc: pieces };
  const v = queue.shift(); queue.push(nextValue());
  const e = mkEnt(v, aimX, ROWS + 0.16, c, r);
  const dur = 0.1 + Math.sqrt(e.y - r) * 0.07;
  e.tw = { x0: aimX, y0: e.y, x1: c, y1: r, t: 0, dur, kind: 'drop' };
  grid[c][r] = v; ent[c][r] = e;
  aimX = c; holder.p = 0; holder.v = 0; nextPop.p = 0; nextPop.v = 0; nextSlide = RM ? 0 : 1;
  sound.beep(300, 0.05, 'sine', 0.08);
  await wait(dur * 1000 + 20);
  combo = 0; ui.fever(false);
  if (v < 0 && !seen[v]) { seen[v] = 1; sv('seen', seen); toast(v === SP_WILD ? 'wildTip' : 'bombTip', {}, v); }
  if (v === SP_WILD) wildAt(c, r); else if (v === SP_BOMB) await bombAt(c, r);
  await resolve(c, r);
  busy = false;
  if (grid.every((cc) => cc[ROWS - 1] !== 0)) {
    alive = false; sound.beep(150, 0.35, 'sawtooth', 0.1); buzz(70); ui.feel('fail', { sound: false });
    if (!RM) shakeA = 9;
    if (mode === 1) { const dd = ld('daily', null); if (!dd || dd.d !== seedToday() || score > dd.s) sv('daily', { d: seedToday(), s: score }); if (score > 0) unlock('daily'); }
    timers.push({ t: 0.5, fn: () => { setStat(); ui.over(score); } });
  }
}

const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function settle() {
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
  return moved;
}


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
    if (combo >= 4) unlock('c4'); if (combo >= 7) unlock('c7'); unlock('first');
    if (mode === 2) checkStage(nv);
    if (tgt) { tgt.v = nv; tgt.sq.p = -0.18; const k = combo; timers.push({ t: 0.13, fn: () => mergeFx(tgt, k) }); }
    sound.beep(360 + Math.min(combo, 10) * 70, 0.09, 'triangle'); buzz(10);
    await wait(150);
    // 떨어뜨리기
    const moved = settle();
    const cr = grid[c].indexOf(nv) >= 0 ? [c, grid[c].lastIndexOf(nv)] : null;
    focus = (cr ? [cr] : []).concat(moved);
    await wait(60);
  }
}

function checkStage(nv) {
  let t = stageTarget();
  while (t && nv >= t) {
    const done = t; stage += 1; sv('stage', stage); undoLeft = Math.min(3, undoLeft + 1);
    t = stageTarget();
    toast('stageUp', { n: label(done) });
    if (t) toast('stageNext', { n: label(t) }); else toast('stageAll');
    ui.feel('clear', { sound: false }); sound.beep(660, 0.1, 'triangle', 0.08);
  }
}
function noteRecord(nv) {
  for (const a of [64, 256, 1024, 2048]) if (nv >= a) unlock(String(a));
  THEME_NEED.forEach((need, i) => { if (i > 0 && nv >= need && recMax < need) toast('themeNew', { name: `th${i}` }); });
  if (nv <= recMax) return;
  recMax = nv;
  try { localStorage.setItem(MAXKEY, JSON.stringify(nv)); } catch { /* 저장 못 해도 게임은 돈다 */ }
  if (nv >= 16) {
    toast('newNum', { n: label(nv) }, nv); recFx = 1.6;
    timers.push({ t: 0.2, fn: () => { ui.feel('big', { sound: false }); sound.beep(880, 0.14, 'triangle', 0.08); setTimeout(() => sound.beep(1175, 0.18, 'sine', 0.07), 90); } });
  }
}

function undo() {
  if (!alive || busy || !snap || undoLeft <= 0) return;
  undoLeft -= 1;
  grid = snap.g.map((cc) => cc.slice()); queue = snap.q.slice(); score = snap.s; seedS = snap.sd; pieces = snap.pc; snap = null; combo = 0;
  ent = grid.map((col2, c) => col2.map((v, r) => (v ? mkEnt(v, c, r, c, r) : null)));
  ent.forEach((col2) => col2.forEach((e) => { if (e) e.ps.p = -0.22; }));
  pulls = []; floats = []; badge = null;
  ui.setScore(score); ui.fever(false);
  holder.p = 0; holder.v = 0; nextPop.p = 0.3; nextPop.v = 0; nextSlide = 0; undoFx = 1;
  ui.feel('tap', { sound: false }); sound.beep(520, 0.06, 'sine', 0.07); setTimeout(() => sound.beep(390, 0.08, 'sine', 0.06), 60);
}

// ---------- 효과 ----------
const cellXY = (c, r) => [geo.x0 + (c + 0.5) * geo.cell, geo.y0 + (ROWS - r - 0.5) * geo.cell];
function burst(x, y, color, n, speed = 1, kind = 'dot') {
  const cnt = RM ? Math.ceil(n * 0.3) : n;
  for (let i = 0; i < cnt && parts.length < 200; i += 1) {
    const a = Math.random() * TAU; const sp = (60 + Math.random() * 220) * speed;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 380, life: 1, dec: 1.4 + Math.random() * 1.2, size: 2 + Math.random() * 3.5, color, kind: Math.random() < 0.25 ? 'star' : kind });
  }
}
// 합침 순간의 빛: 별빛 한 번(모양 하나), 크게 이어 합치거나 금색이면 광선·반짝 가루를 더한다(그림이 있을 때만)
function addFlare(x, y, k, gold) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: RM ? 0.3 : 0.5, s: geo.cell * (1.5 + Math.min(k, 6) * 0.22), big: k >= 3 || gold, gold });
}
function mergeFx(e, k) {
  e.shown = e.v; e.ps.p = 0.32 + Math.min(k, 6) * 0.05; e.ps.v = 0; e.fl = 1;
  const [x, y] = cellXY(e.c, e.r); const color = col(e.v);
  rings.push({ x, y, r0: geo.cell * 0.3, r1: geo.cell * (1.05 + Math.min(k, 6) * 0.22), t: 0, dur: 0.42 + k * 0.03, color });
  if (k >= 3) rings.push({ x, y, r0: geo.cell * 0.2, r1: geo.cell * (1.7 + k * 0.2), t: -0.15, dur: 0.6, color: '#ffffff' });
  addFlare(x, y, k, isGold(e.v));
  burst(x, y, color, 12 + Math.min(k, 8) * 4, 1 + k * 0.08);
  if (isGold(e.v)) burst(x, y, GOLD, 30, 1.6, 'star');
  if (!RM) shakeA = Math.max(shakeA, Math.min(12, 1.5 + k * 1.8));
  // 번쩍임은 껍데기 ui.flash 로만(모든 게임 합쳐 1초 3번, 줄인 움직임이면 절반 세기)
  if (k >= 4 && ui.flash) ui.flash(`rgba(255,240,255,${Math.min(0.3, 0.1 + k * 0.03)})`, 180);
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
          for (let i = 0; i < (RM ? 1 : 5) && parts.length < 200; i += 1) parts.push({ x: x + (Math.random() - 0.5) * geo.cell * 0.6, y: y + geo.cell * 0.36, vx: (Math.random() - 0.5) * 120, vy: -20 - Math.random() * 50, g: 120, life: 0.7, dec: 2.2, size: 1.5 + Math.random() * 2, color: 'rgba(255,226,190,.8)', kind: 'dot' });
          sound.beep(200 + Math.random() * 30, 0.04, 'sine', 0.05);
          // 쟁반 바닥에 납작한 물결 한 겹(툭 놓인 느낌)
          rings.push({ x, y: y + geo.cell * 0.34, r0: geo.cell * 0.22, r1: geo.cell * (0.48 + Math.min(d, 6) * 0.025), t: 0, dur: 0.32, color: light(col(e.v), 0.45), flat: true });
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
  // 떨어지는 동안 빨라질수록 세로로 살짝 늘어난다(줄인 움직임이면 없음)
  const fall = e.tw && e.tw.kind === 'drop' && !RM ? clamp01(e.tw.t) * Math.min(1, Math.abs(e.tw.y0 - e.tw.y1) / 3) * 0.1 : 0;
  const sx = (1 + sq * 0.24 + ps - fall * 0.5) * shrink; const sy = (1 - sq * 0.24 + ps + fall) * shrink;
  if (e.tw && e.tw.kind === 'pull' && !RM) { // 끌려가는 돌 뒤로 잔상 두 겹
    const w = e.tw;
    for (const [lag, al] of [[0.36, 0.16], [0.18, 0.3]]) {
      const k = clamp01(w.t - lag); if (k <= 0) continue; const q = k * k * k;
      const gx = geo.x0 + (w.x0 + (w.x1 - w.x0) * q + 0.5) * geo.cell; const gy = geo.y0 + (ROWS - (w.y0 + (w.y1 - w.y0) * q) - 0.5) * geo.cell;
      pebble(gx, gy, e.shown, sx * 0.92, sy * 0.92, alpha * al, true, false);
    }
  }
  pebble(x, y, e.shown, sx, sy, alpha);
  if (e.fl > 0) {
    const cy = y + (1 - sy) * geo.cell * 0.4;
    // 합쳐진 돌 둘레로 번지는 색 빛(미리 그린 빛 방울)
    const R = geo.cell * (0.75 + (1 - e.fl) * 0.35) * sx;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e.fl * 0.7;
    ctx.drawImage(glowSprite(col(e.shown)), x - R, cy - R, R * 2, R * 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = e.fl * e.fl * 0.6; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(x, cy, geo.cell * 0.44 * sx, geo.cell * 0.41 * sy, 0, 0, TAU); ctx.fill();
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
  if (waits.length) { const done = []; waits.forEach((w) => { w.t -= dt; if (w.t <= 0) done.push(w); }); if (done.length) { waits = waits.filter((w) => w.t > 0); done.forEach((w) => w.r()); } }
  const out = isOut();
  rowA = follow(rowA, out ? 0 : 1, 8, dt);
  { // 통이 놓일 자리: 게임 중 그대로, 시작·끝 화면은 아래 판 위 빈 자리에 줄여 넣는다
    let k = 1; let y = 0;
    if (out && geo) {
      const top = geo.holdY - geo.cell * 0.55; const bot = geo.y0 + geo.bh + RIM + 10; const room = freeBottom() - 14 - 16;
      k = Math.min(1, room / (bot - top)); y = 16 + (room - (bot - top) * k) / 2 - top * k;
    }
    view.k = follow(view.k, k, 6, dt); view.y = follow(view.y, y, 6, dt);
  }
  if (statLang && statLang !== ui.lang && !alive) setStat();
  if (demoOn) demoStep(dt);
  timers.forEach((tm) => { tm.t -= dt; if (tm.t <= 0 && !tm.done) { tm.done = true; tm.fn(); } });
  timers = timers.filter((tm) => !tm.done);
  aimX = follow(aimX, aim, 22, dt);
  spring(holder, 300, 14, dt, 1); spring(nextPop, 300, 14, dt, 1); nextSlide = follow(nextSlide, 0, 13, dt);
  if (nextSlide > 0.45) { nextPop.p = 0; nextPop.v = 0; } // 앞 돌이 비켜난 뒤에 새 돌이 톡
  if (grid) for (let c = 0; c < COLS; c += 1) for (let r = 0; r < ROWS; r += 1) if (ent[c][r]) updateEnt(ent[c][r], dt);
  pulls.forEach((e) => updateEnt(e, dt)); pulls = pulls.filter((e) => !e.dead);
  parts.forEach((p) => { p.vy += p.g * dt; p.vx *= Math.exp(-1.5 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.dec * dt; });
  parts = parts.filter((p) => p.life > 0);
  rings.forEach((r) => { r.t += dt / r.dur; }); rings = rings.filter((r) => r.t < 1);
  flares.forEach((f) => { f.t += dt / f.dur; }); flares = flares.filter((f) => f.t < 1);
  floats.forEach((f) => { f.t += dt / 0.8; }); floats = floats.filter((f) => f.t < 1);
  if (badge) { badge.t += dt; spring(badge.s, 260, 11, dt, 1); if (badge.t > 1.1) badge = null; }
  shakeA *= Math.exp(-9 * dt); if (shakeA < 0.05) shakeA = 0;
  for (let c = 0; c < COLS; c += 1) colWarn[c] = Math.max(0, colWarn[c] - dt * 2.5);
  mascot.happy = Math.max(0, mascot.happy - dt);
  undoFx = Math.max(0, undoFx - dt * 2.2);
  if (!codexPop && toastQ.length && alive) codexPop = toastQ.shift();
  if (codexPop) { codexPop.t += dt; spring(codexPop.s, 260, 12, dt, 1); if (codexPop.t > 2) codexPop = null; }
  recFx = Math.max(0, recFx - dt); oopsFx = Math.max(0, oopsFx - dt);
  spring(mascot.sprout, 200, 7, dt); spring(mascot.hop, 220, 10, dt);
  mascot.worried = follow(mascot.worried, alive && danger() ? 1 : 0, 4, dt);
  mascot.look = follow(mascot.look, (aimX - 2) / 2, 6, dt);
  if (grid && !alive && !demoOn) overT += dt;
}

function draw(now) {
  const { cell, x0, y0, bw, bh, holdY } = geo;
  const live = alive || demoOn;
  ctx.drawImage(bgCan, 0, 0, W, H);
  drawLayer(layerB, Math.sin(now * 0.07) * 30, -now * 7);
  drawLayer(layerA, Math.sin(now * 0.11) * 14, -now * 15);
  const sx = shakeA ? Math.sin(now * 61) * shakeA : 0; const sy = shakeA ? Math.cos(now * 47) * shakeA * 0.5 : 0;
  const vt = Math.abs(view.k - 1) > 0.002 || Math.abs(view.y) > 0.3;
  ctx.save();
  if (vt) { ctx.translate(W / 2, view.y); ctx.scale(view.k, view.k); ctx.translate(-W / 2, 0); }
  ctx.save(); ctx.translate(sx, sy);
  blit(trayCan, x0 - 50, y0 - 50, bw + 100, bh + 110);
  // 위험할 때 테두리가 산호빛으로 숨쉰다
  const wr = mascot.worried;
  if (wr > 0.02) {
    ctx.globalAlpha = wr * (0.35 + 0.25 * Math.sin(now * 6));
    ctx.strokeStyle = '#ff8f8f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x0 - RIM - 1.5, y0 - RIM - 1.5, bw + (RIM + 1.5) * 2, bh + (RIM + 1.5) * 2, R_IN + RIM - 2); ctx.stroke();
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
    if (live) {
      const endY = lr >= 0 ? y0 + (ROWS - lr - 0.5) * cell : y0 + cell * 0.4;
      const bc = lr >= 0 ? col(hv) : '#ff8f8f';
      const bgd = ctx.createLinearGradient(0, holdY, 0, endY);
      bgd.addColorStop(0, light(bc, 0.2, busy ? 0.08 : 0.22)); bgd.addColorStop(1, light(bc, 0.2, 0.02));
      ctx.fillStyle = bgd;
      for (const wq of [0.74, 0.52, 0.3]) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.roundRect(ax - cell * wq / 2, holdY, cell * wq, Math.max(0, endY - holdY), cell * wq / 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (lr >= 0 && !busy) {
        const gy = y0 + (ROWS - lr - 0.5) * cell;
        // 놓일 자리(2026-12-07): 점선 대신 들고 있는 돌의 흐린 그림자(숫자 없는 판) + 그 색의 얇은 실선 고리. 숨쉬듯 옅어졌다 짙어진다(줄인 움직임이면 고정)
        const br = RM ? 0.5 : 0.5 + 0.5 * Math.sin(now * 4);
        pebble(ax, gy, hv, 0.94, 0.94, 0.16 + 0.08 * br, false, false);
        ctx.save(); ctx.globalAlpha = 0.4 + 0.2 * br;
        ctx.strokeStyle = light(col(hv), 0.35); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(ax, gy, cell * 0.43, cell * 0.4, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }
    for (let c = 0; c < COLS; c += 1) for (let r = 0; r < ROWS; r += 1) if (ent[c][r]) drawEnt(ent[c][r]);
    // 판에서 가장 큰 돌: 몇 초마다 윗면을 반짝 빛이 스친다(줄인 움직임이면 없음)
    if (!RM && alive) {
      const ph = (now % 3.2) / 0.5;
      if (ph < 1) {
        const mx = maxOnBoard(); let best = null;
        for (let c = 0; c < COLS && !best; c += 1) for (let r = 0; r < ROWS; r += 1) { const e = ent[c][r]; if (e && !e.tw && e.shown === mx && mx >= 8) { best = e; break; } }
        if (best) {
          const bx = x0 + (best.x + 0.5) * cell; const by = y0 + (ROWS - best.y - 0.5) * cell;
          const a = Math.sin(ph * Math.PI);
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#ffffff';
          star(ctx, bx + cell * (0.24 - ph * 0.1), by - cell * 0.24, cell * (0.06 + a * 0.1));
          ctx.globalAlpha = a * 0.35; ctx.drawImage(glowSprite('#ffffff'), bx + cell * (0.24 - ph * 0.1) - cell * 0.22, by - cell * 0.46, cell * 0.44, cell * 0.44);
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        }
      }
    }
    // 끝나면 맨 윗줄부터 아래로 돌이 하나씩 색을 잃고 회색 돌로 굳는다(굳은 돌 그림을 덧입힘)
    if (!alive && !demoOn) {
      for (let r = 0; r < ROWS; r += 1) {
        const k = clamp01((overT - (ROWS - 1 - r) * 0.06) / 0.3) * 0.9;
        if (k <= 0) continue;
        for (let c = 0; c < COLS; c += 1) { const e = ent[c][r]; if (!e) continue; const [ex, ey] = cellXY(c, r); pebble(ex, ey, e.shown, 1, 1, k, true, true, true); }
      }
    }
    pulls.forEach((e) => drawEnt(e, 1 - clamp01(e.tw ? e.tw.t : 1) * 0.3));
    rings.forEach((r) => {
      if (r.t < 0) return; const k = easeOutCubic(r.t);
      const rad = r.r0 + (r.r1 - r.r0) * k;
      if (r.flat) { // 바닥 물결: 납작한 타원, 얇게
        ctx.globalAlpha = (1 - r.t) * 0.4; ctx.strokeStyle = r.color; ctx.lineWidth = Math.max(1, cell * 0.04 * (1 - r.t));
        ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * 0.3, 0, 0, TAU); ctx.stroke();
        return;
      }
      ctx.globalAlpha = (1 - r.t) * 0.85; ctx.strokeStyle = r.color; ctx.lineWidth = Math.max(1, cell * 0.12 * (1 - r.t));
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, TAU); ctx.stroke();
    });
    ctx.globalAlpha = 1;
    if (flares.length) {
      ctx.globalCompositeOperation = 'lighter';
      flares.forEach((f) => {
        const k = f.t; const e = easeOutCubic(k); const a = (1 - k) * (1 - k);
        const sz = f.s * (0.45 + e * 0.75);
        ctx.globalAlpha = Math.min(1, a * 1.15); ctx.drawImage(ART.fx_spark, f.x - sz / 2, f.y - sz / 2, sz, sz);
        if (f.big && ART.fx_rays) {
          const rs = f.s * (0.7 + e * 0.9); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(RM ? 0 : k * 1.1);
          ctx.globalAlpha = a * 0.7; ctx.drawImage(ART.fx_rays, -rs / 2, -rs / 2, rs, rs); ctx.restore();
        }
        if (f.gold && ART.fx_glitter) { const gs = f.s * (1.1 + e * 0.8); ctx.globalAlpha = a * 0.9; ctx.drawImage(ART.fx_glitter, f.x - gs / 2, f.y - gs / 2, gs, gs); }
      });
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    if (live) { // 들고 있는 돌
      const bob = Math.sin(now * 2.6) * 2;
      const hs = Math.max(0, holder.p);
      // 들고 있는 돌 뒤로 그 색 빛이 은은하게 숨쉰다(미리 그린 빛 방울)
      const gr = cell * (0.62 + (RM ? 0 : Math.sin(now * 2.6) * 0.04)) * hs;
      { // 들고 있는 돌이 통 윗테에 드리우는 작은 그늘(빛이 왼쪽 위라 오른쪽으로 살짝). 돌이 오르내리면 그늘도 옅어졌다 짙어진다
        const sw = cell * 0.36 * hs; const sy0 = y0 - RIM * 0.5 - 3;
        if (sw > 1) { ctx.globalAlpha = (busy ? 0.12 : 0.3) * (1 - bob * 0.08); ctx.drawImage(shadowSprite(), ax + cell * 0.05 - sw, sy0 - sw * 0.28, sw * 2, sw * 0.56); ctx.globalAlpha = 1; }
        // 겨눈 줄 입구: 윗테 안쪽 가장자리에 그 줄 폭만큼 따뜻한 빛 띠
        // (디자인-5: 매 프레임 그라데이션 금지 → 색마다 한 번 그린 띠 그림을 늘려 씀)
        ctx.globalAlpha = busy ? 0.05 : 0.16; ctx.drawImage(mouthSprite(col(hv)), ax - cell * 0.42, y0 - 3, cell * 0.84, cell * 0.19); ctx.globalAlpha = 1;
      }
      if (gr > 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = busy ? 0.12 : 0.28; ctx.drawImage(glowSprite(col(hv)), ax - gr, holdY + bob - gr, gr * 2, gr * 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      pebble(ax, holdY + bob, hv, hs, hs);
    }
  }
  ctx.restore();
  // 파티클(빛나게)
  ctx.globalCompositeOperation = 'lighter';
  parts.forEach((p) => {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life)); ctx.fillStyle = p.color;
    if (p.kind === 'star') { if (ART.fx_spark) { const R = p.size * 3.4; ctx.drawImage(ART.fx_spark, p.x - R, p.y - R, R * 2, R * 2); } else star(ctx, p.x, p.y, p.size * 1.8); }
    else { const R = p.size * (0.5 + p.life * 0.5) * 2.6; ctx.drawImage(glowSprite(p.color), p.x - R, p.y - R, R * 2, R * 2); }
  });
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  floats.forEach((f) => {
    const k = easeOutCubic(f.t); const y = f.y - k * cell * 0.8;
    ctx.globalAlpha = f.t < 0.7 ? 1 : (1 - f.t) / 0.3;
    ctx.font = `900 ${cell * 0.3 * (1 + (1 - Math.min(1, f.t * 5)) * 0.4)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(48,22,10,.8)'; ctx.strokeText(f.txt, f.x, y);
    ctx.fillStyle = light(f.color, 0.35); ctx.fillText(f.txt, f.x, y);
  });
  ctx.globalAlpha = 1;
  if (badge) drawBadge(badge, cell);
  ctx.restore(); // 통 자리 맞춤 끝
  if (grid && rowA > 0.02) drawTopRow(now);
  if (codexPop) drawCodexPop(codexPop);
  if (grid && !alive && !demoOn) { ctx.fillStyle = `rgba(28,14,6,${Math.min(0.35, overT * 0.6)})`; ctx.fillRect(0, 0, W, H); }
}

// ---------- 위 정보 줄(높이 40, 위 8px, 좌우 14px, 칩 둥글기 8) ----------
// 왼쪽: 뽀글 · 도감(만든 가장 큰 숫자)   오른쪽: 되돌리기(남은 수) · 다음 돌 둘
let undoHit = null;
function chip(x, y, w, h = ROW_H) {
  ctx.fillStyle = C_CHIP; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = C_LINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 7.5); ctx.stroke();
}
function undoIcon(cx, cy, r, color) {
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, r * 0.26); ctx.lineCap = 'round';
  const a0 = Math.PI * 1.15;
  ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + Math.PI * 1.6); ctx.stroke();
  const px = cx + Math.cos(a0) * r; const py = cy + Math.sin(a0) * r; const dx = Math.sin(a0); const dy = -Math.cos(a0);
  ctx.beginPath(); ctx.moveTo(px + dx * r * 0.7, py + dy * r * 0.7); ctx.lineTo(px - dy * r * 0.56, py + dx * r * 0.56); ctx.lineTo(px + dy * r * 0.56, py - dx * r * 0.56); ctx.closePath(); ctx.fill();
}
function drawTopRow(now) {
  const { cell } = geo; const y = ROW_T; const cy = y + ROW_H / 2;
  const pk = (d) => d / (cell * 0.88); // 지름 d(px)인 조약돌의 배율
  ctx.save(); ctx.globalAlpha = rowA;
  ctx.font = `800 13px ${FONT}`; ctx.textBaseline = 'middle';
  // 다음 돌(오른쪽 끝): 「다음」 + 다음 돌(30px) + 그다음 돌(22px, 옅게)
  const nl = ui.t('next'); const nlw = ctx.measureText(nl).width;
  const nw = 12 + nlw + 8 + 30 + 6 + 22 + 10; const nx0 = W - PAD - nw;
  chip(nx0, y, nw);
  ctx.fillStyle = C_INK2; ctx.textAlign = 'left'; ctx.fillText(nl, nx0 + 12, cy + 0.5);
  const n1x = nx0 + 12 + nlw + 8 + 15; const n2x = n1x + 15 + 6 + 11;
  if (queue) {
    const ns = clamp01(nextSlide);
    const k1 = pk(30) + (pk(22) - pk(30)) * ns;
    pebble(n1x + (n2x - n1x) * ns, cy - Math.sin(ns * Math.PI) * 6, queue[1], k1, k1, 1 - 0.4 * ns, false);
    if (queue[2]) { const k2 = Math.max(0, nextPop.p) * pk(22); pebble(n2x, cy, queue[2], k2, k2, 0.6, false); }
  }
  // 되돌리기: 아이콘 + 남은 수(판마다 1번). 누르는 자리는 위아래로 늘려 48px
  const can = alive && !busy && snap && undoLeft > 0; const has = undoLeft > 0;
  const uw = 56; const ux0 = nx0 - 8 - uw;
  const pop = 1 + Math.sin(undoFx * Math.PI) * 0.12;
  ctx.save(); ctx.translate(ux0 + uw / 2, cy); ctx.scale(pop, pop); ctx.translate(-(ux0 + uw / 2), -cy);
  chip(ux0, y, uw);
  if (can) { ctx.fillStyle = 'rgba(255,180,162,.14)'; ctx.beginPath(); ctx.roundRect(ux0, y, uw, ROW_H, 8); ctx.fill(); }
  undoIcon(ux0 + 20, cy, 7.5, can ? '#963E50' : has ? C_INK2 : C_INK3);
  ctx.font = `900 15px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = can ? '#fff' : C_INK3;
  ctx.fillText(String(undoLeft), ux0 + 41, cy + 0.5);
  ctx.restore();
  undoHit = { x: ux0 - 4, y: y - 4, w: uw + 8, h: ROW_H + 8 };
  // 뽀글(왼쪽 끝)
  const ms = 44;
  const mood = !alive ? 'sad' : recFx > 0 ? 'record' : oopsFx > 0 ? 'oops' : mascot.happy > 0 ? 'happy' : mascot.worried > 0.5 ? 'worried' : 'idle';
  ctx.save(); ctx.translate(PAD + ms / 2, cy + 1);
  drawPuggle(ctx, ms, mood, now, { sprout: 1 + mascotGrow() + mascot.sprout.p * 0.04, bounce: mascot.sprout.p * 0.03, look: mascot.look, hop: Math.max(0, mascot.hop.p) * 0.05 });
  ctx.restore();
  mascotHit = { x: PAD - 4, y: y - 4, w: ms + 8, h: ROW_H + 8 };
  // 모드 칩: 모드 이름 + (목표 모드면 다음 목표 돌, 아니면 만든 가장 큰 숫자 돌). 판 시작 전(0점)에 누르면 모드가 바뀐다
  {
    ctx.font = `800 12px ${FONT}`;
    const ml = ui.t(['modeClassic', 'modeDaily', 'modeGoal'][mode]); const mw = ctx.measureText(ml).width;
    const cx0 = PAD + ms + 8; const room = ux0 - 8 - cx0;
    const showPeb = mode === 2 ? true : recMax >= 4; const wTxt = 10 + mw + 8;
    const cw = Math.min(room, wTxt + (showPeb ? 26 + 6 : 0));
    if (cw >= wTxt) {
      chip(cx0, y, cw);
      ctx.fillStyle = C_INK2; ctx.textAlign = 'left'; ctx.fillText(ml, cx0 + 10, cy + 0.5);
      if (showPeb && cw >= wTxt + 32) {
        if (mode === 2 && !stageTarget()) { ctx.font = `900 16px ${FONT}`; ctx.fillStyle = '#963E50'; ctx.textAlign = 'center'; ctx.fillText('✓', cx0 + cw - 19, cy + 1); }
        else pebble(cx0 + cw - 6 - 13, cy, mode === 2 ? stageTarget() : recMax, pk(26), pk(26), 1, false);
      }
      modeHit = { x: cx0 - 2, y: y - 4, w: cw + 4, h: ROW_H + 8 };
    } else modeHit = null;
  }
  ctx.restore();
}

function drawCodexPop(p) {
  const { x0, y0, bw, bh, cell } = geo;
  const sc = Math.max(0, p.s.p); const fade = p.t > 1.6 ? Math.max(0, 1 - (p.t - 1.6) / 0.4) : 1;
  const vars = { ...p.vars }; if (vars.name) vars.name = ui.t(vars.name);
  const txt = ui.t(p.key, vars); const hasPeb = p.v !== undefined;
  ctx.font = `900 ${cell * 0.3}px ${FONT}`;
  const tw = ctx.measureText(txt).width; const pw = tw + cell * (hasPeb ? 1.3 : 0.7); const ph = cell * 0.82;
  const fit = Math.min(1, (W - 16) / pw);
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(x0 + bw / 2, y0 + bh * 0.3 - Math.min(1, p.t) * cell * 0.15); ctx.scale(sc * fit, sc * fit);
  ctx.fillStyle = 'rgba(48,22,10,.9)'; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.strokeStyle = hasPeb ? col(p.v) : '#f2c99a'; ctx.lineWidth = 2.5; ctx.stroke();
  if (hasPeb) pebble(-pw / 2 + cell * 0.5, 0, p.v, 0.6, 0.6, 1, false);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, -pw / 2 + cell * (hasPeb ? 0.95 : 0.35), cell * 0.02);
  ctx.restore();
}

// ---------- 화면 짜임 도우미 ----------
function isOut() { const a = document.getElementById('app'); return !!(a && a.classList.contains('out')); }
// 손가락 시범(껍데기 CSS 움직임 1.5초, 42% 에서 누름)과 같은 박자
function freeBottom() {
  if (!isOut() || !ui) return H;
  const now = performance.now();
  if (now - freeAt > 200 || freeAt < 0) {
    freeAt = now;
    const d = document.querySelector('.start:not(.hidden) .dock, .over:not(.hidden) .dock');
    if (d) { const st = ui.canvas.getBoundingClientRect(); freeB = Math.max(H * 0.3, Math.min(H, d.getBoundingClientRect().top - st.top)); } else freeB = H;
  }
  return freeB;
}
function tapPhase(now) {
  try {
    const h = document.querySelector('.start:not(.hidden) .demo .hand');
    const an = h && h.getAnimations && h.getAnimations()[0];
    if (an && typeof an.currentTime === 'number') return (an.currentTime % 1500) / 1500;
  } catch { /* */ }
  return (now % 1.5) / 1.5;
}
// 끝 화면에 게임이 끼워 넣는 한 줄(이번 판 가장 큰 숫자). 언어를 바꾸면 다시 씀
let statLang = ''; let statMax = 0;
function setStat(show = true) {
  let el = document.querySelector('.over .mg-stat');
  if (!show) { if (el) el.classList.add('hidden'); return; }
  const hero = document.querySelector('.over .hero'); if (!hero) return;
  if (!el) {
    el = document.createElement('p'); el.className = 'mg-stat';
    el.style.cssText = 'margin:2px 0 0;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,.24);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);font-size:13px;font-weight:800;color:rgba(255,255,255,.74);font-variant-numeric:tabular-nums;animation-delay:.8s';
    hero.appendChild(el);
  }
  if (grid && alive === false && !demoOn) statMax = maxOnBoard();
  el.classList.toggle('hidden', statMax < 4);
  el.textContent = ui.t('stat', { n: label(statMax), a: achList.length }); statLang = ui.lang;
}

// ---------- 시작 화면 장면(규칙과 같은 합치기, 소리·점수·미션 없음) ----------
// 판: 1줄 [16] 2줄 [8,2] 3줄 [4] 4줄 [32] 5줄 [2]. 손가락이 누르는 순간 3줄에 2를 떨어뜨리면 2→4→8→16 세 번 이어 합쳐진다
const DEMO = [[16], [8, 2], [4], [32], [2]];
function demoInit() {
  grid = Array.from({ length: COLS }, (_, c) => { const a = Array(ROWS).fill(0); DEMO[c].forEach((v, r) => { a[r] = v; }); return a; });
  ent = grid.map((cc, c) => cc.map((v, r) => (v ? mkEnt(v, c, r, c, r) : null)));
  ent.forEach((cc) => cc.forEach((e) => { if (e) e.ps.p = -0.3; }));
  queue = [2, 4, 8]; alive = false; busy = false; demoOn = true; aim = 2; aimX = 2; holder.p = 0; holder.v = 0;
  demo = { st: 'aim', t: 0, chain: 0 }; overT = 0;
}
function demoStep(dt) {
  const d = demo; d.t += dt;
  if (d.st === 'aim') {
    const ph = tapPhase(performance.now() / 1000);
    if (d.t > 0.5 && ph >= 0.42 && ph < 0.6) {
      const r = lowest(2); const v = queue.shift(); queue.push(2);
      const e = mkEnt(v, aimX, ROWS + 0.16, 2, r);
      e.tw = { x0: aimX, y0: e.y, x1: 2, y1: r, t: 0, dur: 0.1 + Math.sqrt(e.y - r) * 0.07, kind: 'drop' };
      grid[2][r] = v; ent[2][r] = e; holder.p = 0; holder.v = 0; nextSlide = RM ? 0 : 1;
      d.st = 'fall'; d.t = 0; d.focus = [[2, r]];
    }
  } else if (d.st === 'fall' || d.st === 'merge') {
    if (d.t < (d.st === 'fall' ? 0.45 : 0.34)) return;
    d.t = 0; d.st = 'merge';
    if (!demoMergeOnce()) { d.st = 'rest'; }
  } else if (d.st === 'rest' && d.t > 1.6) demoInit();
}
// 한 번 합치기(resolve 의 한 바퀴와 같은 규칙) + 떨어뜨리기. 합친 게 없으면 false
function demoMergeOnce() {
  const d = demo;
  let merged = null;
  for (const [c, r] of d.focus) {
    const v = grid[c][r]; if (!v) continue;
    const same = NB.map(([dc, dr]) => [c + dc, r + dr]).filter(([x, y]) => x >= 0 && x < COLS && y >= 0 && y < ROWS && grid[x][y] === v);
    if (same.length) { merged = { c, r, same, v }; break; }
  }
  if (!merged) return false;
  const { c, r, same, v } = merged; const tgt = ent[c][r];
  same.forEach(([x, y]) => { const g = ent[x][y]; grid[x][y] = 0; ent[x][y] = null; if (g) { g.tw = { x0: g.x, y0: g.y, x1: c, y1: r, t: 0, dur: 0.13, kind: 'pull' }; pulls.push(g); } });
  const nv = v * 2 ** same.length; grid[c][r] = nv; d.chain += 1;
  if (tgt) {
    tgt.v = nv; tgt.sq.p = -0.18; const k = d.chain;
    timers.push({ t: 0.13, fn: () => {
      tgt.shown = tgt.v; tgt.ps.p = 0.32 + k * 0.05; tgt.ps.v = 0; tgt.fl = 1;
      const [x, y] = cellXY(tgt.c, tgt.r); const color = col(tgt.v);
      rings.push({ x, y, r0: geo.cell * 0.3, r1: geo.cell * (1.05 + k * 0.22), t: 0, dur: 0.45, color });
      addFlare(x, y, k, false);
      burst(x, y, color, 10 + k * 3, 1);
      floats.push({ x, y: y - geo.cell * 0.3, txt: `+${label(tgt.v)}`, color, t: 0 });
      if (k >= 2) badge = { x: Math.max(geo.x0 + geo.cell * 0.6, Math.min(geo.x0 + geo.bw - geo.cell * 0.6, x)), y: Math.max(geo.y0 + geo.cell * 0.5, y - geo.cell * 0.8), n: k, t: 0, s: { p: 0, v: 0 } };
    } });
  }
  const moved = [];
  for (let x = 0; x < COLS; x += 1) {
    const vals = []; const es = [];
    for (let y = 0; y < ROWS; y += 1) if (grid[x][y]) { vals.push(grid[x][y]); es.push(ent[x][y]); }
    const before = grid[x].slice();
    grid[x] = vals.concat(Array(ROWS - vals.length).fill(0)); ent[x] = es.concat(Array(ROWS - es.length).fill(null));
    for (let y = 0; y < ROWS; y += 1) {
      if (grid[x][y] && grid[x][y] !== before[y]) moved.push([x, y]);
      const e = ent[x][y];
      if (e && e.r !== y) { const dd = Math.abs(e.y - y); e.tw = { x0: e.x, y0: e.y, x1: x, y1: y, t: 0, dur: 0.08 + Math.sqrt(dd) * 0.06, kind: 'drop' }; e.r = y; e.c = x; }
    }
  }
  const cr = grid[c].indexOf(nv) >= 0 ? [c, grid[c].lastIndexOf(nv)] : null;
  d.focus = (cr ? [cr] : []).concat(moved);
  return true;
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
  id: 'merglet', name: 'Merglet', color: '#F5D8CF', accent: '#963E50', theme: THEME, strings: STR, aiArt: true,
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
demoInit();
window.addEventListener('resize', () => { if (ui) resize(); });
// 마스코트를 누르면 열린 색을 돌아가며 바꾼다. 안 열린 색이면 열리는 숫자를 알려 준다
function cycleTheme() {
  let nx = themeI;
  for (let k = 0; k < PAL.length; k += 1) { nx = (nx + 1) % PAL.length; if (recMax >= THEME_NEED[nx]) break; }
  if (nx === themeI) { const lock = THEME_NEED.find((n) => recMax < n); if (lock) toast('themeLock', { n: label(lock) }); return; }
  setTheme(nx); toast('themeSet', { name: `th${themeI}` });
}
// 판을 막 시작해 아직 돌을 안 떨어뜨렸으면(점수 0, 움직이는 중 아님) 모드를 바꾸고 새로 시작한다
function cycleMode() {
  if (!alive || busy || score > 0 || pieces > 3) return;
  mode = (mode + 1) % 3; sv('mode', mode); reset();
  toast('modeSet', { name: ['modeClassic', 'modeDaily', 'modeGoal'][mode] });
  if (mode === 2 && stageTarget()) toast('stageNext', { n: label(stageTarget()) });
  sound.beep(520, 0.05, 'sine', 0.06);
}
const colAt = (e) => { const rect = ui.canvas.getBoundingClientRect(); return Math.floor((e.clientX - rect.left - geo.x0) / geo.cell); };
onTap(ui.canvas, (e) => {
  if (!geo) return;
  if (undoHit && alive) {
    const rect = ui.canvas.getBoundingClientRect(); const px = e.clientX - rect.left; const py = e.clientY - rect.top;
    if (px >= undoHit.x && px <= undoHit.x + undoHit.w && py >= undoHit.y && py <= undoHit.y + undoHit.h) { undo(); return; }
  }
  if (rowA > 0.5 && alive) {
    const rect = ui.canvas.getBoundingClientRect(); const px = e.clientX - rect.left; const py = e.clientY - rect.top;
    const hit = (h) => h && px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h;
    if (hit(mascotHit)) { cycleTheme(); return; }
    if (hit(modeHit)) { cycleMode(); return; }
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
