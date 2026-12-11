import { mountShell, fitCanvas, sound, buzz } from '../shared/core.js';

// Rowburst: 7x9 세로 판에 조각 3개를 끌어다 놓아 줄을 지운다. 우리 규칙: 씨앗 위 줄을 지우면 꽃이 피고, 꽃이 모일수록 점수 배수가 오른다.
const STR = {
  ko: { subtitle: '씨앗 위 줄을 지우면 꽃이 펴요', how: '조각을 끌어다 놓아 줄을 채우세요. 씨앗 위 줄을 지우면 꽃이 피고 점수 배수가 올라가요! 오른쪽 아래 상자에 조각 하나를 맡길 수 있고, 판 위 이름표로 모드를 골라요.', combo: '콤보', goal: '줄',
    modeClassic: '클래식', modeDaily: '오늘', modeStage: '정원 단계', modeSet: '{name} 모드', stageTag: '{n}단계', stageNext: '{n}단계 시작! 줄 {m}개 지우기', stageClear: '{n}단계 클리어!', stageAll: '모든 단계를 깼어요!',
    ach: '업적 · {name}', newBest: '신기록!', themeSet: '{name} 색', themeLock: '최고 {n}점을 넘으면 열려요', stat: '지운 줄 {n} · 업적 {a}/10 · 친구 {name}',
    a_line: '첫 줄 지우기', a_c3: '콤보 ×3', a_c5: '콤보 ×5', a_bloom: '첫 꽃 피우기', a_full: '꽃밭 가득', a_s1000: '1000점', a_s3000: '3000점', a_box: '상자 써 보기', a_stage: '단계 클리어', a_daily: '오늘의 판 끝내기',
    th0: '햇살', th1: '노을', th2: '바다', th3: '밤꽃' },
  en: { subtitle: 'Clear lines, grow flowers', how: 'Drag pieces to fill rows and columns. Clear a line over a seed to grow a flower and boost your score! Park one piece in the box at the bottom right, and pick a mode with the tag above the board.', combo: 'Combo', goal: 'Lines',
    modeClassic: 'Classic', modeDaily: 'Daily', modeStage: 'Garden', modeSet: '{name} mode', stageTag: 'Stage {n}', stageNext: 'Stage {n}: clear {m} lines', stageClear: 'Stage {n} clear!', stageAll: 'All stages cleared!',
    ach: 'Badge · {name}', newBest: 'New best!', themeSet: '{name} colors', themeLock: 'Score over {n} to unlock', stat: 'Lines {n} · Badges {a}/10 · Buddy {name}',
    a_line: 'First line', a_c3: 'Combo ×3', a_c5: 'Combo ×5', a_bloom: 'First bloom', a_full: 'Full garden', a_s1000: 'Score 1000', a_s3000: 'Score 3000', a_box: 'Use the box', a_stage: 'Clear a stage', a_daily: 'Daily finished',
    th0: 'Sunny', th1: 'Sunset', th2: 'Sea', th3: 'Night bloom' },
  zh: { subtitle: '消除一行，种出花朵', how: '拖动方块填满一行或一列。消除压着种子的那一行就会开花，得分加成！右下角的暂存区可以先放一个方块，点棋盘上方的标签选模式。', combo: '连击', goal: '消行',
    modeClassic: '经典', modeDaily: '每日', modeStage: '花园关卡', modeSet: '{name}模式', stageTag: '第{n}关', stageNext: '第{n}关：消 {m} 行', stageClear: '第{n}关通过！', stageAll: '所有关卡都通过了！',
    ach: '成就 · {name}', newBest: '新纪录！', themeSet: '{name}配色', themeLock: '最高分超过 {n} 解锁', stat: '消行 {n} · 成就 {a}/10 · 伙伴 {name}',
    a_line: '首次消行', a_c3: '连击 ×3', a_c5: '连击 ×5', a_bloom: '首次开花', a_full: '花园满了', a_s1000: '1000 分', a_s3000: '3000 分', a_box: '用暂存区', a_stage: '通过一关', a_daily: '完成每日',
    th0: '阳光', th1: '晚霞', th2: '海边', th3: '夜花' },
};
// 마스코트 이름(2026-12-08 새로 지음): 웹 검색으로 겹침을 아직 못 봄 [이름 확인 필요]
const MASCOT_NAME = { ko: '봉긋', en: 'Pottle', zh: '盆盆' };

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
// 2026-12-08 새 조각 묶음: 기본 모양을 돌리고 뒤집은 것을 만들어 목록에 보탠다(점수 150·목표 1단계 이후부터 나옴). 겹치는 모양은 뺀다.
const normKey = (sh) => { const mx = Math.min(...sh.map((q) => q[0])); const my = Math.min(...sh.map((q) => q[1])); return sh.map(([x, y]) => `${x - mx},${y - my}`).sort().join('|'); };
const orients = (sh) => {
  const out = new Map(); let cur = sh;
  for (let f = 0; f < 2; f += 1) { for (let r = 0; r < 4; r += 1) { cur = cur.map(([x, y]) => [-y, x]); const mx = Math.min(...cur.map((q) => q[0])); const my = Math.min(...cur.map((q) => q[1])); const n = cur.map(([x, y]) => [x - mx, y - my]); out.set(normKey(n), n); } cur = cur.map(([x, y]) => [-x, y]); }
  return [...out.values()];
};
const BASE_KEYS = new Set(SHAPES.map(normKey));
const EXTRA = [];
[
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], // 2x3 직사각형
  [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], // 십자
  [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], // 우물 U
  [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], // P
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]], // 계단 W
  [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], // 긴 Z
  [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], // 긴 L
  [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1]], // 긴 Y
  [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], // 긴 T
].forEach((b) => orients(b).forEach((o) => { const k = normKey(o); if (!BASE_KEYS.has(k)) { BASE_KEYS.add(k); EXTRA.push(o); } }));
const ALL_SHAPES = SHAPES.concat(EXTRA);
// 사탕·점토 색(낮 햇살 아래 파스텔)
// 2026-12-08 색 다듬기: 조금 더 진하고 맑게. 최고 점수로 열리는 색 3벌 더(마스코트를 누르면 바뀜). 판 바탕(#ead6aa 크림)과 블록 테두리로 또렷하게
const PAL = [
  ['#ff6f7f', '#ff9f3d', '#ffd23f', '#3fcf98', '#4aaef5', '#9b7bf0', '#ff8cc8', '#8fd43f'],
  ['#ff7a59', '#ffae42', '#f6d04d', '#e8576c', '#c96bb0', '#ff9770', '#f08a4b', '#e0b84a'],
  ['#3fa7d6', '#4ccb8d', '#6fd0e6', '#6c8cf0', '#2ec4b6', '#7fb8e6', '#4d9de0', '#8fdcb0'],
  ['#b388ff', '#ff80ab', '#7fa8ff', '#ffc94d', '#6fd6e0', '#f48fb1', '#ce93d8', '#9fd6a0'],
];
const THEME_NEED = [0, 600, 2000, 5000]; // 최고 점수가 이 값을 넘으면 그 색이 열린다
let COLORS = PAL[0];
const ROCK = '#8795a3'; // 단계 모드의 바위 칸
const PETALS = ['#ff8fb8', '#ffb347', '#ff7b8a', '#c79bff', '#ffe066', '#ff9ad5'];
const GRAY = '#b8b0a4';
// 껍데기 색 역할(디자인 체계 2장)을 이 게임 바탕(#3b8560)으로 섞은 값: surface = bg 86% + 흰색, sunken = bg 70% + 검정
// 2026-12-07 디자인-1 판정: 낮 목공소 사진이라 화면 겉(위 띠·표시 칸·글자)은 밝게, 화분 판·블록·아래 판은 그대로(docs/정한 것.md 12-07)
const THEME = { mode: 'light', surface: '#FFF0E3', ink: '#3D271C', onAccent: '#FFFFFF' };
const LIGHT = THEME.mode === 'light';
const HUD_INK = LIGHT ? THEME.ink : '#fff'; const HUD_INK2 = LIGHT ? 'rgba(61,39,28,.74)' : 'rgba(255,255,255,.74)';
const CHIP_BG = LIGHT ? 'rgba(255,240,227,.86)' : 'rgba(0,0,0,.2)'; const CHIP_LINE = LIGHT ? 'rgba(61,39,28,.16)' : 'rgba(255,255,255,.12)';
const BG = '#3b8560'; const SURF = '#569676'; const SUNK = '#295d43'; const FRAME_EDGE = '#2c6448'; const GOLD = '#ffcf4a';
const ROW_Y = 28; const ROW_H = 32; // 캔버스 맨 위 정보 줄(40px 줄 가운데, 칩 높이 32)
const TAU = Math.PI * 2;
const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
const FONT = 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Apple SD Gothic Neo", sans-serif';
const TUT_KEY = 'mg.bf.tut';

