import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: {
    subtitle: '한 번 탭, 연쇄 폭발',
    how: '판마다 탭은 딱 한 번! 빛에 닿은 씨앗도 같이 터져요. 목표만큼 터뜨리면 통과예요.',
    level: '{n}판', tapOnce: '한 번만 탭!', clear: '통과!', miss: '아깝다!',
    bestChain: '최고 연쇄 {n}', record: '연쇄 신기록!', chainOf: '연쇄 {n}', reached: '{n}판까지',
    modeClassic: '끝없는 정원', modeDaily: '오늘의 정원', chipHint: '판 칩 = 모드 · 마스코트 = 꽃 색',
    world: '새 정원 · {name}', ach: '업적 · {name}', achN: '업적 {a}/{b}', reachedDaily: '오늘 {n}판까지',
    skinNew: '새 꽃 색 · {name}', skinSet: '{name} 꽃', skinLock: '{n}판에 닿으면 열려요',
    kFast: '빠른 씨앗: 쌩쌩 달려요', kIce: '얼음 씨앗: 가만히 있어요', kShell: '껍질 씨앗: 두 번 닿아야 터져요', kBig: '큰 씨앗: 더 큰 꽃이 펴요', kGold: '금 씨앗: 점수 +3',
    w0: '새싹 마당', w1: '이슬 연못', w2: '반딧불 숲', w3: '달빛 언덕', w4: '노을 온실', w5: '별꽃 하늘',
    skin0: '하양', skin1: '이슬빛', skin2: '복숭아빛', skin3: '금빛', mascot: '몽펑이',
    a_first: '첫 통과', a_c10: '연쇄 10', a_c20: '연쇄 20', a_c30: '연쇄 30', a_perfect: '모두 터뜨리기', a_lv5: '5판 도착', a_lv10: '10판 도착', a_lv20: '20판 도착', a_gold: '금 씨앗 터뜨리기', a_shell: '껍질 깨기', a_big: '큰 꽃 피우기', a_daily: '오늘 도전 완주',
  },
  en: {
    subtitle: 'One tap. Big chain.',
    how: 'One tap per level. Any seed caught in a blast bursts too. Pop enough seeds to clear the level!',
    level: 'Lv {n}', tapOnce: 'One tap only!', clear: 'Clear!', miss: 'So close!',
    bestChain: 'Best chain {n}', record: 'New best chain!', chainOf: 'Chain {n}', reached: 'Reached level {n}',
    modeClassic: 'Endless garden', modeDaily: 'Daily garden', chipHint: 'Level chip = mode · Mascot = bloom color',
    world: 'New garden · {name}', ach: 'Badge · {name}', achN: 'Badges {a}/{b}', reachedDaily: 'Today: level {n}',
    skinNew: 'New bloom color · {name}', skinSet: '{name} blooms', skinLock: 'Reach Lv {n} to unlock',
    kFast: 'Zippy seed: runs fast', kIce: 'Frost seed: stays put', kShell: 'Shell seed: needs two hits', kBig: 'Big seed: blooms bigger', kGold: 'Gold seed: +3 score',
    w0: 'Sprout Yard', w1: 'Dew Pond', w2: 'Glow Woods', w3: 'Moon Hill', w4: 'Sunset Glasshouse', w5: 'Starbloom Sky',
    skin0: 'White', skin1: 'Dew', skin2: 'Peach', skin3: 'Gold', mascot: 'Fuzzlit',
    a_first: 'First clear', a_c10: 'Chain 10', a_c20: 'Chain 20', a_c30: 'Chain 30', a_perfect: 'Pop them all', a_lv5: 'Reach Lv 5', a_lv10: 'Reach Lv 10', a_lv20: 'Reach Lv 20', a_gold: 'Gold pop', a_shell: 'Crack a shell', a_big: 'Big bloom', a_daily: 'Daily done',
  },
  zh: {
    subtitle: '点一下，连环开花',
    how: '每关只能点一次！碰到光圈的种子也会跟着炸开，炸够数量就过关！',
    level: '第 {n} 关', tapOnce: '只能点一次！', clear: '过关！', miss: '差一点！',
    bestChain: '最高连锁 {n}', record: '连锁新纪录！', chainOf: '连锁 {n}', reached: '闯到第 {n} 关',
    modeClassic: '无尽花园', modeDaily: '每日花园', chipHint: '点关卡牌换模式，点吉祥物换花色',
    world: '新花园：{name}', ach: '成就 · {name}', achN: '成就 {a}/{b}', reachedDaily: '今天闯到第 {n} 关',
    skinNew: '新花色 · {name}', skinSet: '{name}花', skinLock: '闯到第 {n} 关解锁',
    kFast: '飞毛腿种子：跑得飞快', kIce: '冰冻种子：待着不动', kShell: '硬壳种子：要碰两次才开', kBig: '大种子：开出更大的花', kGold: '金种子：加 3 分',
    w0: '嫩芽院子', w1: '露水池塘', w2: '萤火森林', w3: '月光山坡', w4: '晚霞温室', w5: '星花天空',
    skin0: '白色', skin1: '露光', skin2: '蜜桃', skin3: '金光', mascot: '噗芽',
    a_first: '首次过关', a_c10: '连锁 10', a_c20: '连锁 20', a_c30: '连锁 30', a_perfect: '全部炸开', a_lv5: '闯到第 5 关', a_lv10: '闯到第 10 关', a_lv20: '闯到第 20 关', a_gold: '炸开金种子', a_shell: '敲开硬壳', a_big: '开出大花', a_daily: '完成每日',
  },
};

const TAU = Math.PI * 2;
const COLORS = ['#3bceac', '#ff5d7a', '#ffd23f', '#7b9cff', '#c77dff', '#ff9f43'];
const GROW = 0.28; const HOLD = 1.2; const SHRINK = 0.32;
const TOP = 46; // 위쪽 글자 자리
const GOLD = '#ffd23f'; const BG = '#0b2027';
const DPR = Math.min(window.devicePixelRatio || 1, 2); // 오프스크린 배율 상한 2(2026-12-06)
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PMAX = RM ? 80 : 160; // 빛 고리(sparks) 40개를 더해도 200을 넘지 않게

// ---------- 그린 그림(2026-12-06 전문가급 그래픽) ----------
// 배경 한 장, 「불씨」 세 표정, 빛 효과 셋. 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
const ART_FILES = ['bg', 'bud_hello', 'bud_happy', 'bud_sad', 'fx_spark', 'fx_rays', 'fx_glitter'];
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
// 그림 파일이 site/chain/art/ 에 들어오면 true 로 바꾸고 sw.js 파일 목록·aiArt 도 같이 켠다(2026-12-06 아직 못 만듦)
const ART_HAVE = ['bg']; // 지금 있는 그림: 실사 배경 사진(GPT 구독, 2026-12-06). 마스코트·빛 그림은 아직
const ART_ON = true;
if (ART_ON && typeof document !== 'undefined') {
  ART_FILES.filter((n) => ART_HAVE.includes(n)).forEach((n) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg' && ctx && W > 0 && H > 0) bakeBg(); };
    im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
    im.src = `art/${n}.webp`;
  });
}

