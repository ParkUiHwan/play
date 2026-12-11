import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '하늘까지 쌓아 보세요', how: '탭해서 블록을 내려 최대한 높이 쌓아 보세요! 딱 맞추면 다시 넓어져요.', floor: '{n}층 · {z}', wider: '넓어졌어요!', stat: '퍼펙트 {n}번 · 최대 콤보 {c} · 업적 {a}/10',
    modeClassic: '클래식', modeDaily: '오늘의 탑', modeGoal: '목표', modeSet: '{name} 모드', goalChip: '목표 {n}층', goalClear: '목표 {n}층 달성!', goalAll: '목표를 다 깼어요!', dailyBest: '오늘 최고 {n}층',
    ach: '업적 · {name}', themeSet: '{name} 색', themeNew: '새 색 열림 · {name}', themeLock: '최고 {n}층이면 열려요',
    goldTip: '금 블록! 딱 맞추면 크게 넓어져요', featherTip: '깃털 블록! 천천히 움직여요',
    th0: '철재', th1: '노을', th2: '민트', th3: '밤하늘',
    z0: '낮은 구름', z1: '구름 위', z2: '센바람', z3: '성층권', z4: '오로라', z5: '별밭', z6: '달 궤도', z7: '먼 우주',
    a_p1: '첫 퍼펙트', a_c5: '콤보 ×5', a_c10: '콤보 ×10', a_f25: '25층 도착', a_f50: '50층 도착', a_f100: '100층 도착', a_gold: '금 블록 퍼펙트', a_daily: '오늘의 탑 10층', a_g3: '목표 3단계', a_best: '내 기록 넘기기' },
  en: { subtitle: 'Stack it sky-high', how: 'Tap to drop the block. Stack as high as you can! Land it perfectly and the block grows back.', floor: 'Floor {n} · {z}', wider: 'Wider!', stat: 'Perfect ×{n} · Best combo {c} · Badges {a}/10',
    modeClassic: 'Classic', modeDaily: 'Daily tower', modeGoal: 'Goal', modeSet: '{name} mode', goalChip: 'Goal: floor {n}', goalClear: 'Floor {n} reached!', goalAll: 'Every goal cleared!', dailyBest: 'Today best {n}',
    ach: 'Badge · {name}', themeSet: '{name} colors', themeNew: 'New colors · {name}', themeLock: 'Reach floor {n} to unlock',
    goldTip: 'Gold slab! Land it perfectly to grow big', featherTip: 'Feather slab! It drifts slowly',
    th0: 'Steel', th1: 'Sunset', th2: 'Mint', th3: 'Night sky',
    z0: 'Low clouds', z1: 'Above the clouds', z2: 'High winds', z3: 'Stratosphere', z4: 'Aurora', z5: 'Starfield', z6: 'Moon orbit', z7: 'Deep space',
    a_p1: 'First perfect', a_c5: 'Combo ×5', a_c10: 'Combo ×10', a_f25: 'Floor 25', a_f50: 'Floor 50', a_f100: 'Floor 100', a_gold: 'Gold perfect', a_daily: 'Daily tower 10', a_g3: 'Goal stage 3', a_best: 'Beat your best' },
  zh: { subtitle: '一直叠到云上去', how: '点击放下方块，尽可能叠高！完美对齐还能变宽。', floor: '{n} 层 · {z}', wider: '变宽了！', stat: '完美 {n} 次 · 最高连击 {c} · 成就 {a}/10',
    modeClassic: '经典', modeDaily: '今日之塔', modeGoal: '目标', modeSet: '{name}模式', goalChip: '目标 {n} 层', goalClear: '达成 {n} 层！', goalAll: '目标全部达成！', dailyBest: '今日最高 {n} 层',
    ach: '成就 · {name}', themeSet: '{name}配色', themeNew: '解锁新配色 · {name}', themeLock: '最高叠到 {n} 层就解锁',
    goldTip: '金块！完美对齐会大大变宽', featherTip: '羽毛块！动得很慢哦',
    th0: '钢铁', th1: '晚霞', th2: '薄荷', th3: '夜空',
    z0: '低云', z1: '云海之上', z2: '高空风', z3: '平流层', z4: '极光带', z5: '星海', z6: '月亮轨道', z7: '深空',
    a_p1: '第一次完美', a_c5: '连击 ×5', a_c10: '连击 ×10', a_f25: '到达 25 层', a_f50: '到达 50 层', a_f100: '到达 100 层', a_gold: '金块完美', a_daily: '今日之塔 10 层', a_g3: '目标第 3 关', a_best: '刷新自己的纪录' },
};

// ---------- 정해진 값 ----------
const SLAB_H = 26;           // 블록 앞면 높이(규칙과 같은 값)
const DX = 8; const DY = 7;  // 윗면·옆면 깊이(입체감)
const BASE = 74;             // 땅 높이(화면 아래에서)
const TAU = Math.PI * 2;
// 2026-12-08 색 네 벌(처음 철재, 최고 층으로 열림). 한 벌에 색 6개, 층마다 이웃 색으로 부드럽게 넘어간다.
// 사진 하늘(아침 옥상 → 높은 하늘 → 우주)과 어울리게 채도는 중간, 앞면 밝기 50~56%. 강조색은 하나(#245B79 바다 남색)
const THEMES = [
  { hues: [204, 196, 212, 22, 36, 14], S: 40, L: 52, need: 0 },     // 철재: 강철 파랑 + 녹 주황
  { hues: [14, 28, 40, 352, 6, 32], S: 52, L: 55, need: 15 },       // 노을
  { hues: [168, 182, 196, 156, 176, 190], S: 40, L: 50, need: 30 }, // 민트
  { hues: [248, 262, 232, 280, 222, 256], S: 36, L: 56, need: 50 }, // 밤하늘
];
const ACCENT = '#245B79';
const rmq = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = rmq.matches;
try { rmq.addEventListener('change', (e) => { reduce = e.matches; }); } catch { /* 옛 브라우저 */ }
const maxParts = () => (reduce ? 60 : 200);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const easeOutBack = (x) => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const easeOutCubic = (x) => 1 - (1 - x) ** 3;
const rnd = (a, b) => a + Math.random() * (b - a);

let ui; let ctx; let W = 360; let H = 640;
let stack = null; let cur = null; let dir = 1; let speed = 2.2; let combo = 0; let alive = false; let score = 0; let hue0 = 200;
let camY = 0; let camTarget = 0; let skyY = 0; let skyTarget = 0; let zoom = 1; let zoomTarget = 1;
let falling = []; let parts = []; let rings = []; let pops = [];
let shake = 0; let T = 0;
// 높이 목표(10·25·50층), 지난 최고 높이 선, 넓어짐 표시
// 2026-12-08 목표 층 3 → 8, 하늘 빛 4 → 9(구간 이름 8개 z0~z7)
const MILES = [5, 10, 15, 25, 35, 50, 75, 100];
const TINTS = [[0, 0, 0, 0], [255, 236, 210, 0.06], [70, 200, 225, 0.12], [120, 170, 255, 0.13], [60, 90, 200, 0.14], [110, 255, 190, 0.12], [170, 115, 255, 0.16], [200, 210, 255, 0.14], [255, 200, 110, 0.18]];
let bestH = 0; let msDone = 0; let beatBest = false; let banner = null; let tags = []; const tint = [0, 0, 0, 0];
let stars = []; let clouds = []; let hills = []; let auroraC = null; let auroraG = null;
let curV = 0; // 움직이는 블록의 부드러운 속도(잔상용, px/초)
// 2026-12-04 구조 개편: 화면 짜임용 상태(규칙과 무관)
const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "PingFang SC", "Noto Sans SC", sans-serif';
let overIn = 0;              // 떨어진 뒤 끝 화면까지 남은 시간(초). 일시 정지 동안 같이 멈춘다(setTimeout 대신)
let perfN = 0; let comboMax = 0; // 끝 화면 한 줄(퍼펙트 수·최고 콤보)
let gS = 0; let gSTarget = 0; let freeB = 0; let freeAt = -1; // 땅이 놓이는 화면 높이(시작·끝 화면은 아래 판 위로 올림)
let lumiA = 1;               // 캔버스 루미 보이기(시작·끝 화면은 껍데기 마스코트가 있어 숨김)
let demo = null;             // 시작 화면 뒤 살아 있는 장면: 블록이 오가다 손가락 시범에 맞춰 딱 맞게 내려앉는다
let rulerA = 0;              // 왼쪽 층 눈금 보이기
let rulerS = 0;              // 2026-12-06 눈금의 '지금 꼭대기' 표시가 툭 뛰지 않고 미끄러져 오르는 값(층)
let msPop = null;            // 2026-12-06 목표 층에 닿은 순간 눈금 위 금별이 터지는 효과 { n, t }

const lumi = { x: 0, y: 0, vx: 0, vy: 0, hop: 0, hopV: 0, rot: 0, rotV: 0, sq: 0, spin: 1, mood: 'hello', moodT: 0, look: 0, init: false };