// ---------- 그린 그림(2026-12-06 전문가급 그래픽) ----------
// 배경 한 장, 빛 효과 셋. 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
const ART_FILES = ['bg', 'fx_spark', 'fx_rays', 'fx_glitter']; // 마스코트는 2026-12-08부터 코드로 그림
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
// 그림 파일이 site/blockfill/art/ 에 들어오면 true 로 바꾸고 sw.js 파일 목록·aiArt 도 같이 켠다(2026-12-06 아직 못 만듦)
const ART_HAVE = ['bg']; // 지금 있는 그림: 실사 배경 사진(GPT 구독, 2026-12-06). 마스코트·빛 그림은 아직
const ART_ON = true;
if (ART_ON && typeof document !== 'undefined') {
  ART_FILES.filter((n) => ART_HAVE.includes(n)).forEach((n) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg' && ctx && geo) buildBg(); };
    im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
    im.src = `art/${n}.webp`;
  });
}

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
// ---------- 2026-12-08 저장 칸(모두 mg.blockfill. 로 시작) ----------
// mode(0 클래식 1 오늘 2 정원 단계) stage(깬 단계 수) ach(업적 목록) theme(고른 색) rec(최고 점수) daily({d, s} 오늘 최고 점수)
const KP = 'mg.blockfill.';
const ld = (k, d) => { try { const v = localStorage.getItem(KP + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const sv = (k, v) => { try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
const ACH_IDS = ['line', 'c3', 'c5', 'bloom', 'full', 's1000', 's3000', 'box', 'stage', 'daily'];
let mode = Math.max(0, Math.min(2, Number(ld('mode', 0)) || 0));
let stageDone = Math.max(0, Math.min(12, Number(ld('stage', 0)) || 0));
let achList = (() => { const a = ld('ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
let recBest = Math.max(0, Number(ld('rec', 0)) || 0);
let themeI = Math.max(0, Math.min(3, Number(ld('theme', 0)) || 0));
if (themeI > 0 && recBest < THEME_NEED[themeI]) themeI = 0;
COLORS = PAL[themeI];
let placed = 0; let roundLines = 0; let won = false; let recFx = 0; let oopsFx = 0; let recShown = false; let seedS = 1;
let modeHit = null; let mascotHit = null; let toastQ = []; let toastCur = null;
const todaySeed = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
// 오늘 모드는 날짜로 시작하는 같은 수열을 쓴다(조각·씨앗 자리). 다른 모드는 그냥 무작위
function rnd() { if (mode !== 1) return Math.random(); seedS = (seedS * 1664525 + 1013904223) >>> 0; return seedS / 4294967296; }
function toast(key, vars = {}) { if (toastQ.length < 4) toastQ.push({ key, vars, t: 0, s: { p: 0, v: 0 } }); }
function unlock(id) { if (achList.includes(id)) return; achList.push(id); sv('ach', achList); toast('ach', { name: `a_${id}` }); }
function setTheme(i) { themeI = i; COLORS = PAL[i]; spr.clear(); sv('theme', i); }
// 정원 단계 12개: 위에서 아래로 쓴 미리 놓인 칸(# 일반 블록, R 바위, . 빈 칸). 맨 아래 줄에 붙여 놓고, 목표 줄 수를 지우면 클리어
const STAGES = [
  { need: 5, map: ['#.#.#.#'] },
  { need: 6, map: ['##.####', '#..#..#'] },
  { need: 7, map: ['R.#.#.R', '##...##', '#.....#'] },
  { need: 8, map: ['###.###', '#R...R#', '#.....#'] },
  { need: 8, map: ['##.#.##', 'R.....R', '##...##', '#.....#'] },
  { need: 9, map: ['#.###.#', '..#R#..', '#.....#', 'R.....R'] },
  { need: 10, map: ['###.###', '#R.R.R#', '##...##', '#.....#', 'R.....R'] },
  { need: 10, map: ['##.R.##', '#.....#', '###.###', '#.....#', '#R...R#'] },
  { need: 11, map: ['R#.#.#R', '#..R..#', '##...##', 'R#...#R', '#.....#'] },
  { need: 12, map: ['###.###', 'R.#R#.R', '#.....#', '###.###', 'R.....R', '#.....#'] },
  { need: 13, map: ['##R.R##', '#.....#', 'R.###.R', '#.....#', '##.R.##', '#.....#'] },
  { need: 15, map: ['R.#R#.R', '##...##', '#R...R#', '###.###', 'R.....R', '##...##', '#.....#'] },
];
const curStage = () => Math.min(stageDone, STAGES.length - 1);
let bgCan = null; let boardCan = null; let trayCan = null; let layerA = null; let liftSh = null;
// 게임 시계(초)와 미뤄 둔 일: 일시 정지 동안 같이 멈추게 setTimeout 대신 이 시계로 잰다
let gclock = 0; let later = [];
const after = (sec, fn) => later.push({ at: gclock + sec, fn });
// 시작 화면 뒤 살아 있는 장면(점수·소리·미션 없음)과 시작 화면→게임 화면 사이 보기 비율
const view = { k: 0 }; let scene = null; let sceneAt = -9; let idle = null;
let snapKey = ''; let snapAt = -9;
let flares = []; // 빛 그림 효과(별빛·광선·반짝 가루). 그림이 오면 쓰고 없으면 건너뜀
let sweepCan = null; // 줄 빛 훑기 띠(한 번만 만든 그라데이션 조각)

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

// 짜임(디자인 체계 4장): 맨 위 정보 줄 한 줄(목표 · 꽃밭 8칸 · 배수, 높이 40) → 화분 판 → 아래 조각 판(공용 아래 판처럼 둥글기 28, 화면 끝까지)
function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  DPR = Math.min(window.devicePixelRatio || 1, 2); // 캔버스(fitCanvas 최대 2)와 같게: 캐시를 3배로 만들지 않는다
  const cell = Math.min((W - 32) / C, (H - 56) / 13.2);
  const trayH = Math.round(cell * 2.3 + 18); const trayY = H - trayH;
  const SW = cell * C; const SH = cell * R;
  const top = ROW_Y + ROW_H / 2 + cell * 0.8; // 정보 줄 아래 + 판 위 마스코트 자리
  const room = trayY - 16 - top;
  const y0 = top + 12 + Math.max(0, (room - 24 - SH) * 0.45);
  const hw = cell * 1.62; const hs = Math.min(hw - 10, trayH - 26);
  const hold = { x: W - 14 - hw / 2 - hs / 2, y: trayY + 10 + (trayH - 10 - hs) / 2, w: hs, h: hs };
  const pieceW = (W - 24 - hw) / 3;
  geo = { hold, hw, pieceW, cell, x0: (W - SW) / 2, y0, trayY, trayH, SW, SH };
  layoutRow();
  spr.clear(); liftSh = null;
  buildBg(); buildBoard(); buildTray(); buildLayers();
}

// 정보 줄: 왼쪽 목표 칩(지금 언어 글 길이에 맞춤), 가운데 꽃밭 칩(8칸), 오른쪽 배수 칩
function layoutRow() {
  ctx.font = `900 14px ${FONT}`; const lab = ui.t('goal');
  const goalW = Math.ceil(12 + 14 + 6 + ctx.measureText(`${lab} 20/20`).width + 10);
  const chipW = 62; const gx = 14 + goalW + 8; const gw = W - 14 - chipW - 8 - gx;
  geo.rowLab = lab;
  geo.goalR = { x: 14, y: ROW_Y - ROW_H / 2, w: goalW, h: ROW_H };
  geo.strip = { x: gx, y: ROW_Y - ROW_H / 2, w: gw, h: ROW_H, sx: gx + 4, sd: (gw - 8) / MAXF, chip: { x: W - 14 - chipW, y: ROW_Y - ROW_H / 2, w: chipW, h: ROW_H } };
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

// ---------- 배경: 껍데기와 같은 초록 정원(위 띠와 이어지는 색) + 아래 낮은 언덕과 작은 꽃 ----------
function buildBg() {
  const [c, g] = off(W, H);
  const lg = g.createLinearGradient(0, 0, 0, H);
  lg.addColorStop(0, '#4a9170'); lg.addColorStop(0.5, BG); lg.addColorStop(1, '#2c6a4b');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  if (ART.bg) { // 정원 그림: 화면을 덮게 맞추고, 가운데(화분 판 자리)는 어둡게 눌러 블록보다 튀지 않게(배경은 화려, 놀이 요소가 먼저)
    const im = ART.bg; const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
    g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
    if (!LIGHT) { g.fillStyle = 'rgba(61,39,28,.2)'; g.fillRect(0, 0, W, H); }
    const bx = W / 2; const by = geo.y0 + geo.SH / 2;
    const cg = g.createRadialGradient(bx, by, Math.min(geo.SW, geo.SH) * 0.45, bx, by, Math.max(W, H) * 0.62);
    cg.addColorStop(0, LIGHT ? 'rgba(255,248,238,.25)' : 'rgba(16,44,30,.55)'); cg.addColorStop(1, LIGHT ? 'rgba(255,248,238,0)' : 'rgba(16,44,30,0)');
    g.fillStyle = cg; g.fillRect(0, 0, W, H);
  } else {
    // 옅은 잎맥 무늬(마름모 격자)
    g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1;
    for (let k = -H; k < W + H; k += 34) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + H, H); g.moveTo(k + H, 0); g.lineTo(k, H); g.stroke(); }
  }
  // 판 뒤 부드러운 빛
  const glow = g.createRadialGradient(W / 2, geo.y0 + geo.SH * 0.4, 10, W / 2, geo.y0 + geo.SH * 0.4, W * 0.9);
  glow.addColorStop(0, 'rgba(255,240,190,.14)'); glow.addColorStop(1, 'rgba(255,240,190,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  // 낮은 언덕
  const hill = (y, amp, col, ph) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + Math.sin(x / W * Math.PI * 2 + ph) * amp);
    g.lineTo(W, H); g.closePath(); g.fill();
  };
  hill(geo.trayY - 46, 10, 'rgba(255,255,255,.05)', 0.6); hill(geo.trayY - 26, 8, 'rgba(0,0,0,.06)', 2.2);
  let s = 5; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 18; i += 1) {
    const x = rnd() * W; const y = geo.trayY - 40 + rnd() * 30; const k = PETALS[Math.floor(rnd() * PETALS.length)];
    g.fillStyle = k; g.globalAlpha = 0.6; for (let j = 0; j < 5; j += 1) { g.beginPath(); g.arc(x + Math.cos(j * 1.256) * 2.4, y + Math.sin(j * 1.256) * 2.4, 1.7, 0, TAU); g.fill(); }
    g.fillStyle = '#fff6b0'; g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); g.globalAlpha = 1;
  }
  bgCan = c;
}

// 떠다니는 꽃가루 + 피버 테두리 빛
function buildLayers() {
  const T = 220; const [a, ga] = off(T, T);
  let s = 11; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 9; i += 1) {
    const x = rnd() * T; const y = rnd() * T; const r = 1.2 + rnd() * 1.8;
    ga.fillStyle = LIGHT ? (i % 3 ? 'rgba(120,70,30,.26)' : 'rgba(200,140,40,.34)') : (i % 3 ? 'rgba(255,255,255,.45)' : 'rgba(255,226,120,.5)'); // 밝은 사진 위에서는 흰 점이 안 보여 따뜻한 짙은 점
    for (const [dx, dy] of [[0, 0], [T, 0], [-T, 0], [0, T], [0, -T]]) { ga.beginPath(); ga.arc(x + dx, y + dy, r, 0, TAU); ga.fill(); }
  }
  layerA = { c: a, T };
  const [vc, vg] = off(W, H);
  const rg = vg.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.75);
  rg.addColorStop(0, 'rgba(255,200,60,0)'); rg.addColorStop(1, 'rgba(255,190,40,.45)');
  vg.fillStyle = rg; vg.fillRect(0, 0, W, H);
  vigCan = vc;
  // 줄 빛 훑기 띠: 가로 3칸 × 1칸, 가운데만 흰빛. 게임 중에는 이 조각을 늘이거나 돌려 찍기만 한다(매 프레임 그라데이션 안 만듦)
  const cl = geo.cell; const [sc, sg] = off(cl * 3, cl);
  const lg = sg.createLinearGradient(0, 0, cl * 3, 0);
  lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
  sg.fillStyle = lg; sg.fillRect(0, 0, cl * 3, cl);
  sweepCan = sc;
}
function drawLayer(L, ox, oy) {
  const { c, T } = L;
  const sx = ((ox % T) + T) % T - T; const sy = ((oy % T) + T) % T - T;
  for (let y = sy; y < H; y += T) for (let x = sx; x < W; x += T) ctx.drawImage(c, x, y, T, T);
}