let ui; let ctx; let W = 0; let H = 0;
let dots; let blooms; let parts; let floats;
let level; let lives; let score; let popped; let need; let total;
let state = 'idle'; // idle | demo(시작 화면 장면) | aim | chain | result | dead
let resultT = 0; let resultOk = false; let allPop = false; let chainK = 0; let lastBeep = 0; let t = 0;
let dotR; let bloomR;
let bestChain = 0; let newChainRec = false; let bigFired = 0;
const BCKEY = 'mg.chain.bestChain';
const loadBest = () => { try { return Number(JSON.parse(localStorage.getItem(BCKEY))) || 0; } catch { return 0; } };
const saveBest = (v) => { try { localStorage.setItem(BCKEY, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
// 2026-12-08 저장 칸(mg.chain. 로 시작): bestChain(옛 칸 그대로) mode(0 끝없는 1 오늘) skin(꽃 색) ach(업적) bestLv(가장 먼 판) seen(본 씨앗 종류) daily({d, lv})
const KP = 'mg.chain.';
const ld = (k, d) => { try { const v = localStorage.getItem(KP + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const sv = (k, v) => { try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
const ACH_IDS = ['first', 'c10', 'c20', 'c30', 'perfect', 'lv5', 'lv10', 'lv20', 'gold', 'shell', 'big', 'daily'];
const SKINS = [{ c: '#ffffff', need: 0 }, { c: '#9be8ff', need: 6 }, { c: '#ffb3c7', need: 12 }, { c: '#ffe27a', need: 20 }];
// 씨앗 종류 6가지(판이 올라가면 하나씩 나온다): n 보통 / fast 빠름 / ice 가만히 / shell 껍질(두 번) / big 큰 꽃 / gold 금(+3점)
const KINDS = { n: { min: 0, p: 0 }, fast: { min: 3, p: 0.16 }, ice: { min: 5, p: 0.12 }, shell: { min: 8, p: 0.08 }, big: { min: 11, p: 0.08 }, gold: { min: 14, p: 0.07 } };
const KIND_KEY = { fast: 'kFast', ice: 'kIce', shell: 'kShell', big: 'kBig', gold: 'kGold' };
// 정원 여섯 곳(4판마다 바뀜): 배경 색 입힘
const WORLD_TINT = ['#2a7a4a', '#2a6a9a', '#7a8a2a', '#5a4aa8', '#a8603a', '#3a5ab0'];
const worldOf = (n) => Math.min(5, Math.floor((n - 1) / 4));
let mode = ld('mode', 0) === 1 ? 1 : 0; let skin = Math.max(0, Math.min(3, Number(ld('skin', 0)) || 0));
let bestLv = Number(ld('bestLv', 0)) || 0;
let achList = (() => { const a = ld('ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
let seen = (() => { const a = ld('seen', {}); return a && typeof a === 'object' ? a : {}; })();
let toastQ = []; let toastCur = null; let lvHit = null; let mascHit = null; let aimT = 0; let roundBonus = 0; let rng = Math.random; let lastWorld = 0;
const todaySeed = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function mulberry(a) { return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function toast(key, vars = {}) { if (toastQ.length < 4) toastQ.push({ key, vars, t: 0 }); }
function unlock(id) {
  if (achList.includes(id)) return;
  achList.push(id); sv('ach', achList);
  toast('ach', { name: `a_${id}` });
}
// 보기 전용
let bgImg = null; let vigImg = null; let seedSpr = {}; let flowerSpr = {};
let bokeh = []; let motes = []; let waves = []; let links = []; let petals = [];
let sparks = []; let lifeFx = null; // 벽 튕김 반짝·목표 고리, 꺼지는 불씨(보기 전용)
let flares = []; let resBand = null; // 빛 그림 효과(그림이 오면 쓰고 없으면 건너뜀), 결과 띠 그라데이션(크기 바뀔 때만 만든다)
// 시작 화면 뒤 장면(규칙과 무관): 씨앗이 떠다니다 가끔 혼자 연쇄로 핀다
let demoNext = 1.6; let goalAt = { x: 0, y: 0 };
const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "PingFang SC", "Noto Sans SC", sans-serif';
const font = (w, px) => `${w} ${px}px ${FONT}`;
const CHIP = 32; const MX = 14; const INK2 = 'rgba(255,255,255,.74)';
let vineK = 0; let goalPop = 0; let mKick = 0; let shake = 0; let burstT = -1; let wflash = 0; let rflash = 0; let msgT = 0; let gt = 0;

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const mixK = (hex, k) => { // 검은색 쪽으로 섞기(그늘·테두리)
  const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(v * (1 - k));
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
const GLOW = {};
[...new Set([...COLORS, '#ffffff', '#9be8ff', ...SKINS.map((q) => q.c)])].forEach((c) => {
  GLOW[c] = radial([[0, rgba(c, 0.9)], [0.25, rgba(c, 0.4)], [1, rgba(c, 0)]]);
});
// 창빛 얼룩(2026-12-10): 옛 보케(가장자리 고리 + 청록·남보라 색)는 렌즈·네온 느낌이라 실사 온실과 안 맞았다.
// 고리 없는 흰초록 한 색의 부드러운 빛 얼룩 하나만 미리 그려 두고, 창(오른쪽 위) 둘레에만 몇 개 띄운다.
const LIGHT_PATCH = radial([[0, 'rgba(232,244,220,.55)'], [0.45, 'rgba(232,244,220,.2)'], [1, 'rgba(232,244,220,0)']], 96);
const spr = (img, x, y, s) => ctx.drawImage(img, x - s / 2, y - s / 2, s, s);

// 씨앗(점) 하나. 놀이 판단 요소라 단순하게(2026-12-06 "불필요한 현실감 디테일은 안 살려도 돼"):
// 본색 한 단 + 오른쪽 아래 그늘 한 단 + 윗모서리 빛 한 줄 + 깔끔한 테두리. 흰 광택 그라데이션 없음.
// 어두운 밤이라 보이게 바깥에 옅은 빛 한 겹(2단)만 남긴다. 색 6종 구별은 그대로.
// 2026-12-10: 빛 방향을 배경 창(오른쪽 위)에 맞춤 — 윗모서리 빛은 오른쪽 위, 그늘 초승달은 왼쪽 아래.
function bakeSeed(col) {
  const S = dotR * 6; const { c, g } = mk(S, S); const m = S / 2;
  const glow = g.createRadialGradient(m, m, dotR * 0.8, m, m, m);
  glow.addColorStop(0, rgba(col, 0.42)); glow.addColorStop(1, rgba(col, 0));
  g.fillStyle = glow; g.fillRect(0, 0, S, S);
  g.fillStyle = mixK(col, 0.28); g.beginPath(); g.arc(m, m, dotR, 0, TAU); g.fill(); // 그늘 단
  g.save(); g.beginPath(); g.arc(m, m, dotR, 0, TAU); g.clip();
  g.fillStyle = col; g.beginPath(); g.arc(m + dotR * 0.16, m - dotR * 0.2, dotR * 0.9, 0, TAU); g.fill(); // 본색 단(왼쪽 아래에 그늘 초승달이 남는다)
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1, dotR * 0.16); g.lineCap = 'round'; // 윗모서리 빛 한 줄
  g.beginPath(); g.arc(m, m, dotR * 0.66, Math.PI * 1.38, Math.PI * 1.88); g.stroke();
  g.strokeStyle = mixK(col, 0.62); g.lineWidth = Math.max(1, dotR * 0.14); // 깔끔한 테두리
  g.beginPath(); g.arc(m, m, dotR, 0, TAU); g.stroke();
  return c;
}
// 꽃 모양 빛(터짐). 닿으면 같이 터지는 범위라 놀이 판단 요소: 단순하게.
// 안쪽 면 한 색 + 꽃잎 두 겹(각각 한 색, 안쪽 겹이 짙은 단) + 가운데 한 점 + 또렷한 테두리 + 윗모서리 빛 한 줄.
// 여러 단 그라데이션·꽃잎 빛 번짐·두 번째 흰 테두리는 뺐다. 반지름 1 기준으로 그려 두고 키워 쓴다.
function bakeFlower(col) {
  const S = 128; const { c, g } = mk(S, S); const m = S / 2; const r = m;
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = rgba(col, 0.15); g.beginPath(); g.arc(m, m, r * 0.955, 0, TAU); g.fill();
  const petal = (n, len, wid, off, a0, alpha) => {
    g.fillStyle = rgba(col, alpha);
    for (let i = 0; i < n; i += 1) {
      g.save(); g.translate(m, m); g.rotate(a0 + (i / n) * TAU);
      g.beginPath();
      g.moveTo(0, -off); g.bezierCurveTo(wid, -off - len * 0.3, wid * 0.8, -off - len * 0.85, 0, -off - len);
      g.bezierCurveTo(-wid * 0.8, -off - len * 0.85, -wid, -off - len * 0.3, 0, -off);
      g.fill(); g.restore();
    }
  };
  petal(8, r * 0.78, r * 0.2, r * 0.12, 0, 0.3);
  petal(8, r * 0.48, r * 0.14, r * 0.08, Math.PI / 8, 0.36);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(m, m, r * 0.12, 0, TAU); g.fill();
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = rgba(col, 0.9); g.lineWidth = 1.6;
  g.beginPath(); g.arc(m, m, r * 0.955, 0, TAU); g.stroke();
  return c;
}
// 꽃 테두리 빛 한 줄(2026-12-10): 꽃은 돌며 피어서, 빛을 꽃 그림에 같이 구우면 빛도 같이 돌았다.
// 빛 한 줄만 따로 그려 두고 돌리지 않고 얹어 늘 창(오른쪽 위) 쪽에 있게 한다.
let RIM = null;
function bakeRim() {
  const S = 128; const { c, g } = mk(S, S); const m = S / 2;
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.4; g.lineCap = 'round';
  g.beginPath(); g.arc(m, m, m * 0.9, Math.PI * 1.4, Math.PI * 1.85); g.stroke();
  return c;
}

// 코드 배경의 밤 정원(달빛 기둥 4개 + 풀잎 실루엣 두 겹)
function bakeGarden(g) {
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
}

function bakeBg() {
  const { c, g } = mk(W, H);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#030b16'); sky.addColorStop(0.45, '#06192a'); sky.addColorStop(1, '#0b2c33');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (ART.bg) { // 밤 정원 그림: 화면을 덮게 맞추고, 가운데(점이 노는 자리)는 어둡게 눌러 씨앗·꽃보다 튀지 않게(배경은 화려, 놀이 요소가 먼저)
    const im = ART.bg; const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
    g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
    g.fillStyle = 'rgba(32,58,42,.25)'; g.fillRect(0, 0, W, H);
    const cy = TOP + (H - TOP) / 2;
    const cg = g.createRadialGradient(W / 2, cy, Math.min(W, H) * 0.12, W / 2, cy, Math.max(W, H) * 0.6);
    cg.addColorStop(0, 'rgba(32,58,42,.6)'); cg.addColorStop(1, 'rgba(32,58,42,0)');
    g.fillStyle = cg; g.fillRect(0, 0, W, H);
    // 창(오른쪽 위)에서 왼쪽 아래로 내려오는 빛줄기 하나(미리 그림, 2026-12-10). 놀이 자리를 밝히지 않게 아주 옅게
    g.globalCompositeOperation = 'lighter';
    const bx = W * 0.78; const by = TOP; const ex = W * 0.15; const ey = H * 0.82;
    const bm = g.createLinearGradient(bx, by, ex, ey);
    bm.addColorStop(0, 'rgba(214,236,214,.13)'); bm.addColorStop(0.55, 'rgba(214,236,214,.04)'); bm.addColorStop(1, 'rgba(214,236,214,0)');
    g.fillStyle = bm; g.globalAlpha = 0.25; // 가장자리가 칼같이 보이지 않게 넓이를 조금씩 바꿔 네 겹으로 겹쳐 흐리게
    for (let j = 0; j < 4; j += 1) {
      const sp = W * 0.07 * j;
      g.beginPath(); g.moveTo(W * 0.6 - sp, by); g.lineTo(W * 0.94 + sp, by); g.lineTo(ex + W * 0.22 + sp * 1.6, ey); g.lineTo(ex - W * 0.1 - sp * 1.6, ey); g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  // 그림이 없을 때만: 물 위에서 내려오는 달빛 기둥과 바닥 풀잎(그림이 있으면 그림 속 정원에 맡긴다)
  if (!ART.bg) bakeGarden(g);
  bgImg = c;
  const v = mk(W, H);
  const vg = v.g.createRadialGradient(W * 0.58, H * 0.42, Math.min(W, H) * 0.3, W * 0.58, H * 0.42, Math.max(W, H) * 0.78); // 가장자리 그늘 가운데를 창 쪽으로 조금 옮겨 왼쪽 아래가 더 어둡게
  vg.addColorStop(0, 'rgba(0,5,10,0)'); vg.addColorStop(1, 'rgba(0,5,10,.55)');
  v.g.fillStyle = vg; v.g.fillRect(0, 0, W, H);
  vigImg = v.c;
  bokeh = []; // 창빛 얼룩 6개: 창(오른쪽 위)에 가까울수록 진하고, 아주 느리게 내려앉는다
  for (let i = 0; i < 6; i += 1) {
    const u = Math.random(); const x = W * (0.45 + 0.6 * Math.random()); const y = TOP + (H - TOP) * 0.32 * u * u;
    bokeh.push({ x, y, x0: x, r: 40 + Math.random() * 50, v: 1.5 + Math.random() * 2.5, ph: Math.random() * TAU, a: 0.1 + 0.12 * (1 - u) });
  }
  motes = []; // 창빛 속 먼지: 빛줄기(오른쪽 위 → 왼쪽 아래) 둘레에 모아 둔다
  for (let i = 0; i < 40; i += 1) { const k = Math.random(); motes.push({ x: W * (0.95 - 0.6 * k) + (Math.random() - 0.5) * W * 0.35, y: TOP + (H - TOP) * k * 0.8, v: 3 + Math.random() * 6, ph: Math.random() * TAU }); }
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  const s = Math.min(W, H - TOP);
  dotR = Math.max(6, s * 0.018);
  bloomR = s * 0.13;
  if (W > 0 && H > 0) {
    bakeBg();
    resBand = ctx.createLinearGradient(0, H / 2 - 50, 0, H / 2 + 50); // 결과 띠(매 프레임 새로 만들지 않게)
    resBand.addColorStop(0, 'rgba(3,12,20,0)'); resBand.addColorStop(0.5, 'rgba(3,12,20,.55)'); resBand.addColorStop(1, 'rgba(3,12,20,0)');
    seedSpr = {}; COLORS.forEach((c) => { seedSpr[c] = bakeSeed(c); });
    if (!RIM) RIM = bakeRim();
    if (!flowerSpr.ffffff) { [...COLORS, ...SKINS.map((q) => q.c)].forEach((c) => { flowerSpr[c.slice(1)] = bakeFlower(c); }); }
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

// 놓는 모양 다섯 가지(판마다 돌아가며): 흩뿌림 / 고리 / 두 덩이 / 격자 / 비스듬한 줄
function layoutPos(L, i, N) {
  const mx = dotR * 2; const x0 = mx; const x1 = W - mx; const y0 = TOP + mx; const y1 = H - mx;
  const cx = W / 2; const cy = (TOP + H) / 2; const rx = (x1 - x0) / 2; const ry = (y1 - y0) / 2;
  const j = (v) => (rng() - 0.5) * v;
  if (L === 1) { const inner = i % 3 === 2; const a = (i / N) * TAU * (inner ? 1 : 1) + j(0.2); const k = inner ? 0.45 : 0.85; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }
  if (L === 2) { const cc = [[0.28, 0.3], [0.72, 0.7], [0.7, 0.28]][i % 3]; const a = rng() * TAU; const r = Math.sqrt(rng()) * Math.min(rx, ry) * 0.55; return [x0 + (x1 - x0) * cc[0] + Math.cos(a) * r, y0 + (y1 - y0) * cc[1] + Math.sin(a) * r]; }
  if (L === 3) { const cols = Math.max(3, Math.round(Math.sqrt((N * (x1 - x0)) / (y1 - y0)))); const rows = Math.ceil(N / cols); const c = i % cols; const r = Math.floor(i / cols); return [x0 + ((c + 0.5) / cols) * (x1 - x0) + j(dotR), y0 + ((r + 0.5) / rows) * (y1 - y0) + j(dotR)]; }
  if (L === 4) { const lane = i % 2; const k = (Math.floor(i / 2) + 0.5) / Math.ceil(N / 2); return [x0 + (lane ? 1 - k : k) * (x1 - x0) + j(dotR * 2), y0 + k * (y1 - y0) + lane * 0 + j(dotR * 2)]; }
  return [x0 + rng() * (x1 - x0), y0 + rng() * (y1 - y0)];
}

function pickKind(lv) {
  if (lv < 1) return 'n';
  const r = rng(); let acc = 0;
  for (const k of ['fast', 'ice', 'shell', 'big', 'gold']) { if (lv >= KINDS[k].min) { acc += KINDS[k].p; if (r < acc) return k; } }
  return 'n';
}

function setupLevel() {
  const { N, K } = levelSpec(level);
  rng = mode === 1 ? mulberry(todaySeed() * 100 + level) : Math.random;
  total = N; need = K; popped = 0; chainK = 0; allPop = false; bigFired = 0; newChainRec = false; roundBonus = 0; aimT = 0;
  dots = []; blooms = []; floats = []; waves = []; links = []; sparks = []; flares = []; vineK = 0; goalPop = 0; burstT = -1;
  const L = (level - 1 + Math.floor((level - 1) / 5)) % 5;
  for (let i = 0; i < N; i += 1) dots.push(seedDot(i, 1 + level * 0.03, level, layoutPos(L, i, N)));
  const w = worldOf(level);
  if (w !== lastWorld) { lastWorld = w; toast('world', { name: `w${w}` }); }
  const kinds = new Set(dots.map((d) => d.k));
  kinds.forEach((k) => { if (KIND_KEY[k] && !seen[k]) { seen[k] = 1; sv('seen', seen); toast(KIND_KEY[k]); } });
  if (level > bestLv) {
    SKINS.forEach((s2, i) => { if (i > 0 && s2.need <= level && bestLv < s2.need) toast('skinNew', { name: `skin${i}` }); });
    bestLv = level; sv('bestLv', bestLv);
  }
  if (level >= 5) unlock('lv5'); if (level >= 10) unlock('lv10'); if (level >= 20) unlock('lv20');
  state = 'aim';
}
function seedDot(i, k, lv = 0, pos = null) {
  const sp = Math.min(W, H) * 0.1; // 초당 픽셀
  const kind = pickKind(lv);
  const a = rng() * TAU; const v = kind === 'ice' ? 0 : sp * (0.6 + rng() * 0.8) * k * (kind === 'fast' ? 1.9 : 1);
  const p = pos || [dotR + rng() * (W - dotR * 2), TOP + dotR + rng() * (H - TOP - dotR * 2)];
  return {
    x: p[0], y: p[1], k: kind, hp: kind === 'shell' ? 2 : 1, lastB: null, cr: 0,
    vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: COLORS[i % COLORS.length], ph: rng() * TAU, born: t + rng() * 0.3,
  };
}
// 시작 화면 장면: 느린 씨앗 26개(점수·기록과 무관)
function demoInit() {
  if (!W || !H || state !== 'idle' && state !== 'demo') return;
  dots = []; blooms = []; parts = []; floats = []; waves = []; links = []; sparks = []; petals = []; t = 0; rng = Math.random;
  for (let i = 0; i < 26; i += 1) dots.push(seedDot(i, 0.45));
  state = 'demo'; demoNext = 1.6; popped = 0; need = 1; total = 26;
}
function demoPop(d, gen, from) {
  addBloom(d.x, d.y, d.c, gen);
  if (from) { links.push({ x1: from.x, y1: from.y, x2: d.x, y2: d.y, c: d.c, life: 0.5 }); if (links.length > 80) links.shift(); }
  for (let i = 0; i < (RM ? 2 : 5); i += 1) { const a = Math.random() * TAU; const v = 40 + Math.random() * 80; parts.push({ x: d.x, y: d.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.3, c: d.c }); }
  if (parts.length > PMAX) parts.splice(0, parts.length - PMAX);
}
// 끝 화면 큰 점수 아래 'N판까지' 한 줄(껍데기 .final 뒤에 끼워 넣는 약속)
function overLine() {
  const f = document.querySelector('.over .final'); if (!f) return;
  let el = document.querySelector('.over .ch-lv');
  if (!el) { el = document.createElement('p'); el.className = 'ch-lv'; el.style.cssText = 'margin:0;font-size:15px;font-weight:800;color:rgba(255,255,255,.74);letter-spacing:-.01em'; f.insertAdjacentElement('afterend', el); }
  el.textContent = `${ui.t(mode === 1 ? 'reachedDaily' : 'reached', { n: level })} · ${ui.t('achN', { a: achList.length, b: ACH_IDS.length })}`;
}

function reset() {
  level = 1; lives = 3; score = 0; parts = []; petals = []; lifeFx = null; t = 0; bestChain = loadBest(); lastWorld = 0; toastQ = []; toastCur = null;
  ui.setScore(0);
  setupLevel();
}

function addBloom(x, y, c, gen, sc = 1) {
  blooms.push({ x, y, c, gen, sc, age: 0, r: 0, rot: Math.random() * TAU });
  waves.push({ x, y, c, age: 0 });
  if (waves.length > 60) waves.shift();
}

// 빛 그림 효과: 별빛(큰 연쇄·목표 달성·통과), 반짝 가루(목표 달성·통과), 광선(통과). 그림이 있을 때만, 한 번에 8개 안. 점수와 상관없는 겉 효과
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: RM ? 0.3 : kind === 'rays' ? 0.9 : 0.55, s: size, kind });
}

function chipTap(x, y) {
  const inb = (h) => h && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h;
  if (inb(lvHit)) {
    if (level !== 1 || score !== 0) return;
    mode = 1 - mode; sv('mode', mode); reset(); toast(mode === 1 ? 'modeDaily' : 'modeClassic');
    sound.beep(520, 0.06, 'sine', 0.08); buzz(8);
  } else if (inb(mascHit)) {
    let n = skin;
    for (let i = 1; i <= SKINS.length; i += 1) { const k = (skin + i) % SKINS.length; if (SKINS[k].need <= bestLv) { n = k; break; } }
    if (n === skin) { const nx = SKINS.find((q) => q.need > bestLv); if (nx) toast('skinLock', { n: nx.need }); return; }
    skin = n; sv('skin', skin); toast('skinSet', { name: `skin${skin}` }); sound.beep(700, 0.07, 'triangle', 0.08); buzz(8);
  }
}

function tap(e) {
  const r = ui.canvas.getBoundingClientRect();
  if (state === 'aim' && e.clientY - r.top < TOP) { chipTap(e.clientX - r.left, e.clientY - r.top); return; }
  if (state !== 'aim') return;
  addBloom(e.clientX - r.left, e.clientY - r.top, SKINS[skin].c, 0);
  state = 'chain'; mKick = 1;
  sound.beep(240, 0.1, 'triangle', 0.1); buzz(10);
  ui.feel('tap', { sound: false });
}

function pop(d, gen, from) {
  popped += 1; chainK += 1;
  if (chainK === 10) ui.fever(true);
  addBloom(d.x, d.y, d.c, gen, d.k === 'big' ? 1.45 : 1);
  if (from) { links.push({ x1: from.x, y1: from.y, x2: d.x, y2: d.y, c: d.c, life: 0.5 }); if (links.length > 80) links.shift(); }
  if (d.k === 'gold') { roundBonus += 3; unlock('gold'); spawnPetals(d.x, d.y, 6, 70, [GOLD, '#fff3b0']); }
  if (d.k === 'shell') unlock('shell');
  if (d.k === 'big') unlock('big');
  if (popped === 10) unlock('c10'); if (popped === 20) unlock('c20'); if (popped === 30) unlock('c30');
  const n = RM ? 3 : 8;
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * TAU; const v = 40 + Math.random() * 90;
    parts.push({ x: d.x, y: d.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.3, c: d.c });
  }
  if (parts.length > PMAX) parts.splice(0, parts.length - PMAX);
  floats.push({ x: d.x, y: d.y, n: d.k === 'gold' ? '+3' : popped, life: 0.8 });
  ui.setScore(score + popped + roundBonus);
  mKick = Math.min(1.5, mKick + 0.25);
  if (popped === need) {
    goalPop = 1;
    addFlare(goalAt.x, goalAt.y, 70, 'spark'); addFlare(goalAt.x, goalAt.y, 60, 'glitter');
    // 덩굴 끝 꽃이 필 때 금빛 고리와 꽃잎 몇 장
    const fx = goalAt.x; const fy = goalAt.y;
    if (sparks.length < 40) sparks.push({ x: fx, y: fy, c: GOLD, age: 0, life: 0.6, r0: 6, r1: 34, a: 0.8 });
    // 꽃잎은 칩 아래 가장자리에서 아래쪽 부채꼴로만 쏟아진다(2026-12-10: 사방으로 튀면 칩 테두리·위 띠에 걸려 붙어 보였다)
    spawnPetals(fx, fy + CHIP / 2, 10, 90, [GOLD, '#ffffff', '#3bceac'], Math.PI * 0.15, Math.PI * 0.85);
  }
  if (t - lastBeep > 0.045) {
    lastBeep = t;
    sound.beep(Math.min(330 * 1.06 ** chainK, 2400), 0.07, 'sine', 0.09);
  }
  if (popped % 4 === 0) buzz(6);
  // 큰 연쇄 손맛: 10, 20, 30개째마다 크게 한 번(10개째는 화면 톡, 20개째부터 번쩍임)
  if (popped === 10 || popped === 20 || popped === 30) { addFlare(d.x, d.y, bloomR * 1.6, 'spark'); bigFired += 1; ui.feel(bigFired >= 2 ? 'big' : 'combo', { n: popped, sound: bigFired >= 2 }); }
}

function spawnPetals(x, y, n, sp, cols, a0 = 0, a1 = TAU) {
  if (RM) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i += 1) {
    const a = a0 + Math.random() * (a1 - a0); const v = sp * (0.4 + Math.random());
    petals.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 8, s: 4 + Math.random() * 5, life: 1.2 + Math.random() * 0.8, c: cols[i % cols.length], cb: mixK(cols[i % cols.length], 0.22) });
  }
  if (petals.length > 160) petals.splice(0, petals.length - 160);
}

function finishRound() {
  ui.event('chain', popped); ui.fever(false);
  resultOk = popped >= need;
  allPop = popped === total;
  score += popped + roundBonus + (allPop ? total : 0);
  ui.setScore(score);
  msgT = 0;
  if (popped > bestChain && popped >= 5) { bestChain = popped; newChainRec = true; saveBest(bestChain); }
  if (resultOk) {
    unlock('first'); if (allPop) unlock('perfect');
    ui.feel(allPop || newChainRec ? 'big' : 'clear', { sound: false });
    sound.beep(660, 0.1, 'triangle'); setTimeout(() => sound.beep(990, 0.14, 'triangle'), 110);
    burstT = 0; wflash = 0.5; // 화면 전체 꽃 터짐
    addFlare(W / 2, H / 2, Math.min(W, H) * 0.9, 'rays'); addFlare(W / 2, H / 2, Math.min(W, H) * 0.5, 'glitter');
    if (allPop || newChainRec) { addFlare(W * 0.3, H * 0.42, bloomR * 1.4, 'spark'); addFlare(W * 0.7, H * 0.58, bloomR * 1.4, 'spark'); }
    spawnPetals(W / 2, H / 2, allPop ? 90 : 50, Math.max(W, H) * 0.5, allPop ? COLORS : [GOLD, '#ffffff', '#ff9f43', '#3bceac']);
  } else {
    lives -= 1; lifeFx = { i: lives, age: 0 };
    if (lives <= 0 && mode === 1) { const dd = ld('daily', null); if (!dd || dd.d !== todaySeed() || level > dd.lv) sv('daily', { d: todaySeed(), lv: level }); if (level >= 4) unlock('daily'); } sound.beep(180, 0.3, 'sawtooth', 0.1); buzz(60);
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
  aimT += dt; if (state === 'aim' && aimT > 90) aimT = 90;
  dots.forEach((d) => {
    if (d.cr > 0) d.cr = Math.max(0, d.cr - dt * 3);
    d.x += d.vx * dt; d.y += d.vy * dt;
    let bx = null; let by = null; // 벽에 닿은 자리(보기 전용 반짝)
    if (d.x < dotR) { d.x = dotR; d.vx = Math.abs(d.vx); bx = 0; by = d.y; }
    if (d.x > W - dotR) { d.x = W - dotR; d.vx = -Math.abs(d.vx); bx = W; by = d.y; }
    if (d.y < TOP + dotR) { d.y = TOP + dotR; d.vy = Math.abs(d.vy); bx = d.x; by = TOP; }
    if (d.y > H - dotR) { d.y = H - dotR; d.vy = -Math.abs(d.vy); bx = d.x; by = H; }
    if (bx !== null && !RM && sparks.length < 40) sparks.push({ x: bx, y: by, c: d.c, age: 0, life: 0.35, r0: dotR * 0.4, r1: dotR * 2.2, a: 0.45 });
  });
  blooms.forEach((b) => {
    b.age += dt; const R = bloomR * b.sc;
    if (b.age < GROW) b.r = R * (1 - (1 - b.age / GROW) ** 3);
    else if (b.age < GROW + HOLD) b.r = R * (1 + Math.sin((b.age - GROW) * 9) * 0.025);
    else b.r = R * Math.max(0, 1 - (b.age - GROW - HOLD) / SHRINK);
  });
  if (state === 'demo') {
    demoNext -= dt;
    // 줄인 움직임이면 혼자 피는 연쇄는 끈다
    if (!RM && demoNext <= 0 && !blooms.length && dots.length) { const d = dots[Math.floor(Math.random() * dots.length)]; addBloom(d.x, d.y, '#ffffff', 0); demoNext = 3.4; }
    if (dots.length < 12 && !blooms.length) { rng = Math.random; for (let i = 0; i < 6; i += 1) dots.push(seedDot(i, 0.45)); }
  }
  if (state === 'chain' || state === 'demo') {
    const hit = [];
    dots = dots.filter((d) => {
      for (const b of blooms) {
        if (b.r <= 0) continue;
        const dx = d.x - b.x; const dy = d.y - b.y; const rr = b.r + dotR * (d.k === 'big' ? 1.3 : 1);
        if (dx * dx + dy * dy < rr * rr) {
          if (d.hp > 1) { // 껍질 씨앗: 첫 번째 꽃에는 금만 간다
            if (d.lastB !== b) { d.hp -= 1; d.lastB = b; d.cr = 1; if (state === 'chain') { sound.beep(300, 0.05, 'square', 0.07); sparks.push({ x: d.x, y: d.y, c: '#d8c9a8', age: 0, life: 0.4, r0: dotR, r1: dotR * 2.6, a: 0.7 }); } }
            return true;
          }
          hit.push([d, b.gen + 1, b]); return false;
        }
      }
      return true;
    });
    if (state === 'demo') hit.forEach(([d, g, b]) => demoPop(d, g, b)); else hit.forEach(([d, g, b]) => pop(d, g, b));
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
      if (lives <= 0) { state = 'dead'; overLine(); ui.over(score); return; }
      if (resultOk) level += 1;
      setupLevel();
    }
  }
}

function stepFx(dt) {
  if (!RM) { // 줄인 움직임이면 빛 얼룩·먼지는 제자리(깜빡임만 아주 옅게)
    for (const b of bokeh) { b.y += b.v * dt; b.x = b.x0 + Math.sin(gt * 0.12 + b.ph) * 10; if (b.y > H * 0.45) { b.y = TOP - b.r * 0.3; } }
    for (const m of motes) { m.y += m.v * dt; m.x -= m.v * 0.55 * dt; m.x += Math.sin(gt * 0.7 + m.ph) * 3 * dt; if (m.y > H * 0.85 || m.x < -4) { const k = Math.random() * 0.3; m.x = W * (0.95 - 0.6 * k) + (Math.random() - 0.5) * W * 0.35; m.y = TOP + (H - TOP) * k * 0.8; } }
  }
  for (const w of waves) w.age += dt;
  waves = waves.filter((w) => w.age < 0.6);
  for (const l of links) l.life -= dt;
  links = links.filter((l) => l.life > 0);
  for (const f of flares) f.t += dt / f.dur;
  flares = flares.filter((f) => f.t < 1);
  for (const q of sparks) q.age += dt;
  sparks = sparks.filter((q) => q.age < q.life);
  if (lifeFx) { lifeFx.age += dt; if (lifeFx.age > 1.4) lifeFx = null; }
  for (const p of petals) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97 ** (dt * 60); p.vy = p.vy * 0.97 ** (dt * 60) + 60 * dt; p.rot += p.vr * dt; p.life -= dt; }
  petals = petals.filter((p) => p.life > 0);
  if (dots) vineK += (Math.min(1, popped / need) - vineK) * ease(9, dt);
  goalPop = Math.max(0, goalPop - dt * 1.5);
  mKick = Math.max(0, mKick - dt * 2);
  shake = Math.max(0, shake - dt * 3);
  wflash = Math.max(0, wflash - dt * 1.4);
  rflash = Math.max(0, rflash - dt * 2);
  msgT += dt;
  if (state !== 'demo' && state !== 'idle') { if (!toastCur && toastQ.length) toastCur = toastQ.shift(); if (toastCur) { toastCur.t += dt; if (toastCur.t > 2.4) toastCur = null; } }
  if (burstT >= 0) { burstT += dt; if (burstT > 1.2) burstT = -1; }
}

// ---------- 그리기 ----------
function chipBox(x, y, w, glow = 0) {
  ctx.fillStyle = 'rgba(0,0,0,.28)'; rr(ctx, x, y - CHIP / 2, w, CHIP, 8); ctx.fill();
  ctx.strokeStyle = glow > 0 ? rgba(GOLD, 0.35 + glow * 0.5) : 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; rr(ctx, x + 0.5, y - CHIP / 2 + 0.5, w - 1, CHIP - 1, 8); ctx.stroke();
}
function rr(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
// 사슬 고리 두 개(최고 연쇄 표시)
function linkIcon(x, y, col) {
  ctx.strokeStyle = col; ctx.lineWidth = 2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6);
  rr(ctx, -7.5, -3, 9, 6, 3); ctx.stroke(); rr(ctx, -1.5, -3, 9, 6, 3); ctx.stroke();
  ctx.restore();
}
function emberPath(x, y) {
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.bezierCurveTo(x + 4, y - 4, x + 7, y + 1, x + 6, y + 3);
  ctx.bezierCurveTo(x + 5, y + 7, x - 5, y + 7, x - 6, y + 3); ctx.bezierCurveTo(x - 7, y + 1, x - 4, y - 4, x, y - 8);
}
// 정보 줄 한 줄: [n판 | 최고 연쇄] [마스코트 0/2 + 진행] [불씨 셋]
function drawRow(ts) {
  const y = TOP / 2;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  // 판 칩
  ctx.font = font(800, 15); const lv = ui.t('level', { n: level }); const lw = ctx.measureText(lv).width;
  ctx.font = font(600, 13); const bs = bestChain > 0 ? String(bestChain) : ''; const bw = bs ? ctx.measureText(bs).width : 0;
  const lcw = 12 + lw + (bs ? 9 + 1 + 9 + 16 + 4 + bw : 0) + 12;
  chipBox(MX, y, lcw); lvHit = { x: 0, y: 0, w: MX + lcw + 4, h: TOP };
  if (mode === 1) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(MX + lcw - 7, y - 9, 3, 0, TAU); ctx.fill(); }
  ctx.font = font(800, 15); ctx.fillStyle = '#fff'; ctx.fillText(lv, MX + 12, y + 1);
  if (bs) {
    const dx = MX + 12 + lw + 9;
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(dx, y - 7, 1, 14);
    const col = newChainRec ? GOLD : INK2;
    linkIcon(dx + 17, y, col);
    ctx.font = font(newChainRec ? 800 : 600, 13); ctx.fillStyle = col; ctx.fillText(bs, dx + 30, y + 1);
  }
  // 불씨 칩(오른쪽 끝)
  const ew = 12 + 3 * 16 + 2 * 6; const ex = W - MX - ew;
  chipBox(ex, y, ew);
  drawLives(ex + 12 + 8, y + 1);
  // 목표 칩(가운데, 판 칩과 불씨 칩 사이): 마스코트 + 터뜨린 수/목표 + 안쪽 진행 막대
  const done = popped >= need;
  ctx.font = font(900, 15); // 목표를 넘긴 수는 위 띠 점수와 떠오르는 숫자가 보여 준다
  const gt2 = `${Math.min(popped, need)}/${need}`; const gw = ctx.measureText(gt2).width;
  const cw = 12 + 26 + 6 + Math.max(gw, 30) + 12;
  let cx = W / 2 - cw / 2; cx = Math.max(cx, MX + lcw + 8); cx = Math.min(cx, ex - 8 - cw);
  const z = 1 + goalPop * 0.12;
  ctx.save(); ctx.translate(cx + cw / 2, y); ctx.scale(z, z); ctx.translate(-(cx + cw / 2), -y);
  chipBox(cx, y, cw, done ? 0.4 + goalPop : 0); mascHit = { x: cx - 4, y: 0, w: cw + 8, h: TOP };
  // 진행: 칩 아래쪽 안에 얇게(덩굴 색 → 다 차면 금색)
  const px = cx + 8; const pw = cw - 16; const py = y + CHIP / 2 - 5;
  ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(ctx, px, py, pw, 3, 1.5); ctx.fill();
  if (vineK > 0.004) { ctx.fillStyle = done ? GOLD : '#3bceac'; rr(ctx, px, py, Math.max(3, pw * vineK), 3, 1.5); ctx.fill(); }
  ctx.save(); ctx.translate(cx + 12 + 13, y - 1);
  const mk2 = 1 + mKick * 0.18; ctx.scale(mk2, 2 - mk2 > 0.8 ? 2 - mk2 : 0.8);
  drawMascot(ctx, 26, mascotMood(), gt);
  ctx.restore();
  ctx.font = font(900, 15); ctx.fillStyle = done ? GOLD : '#fff'; ctx.textAlign = 'left';
  ctx.fillText(gt2, cx + 12 + 26 + 6, y);
  ctx.restore();
  goalAt = { x: cx + 25, y };
  if (done && goalPop > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = goalPop; spr(GLOW[GOLD], cx + cw / 2, y, cw * 1.2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
}

function drawLives(x0, y) {
  for (let i = 0; i < 3; i += 1) {
    const x = x0 + i * 22; const on = i < lives;
    if (on) { ctx.globalCompositeOperation = 'lighter'; spr(GLOW['#ff9f43'], x, y, 22); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = on ? '#ff8a4a' : 'rgba(255,255,255,.16)';
    emberPath(x, y); ctx.fill();
    if (on) { ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.arc(x, y + 2, 2.2, 0, TAU); ctx.fill(); }
    if (lifeFx && lifeFx.i === i) {
      // 꺼지는 불씨: 불꽃이 오그라들고 연기 세 줄기가 흔들리며 올라간다
      const a = lifeFx.age; const k = Math.min(1, a / 0.3);
      if (k < 1) {
        ctx.save(); ctx.translate(x, y + 3); ctx.scale(1 - k, 1 - k * 0.6); ctx.translate(-x, -(y + 3));
        ctx.globalCompositeOperation = 'lighter'; spr(GLOW['#ff9f43'], x, y, 26); ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#ff8a4a'; emberPath(x, y); ctx.fill();
        ctx.restore();
      }
      if (!RM) for (let j = 0; j < 3; j += 1) {
        const q = (a - 0.12 - j * 0.12) / 1.0; if (q <= 0 || q >= 1) continue;
        const sx = x + Math.sin(q * 6 + j * 2) * (2 + q * 4); const sy = y - 4 - q * 22;
        ctx.globalAlpha = (1 - q) * 0.45; ctx.fillStyle = '#b9c7cc';
        ctx.beginPath(); ctx.arc(sx, sy, 1.8 + q * 3.2, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
}

// 마스코트 표정: hello 인사 / wait 기다림 / worried 조마조마 / happy 잘함 / wow 큰 연쇄 / record 신기록 / oops 실수 / sad 끝
function mascotMood() {
  if (state === 'dead') return 'sad';
  if (state === 'result') return resultOk ? (newChainRec || allPop ? 'record' : 'happy') : 'oops';
  if (state === 'chain') return popped >= need + 8 ? 'wow' : popped >= need ? 'happy' : 'worried';
  if (state === 'aim' && aimT > 6) return 'wait';
  return 'hello';
}
function drawToast() {
  if (!toastCur) return;
  const p = toastCur; const vars = { ...p.vars }; if (vars.name) vars.name = ui.t(vars.name);
  const txt = ui.t(p.key, vars); const a = Math.min(1, p.t / 0.2, (2.4 - p.t) / 0.3);
  ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = font(800, 14); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(W - 24, ctx.measureText(txt).width + 28); const x = W / 2 - w / 2; const y = TOP + 18 + (1 - Math.min(1, p.t / 0.25)) * -8;
  ctx.fillStyle = 'rgba(8,20,24,.82)'; rr(ctx, x, y, w, 30, 15); ctx.fill();
  ctx.strokeStyle = p.key === 'ach' ? rgba(GOLD, 0.8) : 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; rr(ctx, x + 0.5, y + 0.5, w - 1, 29, 15); ctx.stroke();
  ctx.fillStyle = p.key === 'ach' ? GOLD : '#fff'; ctx.fillText(txt, W / 2, y + 16, W - 40);
  ctx.restore();
}

function drawKind(d, ts) {
  const R = dotR * (d.k === 'big' ? 1.3 : 1); const x = d.x; const y = d.y;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (d.k === 'fast') { // 뒤로 흐르는 줄 두 개 + 앞쪽 화살촉
    const a = Math.atan2(d.vy, d.vx); ctx.rotate(a);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1.4, R * 0.18);
    ctx.beginPath(); ctx.moveTo(-R * 1.15, -R * 0.4); ctx.lineTo(-R * 2.1, -R * 0.4); ctx.moveTo(-R * 1.15, R * 0.4); ctx.lineTo(-R * 2.1, R * 0.4); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(R * 0.55, 0); ctx.lineTo(-R * 0.15, -R * 0.38); ctx.lineTo(-R * 0.15, R * 0.38); ctx.closePath(); ctx.fill();
  } else if (d.k === 'ice') { // 눈꽃 가운데 + 옅은 파란 고리
    ctx.strokeStyle = '#bfefff'; ctx.lineWidth = Math.max(1.5, R * 0.2); ctx.beginPath(); ctx.arc(0, 0, R * 1.18, 0, TAU); ctx.stroke();
    ctx.lineWidth = Math.max(1.2, R * 0.16); ctx.beginPath();
    for (let i = 0; i < 3; i += 1) { const a = (i / 3) * Math.PI; ctx.moveTo(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6); ctx.lineTo(-Math.cos(a) * R * 0.6, -Math.sin(a) * R * 0.6); }
    ctx.stroke();
  } else if (d.k === 'shell') { // 두꺼운 껍질 테두리(한 번 닿으면 금이 가고 얇아진다)
    ctx.strokeStyle = d.hp > 1 ? '#e8dcc0' : 'rgba(232,220,192,.55)'; ctx.lineWidth = d.hp > 1 ? Math.max(2.5, R * 0.42) : Math.max(1.4, R * 0.18);
    ctx.beginPath(); ctx.arc(0, 0, R * 1.12, 0, TAU); ctx.stroke();
    if (d.hp <= 1) { ctx.strokeStyle = '#3b2c1c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-R * 0.5, -R * 1.0); ctx.lineTo(-R * 0.1, -R * 0.3); ctx.lineTo(-R * 0.5, R * 0.1); ctx.lineTo(-R * 0.2, R * 0.9); ctx.stroke(); }
    if (d.cr > 0) { ctx.globalAlpha = d.cr; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, R * (1.3 + (1 - d.cr)), 0, TAU); ctx.stroke(); }
  } else if (d.k === 'big') { // 바깥에 꽃잎 여덟 개 점
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU + ts / 1600; ctx.beginPath(); ctx.arc(Math.cos(a) * R * 1.3, Math.sin(a) * R * 1.3, Math.max(1.2, R * 0.12), 0, TAU); ctx.fill(); }
  } else if (d.k === 'gold') { // 가운데 별
    ctx.rotate(ts / 1400); ctx.fillStyle = GOLD; ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = Math.max(1, R * 0.1);
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) { const a = (i / 10) * TAU - Math.PI / 2; const rr2 = i % 2 ? R * 0.34 : R * 0.8; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawFlares() {
  if (!flares.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of flares) {
    const k = f.t; const e = 1 - (1 - k) ** 3; const a = (1 - k) * (1 - k);
    const img = f.kind === 'rays' ? ART.fx_rays : f.kind === 'glitter' ? ART.fx_glitter : ART.fx_spark;
    if (!img) continue;
    const sz = f.s * (0.45 + e * 0.75); ctx.globalAlpha = Math.min(1, a * 1.1);
    if (f.kind === 'rays' && !RM) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 0.9); ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
    else ctx.drawImage(img, f.x - sz / 2, f.y - sz / 2, sz, sz);
  }
  ctx.restore();
}

function draw(ts) {
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * 10 * shake, (Math.random() - 0.5) * 6 * shake);
  if (bgImg) ctx.drawImage(bgImg, -6, -6, W + 12, H + 12);
  if (state !== 'demo' && state !== 'idle' && level) { ctx.fillStyle = rgba(WORLD_TINT[worldOf(level)], 0.17); ctx.fillRect(0, 0, W, H); }
  // 흐르는 보케와 떠다니는 티끌
  ctx.globalCompositeOperation = 'lighter';
  for (const b of bokeh) { ctx.globalAlpha = b.a * (0.85 + 0.15 * Math.sin(gt * 0.5 + b.ph)); spr(LIGHT_PATCH, b.x, b.y, b.r * 2); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,246,222,.5)';
  for (const m of motes) { const a = 0.5 + 0.5 * Math.sin(gt * 1.3 + m.ph); ctx.globalAlpha = a * 0.55; ctx.fillRect(m.x, m.y, 1.5, 1.5); }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if (!dots) { if (vigImg) ctx.drawImage(vigImg, 0, 0, W, H); ctx.restore(); return; }

  ctx.globalCompositeOperation = 'lighter';
  // 터짐: 꽃잎 고리 + 가운데 빛
  blooms.forEach((b) => {
    if (b.r <= 0) return;
    const fade = b.age > GROW + HOLD ? Math.max(0, b.r / (bloomR * b.sc)) : 1;
    const open = Math.min(1, b.age / GROW);
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot + (1 - open) ** 3 * 1.3 + b.age * 0.35);
    const ba = (0.62 * fade + 0.1) * (b.gen === 0 ? 0.75 : 1); ctx.globalAlpha = ba;
    const img = flowerSpr[b.c.slice(1)] || flowerSpr.ffffff;
    ctx.drawImage(img, -b.r, -b.r, b.r * 2, b.r * 2);
    ctx.restore();
    if (RIM) { ctx.globalAlpha = ba; ctx.drawImage(RIM, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); } // 돌지 않는 창 쪽 빛
    if (b.age < 0.25) { ctx.globalAlpha = (1 - b.age / 0.25) * 0.6; spr(GLOW[b.c] || GLOW['#ffffff'], b.x, b.y, bloomR * b.sc * 1.2); }
  });
  ctx.globalAlpha = 1;
  // 퍼지는 고리 파동
  ctx.lineWidth = 2;
  for (const w of waves) {
    const k = w.age / 0.6; const r = bloomR * (0.3 + 1.3 * (1 - (1 - k) ** 3));
    ctx.strokeStyle = rgba(w.c, (1 - k) * 0.5); ctx.beginPath(); ctx.arc(w.x, w.y, r, 0, TAU); ctx.stroke();
  }
  // 벽 튕김 반짝·목표 고리
  for (const q of sparks) {
    const k = q.age / q.life; const r = q.r0 + (q.r1 - q.r0) * (1 - (1 - k) ** 3);
    ctx.strokeStyle = rgba(q.c, q.a * (1 - k)); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.stroke();
    if (k < 0.5) { ctx.globalAlpha = (1 - k * 2) * 0.7; spr(GLOW[q.c] || GLOW['#ffffff'], q.x, q.y, q.r1 * 0.9); ctx.globalAlpha = 1; }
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
    const S = dotR * 6 * k * (d.k === 'big' ? 1.3 : 1);
    if (!RM && born >= 1) { // 지나온 자리에 옅은 빛 꼬리 두 겹
      for (let j = 1; j <= 2; j += 1) {
        const q = S * (1 - j * 0.18); ctx.globalAlpha = 0.22 / j;
        ctx.drawImage(seedSpr[d.c], d.x - d.vx * 0.11 * j - q / 2, d.y - d.vy * 0.11 * j - q / 2, q, q);
      }
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(seedSpr[d.c], d.x - S / 2, d.y - S / 2, S, S);
  });
  ctx.globalCompositeOperation = 'source-over';
  // 씨앗 종류 표시(모양으로도 구별: 색만으로 알아보지 않게)
  dots.forEach((d) => { if (d.k !== 'n') drawKind(d, ts); });
  // 꽃잎 조각
  for (const p of petals) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, p.life * 1.5);
    const fl = RM ? 1 : Math.cos(p.rot * 1.6); if (!RM) ctx.scale(1, 0.25 + 0.75 * Math.abs(fl)); // 나풀나풀 뒤집힘: 얇아졌다 넓어졌다(줄인 움직임이면 끔, 디자인-5 권고)
    ctx.fillStyle = fl < 0 ? p.cb : p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.45, 0, 0, TAU); ctx.fill(); // 뒷면은 한 단 짙게
    ctx.restore();
  }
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
  drawFlares();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // 떠오르는 연쇄 숫자(2026-12-10): 통과 때 화면 전체 꽃 터짐·빛 그림 위에 그려 묻히지 않게(전엔 그 아래라 회색으로 바랬다). 밝은 꽃 위에서 흐려 보여 테두리를 짙고 둥글게, 끝까지 또렷하다가 마지막에만 빨리 사라짐
  ctx.lineJoin = 'round';
  floats.forEach((f) => {
    const a = Math.min(1, f.life * 3.2); const s = 1 + Math.max(0, f.life - 0.62) * 2.2;
    const tx = String(f.n); const fy = f.y - dotR - 8;
    ctx.globalAlpha = a; ctx.font = font(900, Math.round(17 * s));
    ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(6,18,12,.85)'; ctx.strokeText(tx, f.x, fy);
    ctx.fillStyle = tx[0] === '+' ? GOLD : '#fff'; ctx.fillText(tx, f.x, fy);
  });
  ctx.globalAlpha = 1;
  if (vigImg) ctx.drawImage(vigImg, -6, -6, W + 12, H + 12);
  ctx.restore();

  // 위쪽 정보 줄(시작 화면 장면·끝 화면에서는 숨김). 점이 튕기는 경계에 옅은 선 한 줄
  if (state !== 'demo' && state !== 'dead') {
    ctx.fillStyle = 'rgba(225,240,215,.1)'; ctx.fillRect(0, TOP - 1, W, 1); // 옛 청록 네온 선 → 창빛 색
    drawRow(ts);
  }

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
    ctx.font = font(800, 15); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(3,12,20,.6)'; ctx.strokeText(ui.t('tapOnce'), cx, H - 22); ctx.fillText(ui.t('tapOnce'), cx, H - 22);
    ctx.globalAlpha = 1;
  }
  if (state === 'result') {
    const msg = resultOk ? (allPop ? ui.t('perfect') : ui.t('clear')) : ui.t('miss');
    const k = Math.min(1, msgT / 0.35); const s = backOut(k);
    ctx.fillStyle = resBand || 'rgba(3,12,20,.35)'; ctx.fillRect(0, H / 2 - 50, W, 100);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s);
    if (resultOk) { ctx.globalCompositeOperation = 'lighter'; spr(GLOW[GOLD], 0, 0, 200); ctx.globalCompositeOperation = 'source-over'; }
    ctx.font = font(900, 34); ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(3,12,20,.7)'; ctx.strokeText(msg, 0, 0);
    ctx.fillStyle = resultOk ? GOLD : '#ff8a9a'; ctx.fillText(msg, 0, 0);
    // 이번 연쇄 수(신기록이면 금색 한 줄 더)
    ctx.font = font(800, 15); ctx.lineWidth = 3;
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
  // 마스코트(보기 전용): 조준 때 오른쪽 아래, 결과 때 글 위
  if (state === 'aim') { ctx.save(); ctx.translate(W - 42, H - 46); drawMascot(ctx, 58, mascotMood(), gt); ctx.restore(); }
  if (state === 'result') { ctx.save(); ctx.translate(W / 2, H / 2 - 92); drawMascot(ctx, 66, mascotMood(), gt + 1); ctx.restore(); }
  if (state === 'aim' && level === 1 && score === 0) {
    ctx.font = font(700, 12); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3,12,20,.6)'; const hl = `${ui.t(mode === 1 ? 'modeDaily' : 'modeClassic')} · ${ui.t('chipHint')}`;
    ctx.strokeText(hl, W / 2, TOP + 66, W - 20); ctx.fillText(hl, W / 2, TOP + 66, W - 20);
  }
  if (state !== 'demo' && state !== 'dead') drawToast();
  // 화면 전체 번쩍임은 ui.feel('clear'·'big'·'fail')의 껍데기 flash 가 맡는다(1초 3번 상한). 여기서 따로 덮지 않는다.
}

// ---------- 마스코트 「몽펑이」(Fuzzlit·噗芽): 씨앗처럼 통통한 몸에 꽃잎 세 장 머리, 뭉툭한 팔다리 ----------
// 코드로만 그린다. 본색 한 단 + 아래 그늘 + 배 + 짙은 테두리. 표정 8개: hello wait worried happy wow record oops sad.
// 머리 꽃잎 가운데 장은 고른 꽃 색(skin)을 따라간다. 그림 파일 없음.
const INK = '#4a1f2a';
function drawMascot(g, s, mood, tt) {
  const u = s / 2;
  const happy = mood === 'happy' || mood === 'wow' || mood === 'record'; const sad = mood === 'sad' || mood === 'oops';
  const bob = happy ? -Math.abs(Math.sin(tt * (mood === 'record' ? 9 : 6.5))) * u * 0.16 : mood === 'worried' ? Math.sin(tt * 30) * u * 0.012 : Math.sin(tt * 2) * u * 0.03;
  const lw = Math.max(1, u * 0.07);
  g.save(); g.translate(0, bob);
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (sad) g.rotate(mood === 'oops' ? 0.1 : -0.1);
  // 그림자
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, u * 0.95 - bob, u * 0.55, u * 0.09, 0, 0, TAU); g.fill();
  // 발
  g.fillStyle = '#d9552e'; g.strokeStyle = INK; g.lineWidth = lw;
  [-1, 1].forEach((sd) => { g.beginPath(); g.ellipse(sd * u * 0.3, u * 0.84, u * 0.2, u * 0.11, 0, 0, TAU); g.fill(); g.stroke(); });
  // 팔(몸 뒤)
  const arm = (sd, ang) => {
    g.save(); g.translate(sd * u * 0.74, u * 0.22); g.rotate(ang * sd);
    g.fillStyle = '#ff8a5c'; g.beginPath(); g.ellipse(0, u * 0.17, u * 0.13, u * 0.22, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
  };
  const wave = Math.sin(tt * 9) * 0.35;
  arm(-1, happy ? -2.5 - Math.sin(tt * 10) * 0.2 : sad ? 0.1 : 0.35);
  arm(1, mood === 'hello' ? -2.4 + wave : happy ? -2.5 + Math.sin(tt * 10) * 0.2 : sad ? -0.1 : 0.35);
  // 머리 꽃잎 세 장
  const crestSpin = mood === 'record' ? Math.sin(tt * 8) * 0.25 : 0;
  const droop = sad ? 1 : mood === 'wait' ? 0.6 : 0;
  const sw = Math.sin(tt * 3) * 0.06;
  const petal = (ang, len, wid, col) => {
    g.save(); g.translate(0, -u * 0.62); g.rotate(ang * (1 - droop * 0.2) + droop * Math.sign(ang || 1) * 0.9 + sw + crestSpin);
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(wid, -len * 0.3, wid * 0.7, -len * 0.9, 0, -len); g.bezierCurveTo(-wid * 0.7, -len * 0.9, -wid, -len * 0.3, 0, 0); g.fill(); g.stroke(); g.restore();
  };
  const len = u * (happy ? 0.95 : sad ? 0.55 : 0.78);
  petal(-0.6, len * 0.85, u * 0.2, '#ff5d7a'); petal(0.6, len * 0.85, u * 0.2, '#ff5d7a'); petal(0, len, u * 0.22, SKINS[skin].c === '#ffffff' ? '#ffd23f' : SKINS[skin].c);
  // 몸
  const body = () => {
    g.beginPath(); g.moveTo(0, -u * 0.68);
    g.bezierCurveTo(u * 0.5, -u * 0.68, u * 0.82, -u * 0.38, u * 0.8, u * 0.12);
    g.bezierCurveTo(u * 0.78, u * 0.62, u * 0.45, u * 0.88, 0, u * 0.88);
    g.bezierCurveTo(-u * 0.45, u * 0.88, -u * 0.78, u * 0.62, -u * 0.8, u * 0.12);
    g.bezierCurveTo(-u * 0.82, -u * 0.38, -u * 0.5, -u * 0.68, 0, -u * 0.68); g.closePath();
  };
  g.fillStyle = sad ? '#d9795a' : '#e8663a'; body(); g.fill(); // 그늘 단
  g.save(); body(); g.clip();
  g.fillStyle = sad ? '#f09a74' : '#ff8a5c'; g.beginPath(); g.ellipse(-u * 0.08, -u * 0.12, u * 0.8, u * 0.78, 0, 0, TAU); g.fill(); // 본색 단
  g.fillStyle = '#ffd9b0'; g.beginPath(); g.ellipse(0, u * 0.55, u * 0.42, u * 0.28, 0, 0, TAU); g.fill(); // 배
  g.restore();
  g.strokeStyle = 'rgba(255,240,215,.8)'; g.lineWidth = lw; g.beginPath(); g.moveTo(-u * 0.6, -u * 0.1); g.quadraticCurveTo(-u * 0.58, -u * 0.42, -u * 0.26, -u * 0.55); g.stroke(); // 윗모서리 빛
  g.strokeStyle = INK; g.lineWidth = lw; body(); g.stroke();
  // 볼
  g.fillStyle = 'rgba(255,93,122,.5)'; g.beginPath(); g.ellipse(-u * 0.5, u * 0.22, u * 0.11, u * 0.07, 0, 0, TAU); g.ellipse(u * 0.5, u * 0.22, u * 0.11, u * 0.07, 0, 0, TAU); g.fill();
  // 눈·입
  const ex = u * 0.27; const ey = -u * 0.05; const ink = '#2b1220';
  g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = Math.max(1.2, u * 0.08);
  const eye = (sd, r) => { g.beginPath(); g.ellipse(sd * ex, ey, r * 0.8, r, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sd * ex - r * 0.25, ey - r * 0.35, r * 0.32, 0, TAU); g.fill(); g.fillStyle = ink; };
  const blink = (tt % 3.2) > 3.07;
  if (mood === 'happy') {
    [-1, 1].forEach((sd) => { g.beginPath(); g.arc(sd * ex, ey + u * 0.05, u * 0.1, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
    g.beginPath(); g.arc(0, u * 0.18, u * 0.14, 0.05 * Math.PI, 0.95 * Math.PI); g.fill();
  } else if (mood === 'wow') {
    eye(-1, u * 0.17); eye(1, u * 0.17);
    g.beginPath(); g.ellipse(0, u * 0.3, u * 0.1, u * 0.14, 0, 0, TAU); g.fill();
  } else if (mood === 'record') {
    [-1, 1].forEach((sd) => { g.save(); g.translate(sd * ex, ey); g.rotate(tt * 3); g.fillStyle = '#ffd23f'; g.beginPath(); for (let i = 0; i < 10; i += 1) { const a = (i / 10) * TAU; const r2 = i % 2 ? u * 0.07 : u * 0.2; g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } g.closePath(); g.fill(); g.stroke(); g.restore(); });
    g.fillStyle = ink; g.beginPath(); g.arc(0, u * 0.18, u * 0.15, 0.03 * Math.PI, 0.97 * Math.PI); g.fill();
  } else if (mood === 'oops') {
    [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(sd * ex - u * 0.09, ey - u * 0.08); g.lineTo(sd * ex + u * 0.09, ey + u * 0.02); g.lineTo(sd * ex - u * 0.09, ey + u * 0.12); g.stroke(); });
    g.beginPath(); g.moveTo(-u * 0.14, u * 0.32); for (let i = 1; i <= 4; i += 1) g.lineTo(-u * 0.14 + i * u * 0.07, u * 0.32 + (i % 2 ? -u * 0.05 : 0)); g.stroke();
  } else if (mood === 'sad') {
    eye(-1, u * 0.12); eye(1, u * 0.12);
    g.fillStyle = '#7ad7ff'; g.beginPath(); g.ellipse(-ex - u * 0.04, ey + u * 0.25 + ((tt * 0.8) % 1) * u * 0.12, u * 0.04, u * 0.07, 0, 0, TAU); g.fill();
    g.strokeStyle = ink; g.beginPath(); g.arc(0, u * 0.36, u * 0.1, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
  } else if (mood === 'worried') {
    eye(-1, u * 0.13); eye(1, u * 0.13);
    g.beginPath(); g.moveTo(-ex - u * 0.1, ey - u * 0.2); g.lineTo(-ex + u * 0.08, ey - u * 0.27); g.moveTo(ex + u * 0.1, ey - u * 0.2); g.lineTo(ex - u * 0.08, ey - u * 0.27); g.stroke();
    g.beginPath(); g.ellipse(0, u * 0.32, u * 0.07, u * 0.05, 0, 0, TAU); g.fill();
    g.fillStyle = '#7ad7ff'; g.beginPath(); g.moveTo(u * 0.66, -u * 0.3); g.quadraticCurveTo(u * 0.74, -u * 0.12, u * 0.66, -u * 0.08); g.quadraticCurveTo(u * 0.58, -u * 0.12, u * 0.66, -u * 0.3); g.fill();
  } else if (mood === 'wait') {
    const half = (sd) => { g.beginPath(); g.moveTo(sd * ex - u * 0.1, ey); g.lineTo(sd * ex + u * 0.1, ey); g.stroke(); g.beginPath(); g.arc(sd * ex + Math.sin(tt * 1.3) * u * 0.03, ey + u * 0.05, u * 0.05, 0, TAU); g.fill(); };
    half(-1); half(1);
    g.beginPath(); g.arc(0, u * 0.3, u * 0.06, 0, TAU); g.stroke();
    g.fillStyle = INK; g.font = `800 ${Math.round(u * 0.3)}px sans-serif`; g.textAlign = 'center'; g.fillText('z', u * 0.62, -u * 0.55 - ((tt * 0.6) % 1) * u * 0.2);
  } else { // hello
    if (blink) { [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(sd * ex - u * 0.08, ey); g.lineTo(sd * ex + u * 0.08, ey); g.stroke(); }); } else { eye(-1, u * 0.14); eye(1, u * 0.14); }
    g.beginPath(); g.arc(0, u * 0.2, u * 0.1, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
  }
  // 기쁠 때 올라가는 불티 / 신기록 반짝
  if (happy) {
    for (let i = 0; i < 4; i += 1) {
      const k = (tt * 0.9 + i / 4) % 1; const x = Math.sin(i * 2.3 + tt * 2) * u * 0.75; const y = -u * 0.9 - k * u * 0.6;
      g.fillStyle = mood === 'record' ? `rgba(255,226,122,${1 - k})` : `rgba(255,${180 + i * 15},80,${1 - k})`; g.beginPath(); g.arc(x, y, u * 0.06 * (1 - k * 0.5), 0, TAU); g.fill();
    }
  }
  g.restore();
}

ui = mountShell({
  id: 'chain', name: 'Chainbloom', color: '#203A2A', accent: '#C0E492', theme: { mode: 'dark', surface: '#304C38', ink: '#FFFFFF', onAccent: '#203A2A' }, aiArt: true, strings: STR,
  demo: 'tap', drawMascot, hitstop: true,
  music: { bpm: 100, key: 'G', scale: 'pentatonic', mood: 'bright' }, events: ['chain'],
  onStart() { resize(); reset(); },
  drawCardArt(g, CW, CH) {
    g.save(); g.globalCompositeOperation = 'lighter';
    const rings = [[0.3, 0.68, 200, '#3bceac'], [0.62, 0.62, 240, '#ffd23f'], [0.48, 0.82, 180, '#ff5d7a'], [0.78, 0.86, 140, '#7b9cff'], [0.2, 0.9, 120, '#c77dff']];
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
demoInit();
window.addEventListener('resize', () => {
  const oW = W; const oH = H; resize();
  if (dots && oW && oH > TOP) dots.forEach((d) => { d.x *= W / oW; d.y = TOP + (d.y - TOP) * ((H - TOP) / (oH - TOP)); });
});
onTap(ui.canvas, tap);
requestAnimationFrame(frame);
// 자동 시험용 읽기 창(?notrack 일 때만)
if (new URLSearchParams(location.search).has('notrack')) window.__chain = () => ({ state, popped, level, lives, dots: (dots || []).map((d) => ({ x: d.x, y: d.y })) });