// ---------- 2026-12-08 모드·업적·색 벌(저장 칸은 모두 mg.sky-slab. 로 시작, 개인정보 없음) ----------
// mode(0 클래식 1 오늘의 탑 2 목표) stage(목표 단계) ach(업적 목록) theme(고른 색 벌) seen(특수 블록 설명 본 것) daily({d, s} 오늘 최고)
const KP = 'mg.sky-slab.';
const ld = (k, d) => { try { const v = localStorage.getItem(KP + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const sv = (k, v) => { try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
const ACH_IDS = ['p1', 'c5', 'c10', 'f25', 'f50', 'f100', 'gold', 'daily', 'g3', 'best'];
const GOALS = [8, 12, 16, 20, 25, 30, 35, 40, 50, 60, 75, 100]; // 목표 모드 12단계
const MODE_KEYS = ['modeClassic', 'modeDaily', 'modeGoal'];
let mode = clamp(Number(ld('mode', 0)) || 0, 0, 2);
let stage = clamp(Number(ld('stage', 0)) || 0, 0, GOALS.length);
let achList = (() => { const a = ld('ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
let themeI = clamp(Number(ld('theme', 0)) || 0, 0, THEMES.length - 1);
let seen = ld('seen', {}); if (!seen || typeof seen !== 'object') seen = {};
let toastQ = []; let modeHit = null; let themeHit = null; let seedS = 1; let wonGoal = false;
const goalTarget = () => (stage >= GOALS.length ? 0 : GOALS[stage]);
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function rng() { if (mode !== 1) return Math.random(); seedS = (seedS * 1664525 + 1013904223) >>> 0; return seedS / 4294967296; } // 오늘의 탑: 날짜로 시작하는 같은 수열
function readBest() { try { return Number(JSON.parse(localStorage.getItem('mg.best.sky-slab'))) || 0; } catch { return 0; } }
function toast(key, vars = {}) { if (toastQ.length < 4) toastQ.push({ key, vars, t: 0 }); }
function unlock(id) { if (achList.includes(id)) return; achList.push(id); sv('ach', achList); toast('ach', { name: `a_${id}` }); }
if (themeI > 0 && readBest() < THEMES[themeI].need) themeI = 0;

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
  gr.addColorStop(0, 'rgba(255,255,255,.24)'); gr.addColorStop(0.4, 'rgba(255,255,255,0)');
  gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)');
  g.fillStyle = gr; g.fillRect(0, 0, 2, 64); return c;
})();

function makeGlow(rgb) {
  const [c, g] = mk(64, 64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.22, `rgba(${rgb},.5)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
}
const glowW = makeGlow('255,255,255');
const glowGold = makeGlow('255,214,140');

// 땅 그라데이션(매 프레임 새로 만들지 않게)
const groundC = (() => {
  const [c, g] = mk(2, BASE); const gr = g.createLinearGradient(0, 0, 0, BASE);
  // 2026-12-06 실사 방향: 떠 있는 섬 대신 공사 현장 옥상 콘크리트 바닥
  gr.addColorStop(0, '#a9a7a1'); gr.addColorStop(1, '#77756f');
  g.fillStyle = gr; g.fillRect(0, 0, 2, BASE); return c;
})();

// 맞닿은 그늘: 움직이는 블록 바로 밑, 아래 블록 앞면 윗부분이 살짝 어두워진다
const contactC = (() => {
  const [c, g] = mk(2, 32); const gr = g.createLinearGradient(0, 0, 0, 32);
  gr.addColorStop(0, 'rgba(20,8,40,.34)'); gr.addColorStop(0.45, 'rgba(20,8,40,.12)'); gr.addColorStop(1, 'rgba(20,8,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 2, 32); return c;
})();

// 2026-12-06 화면 가장자리 예고 빛: 움직이는 블록이 화면 밖에 걸쳐 있을 때 그 쪽 가장자리가 옅게 밝아진다(왼쪽 기준, 오른쪽은 뒤집어 씀)
const edgeC = (() => {
  const [c, g] = mk(32, 2); const gr = g.createLinearGradient(0, 0, 32, 0);
  gr.addColorStop(0, 'rgba(255,246,220,.9)'); gr.addColorStop(0.35, 'rgba(255,246,220,.35)'); gr.addColorStop(1, 'rgba(255,246,220,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 2); return c;
})();

const cloudSprite = (() => {
  const [c, g] = mk(256, 112);
  [[58, 72, 44], [104, 56, 54], [158, 60, 50], [204, 76, 36], [128, 80, 52]].forEach(([x, y, r]) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  });
  return c;
})();

// ---------- 그린 그림(2026-12-05 전문가급 그래픽) ----------
// 하늘 세 장, 떠 있는 섬, 오팔 결, 루미 세 표정, 구름 셋, 빛 효과. 아직 안 왔으면 위의 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
// 2026-12-06 의환 님 '게임마다 현실 공간·실사': 하늘 세 장은 실사 사진(옥상 아침 하늘 → 높은 하늘 → 우주), 섬 그림은 쓰지 않음(콘크리트 옥상)
// 2026-12-08 마스코트는 그림 파일 대신 코드로 그린 「고르미」(lumi_*.webp 뺌)
const ART_FILES = ['sky_low', 'sky_high', 'sky_space',
  'fx_spark', 'fx_orb', 'fx_rays', 'fx_glint', 'fx_ring', 'fx_glitter'];
ART_FILES.forEach((n) => {
  const im = new Image(); im.decoding = 'async';
  im.onload = () => { ART[n] = n.startsWith('cloud_') ? (lumaToAlpha(im) || im) : im; };
  im.src = `art/${n}.webp`;
});
const ISLE_TOP = 0.12;     // 섬 그림에서 풀밭 윗면이 놓인 높이(그림 높이에 대한 비율, 2026-12-05 잼)

// 블록 면: 층 색마다 앞면·윗면·옆면 세 장을 한 번 구워 둔다. 2026-12-05 의환 님 "불필요한 현실감 디테일은 안 살려도 돼": 놀이 판단 요소라 속 결 없이 색과 명암만(색 4도 단위, 최대 90장 넘으면 비움)
const slabTiles = new Map();
const TILE_W = 192;
function slabTile(hue, kind = '') {
  const hq = Math.round(hue / 4) * 4 % 360;
  const TH = THEMES[themeI];
  const key = `${themeI}|${kind}|${hq}`;
  let t = slabTiles.get(key);
  if (t) return t;
  if (slabTiles.size > 90) slabTiles.clear();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const hh = kind === 'gold' ? 42 : hq;
  const face = (L, S, h) => {
    const [c, g] = mk(Math.round(TILE_W * dpr), Math.round(h * dpr)); g.scale(dpr, dpr);
    // 바탕: 위가 밝고 아래로 깊어지는 보석 색
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, `hsl(${hh},${S}%,${Math.min(96, L + 12)}%)`);
    gr.addColorStop(0.55, `hsl(${hh},${S}%,${L}%)`);
    gr.addColorStop(1, `hsl(${(hh + 14) % 360},${Math.min(100, S + 8)}%,${Math.max(8, L - 14)}%)`);
    g.fillStyle = gr; g.fillRect(0, 0, TILE_W, h);
    return c;
  };
  // 특수 블록: 금(맑은 금빛), 깃털(밝고 옅게)
  const S = kind === 'gold' ? 78 : kind === 'feather' ? Math.max(14, TH.S - 22) : TH.S;
  const L = kind === 'gold' ? 54 : kind === 'feather' ? Math.min(74, TH.L + 16) : TH.L;
  t = { front: face(L, S, SLAB_H), top: face(L + 24, S - 4, DY + 2), side: face(L - 20, S - 8, SLAB_H + DY), pats: new WeakMap(), dpr };
  slabTiles.set(key, t);
  return t;
}
function tilePat(g, t, which) {
  let m = t.pats.get(g);
  if (!m) { m = {}; t.pats.set(g, m); }
  if (!m[which]) m[which] = g.createPattern(t[which], 'repeat');
  return m[which];
}
// 결이 블록에 붙어 다니게: 패턴 원점을 블록 왼쪽 위로 옮긴다
function fillPat(g, pat, ox, oy, dpr) {
  if (pat.setTransform) pat.setTransform(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, ox, oy]));
  g.fillStyle = pat;
}

// 블록 위 빛: 윗가장자리 깎은 면(밝게), 아래 안쪽 그늘, 오른쪽 노을 테두리
const slabLight = (() => {
  const [c, g] = mk(2, 64); const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.07, 'rgba(255,255,255,.22)'); gr.addColorStop(0.3, 'rgba(255,255,255,.04)');
  gr.addColorStop(0.62, 'rgba(0,0,0,0)'); gr.addColorStop(0.86, 'rgba(10,0,30,.16)'); gr.addColorStop(1, 'rgba(10,0,30,.34)');
  g.fillStyle = gr; g.fillRect(0, 0, 2, 64); return c;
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
// 색 벌의 여섯 색을 4층마다 다음 색으로 부드럽게 넘긴다(가까운 색끼리만 섞음)
function hueAt(i) {
  const hs = THEMES[themeI].hues; const u = hue0 + i / 4; const k = Math.floor(u); const f = u - k;
  const a = hs[k % hs.length]; const b = hs[(k + 1) % hs.length]; const d = ((b - a + 540) % 360) - 180;
  if (Math.abs(d) > 60) return a; // 먼 색(파랑 → 주황)은 섞지 않고 다음 묶음에서 바로 바꾼다(가운데 보라·초록 띠가 생기지 않게)
  return (a + d * f + 360) % 360;
}
// 특수 블록: 7층마다 금 블록(딱 맞추면 크게 넓어짐), 8층부터 가끔 깃털 블록(느리게 움직임)
function kindAt(n) {
  if (n >= 6 && n % 7 === 0) return 'gold';
  if (n >= 8 && rng() < 0.12) return 'feather';
  return '';
}

function preview() {
  hue0 = Math.floor(Math.random() * 6);
  const baseW = maxW();
  stack = [];
  for (let i = 0; i < 3; i += 1) stack.push({ x: (W - baseW) / 2, w: baseW, y: i * SLAB_H, hue: hueAt(i), land: 1, perf: i ? 1 : 0 });
  cur = null; alive = false; camY = 0; camTarget = 0; zoomTarget = 1; score = 0; falling = [];
  demo = { side: 1, phPrev: 0, has: false };
  setMood('hello', 0);
}

function reset() {
  seedS = today() >>> 0; wonGoal = false;
  hue0 = mode === 1 ? Math.floor(rng() * 6) : Math.floor(Math.random() * 6);
  const baseW = maxW();
  stack = [{ x: (W - baseW) / 2, w: baseW, y: 0, hue: hueAt(0), land: 1 }];
  bestH = readBest();
  msDone = 0; msPop = null; rulerS = 0; beatBest = false; banner = null; tags = []; demo = null; overIn = 0; perfN = 0; comboMax = 0; setStat(false);
  combo = 0; score = 0; speed = 2.2; camTarget = 0; skyTarget = 0; zoomTarget = 1; falling = []; alive = true;
  parts = []; rings = []; pops = []; setMood('idle', 0); lumi.rot = 0; lumi.rotV = 0;
  spawn();
}

function spawn() {
  const top = stack[stack.length - 1];
  dir = stack.length % 2 ? 1 : -1;
  const kind = kindAt(stack.length);
  cur = { x: dir > 0 ? -top.w * 0.5 : W - top.w * 0.5, w: top.w, y: top.y + SLAB_H, hue: hueAt(stack.length), kind };
  curV = dir * speed * 60 * kMul();
  if (kind && !seen[kind]) { seen[kind] = 1; sv('seen', seen); toast(kind === 'gold' ? 'goldTip' : 'featherTip'); }
}
const kMul = () => (cur && cur.kind === 'feather' ? 0.58 : 1);
// 마스코트 기분: 정한 시간 동안 그 표정, 지나면 기본(게임 중 기다림·좁으면 걱정, 끝나면 슬픔)
function setMood(m, dur = 0.9) { lumi.mood = m; lumi.moodT = dur; }
function baseMood() {
  if (!alive) return demo ? 'hello' : wonGoal ? 'record' : 'sad';
  const top = stack && stack[stack.length - 1];
  return top && top.w < maxW() * 0.32 ? 'worried' : 'idle';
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
    addPart({ x, y: y + rnd(0, SLAB_H), vx: side * rnd(20, 120), vy: rnd(-40, 80), g: -420, life: 0, max: rnd(0.35, 0.7), s: rnd(2, 4), rot: rnd(0, TAU), rv: rnd(-8, 8), kind: 'chip', col: `hsl(${hue},34%,${rnd(55, 75)}%)` });
  }
}

// 번쩍임은 껍데기의 api.flash 로만(모든 게임 합쳐 1초 3번 제한, 줄어든 움직임이면 절반 세기)
function flash(a, rgb = '255,255,255') { if (ui && ui.flash) ui.flash(`rgba(${rgb},${a})`, 150); }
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
    falling.push({ x: cur.x, w: cur.w, y: cur.y, y0: cur.y, vy: 0, vx: dir * 90, rot: 0, rv: dir * rnd(2.4, 3.4), hue: cur.hue, kind: cur.kind });
    alive = false; sound.beep(160, 0.3, 'sawtooth', 0.12);
    bump(9); ui.feel('fail', { sound: false });
    setMood('sad', 0); lumi.rotV += 10; cur = null;
    roundEnd();
    overIn = 0.65;
    return;
  }
  const topY = cur.y + SLAB_H; let grewNow = false; let cutSide = 0;
  if (Math.abs(cur.x - top.x) < 5) {
    combo += 1; perfN += 1; comboMax = Math.max(comboMax, combo);
    cur.x = top.x;
    let w = top.w;
    if (combo >= 3) w = Math.min(w + 8, maxW() * 1.1);
    if (cur.kind === 'gold') { w = Math.min(Math.max(w, top.w + 22), maxW() * 1.1); unlock('gold'); }
    const grew = w > top.w;
    cur.x -= (w - top.w) / 2; cur.w = w;
    perfectTone(Math.min(combo, 12)); ui.feel(combo >= 3 ? 'combo' : 'perfect', { sound: false });
    const cx = cur.x + cur.w / 2;
    rings.push({ x: cx, y: topY, r0: cur.w * 0.3, r1: cur.w * 0.72 + 24, life: 0, max: 0.55, rgb: '255,246,214', w: 3 });
    if (combo >= 3) rings.push({ x: cx, y: topY, r0: cur.w * 0.45, r1: cur.w * 1.0 + 34, life: -0.08, max: 0.7, rgb: '255,214,140', w: 2 });
    sparkle(cur.x, topY, 7, cur.hue); sparkle(cur.x + cur.w, topY, 7, cur.hue); sparkle(cx, topY, 6, cur.hue, 1.4);
    flash(combo >= 3 ? 0.2 : 0.12, combo >= 3 ? '255,220,150' : '255,255,255');
    pops.push({ x: cx, y: topY + SLAB_H + 96, n: combo, life: 0, max: 1.1 });
    // 2026-12-06 「넓어졌어요!」는 루미 몸과 겹치지 않게 루미와 같은 높이 옆(다음 블록이 오지 않는 쪽)에 띄운다
    if (grew) { grewNow = true; tags.push({ x: cx, side: (stack.length + 1) % 2 ? 1 : -1, y: topY + SLAB_H + 37, txt: ui.t('wider'), life: 0, max: 1.0 }); rings.push({ x: cx, y: topY, r0: cur.w * 0.5, r1: cur.w * 0.5 + 46, life: 0, max: 0.5, rgb: '255,226,150', w: 4 }); }
    lumi.hopV = combo >= 3 ? 470 : 380; if (combo >= 3) lumi.spin = 0;
    setMood('happy', 1.1);
    unlock('p1'); if (combo >= 5) unlock('c5'); if (combo >= 10) unlock('c10');
    ui.event('perfect'); ui.event('combo', combo); if (combo >= 3) ui.fever(true);
  } else {
    combo = 0; ui.fever(false);
    const cutX = cur.x < top.x ? cur.x : right;
    const cutW = cur.w - overlap;
    const side = cur.x < top.x ? -1 : 1;
    falling.push({ x: cutX, w: cutW, y: cur.y, y0: cur.y, vy: 0, vx: side * 72, rot: 0, rv: side * rnd(1.8, 3), hue: cur.hue, kind: cur.kind });
    dust(side < 0 ? left : right, cur.y, 10, cur.hue, side);
    cur.x = left; cur.w = overlap; cutSide = side;
    sound.beep(330, 0.06, 'square', 0.08); ui.feel('good', { sound: false });
    bump(3); lumi.rotV += side * 7; setMood('oops', cutW > cur.w * 0.5 ? 1.1 : 0.7);
  }
  stack.push({ x: cur.x, w: cur.w, y: cur.y, hue: cur.hue, kind: cur.kind, land: 0, grow: grewNow ? 1 : 0, cut: cutSide, cutT: cutSide ? 1 : 0, perf: cutSide ? 0 : 1 });
  score = stack.length - 1; ui.setScore(score); checkGoals();
  speed = Math.min(2.2 + score * 0.09, 7.5);
  camTarget = Math.max(0, cur.y - H * 0.45);
  skyTarget = camTarget;
  // 목표 모드: 목표 층에 닿으면 그 판은 깬 것으로 끝(다음 단계 열림)
  if (mode === 2 && goalTarget() && score >= goalTarget()) {
    wonGoal = goalTarget(); stage += 1; sv('stage', stage); if (stage >= 3) unlock('g3');
    alive = false; cur = null; setMood('record', 0); lumi.spin = 0; lumi.hopV = 560;
    ui.feel('big', { sound: false }); sound.beep(1047, 0.18, 'triangle', 0.1); setTimeout(() => sound.beep(1568, 0.25, 'sine', 0.09), 110);
    roundEnd(); overIn = 0.9;
    return;
  }
  spawn();
}

// 판이 끝날 때(떨어짐·목표 달성): 오늘의 탑 기록, 새 색 벌 열림 알림
function roundEnd() {
  if (mode === 1) {
    const dd = ld('daily', null); if (!dd || dd.d !== today() || score > dd.s) sv('daily', { d: today(), s: score });
    if (score >= 10) unlock('daily');
  }
  const old = readBest();
  THEMES.forEach((th, i) => { if (i > 0 && score >= th.need && old < th.need) toast('themeNew', { name: `th${i}` }); });
}

// 10·25·50층 도달: 하늘 빛이 바뀌고 작은 축하. 지난 최고 높이를 넘으면 한 번 더.
function say(txt, kind) { banner = { txt, kind, t: 0 }; }
function checkGoals() {
  while (msDone < MILES.length && score >= MILES[msDone]) {
    const n = MILES[msDone]; msDone += 1;
    say(ui.t('floor', { n, z: ui.t(`z${msDone - 1}`) }), 'floor'); msPop = { n, t: 0 };
    if (n >= 25) unlock('f25'); if (n >= 50) unlock('f50'); if (n >= 100) unlock('f100');
    const y = cur ? cur.y : stack[stack.length - 1].y; const cx = W / 2;
    rings.push({ x: cx, y, r0: 20, r1: W * 0.7, life: 0, max: 0.9, rgb: '255,230,170', w: 4 });
    sparkle(cx - 70, y, 8, 48, 1.3); sparkle(cx + 70, y, 8, 48, 1.3); sparkle(cx, y + 20, 8, 200, 1.5);
    ui.feel('clear', { sound: false });
    sound.beep(659, 0.12, 'triangle', 0.1); setTimeout(() => sound.beep(880, 0.12, 'triangle', 0.09), 90); setTimeout(() => sound.beep(1319, 0.2, 'sine', 0.08), 190);
    lumi.spin = 0; lumi.hopV = 520; setMood('happy', 1.2);
  }
  if (bestH > 0 && !beatBest && score > bestH) {
    beatBest = true; say(ui.t('newBest'), 'best');
    ui.feel('big', { sound: false }); sound.beep(1047, 0.18, 'triangle', 0.1); setTimeout(() => sound.beep(1568, 0.25, 'sine', 0.09), 110);
    lumi.spin = 0; lumi.hopV = 560; setMood('record', 1.8); unlock('best');
  }
}

// 끝나면 탑 전체가 보이게 천천히 물러난다
function reveal() {
  const top = stack[stack.length - 1];
  const need = top.y + SLAB_H * 3 + 70;
  camTarget = 0;
  // 아래 판 위 빈 자리(땅 ~ 화면 위 64px)에 탑 전체가 들어오게
  const room = Math.max(120, freeBottom() - 12 - 64);
  zoomTarget = clamp(room / need, 0.16, 1);
}

// ---------- 화면 짜임 도우미 ----------
const isOut = () => { const a = document.getElementById('app'); return !!(a && a.classList.contains('out')); };
// 시작·끝 화면에서 아래 판(.dock)에 가리지 않는 캔버스 높이(px). 게임 중이면 H
function freeBottom() {
  if (!isOut() || !ui) return H;
  const now = performance.now();
  if (now - freeAt > 200 || freeAt < 0) {
    freeAt = now;
    const d = document.querySelector('.start:not(.hidden) .dock, .over:not(.hidden) .dock');
    if (d) { const st = ui.canvas.getBoundingClientRect(); freeB = clamp(d.getBoundingClientRect().top - st.top, H * 0.3, H); } else freeB = H;
  }
  return freeB;
}
// 손가락 시범(껍데기 CSS 움직임 1.5초, 42% 에서 누름)과 같은 박자. 못 읽으면 자체 시계
function tapPhase() {
  try {
    const h = document.querySelector('.start:not(.hidden) .demo .hand');
    const an = h && h.getAnimations && h.getAnimations()[0];
    if (an && typeof an.currentTime === 'number') return (an.currentTime % 1500) / 1500;
  } catch { /* */ }
  return (T % 1.5) / 1.5;
}
// 끝 화면에 게임이 끼워 넣는 한 줄(퍼펙트 수 · 최고 콤보). 언어를 바꾸면 다시 씀
let statLang = '';
function setStat(show = true) {
  let el = document.querySelector('.over .ss-stat');
  if (!show) { if (el) el.classList.add('hidden'); return; }
  const hero = document.querySelector('.over .hero'); if (!hero) return;
  if (!el) {
    el = document.createElement('p'); el.className = 'ss-stat';
    el.style.cssText = 'margin:2px 0 0;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,.24);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);font-size:13px;font-weight:800;color:rgba(255,255,255,.74);font-variant-numeric:tabular-nums;animation-delay:.8s';
    hero.appendChild(el);
  }
  el.classList.toggle('hidden', perfN === 0 && !achList.length);
  el.textContent = ui.t('stat', { n: perfN, c: comboMax, a: achList.length }); statLang = ui.lang;
}

// 시작 화면 장면: 블록이 한쪽에서 미끄러져 와 손가락이 누르는 순간 딱 맞게 내려앉는다(소리·진동 없음)
function demoStep() {
  const ph = tapPhase();
  const top = stack[stack.length - 1];
  const A = Math.min(W * 0.36, 150);
  if (ph >= 0.42 && ph < 0.55) {
    if (demo.has) {
      demo.has = false;
      const nb = { x: top.x, w: top.w, y: top.y + SLAB_H, hue: hueAt(stack.length), land: 0, perf: 1 };
      stack.push(nb);
      const cx = nb.x + nb.w / 2; const ty = nb.y + SLAB_H;
      rings.push({ x: cx, y: ty, r0: nb.w * 0.3, r1: nb.w * 0.72 + 24, life: 0, max: 0.55, rgb: '255,246,214', w: 3 });
      sparkle(nb.x, ty, 4, nb.hue); sparkle(nb.x + nb.w, ty, 4, nb.hue);
      if (stack.length > 32) { preview(); return; }
      const view = Math.max(120, (gS - 84) / Math.max(zoom, 0.2));
      camTarget = Math.max(0, (stack.length + 1.5) * SLAB_H - view);
    }
    cur = null;
  } else {
    if (!demo.has) { demo.has = true; demo.side = -demo.side; }
    const u = (((ph - 0.55) + 1) % 1) / 0.87;
    cur = { x: top.x + demo.side * A * (1 - u), w: top.w, y: top.y + SLAB_H, hue: hueAt(stack.length) };
    curV = -demo.side * A / 1.3;
  }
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

// ---------- 마스코트 「고르미」(2026-12-08, 코드로 그림) ----------
// 1.5등신: 크고 둥근 네모 머리(벽돌빛) + 작은 남색 작업복 몸 + 뭉툭한 팔다리.
// 바뀌지 않는 상징: 머리 위 노란 수평계. 안의 공기 방울이 가운데면 딱 맞음, 실수하면 한쪽으로 쏠린다(쌓기 규칙과 같은 뜻).
// 표정 7: hello(인사) idle(기다림) happy(퍼펙트) oops(잘림) worried(블록이 좁음) record(기록 경신·목표 달성) sad(끝)
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function sparkle4(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
function drawLumi(g, s, mood, t, anim = true, look = 0) {
  const INK = '#2a1a16'; const LINE = 'rgba(70,32,20,.8)';
  const up = mood === 'happy' || mood === 'record'; const sad = mood === 'sad';
  let hop = 0; let tilt = 0; let jx = 0;
  if (anim) {
    if (mood === 'hello') { hop = Math.abs(Math.sin(t * 3.2)) * s * 0.06; tilt = Math.sin(t * 3.2) * 0.05; }
    else if (mood === 'happy') hop = Math.abs(Math.sin(t * 7)) * s * 0.12;
    else if (mood === 'record') { hop = Math.abs(Math.sin(t * 8.5)) * s * 0.15; tilt = Math.sin(t * 8.5) * 0.06; }
    else if (mood === 'oops') { jx = Math.sin(t * 38) * s * 0.015; tilt = 0.12; }
    else if (mood === 'worried') { jx = Math.sin(t * 30) * s * 0.01; tilt = Math.sin(t * 2) * 0.05; }
    else if (sad) tilt = -0.1;
    else hop = Math.abs(Math.sin(t * 2.2)) * s * 0.02;
  }
  const breath = Math.sin(t * 2.3) * 0.02;
  g.save();
  // 바닥 그림자(시작·끝 화면용)
  if (anim) { g.fillStyle = `rgba(20,20,40,${0.22 - Math.min(0.12, hop / s)})`; g.beginPath(); g.ellipse(0, s * 0.5, s * (0.3 - hop / s * 0.5), s * 0.045, 0, 0, TAU); g.fill(); }
  // 밝은 하늘·어두운 우주 모두에서 보이게 옅은 빛무리
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = sad ? 0.08 : 0.16;
  g.drawImage(glowW, -s * 0.8, -s * 0.85, s * 1.6, s * 1.6);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.translate(jx, -hop); g.rotate(tilt + look * 0.06);
  const lw = (k) => Math.max(1, s * k);
  // 발 둘
  g.fillStyle = '#33405a'; g.strokeStyle = LINE; g.lineWidth = lw(0.02);
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * s * 0.12, s * 0.43, s * 0.085, s * 0.05, 0, 0, TAU); g.fill(); g.stroke(); }
  // 몸: 작은 남색 작업복(강조색)
  const bw = s * 0.42; const bh = s * 0.25; const by = s * 0.17;
  g.fillStyle = ACCENT; rr(g, -bw / 2, by, bw, bh, s * 0.1); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.22)'; rr(g, -s * 0.07, by + s * 0.07, s * 0.14, s * 0.09, s * 0.03); g.fill(); // 주머니
  // 팔 둘(뭉툭). 인사면 한 팔 흔들기, 기쁘면 두 팔 위로, 슬프면 축 처짐
  const arm = (d, ang) => {
    g.save(); g.translate(d * bw * 0.5, by + s * 0.05); g.rotate(ang);
    g.fillStyle = '#e88a5c'; g.strokeStyle = LINE; g.lineWidth = lw(0.018);
    g.beginPath(); g.ellipse(0, s * 0.07, s * 0.05, s * 0.085, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
  };
  const wave = Math.sin(t * 9);
  arm(-1, up ? 2.6 + wave * 0.15 : sad ? 0.15 : mood === 'worried' ? 1.9 : 0.5);
  arm(1, mood === 'hello' ? -2.4 + wave * 0.4 : up ? -2.6 - wave * 0.15 : sad ? -0.15 : mood === 'worried' ? -1.9 : -0.5);
  // 머리: 크고 둥근 네모(벽돌빛), 위가 밝다
  const hw = s * 0.78 * (1 + breath); const hh = s * 0.58 * (1 - breath); const hy = by - hh + s * 0.04;
  const hg = g.createLinearGradient(0, hy, 0, hy + hh);
  hg.addColorStop(0, '#ffb98a'); hg.addColorStop(0.55, '#f0905f'); hg.addColorStop(1, '#d26c43');
  g.fillStyle = hg; rr(g, -hw / 2, hy, hw, hh, s * 0.2); g.fill();
  g.strokeStyle = LINE; g.lineWidth = lw(0.022); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-hw * 0.24, hy + hh * 0.17, hw * 0.16, hh * 0.07, -0.25, 0, TAU); g.fill();
  // 상징: 머리 위 노란 수평계와 공기 방울
  const bub = clamp((sad ? -0.85 : mood === 'oops' ? 0.8 : mood === 'worried' ? Math.sin(t * 3) * 0.6 : up ? 0 : Math.sin(t * 1.3) * 0.12) - look * 0.25 - tilt * 2, -0.85, 0.85);
  const lvW = s * 0.44; const lvH = s * 0.12; const lvY = hy - lvH * 0.7;
  g.fillStyle = '#ffcf3a'; g.strokeStyle = '#6a4a00'; g.lineWidth = lw(0.018);
  rr(g, -lvW / 2, lvY, lvW, lvH, lvH * 0.4); g.fill(); g.stroke();
  g.fillStyle = '#c8f0a8'; rr(g, -lvW * 0.33, lvY + lvH * 0.24, lvW * 0.66, lvH * 0.52, lvH * 0.26); g.fill();
  g.strokeStyle = 'rgba(40,80,20,.55)'; g.lineWidth = lw(0.01);
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * lvW * 0.09, lvY + lvH * 0.24); g.lineTo(d * lvW * 0.09, lvY + lvH * 0.76); g.stroke(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(bub * lvW * 0.24, lvY + lvH * 0.5, lvH * 0.2, lvH * 0.17, 0, 0, TAU); g.fill();
  // 얼굴
  const cy = hy + hh * 0.56; const ex = s * 0.14; const lx = look * s * 0.035;
  g.fillStyle = 'rgba(255,90,90,.35)';
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * s * 0.25, cy + s * 0.06, s * 0.06, s * 0.035, 0, 0, TAU); g.fill(); }
  g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = lw(0.035);
  const blink = (t % 3.6) < 0.12 ? 0.15 : 1;
  if (mood === 'happy') {
    for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex + lx, cy + s * 0.02, s * 0.045, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  } else if (mood === 'record') {
    g.fillStyle = '#fff3b0'; g.strokeStyle = '#6a4a00'; g.lineWidth = lw(0.012);
    for (const d of [-1, 1]) { g.save(); g.translate(d * ex + lx, cy); starPath(g, s * 0.07, s * 0.03); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = lw(0.035);
  } else if (mood === 'oops') {
    for (const d of [-1, 1]) { const x = d * ex + lx; g.beginPath(); g.moveTo(x - d * s * 0.04, cy - s * 0.04); g.lineTo(x + d * s * 0.03, cy); g.lineTo(x - d * s * 0.04, cy + s * 0.04); g.stroke(); }
  } else {
    for (const d of [-1, 1]) {
      g.beginPath(); g.ellipse(d * ex + lx, cy + (sad ? s * 0.02 : 0), s * 0.04, s * 0.05 * blink, 0, 0, TAU); g.fill();
      if (blink > 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + lx - s * 0.012, cy - s * 0.018, s * 0.013, 0, TAU); g.fill(); g.fillStyle = INK; }
    }
    if (sad || mood === 'worried') {
      g.lineWidth = lw(0.025);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex - d * s * 0.05 + lx, cy - s * 0.085); g.lineTo(d * ex + d * s * 0.05 + lx, cy - s * (sad ? 0.06 : 0.12)); g.stroke(); }
      g.lineWidth = lw(0.035);
    }
  }
  const my = cy + s * 0.1;
  if (up) {
    g.beginPath(); g.moveTo(-s * 0.075, my - s * 0.015); g.quadraticCurveTo(0, my + (mood === 'record' ? 0.15 : 0.12) * s, s * 0.075, my - s * 0.015); g.closePath(); g.fill();
    g.fillStyle = '#ff7f8e'; g.beginPath(); g.ellipse(0, my + s * 0.045, s * 0.03, s * 0.018, 0, 0, TAU); g.fill();
  } else if (sad) { g.beginPath(); g.arc(0, my + s * 0.05, s * 0.045, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (mood === 'oops') { g.beginPath(); g.ellipse(0, my + s * 0.015, s * 0.03, s * 0.028, 0, 0, TAU); g.fill(); }
  else if (mood === 'worried') {
    g.beginPath(); g.moveTo(-s * 0.05, my + s * 0.01); g.quadraticCurveTo(-s * 0.025, my - s * 0.02, 0, my + s * 0.01); g.quadraticCurveTo(s * 0.025, my + s * 0.04, s * 0.05, my + s * 0.01); g.stroke();
  } else { g.beginPath(); g.arc(0, my - s * 0.025, s * 0.05, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  if (mood === 'worried' || mood === 'oops') { // 식은땀
    const dy = ((t * 0.8) % 1) * s * 0.07; g.fillStyle = 'rgba(130,205,245,.95)'; const sx = hw * 0.46; const sy0 = hy + hh * 0.18 + dy;
    g.beginPath(); g.moveTo(sx, sy0); g.quadraticCurveTo(sx + s * 0.045, sy0 + s * 0.07, sx, sy0 + s * 0.08); g.quadraticCurveTo(sx - s * 0.045, sy0 + s * 0.07, sx, sy0); g.fill();
  }
  if (mood === 'record' || mood === 'hello') { // 반짝 둘
    g.fillStyle = mood === 'record' ? '#ffd24a' : 'rgba(255,255,255,.9)'; const k = 0.5 + 0.5 * Math.sin(t * 7);
    sparkle4(g, -hw * 0.62, hy - s * 0.02, s * (0.04 + k * 0.03)); sparkle4(g, hw * 0.64, hy + s * 0.06, s * (0.07 - k * 0.03));
  }
  g.restore();
}

// ---------- 그리기 도우미 ----------
// 블록: 빛은 위에서 한 방향. 윗면(가장 밝음) → 앞면(본색) → 옆면(그늘) 세 면, 꾸밈은 두 단계만
// (1) 윗면과 앞면이 만나는 모서리 한 줄 빛 (2) 앞면 아래 띠와 옆면 그늘
// 2026-12-05: 단순한 세 면 블록(속 결·노을 테두리 뺌). 남긴 것: 면 명암, 윗모서리 빛 한 줄, 바닥 이음매 — 맞춰 쌓을 때 모서리가 또렷하게
function slab(g, x, yb, w, hue, alpha = 1, h = SLAB_H, kind = '') {
  const top = yb - h;
  const t = slabTile(hue, kind); const d = t.dpr;
  g.globalAlpha = alpha;
  // 옆면(그늘): 결은 옅게, 아래로 갈수록 더 어둡게
  fillPat(g, tilePat(g, t, 'side'), x + w, top - DY, d);
  g.beginPath(); g.moveTo(x + w, top); g.lineTo(x + w + DX, top - DY); g.lineTo(x + w + DX, yb - DY); g.lineTo(x + w, yb); g.closePath(); g.fill();
  // 윗면(빛)
  fillPat(g, tilePat(g, t, 'top'), x, top - DY, d);
  g.beginPath(); g.moveTo(x, top); g.lineTo(x + DX, top - DY); g.lineTo(x + w + DX, top - DY); g.lineTo(x + w, top); g.closePath(); g.fill();
  if (h >= 10) {
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + DX, top - DY, w, 0.8);            // 뒤 모서리 빛
  }
  // 앞면
  fillPat(g, tilePat(g, t, 'front'), x, top, d);
  g.fillRect(x, top, w, h);
  g.drawImage(slabLight, x, top, w, h);
  // 모서리: 윗면과 앞면이 만나는 깎은 면 한 줄 빛, 양 끝 세로 모서리(왼쪽 그늘, 오른쪽 노을빛)
  g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(x, top, w, 1.3);
  g.fillStyle = 'rgba(12,0,34,.3)'; g.fillRect(x, yb - 1, w, 1);                            // 바닥 이음매
  // 특수 블록 표시: 금은 가운데 작은 별 줄, 깃털은 흰 깃 줄무늬(색만이 아니라 모양으로도 구별)
  if (kind === 'gold' && w > 22 && h >= 10) {
    g.fillStyle = 'rgba(255,250,220,.9)';
    for (let i = -1; i <= 1; i += 1) { if (w < 60 && i) continue; g.save(); g.translate(x + w / 2 + i * 22, top + h / 2); starPath(g, 5, 2.2); g.fill(); g.restore(); }
  } else if (kind === 'feather' && w > 16 && h >= 10) {
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; g.lineCap = 'round';
    for (let xx = x + 10; xx < x + w - 6; xx += 16) { g.beginPath(); g.moveTo(xx, top + h * 0.7); g.lineTo(xx + 6, top + h * 0.3); g.stroke(); }
  }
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
  if (overIn > 0) { overIn -= dt; if (overIn <= 0) { overIn = 0; ui.over(score, wonGoal ? { titleKey: 'goalClear', n: wonGoal, won: true } : {}); setStat(); reveal(); } }
  if (statLang && statLang !== ui.lang && !alive) setStat();
  const out = isOut();
  // 땅 높이: 게임 중 화면 아래, 시작·끝 화면은 아래 판 바로 위
  gSTarget = out ? freeBottom() - 14 : H - BASE;
  if (!gS) gS = gSTarget;
  gS += (gSTarget - gS) * damp(out ? 4 : 7, dt);
  lumiA += ((out ? 0 : 1) - lumiA) * damp(8, dt);
  rulerA += ((alive || (out && score > 0) ? 1 : 0) - rulerA) * damp(5, dt);
  if (demo && !alive) demoStep(dt);
  if (out && !alive && !demo && score > 0 && !overIn) reveal(); // 아래 판이 올라오는 동안에도 탑이 빈 자리에 맞게
  if (alive && cur) {
    cur.x += dir * speed * f * kMul();
    curV += (dir * speed * 60 * kMul() - curV) * damp(14, dt);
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
  if (stack) stack.forEach((s) => { if (s.grow > 0) s.grow = Math.max(0, s.grow - dt / 0.7); if (s.cutT > 0) s.cutT = Math.max(0, s.cutT - dt / 0.32); });
  tags.forEach((g) => { g.life += dt; }); tags = tags.filter((g) => g.life < g.max);
  if (banner) { banner.t += dt; if (banner.t > 1.9) banner = null; }
  if (toastQ.length) { toastQ[0].t += dt; if (toastQ[0].t > 2.1) toastQ.shift(); }
  if (msPop) { msPop.t += dt; if (msPop.t > 0.7) msPop = null; }
  rulerS += (score - rulerS) * damp(14, dt); if (Math.abs(score - rulerS) < 0.01) rulerS = score;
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
    if (lumi.moodT > 0) lumi.moodT -= dt;
    else lumi.mood = baseMood();
  }
}

function sy(y) { return H - BASE - (y - camY); }

// 하늘 그림을 지금 화면을 덮는 크기로 한 번 줄여 둔다(크기가 바뀌면 다시)
const skyCache = [null, null, null];
function skyScaled(i, im) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const dh = Math.max(H * 1.22, (W / im.width) * im.height); const dw = dh * (im.width / im.height);
  const c0 = skyCache[i];
  if (c0 && c0.W === W && c0.H === H && c0.dpr === dpr) return c0;
  const [c, g] = mk(Math.ceil(dw * dpr), Math.ceil(dh * dpr));
  g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
  skyCache[i] = { c, dw, dh, dpr, W, H };
  return skyCache[i];
}
// 검은 바탕 구름을 밝기 = 투명도인 그림으로 바꿔 둔다(screen 합성보다 훨씬 가볍다)
function lumaToAlpha(im) {
  const [c, g] = mk(im.width, im.height); g.drawImage(im, 0, 0);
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

function drawSky() {
  const p = clamp(skyY / 1100, 0, 1.6);
  const a = p < 0.5 ? 0 : 1; const k = p < 0.5 ? p / 0.5 : clamp((p - 0.5) / 0.6, 0, 1);
  const pics = [ART.sky_low, ART.sky_high, ART.sky_space];
  // 그린 하늘: 화면을 덮게 키우고, 오를수록 그림이 아래로 흘러 구름바다가 발밑으로 멀어진다
  const paint = (i, al) => {
    const im = pics[i];
    if (!im) { ctx.globalAlpha = al; ctx.drawImage(skyC[i], 0, 0, W, H); ctx.globalAlpha = 1; return; }
    const sc = skyScaled(i, im);
    const local = i === 0 ? clamp(p / 0.5, 0, 1) : i === 1 ? clamp((p - 0.5) / 0.6, 0, 1) : clamp((p - 1.1) / 0.5, 0, 1);
    const y = (H - sc.dh) * (1 - local * 0.85);
    // 미리 화면 크기로 줄여 둔 그림에서 보이는 칸만 1:1 로 옮긴다(매 프레임 늘리지 않음)
    const d = sc.dpr; const sy0 = Math.max(0, Math.round(-y * d)); const sx0 = Math.max(0, Math.round(((sc.dw - W) / 2) * d));
    const sh = Math.min(sc.c.height - sy0, Math.ceil(H * d)); const sw = Math.min(sc.c.width - sx0, Math.ceil(W * d));
    ctx.globalAlpha = al; ctx.drawImage(sc.c, sx0, sy0, sw, sh, 0, Math.max(0, y), sw / d, sh / d); ctx.globalAlpha = 1;
  };
  if (k < 0.985) paint(a, 1);
  if (k > 0.015) paint(a + 1, k < 0.985 ? k : 1);
  if (tint[3] > 0.004) { ctx.fillStyle = `rgba(${Math.round(tint[0])},${Math.round(tint[1])},${Math.round(tint[2])},${tint[3]})`; ctx.fillRect(0, 0, W, H); }
  // 별(그린 하늘 위에서는 반짝이는 몇 개만 더한다)
  const vis = (0.3 + 0.7 * clamp(p, 0, 1)) * (pics[0] ? 0.55 : 1);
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
  const au = pics[1] ? 0 : clamp((p - 0.35) / 0.5, 0, 1) * 0.85; // 실사 하늘에는 오로라 없음 // 높은 하늘 그림에 오로라가 이미 있어 살짝 일렁임만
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
  // 그린 하늘이 있으면 언덕 대신 하늘 그림의 구름바다가 땅 뒤를 채운다
  if (!ART.sky_low) {
    for (const L of hills) {
      const y = H - BASE - L.hgt + 30 + camY * L.par + (gS - (H - BASE));
      if (y < H) ctx.drawImage(L.c, 0, y, W, L.hgt);
      if (y + L.hgt < H) { ctx.fillStyle = '#191338'; ctx.fillRect(0, y + L.hgt - 1, W, H - y - L.hgt + 1); }
    }
  }
  // 뒤 구름: 그린 구름 세 가지(밝기를 투명도로 바꿔 둔 것)라 가장자리가 하늘에 녹는다
  const painted = ART.cloud_0 && ART.cloud_1 && ART.cloud_2;
  if (ART.sky_low) return; // 실사 하늘 사진에는 그림 구름을 얹지 않는다
  clouds.forEach((c, i) => {
    const y = H - BASE - (c.y - camY * 0.8) + (gS - (H - BASE)) * 0.6;
    if (y < -90 || y > H + 40) return;
    if (painted) {
      const im = ART[`cloud_${i % 3}`]; const w = 230 * c.k; const h = w * (im.height / im.width);
      ctx.globalAlpha = Math.min(1, c.a * 2.1); ctx.drawImage(im, c.x, y - h * 0.6, w, h);
    } else { ctx.globalAlpha = c.a; ctx.drawImage(cloudSprite, c.x, y - 56 * c.k, 256 * c.k, 112 * c.k); }
  });
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

function drawWorld() {
  // 땅: 둥근 떠 있는 섬처럼
  const gy = sy(0);
  const isle = ART.island;
  if (isle && gy < H / zoom + 400) {
    // 떠 있는 섬: 풀밭 윗면이 땅 높이에 오게. 탑 받침보다 넉넉히 넓게, 아주 천천히 둥실
    const b = stack[0];
    const iw = Math.max(W * 1.22, b.w * 2.1); const ih = iw * (isle.height / isle.width);
    const bob = reduce ? 0 : Math.sin(T * 0.8) * 1.5;
    const cx = b.x + b.w / 2 + DX / 2;
    ctx.drawImage(isle, cx - iw / 2, gy - ih * ISLE_TOP + bob + 2, iw, ih);
    // 탑 받침 아래 접지 그늘(풀밭 위)
    ctx.globalAlpha = 0.42; ctx.fillStyle = '#1b2a10';
    ctx.beginPath(); ctx.ellipse(cx, gy + 3, b.w * 0.62, 6, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  } else if (gy < H / zoom + 40) {
    ctx.drawImage(groundC, -W, gy, W * 3, BASE);
    ctx.fillStyle = '#77756f'; ctx.fillRect(-W, gy + BASE - 0.5, W * 3, H + 0.5);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-W, gy, W * 3, 1.5);
    const b = stack[0];
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2 + DX / 2, gy + 6, b.w * 0.7, 9, 0, 0, TAU); ctx.fill();
  }
  // 탑: 보이는 것만
  const lim = (H - BASE) / zoom + SLAB_H * 2;
  // 2026-12-06 눌림 전달: 새 블록이 내려앉으면 바로 아래 몇 층이 한 번 살짝 눌렸다 올라온다(무게가 느껴지게, 줄인 움직임이면 없음)
  const topS = stack[stack.length - 1];
  const press = (!reduce && stack.length > 1 && topS.land < 1) ? Math.sin(Math.PI * topS.land) * 2.4 : 0;
  const dipAt = (i) => { const d = stack.length - 1 - i; return press && d >= 1 && d <= 4 ? press * (1 - (d - 1) / 4) : 0; };
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    const s = stack[i]; const y = sy(s.y) + dipAt(i);
    if (H - BASE - y > lim) continue;
    if (y - SLAB_H > H + 20) break;
    if (s.land < 1) {
      const e = easeOutBack(s.land); const q = 1 - e; // 착지 눌림
      const sxv = 1 + q * 0.07; const syv = 1 - q * 0.22;
      ctx.save(); ctx.translate(s.x + s.w / 2, y); ctx.scale(sxv, syv);
      slab(ctx, -s.w / 2, 0, s.w, s.hue, 1, SLAB_H, s.kind); ctx.restore();
      if (s.land < 0.5) { ctx.globalAlpha = (0.5 - s.land) * 1.4; ctx.fillStyle = '#fff'; ctx.fillRect(s.x, y - SLAB_H, s.w, SLAB_H); ctx.globalAlpha = 1; }
      // 막 내려앉은 블록: 윗모서리를 따라 빛줄기가 한 번 훑고 지나간다
      if (ART.fx_glint && !reduce) {
        const gx = s.x + s.w * easeOutCubic(s.land); const gw = 70;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(Math.PI * s.land) * 0.9;
        ctx.drawImage(ART.fx_glint, gx - gw / 2, y - SLAB_H - gw * 0.2, gw, gw * 0.4);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    } else slab(ctx, s.x, y, s.w, s.hue, 1, SLAB_H, s.kind);
    if (s.grow > 0) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = s.grow * 0.55; ctx.fillStyle = '#ffd98f';
      ctx.fillRect(s.x - 3, y - SLAB_H - 2, s.w + 6, SLAB_H + 4); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    // 아래로 갈수록 저녁 공기에 묻힌다(맨 위 두 층은 또렷하게). 2026-12-06: 12층 사진에서 위아래 밝기가 거의 같아 깊이가 약해
    // 곡선을 바꿈 — 위 몇 층에서 빨리 어두워지다 천천히 멈춤(위에서 셋째 층 약 .05, 열한째 층 약 .25, 끝 .34)
    const depth = stack.length - 1 - i;
    if (depth > 1) { ctx.globalAlpha = 0.34 * (1 - Math.exp(-(depth - 1) / 7)); ctx.fillStyle = '#1c1440'; ctx.fillRect(s.x, y - SLAB_H, s.w, SLAB_H); ctx.beginPath(); ctx.moveTo(s.x + s.w, y - SLAB_H); ctx.lineTo(s.x + s.w + DX, y - SLAB_H - DY); ctx.lineTo(s.x + s.w + DX, y - DY); ctx.lineTo(s.x + s.w, y); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
    if (s.cutT > 0 && !reduce) {
      // 잘린 면: 칼자국 빛이 번졌다 사라진다
      const ex = s.cut < 0 ? s.x : s.x + s.w; const k = easeOutCubic(s.cutT);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * 0.55;
      ctx.drawImage(glowW, ex - 14, y - SLAB_H - 16, 28, SLAB_H + 26);
      ctx.globalAlpha = k * 0.9; ctx.fillStyle = '#fff';
      ctx.fillRect(ex - 1, y - SLAB_H - DY * 0.3, 2, SLAB_H + DY * 0.3);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  }
  // 딱 맞춘 층은 이음매에 얇은 금빛 줄이 남는다(탑에 퍼펙트 기록이 보임). 블록을 다 그린 뒤 한 번에
  for (let i = stack.length - 1; i > 0; i -= 1) {
    const s = stack[i]; if (!s.perf) continue;
    const y = sy(s.y) + dipAt(i);
    if (H - BASE - y > lim) continue;
    if (y - SLAB_H > H + 20) break;
    const sh = (reduce || s.land < 1) ? 0 : Math.max(0, Math.sin(T * 1.6 - i * 0.45)) ** 6;
    ctx.globalAlpha = 0.5 + sh * 0.45; ctx.fillStyle = '#ffe6a6'; ctx.fillRect(s.x + 2, y - 1, s.w - 4, 2);
  }
  ctx.globalAlpha = 1;
  // 루미 그림자: 꼭대기 블록 윗면에 납작하게, 높이 뛸수록 작고 옅게
  if (stack.length && lumiA > 0.02) {
    const top = stack[stack.length - 1]; const gyT = sy(top.y + SLAB_H) - DY / 2;
    const hgt = Math.max(0, lumi.y + lumi.hop - top.y - SLAB_H);
    const k = clamp(1 - hgt / 220, 0.25, 1);
    const sxL = clamp(lumi.x + DX / 2, top.x + 10, top.x + top.w + DX - 10);
    ctx.globalAlpha = 0.28 * k * lumiA; ctx.fillStyle = '#1a0f38';
    ctx.beginPath(); ctx.ellipse(sxL, gyT, 15 * k, 3.6 * k, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }
  // 움직이는 블록 + 맞출 자리 안내선
  if ((alive || demo) && cur) {
    const top = stack[stack.length - 1]; const y = sy(cur.y);
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
    ctx.strokeRect(top.x + 0.5, y - SLAB_H + 0.5, top.w - 1, SLAB_H - 1); ctx.setLineDash([]);
    // 맞닿은 그늘: 블록이 지나가는 자리만 아래 블록 앞면 윗부분이 살짝 어두워진다
    const cl = Math.max(cur.x, top.x); const cr = Math.min(cur.x + cur.w, top.x + top.w);
    if (cr - cl > 1) ctx.drawImage(contactC, cl, y, cr - cl, 9);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18;
    ctx.drawImage(glowW, cur.x - 20, y - SLAB_H - 30, cur.w + 40, SLAB_H + 60);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // 빠를수록 뒤로 옅은 잔상 두 겹(줄어든 움직임이면 없음)
    const ghost = reduce ? 0 : clamp((Math.abs(curV) / 60 - 3.2) / 3, 0, 1);
    if (ghost > 0.02) for (let i = 2; i >= 1; i -= 1) slab(ctx, cur.x - curV * 0.034 * i, y, cur.w, cur.hue, ghost * (i === 1 ? 0.22 : 0.1), SLAB_H, cur.kind);
    slab(ctx, cur.x, y, cur.w, cur.hue, 1, SLAB_H, cur.kind);
    // 2026-12-06 가장자리 예고 빛: 블록이 화면 밖에 걸린 만큼 그 쪽 가장자리가 밝아지고, 들어오는 중이면 작은 화살 머리가 안쪽을 가리킨다
    if (zoom > 0.98) {
      const hidL = clamp(-cur.x / cur.w, 0, 1); const hidR = clamp((cur.x + cur.w - W) / cur.w, 0, 1);
      const hid = Math.max(hidL, hidR);
      if (hid > 0.02) {
        const left = hidL >= hidR; const a = Math.min(1, hid * 2.2);
        const gy0 = y - SLAB_H - DY - 6; const gh = SLAB_H + DY + 12;
        ctx.save();
        if (!left) { ctx.translate(W, 0); ctx.scale(-1, 1); }
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.55;
        ctx.drawImage(edgeC, 0, gy0, 20, gh);
        ctx.globalCompositeOperation = 'source-over';
        const coming = left ? curV > 0 : curV < 0;
        if (coming) {
          const my = y - SLAB_H / 2; const nx = 5 + (reduce ? 0 : Math.sin(T * 9) * 1.2);
          ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#fff6dc';
          ctx.beginPath(); ctx.moveTo(nx, my - 5); ctx.lineTo(nx + 6, my); ctx.lineTo(nx, my + 5); ctx.closePath(); ctx.fill();
        }
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }
  }
  // 떨어지는 조각: 굴러 떨어짐
  falling.forEach((p) => {
    const y = sy(p.y);
    ctx.save(); ctx.translate(p.x + p.w / 2, y - SLAB_H / 2); ctx.rotate(p.rot);
    const fade = clamp(1 - Math.max(0, (p.y0 ?? p.y) - p.y) / 520, 0.25, 1); // 멀리 떨어질수록 옅어짐
    slab(ctx, -p.w / 2, SLAB_H / 2, p.w, p.hue, 0.95 * fade, SLAB_H, p.kind); ctx.restore();
  });
  // 링 파동(블록 윗면에 납작하게)
  rings.forEach((r) => {
    if (r.life < 0) return;
    const k = r.life / r.max; const e = easeOutCubic(k); const rad = r.r0 + (r.r1 - r.r0) * e;
    ctx.strokeStyle = `rgba(${r.rgb},${(1 - k) * 0.9})`; ctx.lineWidth = r.w * (1 - k) + 0.5;
    ctx.beginPath(); ctx.ellipse(r.x + DX / 2, sy(r.y) - DY / 2, rad, rad * 0.28, 0, 0, TAU); ctx.stroke();
    if (ART.fx_ring) { // 빛 고리 그림을 납작하게 겹쳐 반짝이는 알갱이를 더한다
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * 0.8;
      ctx.drawImage(ART.fx_ring, r.x + DX / 2 - rad * 1.12, sy(r.y) - DY / 2 - rad * 0.32, rad * 2.24, rad * 0.64);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  });
  // 파티클
  // 빛 파티클(별·점)은 그린 빛 효과를 더하기 합성으로: 가운데는 희고 둘레는 금빛으로 번진다
  const fxS = ART.fx_spark; const fxO = ART.fx_orb;
  if (fxS && fxO) {
    ctx.globalCompositeOperation = 'lighter';
    parts.forEach((p) => {
      if (p.kind === 'chip') return;
      const k = p.life / p.max; const y = sy(p.y);
      ctx.globalAlpha = (1 - k * k) * 0.95;
      if (p.kind === 'star') {
        const z = p.s * (1 - k * 0.5) * 4.2;
        ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot * 0.25); ctx.drawImage(fxS, -z / 2, -z / 2, z, z); ctx.restore();
      } else { const z = p.s * (1 - k * 0.6) * 3.2; ctx.drawImage(fxO, p.x - z / 2, y - z / 2, z, z); }
    });
    ctx.globalCompositeOperation = 'source-over';
  }
  parts.forEach((p) => {
    if (fxS && fxO && p.kind !== 'chip') return;
    const k = p.life / p.max; const y = sy(p.y);
    ctx.globalAlpha = 1 - k * k; ctx.fillStyle = p.col;
    if (p.kind === 'star') sparkShape(ctx, p.x, y, p.s * (1 - k * 0.5) * 1.4, p.rot);
    else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot); ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, y, p.s * 0.55 * (1 - k * 0.6), 0, TAU); ctx.fill(); }
  });
  ctx.globalAlpha = 1;
  // 루미(시작·끝 화면은 껍데기 마스코트가 맡아 숨김)
  if (lumiA > 0.02) {
    const y = sy(lumi.y + lumi.hop);
    const s = 36;
    ctx.save(); ctx.translate(lumi.x, y);
    ctx.rotate(lumi.rot + (lumi.spin < 1 ? easeOutCubic(lumi.spin) * TAU : 0));
    const st = clamp(-lumi.hopV / 2000, -0.12, 0.12);
    ctx.scale(1 + lumi.sq - st * 0.5, 1 - lumi.sq + st);
    ctx.translate(0, Math.sin(T * 2.2) * 2);
    ctx.globalAlpha = lumiA; ctx.scale(0.6 + 0.4 * lumiA, 0.6 + 0.4 * lumiA);
    drawLumi(ctx, s, lumi.mood, T, false, lumi.look);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // 점수 팝업: 별 + 연속 수
  pops.forEach((p) => {
    const k = p.life / p.max; const sc = easeOutBack(Math.min(1, p.life / 0.28)); const rise = easeOutCubic(k) * 34;
    const y = sy(p.y) - rise;
    const al = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.save(); ctx.translate(p.x, y); ctx.scale(sc, sc);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * 0.6; ctx.drawImage(glowGold, -40, -40, 80, 80);
    if (ART.fx_rays) { ctx.save(); ctx.rotate(reduce ? 0 : p.life * 0.8); ctx.globalAlpha = al * 0.75; ctx.drawImage(ART.fx_rays, -34, -34, 68, 68); ctx.restore(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = al;
    const off = p.n > 1 ? -14 : 0;
    ctx.save(); ctx.translate(off, 0); ctx.rotate(p.life * 2); starPath(ctx, 12, 5.2);
    ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#ffe6a6'; ctx.fillStyle = '#ffe6a6'; ctx.stroke(); ctx.fill(); ctx.restore();
    if (p.n > 1) {
      ctx.font = `900 18px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(40,20,70,.55)'; ctx.strokeText(`×${p.n}`, 2, 1); ctx.fillStyle = '#fff'; ctx.fillText(`×${p.n}`, 2, 1);
    }
    ctx.restore();
  });
  // 2026-12-06 「넓어졌어요!」: 루미와 같은 높이, 루미 옆(다음 블록이 오지 않는 쪽)에 옅은 남색 받침을 깔고 띄운다.
  // 양옆 화살 머리는 글이 뜨는 동안 바깥으로 살짝 벌어져 '넓어짐'을 보여 준다(줄인 움직임이면 벌어지지 않음)
  tags.forEach((g) => {
    const k = g.life / g.max; const y = sy(g.y) - easeOutCubic(k) * 14;
    ctx.save(); ctx.font = `900 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (g.tw == null) g.tw = ctx.measureText(g.txt).width;
    const spread = reduce ? 0 : easeOutCubic(Math.min(1, g.life / 0.5)) * 5;
    const half = g.tw / 2 + 18 + spread;                       // \uAE00 + \uD654\uC0B4 \uBA38\uB9AC\uAE4C\uC9C0 \uBC18\uB108\uBE44
    const side = g.side || 1; const lx = lumi.x;
    let x = (g.side ? lx + side * (24 + half) : W / 2);
    if (x - half < 6 || x + half > W - 6) x = lx - side * (24 + half);        // \uD55C\uCABD\uC774 \uBAA8\uC790\uB77C\uBA74 \uBC18\uB300\uCABD
    x = clamp(x, half + 6, W - half - 6);
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.translate(x, y);
    const sc = easeOutBack(Math.min(1, g.life / 0.22)); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(15,21,48,.5)'; ctx.beginPath(); ctx.roundRect(-g.tw / 2 - 10, -12, g.tw + 20, 24, 12); ctx.fill();
    ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(40,20,70,.6)'; ctx.strokeText(g.txt, 0, 1);
    ctx.fillStyle = '#ffe6a6'; ctx.fillText(g.txt, 0, 1);
    const ax = g.tw / 2 + 14 + spread;
    ctx.beginPath(); ctx.moveTo(-ax, 0); ctx.lineTo(-ax + 6, -5); ctx.lineTo(-ax + 6, 5); ctx.closePath();
    ctx.moveTo(ax, 0); ctx.lineTo(ax - 6, -5); ctx.lineTo(ax - 6, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  ctx.globalAlpha = 1;
}

// ---------- 왼쪽 층 눈금 ----------
// 탑 옆에 층 수 눈금: 다섯 층마다 숫자, 지금 꼭대기는 강조색 표시, 다음 목표 층은 별, 지난 최고는 트로피 칩 + 옅은 점선
const wy = (y) => gS + (y - (H - BASE)) * zoom; // 탑 그림 좌표 → 화면 좌표
function trophyPath(g, x, y, s) {
  g.beginPath();
  g.moveTo(x - s * 0.5, y - s * 0.5); g.lineTo(x + s * 0.5, y - s * 0.5); g.lineTo(x + s * 0.42, y - s * 0.05);
  g.quadraticCurveTo(x + s * 0.3, y + s * 0.2, x + s * 0.1, y + s * 0.22); g.lineTo(x + s * 0.1, y + s * 0.36); g.lineTo(x + s * 0.3, y + s * 0.36);
  g.lineTo(x + s * 0.3, y + s * 0.5); g.lineTo(x - s * 0.3, y + s * 0.5); g.lineTo(x - s * 0.3, y + s * 0.36); g.lineTo(x - s * 0.1, y + s * 0.36);
  g.lineTo(x - s * 0.1, y + s * 0.22); g.quadraticCurveTo(x - s * 0.3, y + s * 0.2, x - s * 0.42, y - s * 0.05); g.closePath();
}
function drawRuler() {
  if (rulerA < 0.02 || !stack) return;
  const X = 14; const yOf = (n) => wy(sy(n * SLAB_H) - SLAB_H / 2); // n층 블록 가운데
  const gy = wy(sy(0));
  const step = SLAB_H * zoom;
  const every = step >= 9 ? 1 : step >= 2.5 ? 5 : 10;
  const labelEvery = step >= 4 ? 5 : step >= 1.6 ? 10 : 25;
  ctx.save(); ctx.globalAlpha = rulerA;
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(X, 0, 1, Math.max(0, gy));
  const nTop = Math.min(stack.length + 60, 999);
  ctx.font = `800 11px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (let n = 1; n <= nTop; n += 1) {
    const y = yOf(n); if (y < -10) break; if (y > gy) continue;
    const big = n % labelEvery === 0;
    if (!big && n % every) continue;
    ctx.fillStyle = 'rgba(30,16,60,.35)'; ctx.fillRect(X, Math.round(y) + 1, big ? 9 : 5, 1); // 밝은 하늘 위에서도 보이게 아래 그늘 한 줄
    ctx.fillStyle = big ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.4)';
    ctx.fillRect(X, Math.round(y), big ? 9 : 5, 1);
    if (big && y > 56) { // 그린 하늘이 밝아 글자 뒤에 옅은 그늘 테두리
      ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(30,16,60,.45)'; ctx.strokeText(String(n), X + 12, y);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText(String(n), X + 12, y);
    }
  }
  // 다음 목표 층(10·25·50): 금색 별
  for (let i = msDone; i < MILES.length && alive; i += 1) {
    const y = yOf(MILES[i]); if (y < 52 || y > gy) continue;
    ctx.fillStyle = '#ffcf4a'; ctx.save(); ctx.translate(X + 1, y); starPath(ctx, 6, 2.6); ctx.restore(); ctx.fill();
    ctx.fillStyle = 'rgba(255,207,74,.85)'; ctx.fillText(String(MILES[i]), X + 12, y);
  }
  // 목표 모드: 목표 층에 깃발(강조색 칩 + 숫자)
  if (alive && mode === 2 && goalTarget()) {
    const y = yOf(goalTarget());
    if (y > 52 && y < gy) {
      ctx.save(); ctx.globalAlpha = rulerA * 0.6; ctx.strokeStyle = '#fff'; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(52, Math.round(y) + 0.5); ctx.lineTo(W, Math.round(y) + 0.5); ctx.stroke(); ctx.restore();
      ctx.font = `800 13px ${FONT}`; const txt = String(goalTarget()); const cw = ctx.measureText(txt).width + 28;
      ctx.fillStyle = ACCENT; ctx.beginPath(); ctx.roundRect(W - cw - 8, y - 11, cw, 22, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(W - cw + 1, y - 6, 1.6, 12); ctx.beginPath(); ctx.moveTo(W - cw + 2.6, y - 6); ctx.lineTo(W - cw + 10, y - 3); ctx.lineTo(W - cw + 2.6, y); ctx.closePath(); ctx.fill();
      ctx.fillText(txt, W - cw + 13, y + 0.5);
    }
  }
  // 지난 최고: 옅은 점선 + 트로피 칩(글 없이 아이콘과 숫자)
  if (alive && bestH > 0) {
    const ly = wy(sy(bestH * SLAB_H) - SLAB_H);
    if (ly > 52 && ly < H + 10) {
      ctx.save(); ctx.globalAlpha = rulerA * (beatBest ? 0.25 : 0.55); ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 1; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(52, Math.round(ly) + 0.5); ctx.lineTo(W, Math.round(ly) + 0.5); ctx.stroke(); ctx.restore();
      ctx.font = `800 13px ${FONT}`; const txt = String(bestH); const cw = ctx.measureText(txt).width + 30;
      ctx.fillStyle = '#383f67'; ctx.beginPath(); ctx.roundRect(6, ly - 11, cw, 22, 8); ctx.fill();
      ctx.fillStyle = '#ffcf4a'; trophyPath(ctx, 15, ly, 11); ctx.fill();
      ctx.fillStyle = beatBest ? 'rgba(255,255,255,.5)' : '#fff'; ctx.fillText(txt, 23, ly + 0.5);
    }
  }
  // 2026-12-06 목표 층에 닿은 순간: 그 자리 금별이 커지며 빛으로 터지고 사라진다(0.7초, 줄인 움직임이면 커지지 않고 옅어지기만)
  if (msPop) {
    const y = yOf(msPop.n);
    if (y > 52 && y < gy) {
      const k = msPop.t / 0.7; const e = easeOutCubic(Math.min(1, k)); const z = reduce ? 1 : 1 + e * 1.6;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = rulerA * (1 - k) * 0.7;
      ctx.drawImage(glowGold, X + 1 - 14 * z, y - 14 * z, 28 * z, 28 * z);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = rulerA * (1 - k);
      ctx.fillStyle = '#ffcf4a'; ctx.save(); ctx.translate(X + 1, y); ctx.rotate(reduce ? 0 : e * 0.9); starPath(ctx, 6 * z, 2.6 * z); ctx.restore(); ctx.fill();
      ctx.globalAlpha = rulerA;
    }
  }
  // 지금 꼭대기: 강조색 삼각 표시(층이 바뀌면 툭 뛰지 않고 미끄러져 오른다)
  if (alive && score > 0) {
    const y = yOf(reduce ? score : rulerS);
    if (y > 52 && y < gy) { ctx.fillStyle = '#7ee0ff'; ctx.beginPath(); ctx.moveTo(X + 2, y - 5); ctx.lineTo(X + 9, y); ctx.lineTo(X + 2, y + 5); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}

function drawBanner() {
  if (!banner) return;
  const b = banner; const sc = easeOutBack(Math.min(1, b.t / 0.32)); const al = b.t > 1.5 ? Math.max(0, 1 - (b.t - 1.5) / 0.4) : 1;
  // 알림 띠: 위 띠 바로 아래(높이 48, 둥글기 14, 바탕은 판 색). 신기록은 금색 바닥 모서리
  ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, 64 - Math.min(1, b.t) * 4); ctx.scale(sc, sc);
  ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(b.txt).width + 48; const ph = 48; const best = b.kind === 'best';
  const fit = Math.min(1, (W - 24) / tw); ctx.scale(fit, fit);
  ctx.fillStyle = best ? '#c99312' : '#123245'; ctx.beginPath(); ctx.roundRect(-tw / 2, -ph / 2 + 4, tw, ph, 14); ctx.fill();
  ctx.fillStyle = best ? '#ffcf4a' : ACCENT; ctx.beginPath(); ctx.roundRect(-tw / 2, -ph / 2, tw, ph, 14); ctx.fill();
  ctx.fillStyle = best ? '#14141f' : '#fff'; ctx.fillText(b.txt, 0, 1);
  ctx.restore();
}

// 2026-12-08 판을 막 시작했을 때(0층)만 왼쪽 위에 모드 칩·색 칩. 누르면 바뀐다(블록은 안 떨어짐)
const CHIP_Y = 58; const CHIP_H = 34;
function chip(x, w, label, dot) {
  ctx.fillStyle = 'rgba(10,28,40,.35)'; ctx.beginPath(); ctx.roundRect(x, CHIP_Y + 2, w, CHIP_H, CHIP_H / 2); ctx.fill();
  ctx.fillStyle = ACCENT; ctx.beginPath(); ctx.roundRect(x, CHIP_Y, w, CHIP_H, CHIP_H / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.stroke();
  if (dot) { ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(x + 16, CHIP_Y + CHIP_H / 2, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.fillText(label, x + (dot ? 28 : 13), CHIP_Y + CHIP_H / 2 + 0.5);
}
function drawChips() {
  modeHit = null; themeHit = null;
  if (!alive || score > 0 || isOut()) return;
  ctx.save(); ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let ml = ui.t(MODE_KEYS[mode]);
  if (mode === 2) ml = goalTarget() ? ui.t('goalChip', { n: goalTarget() }) : `${ml} ✓`;
  if (mode === 1) { const dd = ld('daily', null); if (dd && dd.d === today() && dd.s > 0) ml += ` · ${ui.t('dailyBest', { n: dd.s })}`; }
  const mw = Math.min(W - 24, ctx.measureText(ml).width + 26);
  chip(12, mw, ml);
  modeHit = { x: 8, y: CHIP_Y - 6, w: mw + 8, h: CHIP_H + 12 };
  const tl = ui.t(`th${themeI}`); const tw = ctx.measureText(tl).width + 40;
  const ty = mw + 12 + 8 + tw <= W - 12;
  if (ty) {
    const th = THEMES[themeI];
    chip(12 + mw + 8, tw, tl, `hsl(${th.hues[0]},${th.S + 10}%,${th.L}%)`);
    themeHit = { x: 12 + mw + 4, y: CHIP_Y - 6, w: tw + 8, h: CHIP_H + 12 };
  }
  ctx.restore();
}
// 알림 한 줄(업적·새 색·모드 바꿈·특수 블록 설명): 칩 아래, 한 번에 하나
function drawToast() {
  const q = toastQ[0]; if (!q) return;
  if (isOut()) { toastQ = []; return; } // 끝 화면 뒤로 비치지 않게
  const vars = { ...q.vars }; if (vars.name) vars.name = ui.t(vars.name);
  const txt = ui.t(q.key, vars);
  const al = q.t < 0.2 ? q.t / 0.2 : q.t > 1.8 ? Math.max(0, 1 - (q.t - 1.8) / 0.3) : 1;
  ctx.save(); ctx.globalAlpha = al; ctx.font = `800 14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = Math.min(W - 24, ctx.measureText(txt).width + 32); const y = 120 + (1 - Math.min(1, q.t / 0.2)) * 8;
  ctx.fillStyle = 'rgba(12,26,36,.86)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, y - 17, tw, 34, 17); ctx.fill();
  ctx.strokeStyle = q.key === 'ach' ? '#ffcf4a' : 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = q.key === 'ach' ? '#ffe6a6' : '#fff'; ctx.fillText(txt, W / 2, y + 0.5, tw - 20);
  ctx.restore();
}

function drawFront() {
  // 앞 구름(탑 앞을 지나간다)
  for (let i = 0; i < clouds.length; i += 4) {
    const c = clouds[i]; const y = H - BASE - (c.y * 1.35 - camY * 1.25);
    if (y < -80 || y > H + 40) continue;
    const im = ART[`cloud_${(i / 4) % 3}`];
    if (im) {
      // 놀이 요소(탑)를 가리지 않게 화면 양쪽 가장자리로만 지나간다(2026-12-05 '단순해야 하나' 판정: 배경은 놀이 요소 뒤로)
      const w = 300 * c.k; const h = w * (im.height / im.width);
      const x = (i / 4) % 2 ? -w * 0.62 : W - w * 0.38;
      ctx.globalAlpha = Math.min(1, c.a * 1.1); ctx.drawImage(im, x, y - h * 0.6, w, h);
    } else { ctx.globalAlpha = c.a * 0.45; ctx.drawImage(cloudSprite, W - c.x - 200, y - 70, 320 * c.k, 140 * c.k); }
  }
  ctx.globalAlpha = 1;
  drawBanner();
  drawChips();
  drawToast();
}

function draw() {
  if (!ctx) return;
  drawSky();
  ctx.save();
  if (shake > 0) ctx.translate(rnd(-shake, shake) * 0.6, rnd(-shake, shake) * 0.6);
  drawBackdrop();
  if (stack) {
    ctx.save();
    ctx.translate(W / 2, gS); if (zoom < 0.999) ctx.scale(zoom, zoom); ctx.translate(-W / 2, -(H - BASE));
    drawWorld();
    ctx.restore();
    drawRuler();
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
  id: 'sky-slab', name: 'Sky Slab', color: '#DCEBF1', accent: '#245B79', theme: { mode: 'light', surface: '#F6FAFC', ink: '#172D38', onAccent: '#FFFFFF' }, strings: STR, aiArt: true,
  demo: 'tap',
  music: { bpm: 96, key: 'D', scale: 'major', mood: 'dreamy' }, events: ['perfect', 'combo'],
  // 껍데기 끝 화면은 신기록·목표 달성이면 'happy', 아니면 'sad'를 준다 → 끝 화면의 기쁨은 기록 경신 표정으로
  drawMascot(g, s, mood, t) { drawLumi(g, s, mood === 'happy' && isOut() && score > 0 ? 'record' : mood, t, true); },
  onStart() { resize(); reset(); },
  drawCardArt(g, CW, CH) {
    g.save(); g.translate(CW / 2, CH - 70); g.scale(2.2, 2.2);
    for (let i = 0; i < 6; i += 1) {
      const w = 200 - i * 9; slab(g, -w / 2 + Math.sin(i * 1.3) * 6, -i * SLAB_H, w, hueAt(i * 2), 0.5, SLAB_H, i === 3 ? 'gold' : '');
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
// 색 벌: 열린 것끼리 돌아가며. 더 열린 게 없으면 다음에 열리는 층을 알려 준다
function cycleTheme() {
  const best = readBest(); let nx = themeI;
  for (let k = 0; k < THEMES.length; k += 1) { nx = (nx + 1) % THEMES.length; if (best >= THEMES[nx].need) break; }
  if (nx === themeI) { const lock = THEMES.find((th) => best < th.need); if (lock) toast('themeLock', { n: lock.need }); return; }
  themeI = nx; sv('theme', themeI); slabTiles.clear();
  stack.forEach((sl, i) => { sl.hue = hueAt(i); }); if (cur) cur.hue = hueAt(stack.length);
  toast('themeSet', { name: `th${themeI}` }); sound.beep(620, 0.05, 'sine', 0.06);
}
function cycleMode() {
  mode = (mode + 1) % 3; sv('mode', mode); reset();
  toast('modeSet', { name: MODE_KEYS[mode] });
  sound.beep(520, 0.05, 'sine', 0.06);
}
onTap(ui.canvas, (e) => {
  if (alive && score === 0 && (modeHit || themeHit) && e && e.clientX != null) {
    const r = ui.canvas.getBoundingClientRect(); const px = e.clientX - r.left; const py = e.clientY - r.top;
    const hit = (h) => h && px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h;
    if (hit(modeHit)) { cycleMode(); return; }
    if (hit(themeHit)) { cycleTheme(); return; }
  }
  drop();
});
document.addEventListener('keydown', (e) => { if (e.code === 'Space') drop(); });
requestAnimationFrame(frame);
// 자동 시험용(주소에 ?auto 가 있을 때만): 움직이는 블록이 아래 블록과 얼마나 어긋났는지
if (new URLSearchParams(location.search).has('auto')) window.__mgAuto = () => (alive && cur ? cur.x - stack[stack.length - 1].x : null);