// 화분 판: 껍데기 판(surface) 색 테두리 + 단단한 바닥 모서리 5px, 안은 크림 칸(따뜻한 흙 바닥)
function buildBoard() {
  const [c, g] = off(W, H);
  const { cell, x0, y0, SW, SH } = geo;
  const P = 10; const RB = 20;
  g.save(); g.shadowColor = 'rgba(10,40,24,.35)'; g.shadowBlur = 18; g.shadowOffsetY = 8;
  g.fillStyle = FRAME_EDGE; rr(g, x0 - P, y0 - P + 5, SW + P * 2, SH + P * 2, RB); g.fill(); g.restore();
  g.fillStyle = SURF; rr(g, x0 - P, y0 - P, SW + P * 2, SH + P * 2, RB); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; rr(g, x0 - P + 0.75, y0 - P + 0.75, SW + P * 2 - 1.5, SH + P * 2 - 1.5, RB - 0.75); g.stroke();
  g.fillStyle = '#ead6aa'; rr(g, x0 - 3, y0 - 3, SW + 6, SH + 6, 13); g.fill();
  g.strokeStyle = 'rgba(120,80,30,.28)'; g.lineWidth = 1.2; rr(g, x0 - 3, y0 - 3, SW + 6, SH + 6, 13); g.stroke();
  g.save(); rr(g, x0 - 3, y0 - 3, SW + 6, SH + 6, 13); g.clip();
  for (let r = 0; r < R; r += 1) for (let q = 0; q < C; q += 1) {
    const x = x0 + q * cell + cell * 0.045; const y = y0 + r * cell + cell * 0.045; const s = cell * 0.91;
    g.fillStyle = (q + r) % 2 ? '#f8ecd1' : '#f3e3c2'; rr(g, x, y, s, s, cell * 0.2); g.fill();
    g.fillStyle = 'rgba(160,110,50,.12)'; rr(g, x, y, s, s * 0.13, [cell * 0.2, cell * 0.2, 0, 0]); g.fill();
  }
  g.restore();
  boardCan = c;
}

// 아래 조각 판: 공용 아래 판(.dock)과 같은 둥글기 28·색(surface), 화면 아래 끝까지. 조각 자리마다 들어간 칸(둥글기 18)
function buildTray() {
  const [c, g] = off(W, H);
  const { trayY, trayH, pieceW } = geo;
  g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 30; g.shadowOffsetY = -6;
  g.fillStyle = SURF; rr(g, 0, trayY, W, trayH + 40, [28, 28, 0, 0]); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; g.beginPath(); g.moveTo(28, trayY + 0.5); g.lineTo(W - 28, trayY + 0.5); g.stroke();
  for (let i = 0; i < 3; i += 1) {
    const x = 12 + pieceW * i + 4; const y = trayY + 12; const w = pieceW - 8; const h = trayH - 12 - 12;
    g.fillStyle = 'rgba(0,0,0,.13)'; rr(g, x, y, w, h, 18); g.fill();
  }
  trayCan = c;
}

// ---------- 블록: 말랑한 사탕·점토 타일 ----------
// 놀이 판단 요소라 단순하게(2026-12-06): 본색 한 단 + 아래 두께(그늘) 한 단 + 윗모서리 빛 한 줄 + 깔끔한 테두리. 그라데이션·안쪽 윤곽·광택 점 없음
function paintTile(g, x, y, s, color) {
  const p = s * 0.05; const X = x + p; const Y = y + p; const S = s - p * 2; const r = S * 0.3; const d = S * 0.1;
  g.fillStyle = 'rgba(130,80,30,.2)'; rr(g, X + S * 0.02, Y + d + S * 0.06, S * 0.96, S - d, r); g.fill(); // 바닥 그림자
  g.fillStyle = dark(color, 0.3); rr(g, X, Y + d, S, S - d, r); g.fill(); // 그늘 단(두께)
  g.fillStyle = color; rr(g, X, Y, S, S - d, r); g.fill(); // 본색 단
  g.save(); rr(g, X, Y, S, S - d, r); g.clip(); g.beginPath(); g.rect(X, Y, S, S * 0.4); g.clip();
  g.strokeStyle = light(color, 0.6, 0.9); g.lineWidth = S * 0.07; rr(g, X, Y + S * 0.045, S, S - d, r); g.stroke(); // 윗모서리 빛 한 줄
  g.restore();
  g.strokeStyle = dark(color, 0.55, 0.85); g.lineWidth = Math.max(1, S * 0.035); rr(g, X, Y, S, S, r); g.stroke(); // 테두리
}
function tileSprite(color) {
  let t = spr.get(color);
  if (!t) {
    const s = geo.cell * 1.05; const M = s * 0.15; const [c, g] = off(s + M * 2, s + M * 2);
    paintTile(g, M, M, s, color); t = { c, s, M }; spr.set(color, t);
  }
  return t;
}
// 들어 올린 조각 밑 그림자: 흐린 칸 하나를 미리 그려 두고 칸마다 찍는다(게임 중 shadowBlur 없음)
function liftShadow() {
  if (liftSh) return liftSh;
  const s = geo.cell; const M = s * 0.45; const [c, g] = off(s + M * 2, s + M * 2); const far = 3000;
  g.shadowColor = 'rgba(110,62,18,.42)'; g.shadowBlur = s * 0.22 * DPR; g.shadowOffsetX = far * DPR;
  g.fillStyle = '#000'; rr(g, M + s * 0.06 - far, M + s * 0.08, s * 0.88, s * 0.86, s * 0.3); g.fill();
  liftSh = { c, s, M }; return liftSh;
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
  // 씨앗: 한 색 + 깔끔한 테두리(광택 점 뺌, 2026-12-06)
  g.fillStyle = '#8d5a34'; g.beginPath(); g.ellipse(0, r * 0.4, r * 0.62, r * 0.84, 0, 0, TAU); g.fill();
  g.strokeStyle = '#5a3418'; g.lineWidth = Math.max(0.8, r * 0.1); g.stroke();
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
    g.beginPath(); g.ellipse(0, -r * 0.56, r * 0.33, r * 0.5, 0, 0, TAU); g.fill(); g.stroke(); // 꽃잎: 한 색 + 테두리(광택 뺌, 2026-12-06)
    g.restore();
  }
  g.fillStyle = '#ffd54a'; g.beginPath(); g.arc(0, 0, r * 0.34, 0, TAU); g.fill();
  g.strokeStyle = '#e8941c'; g.lineWidth = Math.max(0.8, r * 0.07); g.stroke();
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

// ---------- 마스코트 「봉긋」(2026-12-08 새로 만듦, 코드로 그림) ----------
// 1.5등신 통통한 토분 몸 + 머리 위 새싹 하나(바뀌지 않는 상징). 표정 7가지:
// hello(인사) idle(기다림) happy(잘함: 꽃이 핌) oops(실수) worried(위험) record(기록 경신: 금빛 큰 꽃) sad(끝)
function drawPot(g, s, mood, t, o = {}) {
  const look = o.look || 0; const breath = Math.sin(t * 2.4) * 0.025;
  let hop = (o.hop || 0) * s; let tilt = 0; let jx = 0;
  if (mood === 'hello') { hop += Math.abs(Math.sin(t * 3.2)) * s * 0.07; tilt = Math.sin(t * 3.2) * 0.05; }
  if (mood === 'happy') { hop += Math.abs(Math.sin(t * 8)) * s * 0.14; tilt = Math.sin(t * 8) * 0.07; }
  if (mood === 'record') { hop += Math.abs(Math.sin(t * 9)) * s * 0.18; tilt = Math.sin(t * 9) * 0.08; }
  if (mood === 'worried') jx = Math.sin(t * 34) * s * 0.012;
  if (mood === 'oops') { jx = Math.sin(t * 40) * s * 0.018; tilt = 0.09; }
  if (mood === 'sad') tilt = -0.08;
  const gy = s * 0.4; const sad = mood === 'sad'; const oops = mood === 'oops';
  g.fillStyle = `rgba(80,40,20,${0.26 - Math.min(0.16, hop / s)})`;
  g.beginPath(); g.ellipse(0, gy, Math.max(1, s * 0.34 * (1 - hop / s * 0.8)), s * 0.05, 0, 0, TAU); g.fill();
  g.save(); g.translate(jx + look * s * 0.015, gy - hop); g.rotate(tilt); g.scale(1 + breath, 1 - breath); // 이제 발밑이 y=0, 위쪽이 음수
  const LN = '#8f3f1f'; const lw = Math.max(1.2, s * 0.026);
  // 새싹(화분 뒤)
  const sway = mood === 'worried' ? Math.sin(t * 22) * s * 0.02 : Math.sin(t * 2.1) * s * 0.03;
  const bend = sad ? s * 0.13 : oops ? s * 0.06 : 0;
  const tx = sway + bend; const ty = -s * 0.54 - s * (sad ? 0.14 : 0.21);
  g.strokeStyle = '#3f9a49'; g.lineWidth = Math.max(2, s * 0.045); g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -s * 0.5); g.quadraticCurveTo(sway * 0.4 + bend * 0.2, -s * 0.66, tx, ty); g.stroke();
  const lk = sad ? 1.2 : mood === 'worried' ? 0.55 + Math.sin(t * 24) * 0.08 : 0.8;
  g.fillStyle = '#6fd072'; g.strokeStyle = '#3f9a49'; g.lineWidth = Math.max(1, s * 0.016);
  for (const d of [-1, 1]) { g.save(); g.translate(tx * 0.45, -s * 0.62); g.rotate(d * lk); g.beginPath(); g.ellipse(d * s * 0.08, -s * 0.01, s * 0.1, s * 0.045, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
  if (mood === 'happy') flower(g, tx, ty - s * 0.03, s * (0.15 + Math.sin(t * 6) * 0.012), '#ff8fb8', t * 0.8);
  else if (mood === 'record') {
    flower(g, tx, ty - s * 0.05, s * (0.21 + Math.sin(t * 7) * 0.015), '#ffd23f', t);
    g.fillStyle = '#ff9fc4'; g.beginPath(); g.arc(tx, ty - s * 0.05, s * 0.05, 0, TAU); g.fill();
  } else { // 닫힌 꽃봉오리
    g.save(); g.translate(tx, ty); g.rotate(sad ? 1.0 : oops ? 0.5 : sway / s * 2);
    g.fillStyle = sad ? '#c98aa8' : '#ff8fb8'; g.strokeStyle = '#c4527f'; g.lineWidth = Math.max(1, s * 0.02);
    g.beginPath(); g.moveTo(0, s * 0.03); g.bezierCurveTo(-s * 0.1, -s * 0.02, -s * 0.06, -s * 0.15, 0, -s * 0.16); g.bezierCurveTo(s * 0.06, -s * 0.15, s * 0.1, -s * 0.02, 0, s * 0.03); g.fill(); g.stroke();
    g.restore();
  }
  // 발·팔
  g.fillStyle = '#b8552e'; g.strokeStyle = LN; g.lineWidth = lw * 0.7;
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * s * 0.16, -s * 0.03, s * 0.09, s * 0.05, 0, 0, TAU); g.fill(); g.stroke(); }
  g.fillStyle = '#6fd072'; g.strokeStyle = '#3f9a49'; g.lineWidth = Math.max(1, s * 0.018);
  for (const d of [-1, 1]) {
    let a = d * 0.35;
    if (mood === 'hello' && d === 1) a = -0.5 - Math.abs(Math.sin(t * 9)) * 0.7 + 0.2;
    if (mood === 'happy' || mood === 'record') a = d * (2.3 + Math.sin(t * 10) * 0.2);
    if (sad) a = d * 0.1;
    if (oops) a = d * 2.6;
    g.save(); g.translate(d * s * 0.34, -s * 0.24); g.rotate(a); g.beginPath(); g.ellipse(d * s * 0.01, s * 0.08, s * 0.05, s * 0.1, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
  }
  // 몸(토분): 본색 + 아래 그늘 + 왼쪽 빛 한 줄 + 테두리
  const body = () => { g.beginPath(); g.moveTo(-s * 0.33, -s * 0.4); g.bezierCurveTo(-s * 0.37, -s * 0.2, -s * 0.3, -s * 0.06, -s * 0.2, -s * 0.06); g.lineTo(s * 0.2, -s * 0.06); g.bezierCurveTo(s * 0.3, -s * 0.06, s * 0.37, -s * 0.2, s * 0.33, -s * 0.4); g.closePath(); };
  body(); g.fillStyle = '#e5784a'; g.fill();
  g.save(); body(); g.clip();
  g.fillStyle = '#c85f35'; g.fillRect(-s * 0.4, -s * 0.15, s * 0.8, s * 0.12);
  g.strokeStyle = 'rgba(255,225,200,.7)'; g.lineWidth = s * 0.035; g.beginPath(); g.moveTo(-s * 0.28, -s * 0.36); g.quadraticCurveTo(-s * 0.31, -s * 0.22, -s * 0.24, -s * 0.12); g.stroke();
  g.restore();
  body(); g.strokeStyle = LN; g.lineWidth = lw; g.stroke();
  g.fillStyle = '#f08c5e'; g.beginPath(); g.roundRect(-s * 0.4, -s * 0.56, s * 0.8, s * 0.17, s * 0.06); g.fill(); g.stroke();
  g.fillStyle = '#5b3a28'; g.beginPath(); g.ellipse(0, -s * 0.555, s * 0.3, s * 0.025, 0, 0, TAU); g.fill();
  // 얼굴
  const ex = s * 0.12; const ey = -s * 0.28; const lx = look * s * 0.015; const fy = -s * 0.2;
  const blink = (t % 3.1) < 0.12 ? 0.15 : 1;
  g.fillStyle = 'rgba(255,120,140,.55)';
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * s * 0.22, fy, s * 0.05, s * 0.032, 0, 0, TAU); g.fill(); }
  const INK = '#3a2614'; g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = Math.max(1.4, s * 0.034); g.lineCap = 'round'; g.lineJoin = 'round';
  if (mood === 'happy') {
    for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex + lx, ey + s * 0.02, s * 0.04, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.beginPath(); g.moveTo(-s * 0.07, fy - s * 0.01); g.quadraticCurveTo(0, fy + s * 0.13, s * 0.07, fy - s * 0.01); g.closePath(); g.fill();
    g.fillStyle = '#ff7fae'; g.beginPath(); g.ellipse(0, fy + s * 0.05, s * 0.03, s * 0.018, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,226,110,.98)'; starP(g, -s * 0.5, -s * 0.55, s * 0.06 * (1 + Math.sin(t * 10) * 0.3)); starP(g, s * 0.5, -s * 0.4, s * 0.045 * (1 + Math.cos(t * 9) * 0.3));
  } else if (mood === 'record') {
    for (const d of [-1, 1]) { g.fillStyle = '#ffd23f'; starP(g, d * ex + lx, ey, s * 0.07); g.strokeStyle = INK; g.lineWidth = Math.max(1, s * 0.016); g.stroke(); }
    g.fillStyle = INK; g.beginPath(); g.moveTo(-s * 0.08, fy - s * 0.015); g.quadraticCurveTo(0, fy + s * 0.16, s * 0.08, fy - s * 0.015); g.closePath(); g.fill();
    g.fillStyle = '#ff7fae'; g.beginPath(); g.ellipse(0, fy + s * 0.06, s * 0.035, s * 0.02, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,226,110,.98)';
    for (let i = 0; i < 5; i += 1) { const a = i / 5 * TAU + t * 1.6; starP(g, Math.cos(a) * s * 0.52, -s * 0.5 + Math.sin(a) * s * 0.3, s * 0.045 * (1 + Math.sin(t * 8 + i) * 0.3)); }
  } else if (oops) {
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex - d * s * 0.045, ey - s * 0.04); g.lineTo(d * ex + d * s * 0.03, ey); g.lineTo(d * ex - d * s * 0.045, ey + s * 0.04); g.stroke(); }
    g.beginPath(); g.ellipse(0, fy + s * 0.01, s * 0.04, s * 0.03, 0, 0, TAU); g.stroke();
  } else {
    const ey2 = ey + (sad ? s * 0.03 : 0); const dx = mood === 'worried' ? Math.sin(t * 3) * s * 0.012 : lx;
    for (const d of [-1, 1]) {
      g.beginPath(); g.ellipse(d * ex + dx, ey2, s * 0.04, s * 0.05 * blink, 0, 0, TAU); g.fill();
      if (blink > 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + dx - s * 0.012, ey2 - s * 0.018, s * 0.013, 0, TAU); g.fill(); g.fillStyle = INK; }
    }
    if (sad || mood === 'worried') {
      g.lineWidth = Math.max(1.2, s * 0.024);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex - d * s * 0.05, ey - s * 0.09); g.lineTo(d * ex + d * s * 0.05, ey - s * (sad ? 0.065 : 0.12)); g.stroke(); }
      g.lineWidth = Math.max(1.4, s * 0.034);
    }
    if (sad) {
      g.beginPath(); g.arc(0, fy + s * 0.05, s * 0.045, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
      g.fillStyle = 'rgba(130,200,255,.95)'; const ty2 = ((t * 0.7) % 1) * s * 0.08;
      g.beginPath(); g.ellipse(ex + s * 0.03, ey2 + s * 0.07 + ty2, s * 0.018, s * 0.028, 0, 0, TAU); g.fill();
    } else if (mood === 'worried') {
      g.beginPath(); g.moveTo(-s * 0.05, fy); g.quadraticCurveTo(-s * 0.025, fy - s * 0.03, 0, fy); g.quadraticCurveTo(s * 0.025, fy + s * 0.03, s * 0.05, fy); g.stroke();
      const dy = ((t * 0.9) % 1) * s * 0.08; g.fillStyle = 'rgba(130,200,255,.95)';
      g.beginPath(); g.moveTo(s * 0.3, -s * 0.38 + dy); g.quadraticCurveTo(s * 0.34, -s * 0.3 + dy, s * 0.3, -s * 0.26 + dy); g.quadraticCurveTo(s * 0.26, -s * 0.3 + dy, s * 0.3, -s * 0.38 + dy); g.fill();
    } else { g.beginPath(); g.arc(0, fy - s * 0.03, s * (mood === 'hello' ? 0.06 : 0.045), Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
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
// 빛 그림 효과: 별빛(줄 지움·꽃 도착), 광선(콤보 3 이상·목표 달성), 반짝 가루(목표 달성). 그림이 있을 때만, 한 번에 8개 안
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: RM ? 0.3 : kind === 'rays' ? 0.8 : 0.55, s: size, kind });
}
function drawFlares() {
  if (!flares.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of flares) {
    const k = f.t; const e = easeOutCubic(k); const a = (1 - k) * (1 - k);
    const img = f.kind === 'rays' ? ART.fx_rays : f.kind === 'glitter' ? ART.fx_glitter : ART.fx_spark;
    if (!img) continue;
    const sz = f.s * (0.45 + e * 0.75); ctx.globalAlpha = Math.min(1, a * 1.1);
    if (f.kind === 'rays' && !RM) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 0.9); ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
    else ctx.drawImage(img, f.x - sz / 2, f.y - sz / 2, sz, sz);
  }
  ctx.restore();
}
const shuffle = (a, f = Math.random) => { for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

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
  // 처음엔 작은 조각을 조금 더 자주. 새 조각 묶음은 점수 150 이상이거나 목표 1단계를 넘기면 섞인다(단계 모드는 앞 단계부터 조금씩)
  const big = score < 150 ? 0.5 : 1;
  const extra = mode === 2 ? stageDone >= 3 || goal.n >= 3 : score >= 150 || goal.lvl >= 1;
  const pool = extra ? ALL_SHAPES : SHAPES;
  for (;;) { const s = pool[Math.floor(rnd() * pool.length)]; if (s.length < 5 || rnd() < big) return s; }
}
// 손패는 늘 놓을 수 있게: 초반엔 세 조각 모두 놓을 수 있는 묶음만, 이후에도 적어도 하나는 반드시 놓인다
function dealSet() {
  const b = board.map((row) => row.map(Boolean));
  for (let i = 0; i < 30; i += 1) {
    const set = [0, 1, 2].map(() => ({ s: randShape(), color: COLORS[Math.floor(rnd() * COLORS.length)] }));
    if (score >= 250 && mode === 0) { if (set.some((p) => fitsAnywhere(p.s))) return set; continue; }
    if (canPlaceAll(set.map((p) => p.s), b, { n: 400 })) return set;
  }
  const set = [0, 1, 2].map(() => ({ s: randShape(), color: COLORS[Math.floor(rnd() * COLORS.length)] }));
  if (!set.some((p) => fitsAnywhere(p.s))) {
    const fit = shuffle(SHAPES.slice(), rnd).find((s) => fitsAnywhere(s));
    if (fit) set[Math.floor(rnd() * 3)].s = fit;
  }
  return set;
}
function spawnSeeds() {
  let have = 0; seed.forEach((row) => row.forEach((v) => { if (v) have += 1; }));
  const free = [];
  for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) if (!board[r][c] && !seed[r][c]) free.push([c, r]);
  shuffle(free, rnd);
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
  score = 0; streak = 0; alive = true; gray = 0; drag = null; clearing = []; pops = []; parts = []; later = []; idle = null;
  tray = null; slots = [null, null, null, null]; goal = { lvl: 0, n: 0, need: goalNeed(0), pop: { p: 0, v: 0 } }; holdPop = { p: 0, v: 0 }; feverV = 0; stuck = { sig: '', n: 0 };
  sweeps = []; badge = null; floats = []; lineFlash = []; garden = []; blooms = []; flares = [];
  slotPop.forEach((o) => { o.p = 0; o.v = 0; }); chipPop = { p: 0, v: 0 };
  mascot.cheer = 0.8;
  placed = 0; roundLines = 0; won = false; recFx = 0; oopsFx = 0; recShown = false; toastQ = []; toastCur = null; setStat(false);
  seedS = todaySeed();
  tut = { on: false, t: 0, idle: 0, need: 0.8, hand: null };
  if (!tutSeen()) {
    mode = 0; // 첫 판은 늘 클래식으로 손가락 시범을 본다
    // 첫 판: 맨 아랫줄이 두 칸만 비어 있고 씨앗이 깔려 있다. 가로 두 칸 조각이 딱 맞는다.
    const row = R - 1;
    [0, 1, 2, 3, 4].forEach((c, i) => { board[row][c] = COLORS[(i * 3 + 1) % COLORS.length]; });
    board[row - 1][0] = COLORS[4]; board[row - 1][1] = COLORS[4];
    seed[row][2] = { t: 1 };
    tut.on = true;
    const set = [{ s: [[0, 0], [1, 0]], color: COLORS[0] }, { s: randShape(), color: COLORS[4] }, { s: randShape(), color: COLORS[2] }];
    deal(set);
  } else {
    if (mode === 2) {
      const st = STAGES[curStage()]; const n = st.map.length;
      st.map.forEach((row, k) => { for (let c = 0; c < C; c += 1) { const ch = row[c]; if (ch === '#') board[R - n + k][c] = COLORS[(c * 3 + k * 5) % COLORS.length]; else if (ch === 'R') board[R - n + k][c] = ROCK; } });
      goal.need = st.need;
      toast('stageNext', { n: curStage() + 1, m: st.need });
    }
    deal();
  }
  movesLeft = countMoves();
}
function endTut() {
  if (!tut.on) return;
  tut.on = false; tut.hand = null;
  if (drag && drag.demo) drag = null;
  try { localStorage.setItem(TUT_KEY, '1'); } catch { /* */ }
}

function checkOver() {
  if (!alive || won) return;
  if (tray.some((p) => p && fitsAnywhere(p.s))) return;
  alive = false; gray = 0.01;
  sound.beep(180, 0.3, 'sawtooth', 0.08); buzz(60); ui.feel('fail', { sound: false });
  after(0.22, () => sound.beep(120, 0.4, 'sawtooth', 0.08));
  finishRound(1.1, false);
}

const cellXY = (c, r) => [geo.x0 + (c + 0.5) * geo.cell, geo.y0 + (r + 0.5) * geo.cell];
function slotXY(i) { const s = geo.strip; return [s.sx + (i + 0.5) * s.sd, s.y + s.h / 2]; }

function place(i, gx, gy) {
  const p = tray[i];
  const [pw, ph] = dims(p.s);
  endTut(); placed += 1;
  const mult = multNow();
  p.s.forEach(([x, y]) => { board[gy + y][gx + x] = p.color; pops.push({ c: gx + x, r: gy + y, t: 0 }); });
  tray[i] = null; slots[i] = null;
  score += Math.round(p.s.length * mult);
  sound.beep(260 + p.s.length * 30, 0.06, 'triangle', 0.1); buzz(8);
  mascot.hop.v += 1.5;
  p.s.forEach(([x, y]) => {
    const [cx, cy] = cellXY(gx + x, gy + y);
    for (let j = 0; j < (RM ? 0 : 2) && parts.length < 180; j += 1) parts.push({ x: cx + (Math.random() - 0.5) * geo.cell, y: cy + (Math.random() - 0.5) * geo.cell, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 40, g: 60, life: 0.6, dec: 1.8, size: 1.5 + Math.random() * 1.5, color: light(p.color, 0.3), kind: 'dot' });
    // 아래가 빈 칸에서는 내려앉는 모래 먼지가 양옆으로 퍼진다
    if (!RM && !p.s.some(([qx, qy]) => qx === x && qy === y + 1)) {
      for (const side of [-1, 1]) if (parts.length < 180) parts.push({ x: cx + side * geo.cell * 0.32, y: cy + geo.cell * 0.44, vx: side * (50 + Math.random() * 50), vy: -12 - Math.random() * 18, g: 40, life: 0.7, dec: 2.2, size: 1.8 + Math.random() * 1.6, color: 'rgba(214,176,120,.85)', kind: 'dot' });
    }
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
    for (let n = 0; n < Math.min(lines + 1, 4); n += 1) after(n * 0.07, () => sound.beep(520 + (combo + n) * 90, 0.1, 'triangle', 0.12));
    buzz(20 + lines * 10); if (!RM) shake = Math.min(10, 3 + lines * 2 + combo);
    const cx = geo.x0 + geo.SW / 2; const cy = geo.y0 + geo.SH / 2;
    floats.push({ x: cx, y: cy + geo.cell * 0.6, txt: `+${gain}`, t: 0 });
    if (combo >= 2) badge = { x: cx, y: cy - geo.cell * 0.5, n: combo, t: 0, s: { p: 0, v: 0 } };
    // 빛 그림 효과(점수와 상관없는 겉 효과): 지운 줄마다 별빛, 콤보 3 이상이면 광선
    rows.forEach((r) => addFlare(cx, geo.y0 + (r + 0.5) * geo.cell, geo.cell * 1.8, 'spark'));
    cols.forEach((c) => addFlare(geo.x0 + (c + 0.5) * geo.cell, cy, geo.cell * 1.8, 'spark'));
    if (combo >= 3) addFlare(cx, cy - geo.cell * 0.5, geo.cell * 5.5, 'rays');
    mascot.cheer = 1.2 + combo * 0.2; mascot.hop.v += 3 + combo;
    ui.event('clear', lines); ui.event('combo', combo); if (streak >= 2) ui.fever(true);
    ui.feel(lines >= 3 || combo >= 5 ? 'big' : combo >= 2 ? 'combo' : 'clear', { sound: false, shake: false, n: combo, flash: combo >= 3 ? 'accent' : undefined });
    goal.n += lines; roundLines += lines;
    unlock('line'); if (combo >= 3) unlock('c3'); if (combo >= 5) unlock('c5'); if (grown) unlock('bloom'); if (garden.length >= MAXF) unlock('full');
    if (mode === 2) {
      if (goal.n >= goal.need && !won) winStage();
    } else if (goal.n >= goal.need) {
      const gb = 40 + 20 * goal.lvl; score += gb; goal.n -= goal.need; goal.lvl += 1; goal.need = goalNeed(goal.lvl); goal.pop.v = 7;
      floats.push({ x: cx, y: cy - geo.cell * 0.9, txt: `★ +${gb}`, t: -0.25 });
      after(0.35, () => { ui.sfx('coin'); ui.feel('perfect', { sound: false, shake: false }); addFlare(cx, cy - geo.cell * 0.9, geo.cell * 3.2, 'glitter'); addFlare(cx, cy - geo.cell * 0.9, geo.cell * 4.5, 'rays'); });
    }
  } else { streak = 0; ui.fever(false); ui.feel('tap', { sound: false, flash: false }); }
  ui.setScore(score);
  if (score >= 1000) unlock('s1000'); if (score >= 3000) unlock('s3000');
  // 기록 경신: 이전 최고 점수(내 기록)를 처음 넘는 순간 마스코트가 크게 기뻐한다. 오늘 모드는 따로 재서 신기록 문구를 안 띄움
  if (mode === 0 && recBest > 0 && !recShown && score > recBest) { recShown = true; recFx = 2.5; toast('newBest'); sound.beep(880, 0.12, 'triangle', 0.1); }
  if (!won) { if (!tray.slice(0, 3).some(Boolean)) deal(); movesLeft = countMoves(); checkOver(); }
}
// 정원 단계 클리어: 점수 덤을 주고 다음 단계를 연다
function winStage() {
  won = true; alive = false; mascot.cheer = 3; mascot.hop.v += 6;
  const n = curStage() + 1; const bonus = 100 + 25 * n; score += bonus; ui.setScore(score);
  if (stageDone < 12 && n > stageDone) { stageDone = n; sv('stage', stageDone); }
  unlock('stage');
  const cx = geo.x0 + geo.SW / 2; const cy = geo.y0 + geo.SH / 2;
  floats.push({ x: cx, y: cy - geo.cell * 0.9, txt: `★ +${bonus}`, t: -0.2 });
  after(0.3, () => { ui.sfx('coin'); ui.feel('perfect', { sound: false, shake: false }); addFlare(cx, cy - geo.cell * 0.9, geo.cell * 4.5, 'rays'); });
  finishRound(1.3, true, n);
}
// 판이 끝날 때 한 번: 최고 점수·오늘 기록·업적 저장 뒤 끝 화면
function finishRound(wait, win, n) {
  if (mode === 0 && score > recBest) { recBest = score; sv('rec', recBest); }
  if (mode === 1) { unlock('daily'); const d = todaySeed(); const o = ld('daily', null); if (!o || o.d !== d || score > o.s) sv('daily', { d, s: score }); }
  after(wait, () => { setStat(true); if (win) ui.over(score, { won: true, titleKey: 'stageClear', n }); else ui.over(score); });
}

// 맡겨 둔 상자: 조각을 상자에 놓으면 맡기고, 이미 있으면 서로 바꾼다
function stash(i) {
  if (i === 3 || !tray[i]) return;
  endTut(); unlock('box');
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
  gclock += dt;
  if (later.length) { const due = later.filter((q) => gclock >= q.at); later = later.filter((q) => gclock < q.at); due.forEach((q) => q.fn()); }
  view.k += ((board ? 1 : 0) - view.k) * (1 - Math.exp(-(RM ? 40 : 7) * dt));
  if (!board) idleStep(dt);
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
      addFlare(tx, ty, geo.cell * 1.3, 'spark');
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
  flares.forEach((q) => { q.t += dt / q.dur; }); flares = flares.filter((q) => q.t < 1);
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
    if (sl.nope !== undefined) { sl.nope += dt; if (sl.nope > 0.42) sl.nope = undefined; }
    // 끄는 동안 움직이는 쪽으로 살짝 기울었다가 멈추면 바로 선다
    const vx = sl.px === undefined || dt <= 0 ? 0 : (sl.x - sl.px) / dt; sl.px = sl.x;
    sl.tilt = follow(sl.tilt || 0, RM || !dragging ? 0 : Math.max(-0.12, Math.min(0.12, vx * 0.00022)), 14, dt);
  });
  recFx = Math.max(0, recFx - dt); oopsFx = Math.max(0, oopsFx - dt);
  if (!toastCur && toastQ.length && board) toastCur = toastQ.shift();
  if (toastCur) { toastCur.t += dt; spring(toastCur.s, 280, 11, dt, 1); if (toastCur.t > 2.2) toastCur = null; }
  mascot.cheer = Math.max(0, mascot.cheer - dt);
  spring(mascot.hop, 220, 10, dt);
  mascot.nerv = follow(mascot.nerv, alive && board && movesLeft <= 4 ? 1 : 0, 4, dt);
  mascot.look = follow(mascot.look, drag ? Math.max(-1, Math.min(1, (drag.x - geo.cell) / (W * 0.5))) : 0, 6, dt);
}

// 정보 줄 칩 바탕(높이 32, 둥글기 8, 들어간 면)
function chipBg(x, y, w, h) {
  ctx.fillStyle = CHIP_BG; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = CHIP_LINE; ctx.lineWidth = 1; rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 7.5); ctx.stroke();
}
// 맨 위 정보 줄: 목표(줄 n/목표, 아래 얇은 진행 막대) · 꽃밭 8칸 · 점수 배수(숫자 칩이라 알약, 금색)
function drawRow(now) {
  if (geo.rowLab !== ui.t('goal')) layoutRow(); // 언어를 바꾸면 칸 너비를 다시 잡는다
  // 목표
  const g = geo.goalR; const gk = 1 + Math.max(-0.3, goal.pop.p) * 0.12; const f = clamp01(goal.n / goal.need);
  ctx.save(); ctx.translate(g.x + g.w / 2, g.y + g.h / 2); ctx.scale(gk, gk); ctx.translate(-g.x - g.w / 2, -g.y - g.h / 2);
  chipBg(g.x, g.y, g.w, g.h);
  ctx.save(); rr(ctx, g.x, g.y, g.w, g.h, 8); ctx.clip();
  ctx.fillStyle = 'rgba(255,207,74,.22)'; ctx.fillRect(g.x, g.y, g.w * f, g.h);
  ctx.fillStyle = GOLD; ctx.fillRect(g.x, g.y + g.h - 3, g.w * f, 3);
  ctx.restore();
  ctx.fillStyle = GOLD; starP(ctx, g.x + 12 + 7, g.y + g.h / 2, 8);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `600 13px ${FONT}`; ctx.fillStyle = HUD_INK2; const lab = `${ui.t('goal')} `; ctx.fillText(lab, g.x + 12 + 14 + 6, g.y + g.h / 2 + 1);
  const lw = ctx.measureText(lab).width; ctx.font = `900 14px ${FONT}`; ctx.fillStyle = HUD_INK; ctx.fillText(`${goal.n}/${goal.need}`, g.x + 12 + 14 + 6 + lw, g.y + g.h / 2 + 1);
  ctx.restore();
  // 꽃밭
  const s = geo.strip;
  chipBg(s.x, s.y, s.w, s.h);
  for (let i = 0; i < MAXF; i += 1) {
    const [cx, cy] = slotXY(i); const gd = garden[i];
    if (gd && gd.arrived) {
      const pop = 1 + Math.max(-0.4, slotPop[i].p) * 0.28;
      flower(ctx, cx, cy, Math.min(s.sd * 0.5, s.h * 0.42) * pop, gd.color, Math.sin(now * 1.6 + i) * 0.12);
    } else {
      ctx.strokeStyle = LIGHT ? 'rgba(61,39,28,.32)' : 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.4; ctx.setLineDash([2.2, 3.2]);
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(s.sd * 0.36, s.h * 0.34), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      seedGlyph(ctx, cx, cy + 1, Math.min(s.sd, s.h) * 0.15, now, i, false, 0.55);
    }
  }
  // 배수
  const ch = s.chip; const arrived = garden.filter((q) => q.arrived).length; const m = multOf(arrived);
  const pop = 1 + Math.max(-0.3, chipPop.p) * 0.14;
  ctx.save(); ctx.translate(ch.x + ch.w / 2, ch.y + ch.h / 2); ctx.scale(pop, pop);
  ctx.fillStyle = '#b48614'; rr(ctx, -ch.w / 2, -ch.h / 2 + 3, ch.w, ch.h, ch.h / 2); ctx.fill(); // 깊이 1 바닥 모서리
  ctx.fillStyle = arrived >= MAXF ? '#ffb347' : GOLD; rr(ctx, -ch.w / 2, -ch.h / 2, ch.w, ch.h, ch.h / 2); ctx.fill();
  ctx.fillStyle = '#14141f'; ctx.font = `900 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`×${m}`, 0, 1);
  ctx.restore();
}

// ---------- 시작 화면 뒤 살아 있는 장면 ----------
// 판이 반쯤 차 있고, 두 칸 조각이 빈자리에 내려앉아 씨앗 줄을 지우면 꽃이 핀다. 지운 줄은 다시 채워지고 되풀이(소리·점수·미션 없음).
const IDLE_ROW = R - 2; const IDLE_GAP = 3; const IDLE_SEED = 5; const IDLE_T = 3.6;
function idleBoard() {
  const b = Array.from({ length: R }, () => Array(C).fill(null));
  const fill = [[R - 1, [0, 1, 2, 4, 5]], [IDLE_ROW, [0, 1, 2, 5, 6]], [R - 3, [0, 1, 5, 6]], [R - 4, [0, 6]], [R - 5, [0]]];
  fill.forEach(([r, cs], k) => cs.forEach((c, j) => { b[r][c] = COLORS[(k * 3 + j * 2 + 1) % COLORS.length]; }));
  b[IDLE_ROW][IDLE_SEED] = COLORS[4];
  return b;
}
function idleStep(dt) {
  if (!idle) idle = { t: 0.6, b: idleBoard() };
  idle.t += dt;
  if (idle.t > IDLE_T) { idle.t = 0; idle.b = idleBoard(); }
}
function sceneRect() {
  if (gclock - sceneAt < 0.25) return scene;
  sceneAt = gclock;
  const st = document.querySelector('.overlay.start');
  const dk = st && !st.classList.contains('hidden') ? st.querySelector('.dock') : null;
  if (!dk) return scene;
  const top = 70; const bottom = dk.getBoundingClientRect().top - ui.canvas.getBoundingClientRect().top - 40;
  if (bottom - top > 120) scene = { top, bottom };
  return scene;
}
// 시작 화면에서는 화분 판을 그 칸에 맞게 줄여 올리고, 게임이 시작되면 제자리로 부드럽게 돌아온다
function applyView() {
  if (view.k > 0.999) return;
  const sc = sceneRect(); if (!sc) return;
  const { x0, y0, SW, SH } = geo; const bx = x0 + SW / 2; const by = y0 + SH / 2;
  const ks = Math.min(1, (sc.bottom - sc.top) / (SH + 34)); const dy = (sc.top + sc.bottom) / 2 - by;
  const k = view.k; const z = ks + (1 - ks) * k;
  ctx.translate(0, dy * (1 - k)); ctx.translate(bx, by); ctx.scale(z, z); ctx.translate(-bx, -by);
}
function drawIdle(now) {
  if (!idle) return;
  const { cell, x0, y0 } = geo; const t = idle.t; const b = idle.b;
  const land = 1.0; const clr = 1.18; const back = 2.2;
  const rowGone = t > clr && t < back;
  for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) {
    const col = b[r][c]; if (!col) continue;
    const x = x0 + c * cell; const y = y0 + r * cell;
    if (r === IDLE_ROW) {
      if (rowGone) { // 차례로 부풀었다가 터짐
        const q = clamp01((t - clr - Math.abs(c - IDLE_GAP - 0.5) * 0.05) / 0.45);
        const sz = q < 0.3 ? cell * (1 + q / 0.3 * 0.2) : cell * 1.2 * (1 - easeOutCubic((q - 0.3) / 0.7));
        if (sz > 1) tile(x + (cell - sz) / 2, y + (cell - sz) / 2, sz, col, q < 0.3 ? 1 : 1 - (q - 0.3) / 0.7);
        continue;
      }
      if (t >= back) { const q = clamp01((t - back - c * 0.06) / 0.3); if (q <= 0) continue; const sz = cell * easeOutBack(q); tile(x + (cell - sz) / 2, y + (cell - sz) / 2, sz, col); continue; }
    }
    tile(x, y, cell, col);
    if (r === IDLE_ROW && c === IDLE_SEED && t < clr) { const [cx, cy] = cellXY(c, r); seedGlyph(ctx, cx, cy + cell * 0.02, cell * 0.22, now, 3, true); }
  }
  // 빈자리 두 칸으로 내려앉는 조각
  if (t < clr) {
    const k = easeOutBack(clamp01((t - 0.15) / (land - 0.15)), 1.2); const yy = y0 + IDLE_ROW * cell - (1 - k) * cell * 2.2;
    const a = clamp01((t - 0.1) / 0.25);
    if (t > land - 0.05 && t < clr) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(x0, y0 + IDLE_ROW * cell, geo.SW, cell); ctx.globalAlpha = 1; }
    for (const dc of [0, 1]) tile(x0 + (IDLE_GAP + dc) * cell, yy, cell, COLORS[0], a);
  }
  // 줄 번쩍 + 피는 꽃
  if (rowGone) {
    const fa = 1 - clamp01((t - clr) / 0.35);
    if (fa > 0) { ctx.fillStyle = `rgba(255,236,150,${fa * 0.55})`; ctx.fillRect(x0, y0 + IDLE_ROW * cell, geo.SW, cell); }
    const bt = t - clr - 0.1; const [cx, cy] = cellXY(IDLE_SEED, IDLE_ROW);
    if (bt > 0) {
      const k = easeOutBack(clamp01(bt / 0.4)); const fade = 1 - clamp01((t - back + 0.35) / 0.35);
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#4aa84f'; ctx.lineWidth = Math.max(2, cell * 0.07); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy + cell * 0.38); ctx.lineTo(cx, cy + cell * 0.38 - cell * 0.5 * k); ctx.stroke();
      leafPair(ctx, cx, cy + cell * 0.2, cell * 0.2 * k);
      flower(ctx, cx, cy - cell * 0.12 - (t - clr) * cell * 0.25, cell * 0.44 * k, PETALS[0], bt * 1.5);
      ctx.globalAlpha = 1;
    }
  }
}

function draw(now) {
  const { cell, x0, y0, SW, SH } = geo;
  ctx.drawImage(bgCan, 0, 0, W, H);
  drawLayer(layerA, now * 5, -now * 9);
  if (board) drawRow(now);
  if (feverV > 0.02 && vigCan) { ctx.globalAlpha = feverV * (0.5 + 0.12 * Math.sin(now * 6)); ctx.drawImage(vigCan, 0, 0, W, H); ctx.globalAlpha = 1; }
  const sx = shake ? Math.sin(now * 57) * shake : 0; const sy = shake ? Math.cos(now * 43) * shake * 0.4 : 0;
  ctx.save(); ctx.translate(sx, sy); applyView();
  if (view.k > 0.999) blit(boardCan, x0 - 40, y0 - 40, SW + 80, SH + 90); else ctx.drawImage(boardCan, 0, 0, W, H);
  if (!board) drawIdle(now);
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
    const sk = sn ? `${sn[0]},${sn[1]}` : '';
    if (sk !== snapKey) { snapKey = sk; if (sk) snapAt = now; }
    if (sn) {
      // 놓일 자리: 빛나는 그림자. 새 자리에 붙을 때 자석처럼 톡 커지며 들어맞는다
      const pulse = 0.5 + 0.5 * Math.sin(now * 8);
      const gk = RM ? 1 : 0.84 + 0.16 * easeOutBack(clamp01((now - snapAt) / 0.16), 2.2);
      drag.p.s.forEach(([x, y]) => {
        const gx = x0 + (sn[0] + x + 0.5) * cell - (cell * gk) / 2; const gy = y0 + (sn[1] + y + 0.5) * cell - (cell * gk) / 2; const cell0 = cell; { const cell = cell0 * gk;
        ctx.fillStyle = light(drag.p.color, 0.2, 0.2 + pulse * 0.12);
        ctx.beginPath(); ctx.roundRect(gx + cell * 0.03, gy + cell * 0.03, cell * 0.94, cell * 0.94, cell * 0.28); ctx.fill();
        tile(gx, gy, cell, drag.p.color, 0.5);
        ctx.strokeStyle = dark(drag.p.color, 0.25, 0.55 + pulse * 0.3); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(gx + cell * 0.07, gy + cell * 0.07, cell * 0.86, cell * 0.86, cell * 0.24); ctx.stroke();
        if (seed[sn[1] + y][sn[0] + x]) { const [cx, cy] = cellXY(sn[0] + x, sn[1] + y); seedGlyph(ctx, cx, cy + cell * 0.02, cell * 0.22, now, 1, true); }
      } });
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
      ctx.globalAlpha = 0.9 * a; // 미리 만든 빛 띠를 찍기만 한다
      for (const dir of [-1, 1]) {
        const p = (s.from + 0.5) * cell + dir * k * (s.row ? SW : SH);
        if (s.row) ctx.drawImage(sweepCan, x0 + p - cell * 1.5, y0 + s.i * cell, cell * 3, cell);
        else { ctx.save(); ctx.translate(x0 + (s.i + 1) * cell, y0 + p - cell * 1.5); ctx.rotate(Math.PI / 2); ctx.drawImage(sweepCan, 0, 0, cell * 3, cell); ctx.restore(); }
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
  if (!board) return; // 시작 화면: 판만 보인다(마스코트·조각 판은 공용 덮개가 맡음)
  // 조각 칸(아래 판)
  blit(trayCan, 0, geo.trayY - 30, W, geo.trayH + 30);
  drawHold(now);
  if (tray) tray.forEach((p, i) => {
    const sl = slots[i]; if (!p || !sl || (drag && drag.i === i) || sl.lift > 0.02) return;
    const ok = !alive || fitsAnywhere(p.s);
    const colr = gray || !ok ? GRAY : p.color;
    const wx = wob(sl);
    p.s.forEach(([x, y]) => tile(sl.x + wx + x * sl.s, sl.y + y * sl.s, sl.s, colr, ok ? 1 : 0.6));
  });
  // 마스코트: 화분 판 왼쪽 위 모서리에 걸터앉음(발이 판 테두리에 닿음)
  const ms = cell * 1.05; const base = y0 - 10;
  const mood = won ? 'record' : !alive ? 'sad' : recFx > 0 ? 'record' : oopsFx > 0 ? 'oops' : mascot.cheer > 0 ? 'happy' : mascot.nerv > 0.5 ? 'worried' : 'idle';
  ctx.save(); ctx.translate(x0 + ms * 0.32, base - ms * 0.38);
  if (!alive && !won) ctx.globalAlpha = 1 - clamp01((gray - 0.6) / 0.4); // 끝 화면 마스코트와 둘이 겹치지 않게 사라짐
  drawPot(ctx, ms, mood, now, { look: mascot.look, hop: Math.max(0, mascot.hop.p) * 0.04 });
  ctx.restore();
  drawModePill(base);
  // 들어 올린 조각(돌아가는 중 포함): 그림자 + 1.05배
  if (tray) tray.forEach((p, i) => {
    const sl = slots[i]; if (!p || !sl) return;
    const dragging = drag && drag.i === i;
    if (!dragging && sl.lift <= 0.02) return;
    const lf = sl.lift; const sh = liftShadow(); const k = sl.s / sh.s; const wx = wob(sl);
    const [pw, ph] = dims(p.s); const pcx = sl.x + wx + (pw * sl.s) / 2; const pcy = sl.y + (ph * sl.s) / 2;
    ctx.save(); ctx.translate(pcx, pcy); ctx.rotate(sl.tilt || 0); ctx.translate(-pcx, -pcy);
    ctx.globalAlpha = 0.9 * lf; // 부드러운 그림자: 높이 들수록 멀리, 옅게
    p.s.forEach(([x, y]) => ctx.drawImage(sh.c, sl.x + wx + x * sl.s - sh.M * k + 7 * lf, sl.y + y * sl.s - sh.M * k + 15 * lf, (sh.s + sh.M * 2) * k, (sh.s + sh.M * 2) * k));
    ctx.globalAlpha = 1;
    p.s.forEach(([x, y]) => tile(sl.x + wx + x * sl.s, sl.y + y * sl.s, sl.s, p.color));
    ctx.restore();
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
  drawFlares();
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
  if (toastCur) drawToast(toastCur);
  if (tut.on && tut.hand && tut.hand.a > 0.01) drawHand(ctx, tut.hand.x, tut.hand.y, cell * 1.0 / 58 * 1.15, tut.hand.a, tut.hand.press);
}

// 마스코트 옆 이름표: 모드(+단계·열린 색 점). 판을 시작해 아직 조각을 안 놓았으면 눌러서 모드를 바꾼다
function canPick() { return !!(board && alive && !tut.on && placed === 0 && score === 0); }
function drawModePill(base) {
  const ms = geo.cell * 1.05; const x = geo.x0 + ms * 0.9; const h = 26; const y = base - 8 - h;
  let lab = ui.t(['modeClassic', 'modeDaily', 'modeStage'][mode]);
  if (mode === 2) lab = ui.t('stageTag', { n: curStage() + 1 });
  ctx.font = `800 12px ${FONT}`; const tw = ctx.measureText(lab).width; const dots = 3; const w = 12 + tw + 8 + dots * 9 + 6;
  const a = canPick() ? 1 : 0.8;
  ctx.save(); ctx.globalAlpha = a;
  chipBg(x, y, w, h);
  ctx.fillStyle = HUD_INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lab, x + 12, y + h / 2 + 1);
  for (let i = 0; i < dots; i += 1) { ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(x + 12 + tw + 8 + i * 9 + 3, y + h / 2, 3.4, 0, TAU); ctx.fill(); }
  ctx.restore();
  modeHit = { x: x - 4, y: y - 6, w: w + 8, h: h + 12 };
  mascotHit = { x: geo.x0 - 6, y: base - ms * 1.0, w: ms * 0.9, h: ms * 1.05 };
}
function drawToast(p) {
  const { cell } = geo; const sc = Math.max(0, p.s.p); const fade = p.t > 1.8 ? Math.max(0, 1 - (p.t - 1.8) / 0.4) : 1;
  const vars = { ...p.vars }; if (vars.name) vars.name = ui.t(vars.name);
  const txt = ui.t(p.key, vars);
  ctx.font = `900 ${cell * 0.3}px ${FONT}`;
  const pw = ctx.measureText(txt).width + cell * 0.8; const ph = cell * 0.78; const fit = Math.min(1, (W - 16) / pw);
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(geo.x0 + geo.SW / 2, geo.y0 + geo.SH * 0.3 - Math.min(1, p.t) * cell * 0.15); ctx.scale(sc * fit, sc * fit);
  ctx.fillStyle = 'rgba(61,39,28,.92)'; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, cell * 0.02);
  ctx.restore();
}
// 끝 화면에 끼워 넣는 한 줄(이번 판 지운 줄·업적·마스코트 이름). 언어를 바꾸면 다시 씀
let statLang = '';
function setStat(show = true) {
  let el = document.querySelector('.over .mg-stat');
  if (!show) { if (el) el.classList.add('hidden'); return; }
  const hero = document.querySelector('.over .hero'); if (!hero) return;
  if (!el) {
    el = document.createElement('p'); el.className = 'mg-stat';
    el.style.cssText = 'margin:2px 0 0;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,.24);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);font-size:13px;font-weight:800;color:rgba(255,255,255,.8);font-variant-numeric:tabular-nums;animation-delay:.8s';
    hero.appendChild(el);
  }
  el.classList.remove('hidden');
  el.textContent = ui.t('stat', { n: roundLines, a: achList.length, name: MASCOT_NAME[ui.lang] || MASCOT_NAME.en }); statLang = ui.lang;
}
// 못 놓는 자리에서 손을 떼면 조각이 고개를 젓듯 흔들리며 돌아간다
const wob = (sl) => (sl.nope === undefined || RM ? 0 : Math.sin(sl.nope * 42) * geo.cell * 0.09 * (1 - sl.nope / 0.42));

// 맡겨 두는 상자: 들어간 칸(둥글기 18) + 점선, 손가락이 가까이 오면 금색
function drawHold(now) {
  const h = geo.hold; const near = drag && !drag.demo && inHold(); const has = tray && tray[3];
  const k = 1 + Math.max(-0.3, holdPop.p) * 0.1;
  ctx.save(); ctx.translate(h.x + h.w / 2, h.y + h.h / 2); ctx.scale(k, k);
  ctx.fillStyle = near ? 'rgba(255,207,74,.28)' : 'rgba(0,0,0,.16)'; rr(ctx, -h.w / 2, -h.h / 2, h.w, h.h, 18); ctx.fill();
  ctx.strokeStyle = near ? GOLD : 'rgba(255,255,255,.34)'; ctx.lineWidth = near ? 2.5 : 1.6; ctx.setLineDash(has ? [] : [4, 4]); rr(ctx, -h.w / 2 + 1, -h.h / 2 + 1, h.w - 2, h.h - 2, 17); ctx.stroke(); ctx.setLineDash([]);
  if (!has && !(drag && drag.i === 3)) { // 빈 상자: 아래로 넣는 화살표
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(2, h.w * 0.06); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const a = h.w * 0.17; const bob = RM ? 0 : Math.sin(now * 3) * 1.5;
    ctx.beginPath(); ctx.moveTo(0, -a * 0.9 + bob); ctx.lineTo(0, a * 0.7 + bob); ctx.moveTo(-a * 0.7, a * 0.0 + bob); ctx.lineTo(0, a * 0.8 + bob); ctx.lineTo(a * 0.7, a * 0.0 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-a * 1.1, a * 1.25); ctx.lineTo(a * 1.1, a * 1.25); ctx.stroke();
  }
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
  // 메달 알약: 효과라 단순하게(2026-12-06) 본색 한 단 + 아래 그늘 한 단 + 윗모서리 빛 한 줄 + 깔끔한 테두리(3단 그라데이션·광택 띠 뺌, 매 프레임 그라데이션 안 만듦)
  ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 - h * 0.16, w, h, h / 2); ctx.fill();
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h * 0.45); ctx.clip();
  ctx.strokeStyle = 'rgba(255,248,210,.95)'; ctx.lineWidth = Math.max(2, h * 0.08); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 + h * 0.05, w, h, h / 2); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#a85a08'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.stroke();
  ctx.fillStyle = '#7a3e00'; starP(ctx, -w * 0.26, 0, h * 0.32);
  ctx.font = `900 ${h * 0.68}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`×${b.n}`, w * 0.1, h * 0.04);
  ctx.restore();
}

// 판 시작 전(조각을 아직 안 놓았을 때) 모드를 바꾸고 새로 시작한다
function cycleMode() {
  mode = (mode + 1) % 3; sv('mode', mode); reset();
  toast('modeSet', { name: ['modeClassic', 'modeDaily', 'modeStage'][mode] });
  sound.beep(520, 0.05, 'sine', 0.06);
}
// 마스코트를 누르면 열린 색을 돌아가며 바꾼다. 안 열린 색이면 열리는 점수를 알려 준다
function cycleTheme() {
  let nx = themeI;
  for (let k = 0; k < PAL.length; k += 1) { nx = (nx + 1) % PAL.length; if (recBest >= THEME_NEED[nx]) break; }
  if (nx === themeI) { const lock = THEME_NEED.find((n) => recBest < n); if (lock) toast('themeLock', { n: lock }); return; }
  setTheme(nx); reset(); toast('themeSet', { name: `th${themeI}` });
  sound.beep(620, 0.05, 'sine', 0.06);
}
function pt(e) { const r = ui.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

ui = mountShell({
  id: 'blockfill', name: 'Rowburst', color: '#F0C29E', accent: '#833916', theme: THEME, aiArt: true,
  strings: STR,
  noIdleDemo: () => tut.on && alive, // 이 게임 첫 판 손가락 시범이 도는 동안 공용 '3초 시범'을 끈다
  demo: 'drag',
  music: { bpm: 108, key: 'A', scale: 'pentatonic', mood: 'bright' }, events: ['clear', 'combo'],
  drawMascot(g, s, mood, t) { g.save(); g.translate(0, -s * 0.1); drawPot(g, s, mood, t); g.restore(); },
  drawCardArt(g, CW) {
    const s = 100; const x0 = (CW - s * C) / 2;
    const put = (cells, y0, alpha) => cells.forEach(([c, r, k]) => { g.globalAlpha = alpha; paintTile(g, x0 + c * s, y0 + r * s, s, COLORS[k]); });
    put([[0, 0, 0], [1, 0, 0], [2, 0, 0], [5, 0, 1], [6, 0, 1], [6, 1, 1], [0, 1, 3]], 380, 0.55);
    put([[0, 0, 2], [1, 0, 2], [1, 1, 2], [3, 1, 4], [4, 1, 4], [5, 1, 4], [4, 0, 4], [6, 0, 5], [6, 1, 5], [5, 1, 6]], 1060, 0.55);
    g.globalAlpha = 1;
    [[110, 760, 46, 0], [960, 820, 56, 1], [210, 1010, 40, 4], [880, 1000, 44, 2]].forEach(([x, y, r, k]) => flower(g, x, y, r, PETALS[k]));
    g.save(); g.translate(CW / 2, 400); drawPot(g, 190, 'happy', 0.2); g.restore();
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
  const inR = (h) => h && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h;
  if (y < geo.trayY - geo.cell * 0.5) {
    if (canPick()) { if (inR(modeHit)) { cycleMode(); return; } if (inR(mascotHit)) { cycleTheme(); return; } }
    return;
  }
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
  else { sound.beep(160, 0.05, 'square', 0.04); if (slots[i]) slots[i].nope = 0; if (alive && !drag) oopsFx = 0.9; }
});
ui.canvas.addEventListener('pointercancel', (e) => { if (drag && !drag.demo && e.pointerId === drag.id) drag = null; });
requestAnimationFrame(frame);
