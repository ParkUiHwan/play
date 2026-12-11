import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

const STR = {
  ko: { subtitle: '탭해서 방향을 바꿔요', how: '탭하면 방향이 바뀌어요. 까만 수정을 피해 불꽃을 모으세요! 금불꽃은 +3, 방울은 한 번 막아 줘요.', near: '아슬!', stage: '속도', stat: '불꽃 {c}개 · 아슬 {n}번 · 업적 {a}/10',
    mClassic: '기본', mDaily: '오늘의 고리', mRush: '몰아치기 45초', timeUp: '시간 끝!', timeLeft: '{n}초',
    goalLine: '목표 {i}/12 · {g}', goalAll: '목표를 모두 깼어요!', goalDone: '목표 달성 · {g}', ach: '업적 · {name}', passBest: '최고 넘었다!',
    gold: '+3', bubble: '방울!', ice: '느려져요', saved: '막았다!',
    themeChip: '색 · {name}', themeLock: '목표 {n}개를 깨면 열려요', themeNew: '새 색 열림 · {name}', th0: '청록', th1: '노을', th2: '밤물결', th3: '은빛',
    g_caught: '불꽃 {n}개 먹기', g_near: '한 판에 아슬 {n}번', g_score: '한 판에 {n}점', g_stage: '속도 {n} 닿기', g_gold: '금불꽃 먹기', g_shield: '방울로 한 번 버티기', g_daily: '오늘의 고리 한 판', g_rush: '몰아치기에서 {n}점',
    a_first: '첫 불꽃', a_near10: '아슬 모두 10번', a_spd14: '속도 14', a_sp100: '불꽃 모두 100개', a_s50: '한 판 50점', a_fever: '불붙은 연속', a_gold3: '금불꽃 3개', a_save: '방울로 살아남기', a_rush30: '몰아치기 30점', a_daily: '오늘의 고리 완주' },
  en: { subtitle: 'Tap to flip, dodge to live', how: 'Tap to reverse. Dodge the dark crystals, grab sparks! Gold is +3, a bubble blocks one hit.', near: 'Close!', stage: 'Speed', stat: 'Sparks {c} · Close calls {n} · Badges {a}/10',
    mClassic: 'Classic', mDaily: 'Daily ring', mRush: 'Rush 45s', timeUp: "Time's up!", timeLeft: '{n}s',
    goalLine: 'Goal {i}/12 · {g}', goalAll: 'All goals cleared!', goalDone: 'Goal done · {g}', ach: 'Badge · {name}', passBest: 'Past your best!',
    gold: '+3', bubble: 'Bubble!', ice: 'Slow-mo', saved: 'Blocked!',
    themeChip: 'Colors · {name}', themeLock: 'Clear {n} goals to unlock', themeNew: 'New colors · {name}', th0: 'Teal', th1: 'Dusk', th2: 'Night', th3: 'Silver',
    g_caught: 'Grab {n} sparks', g_near: '{n} close calls in a round', g_score: 'Score {n} in a round', g_stage: 'Reach speed {n}', g_gold: 'Grab a gold spark', g_shield: 'Survive with a bubble', g_daily: 'Play the daily ring', g_rush: 'Score {n} in Rush',
    a_first: 'First spark', a_near10: '10 close calls', a_spd14: 'Speed 14', a_sp100: '100 sparks', a_s50: '50 in a round', a_fever: 'On fire', a_gold3: '3 gold sparks', a_save: 'Bubble save', a_rush30: 'Rush 30', a_daily: 'Daily done' },
  zh: { subtitle: '点一下，反着转', how: '点击换方向，躲开黑色水晶，收集火花！金火花 +3，泡泡能挡一次。', near: '好险！', stage: '速度', stat: '火花 {c} 个 · 好险 {n} 次 · 成就 {a}/10',
    mClassic: '经典', mDaily: '今日之环', mRush: '45秒冲刺', timeUp: '时间到！', timeLeft: '{n}秒',
    goalLine: '目标 {i}/12 · {g}', goalAll: '目标全部完成！', goalDone: '目标达成 · {g}', ach: '成就 · {name}', passBest: '超过最高了！',
    gold: '+3', bubble: '泡泡！', ice: '变慢啦', saved: '挡住了！',
    themeChip: '配色 · {name}', themeLock: '完成 {n} 个目标解锁', themeNew: '解锁新配色 · {name}', th0: '青绿', th1: '晚霞', th2: '夜潮', th3: '银白',
    g_caught: '吃 {n} 个火花', g_near: '单局好险 {n} 次', g_score: '单局拿 {n} 分', g_stage: '速度到 {n}', g_gold: '吃到金火花', g_shield: '靠泡泡挡一次', g_daily: '玩一局今日之环', g_rush: '冲刺拿 {n} 分',
    a_first: '第一个火花', a_near10: '累计好险 10 次', a_spd14: '速度 14', a_sp100: '累计 100 个火花', a_s50: '单局 50 分', a_fever: '连得停不下', a_gold3: '3 个金火花', a_save: '泡泡救命', a_rush30: '冲刺 30 分', a_daily: '完成今日之环' },
};

// 마스코트 「또르」(2026-12-08 새로 지음, 코드로 그림). 웹 검색으로 같은 이름의 게임 캐릭터를 못 찾음(또르 / Pivvy / 绕绕)
const MASCOT_NAME = { ko: '또르', en: 'Pivvy', zh: '绕绕' };

// ---------- 2026-12-08 업그레이드: 모드·목표·업적·고리 색(모두 이 기기 localStorage, 개인정보 없음) ----------
const KP = 'mg.ringflip.';
const ld = (k, d) => { try { const v = localStorage.getItem(KP + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const sv = (k, v) => { try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
const MODE_KEYS = ['mClassic', 'mDaily', 'mRush'];
const RUSH_SEC = 45;
// 짧은 목표 12단계(차례로 하나씩). [종류, 숫자]
const GOALS = [['caught', 5], ['near', 1], ['score', 10], ['stage', 4], ['gold', 1], ['shield', 1], ['score', 25], ['near', 5], ['stage', 8], ['daily', 1], ['rush', 20], ['score', 60]];
const ACH_IDS = ['first', 'near10', 'spd14', 'sp100', 's50', 'fever', 'gold3', 'save', 'rush30', 'daily'];
// 고리 색 넷: 벨로드롬 사진(갈색 저녁빛)과 어울리게 채도를 누른 색. 목표를 깬 수만큼 열린다
const THEMES = [
  { track: '#22665a', edge: '#123f37', hi: 'rgba(214,255,200,.45)', base: '#0c2e29', need: 0 },
  { track: '#8a4a2c', edge: '#4f2614', hi: 'rgba(255,214,170,.5)', base: '#2e1409', need: 3 },
  { track: '#2f4a7a', edge: '#182a4c', hi: 'rgba(190,214,255,.5)', base: '#0d1a33', need: 6 },
  { track: '#5f6b74', edge: '#323a40', hi: 'rgba(236,244,250,.55)', base: '#1b2126', need: 10 },
];
const clampI = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
let mode = clampI(ld('mode', 0), 0, 2);
let goalI = clampI(ld('goal', 0), 0, GOALS.length);
let achList = (() => { const a = ld('ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
let themeI = clampI(ld('theme', 0), 0, THEMES.length - 1); if (goalI < THEMES[themeI].need) themeI = 0;
const tot = (() => { const o = ld('tot', null); return { sp: Number(o && o.sp) || 0, nr: Number(o && o.nr) || 0 }; })();
let rs = null;            // 이번 판 숫자(목표·업적 판단)
let seedS = 1;            // 오늘의 고리: 날짜로 시작하는 같은 수열
const todaySeed = () => { const d = new Date(Date.now() + 9 * 3600 * 1000); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
function R01() { if (mode !== 1) return Math.random(); seedS = (seedS * 1664525 + 1013904223) >>> 0; return seedS / 4294967296; }
let toastQ = []; let toastCur = null;
let shield = false; let invuln = 0; let slowT = 0; let nextBonus = 6; let rushT = 0; let baseSpeed = 1.6; let nearT = 0; let recFx = 0; let prevBest = 0; let passed = false; let lastFresh = false;
let overOpts = {};

const TAU = Math.PI * 2;
const rmq = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = rmq.matches;
try { rmq.addEventListener('change', (e) => { reduce = e.matches; }); } catch { /* 옛 브라우저 */ }
const maxParts = () => (reduce ? 60 : 200);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const easeOutBack = (x) => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const easeOutCubic = (x) => 1 - (1 - x) ** 3;
const rnd = (a, b) => a + Math.random() * (b - a);

let ui; let ctx; let W = 360; let H = 640; let cx; let cy; let R;
let ang = -Math.PI / 2; let dir = 1; let speed = 1.6; let spikes = null; let sparks = []; let score = 0; let alive = false; let t = 0; let trail = []; let nextSpike = 1.2; let pulse = 0;
// 그림·움직임 전용 상태(규칙과 무관)
let T = 0; let parts = []; let waves = []; let shake = 0;
let sq = 0; let sqV = 0; let scorePop = 0; let happyT = 0; let deadT = 0; let idleFlip = 2; let rot1 = 0; let rot2 = 0;
let caught = 0; let streak = 0; let streakT = 0; let stage = 1; let stageT = 0; let pops = []; let feverOn = false;
let bgC = null; let dotsA = null; let dotsB = null; let motes = [];
let litArcs = []; let hitA = null; let knock = 0; // 불꽃 먹은 자리 길 빛, 부딪힌 수정 자리, 튕겨 나는 거리
let flares = [];           // 빛 그림 효과(별빛·광선·반짝 가루). 그림이 오면 쓰고 없으면 건너뜀
let skids = [];            // 2026-12-07 방향 바꾼 자리에 남는 짧은 미끄럼 자국(그림 전용)
let ringSh = null;         // 2026-12-07 고리가 경기장 바닥에 드리운 그림자(미리 그림)
// 2026-12-07 빛 방향 하나로: 배경 사진의 해는 오른쪽 위 창에서 든다. 모서리 빛·그림자·수정 밝은 면을 모두 이 방향에 맞춘다
const LX = 0.55; const LY = -0.83;
// 2026-12-04 구조 개편: 화면 짜임(규칙과 무관)
const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "PingFang SC", "Noto Sans SC", sans-serif';
// 2026-12-08 강조색 하나: 껍데기와 같은 금빛(초록은 불꽃 줍는 것에만)
const ACC = '#F3C66D'; const OUTLINE = '#06201c'; const STROKE = 2; // 고리 위 물체(톡·수정·불꽃)는 모두 같은 굵기 2px 짙은 테두리
let ringC = null;          // 고리(미리 그림). 바탕과 따로 두어 시작·끝 화면에서 고리만 줄여 옮길 수 있게
const view = { k: 1, y: 0 }; let freeB = 0; let freeAt = -1;
let overIn = 0;            // 부딪힌 뒤 끝 화면까지(초). 일시 정지 동안 멈춤(setTimeout 대신)
let nearN = 0;             // 아슬 횟수(끝 화면 한 줄)
let tokA = 1;              // 캔버스 톡 보이기(시작·끝 화면은 껍데기 마스코트가 맡아 숨김)
let stagePop = 0;          // 속도 점이 하나 켜질 때 톡
// 시작 화면 장면: 수정 두 개 사이를 톡이 오가며 손가락이 누를 때마다 방향을 바꾸고, 사이의 불꽃을 먹는다
const DEMO_C = Math.PI / 2; const DEMO_HALF = 0.825;
let demoSpikes = []; let demoSparks = []; let demoDir = 1;

// ---------- 그린 그림(2026-12-05 전문가급 그래픽) ----------
// 배경 한 장, 빛 효과 셋(마스코트는 2026-12-08부터 코드로 그림). 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
const ART_FILES = ['bg', 'fx_spark', 'fx_rays', 'fx_glitter'];
ART_FILES.forEach((n) => {
  const im = new Image(); im.decoding = 'async';
  im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg' && ctx && R) buildSized(); };
  im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
  im.src = `art/${n}.webp`;
});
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
const softShadow = makeGlow('18,9,3'); // 톡이 고리 길에 닿는 자리 그늘

function buildSized() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  // 바탕 + 고리(한 번만 그림)
  let g; [bgC, g] = mk(Math.round(W * dpr), Math.round(H * dpr)); g.scale(dpr, dpr);
  let gr = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.78);
  // 2026-12-06 의환 님 '게임마다 현실 공간·실사': 해 질 무렵 실내 벨로드롬(GPT 색 안). 그림이 없을 때도 같은 갈색 저녁 톤
  gr.addColorStop(0, '#5a3e26'); gr.addColorStop(0.4, '#3a2817'); gr.addColorStop(1, '#140c06');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (ART.bg) { // 벨로드롬 실사 사진: 화면을 덮게 맞추고, 가운데는 어둡게 눌러 고리·톡보다 튀지 않게(배경은 화려, 놀이 요소가 먼저)
    const im = ART.bg; const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
    g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
    g.fillStyle = 'rgba(20,12,6,.2)'; g.fillRect(0, 0, W, H);
    const cg = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, Math.max(W, H) * 0.62);
    cg.addColorStop(0, 'rgba(20,12,6,.5)'); cg.addColorStop(1, 'rgba(20,12,6,0)');
    g.fillStyle = cg; g.fillRect(0, 0, W, H);
  }
  g.fillStyle = 'rgba(255,230,200,.03)';
  if (!ART.bg) for (let y = 11; y < H; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < W; x += 22) g.fillRect(x, y, 1.4, 1.4);
  // 둘레 어둡게
  gr = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.45, cx, cy, Math.max(W, H) * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);

  // 고리(따로 한 장): 안 원판 → 빛무리(미리 그리는 판에서만 shadowBlur) → 홈 → 위 빛줄
  {
    const S = Math.ceil((R + 36) * 2); let q; [ringC, q] = mk(Math.round(S * dpr), Math.round(S * dpr)); q.scale(dpr, dpr); ringC.side = S;
    const o = S / 2;
    let rg = q.createRadialGradient(o, o - R * 0.2, R * 0.1, o, o, R);
    rg.addColorStop(0, 'rgba(255,255,255,.05)'); rg.addColorStop(0.75, 'rgba(0,0,0,.12)'); rg.addColorStop(1, 'rgba(0,0,0,.3)');
    q.fillStyle = rg; q.beginPath(); q.arc(o, o, R - 8, 0, TAU); q.fill();
    const TH = THEMES[themeI];
    q.save(); q.shadowColor = 'rgba(243,198,109,.38)'; q.shadowBlur = 22; // 빛무리는 강조색(금빛) 하나로
    q.strokeStyle = TH.base; q.lineWidth = 16; q.beginPath(); q.arc(o, o, R, 0, TAU); q.stroke(); q.restore();
    // 놀이 길이라 단순하게(2026-12-05 "불필요한 현실감 디테일은 안 살려도 돼"): 본색 한 줄 + 바깥 그늘 + 안쪽 윗빛 한 줄. 그라디언트·잔 선 없음
    q.strokeStyle = TH.track; q.lineWidth = 12; q.beginPath(); q.arc(o, o, R, 0, TAU); q.stroke();
    q.strokeStyle = TH.edge; q.lineWidth = 4; q.beginPath(); q.arc(o, o, R + 4, 0, TAU); q.stroke();
    q.strokeStyle = TH.hi; q.lineWidth = 2; q.beginPath(); q.arc(o, o, R - 3.5, 0, TAU); q.stroke();
    // 2026-12-07 바깥 모서리 빛: 창 쪽(오른쪽 위)만 따뜻한 햇빛 한 줄이 맺힌다. 청록 고리가 갈색 경기장 빛 속에 놓여 보이게
    const la = Math.atan2(LY, LX); const N = 28; const span = 1.25;
    q.lineWidth = 1.6; q.lineCap = 'round';
    for (let i = 0; i < N; i += 1) {
      const u = (i + 0.5) / N * 2 - 1; const a = Math.cos(u * Math.PI / 2) ** 2 * 0.5;
      q.strokeStyle = `rgba(255,214,160,${a.toFixed(3)})`;
      q.beginPath(); q.arc(o, o, R + 5.4, la + u * span - span / N, la + u * span + span / N); q.stroke();
    }
    q.lineCap = 'butt';
  }
  // 2026-12-07 고리 그림자: 빛 반대쪽(왼쪽 아래)으로 흐리게 떨어져, 고리가 바닥 위에 떠 있지 않고 놓여 보인다(미리 그리는 판에서만 흐림)
  {
    const sd = Math.min(dpr, 2); // 흐린 그림이라 2배면 충분(메모리 아낌)
    const S = Math.ceil((R + 40) * 2); let q; [ringSh, q] = mk(Math.round(S * sd), Math.round(S * sd)); q.scale(sd, sd); ringSh.side = S;
    const o = S / 2; const FAR = S * 3;
    q.shadowColor = 'rgba(12,6,2,.6)'; q.shadowBlur = 12 * sd; q.shadowOffsetX = FAR * sd; // 그림자 값은 변환을 안 받아 기기 픽셀로
    q.strokeStyle = '#000'; q.lineWidth = 16; q.beginPath(); q.arc(o - FAR, o, R, 0, TAU); q.stroke();
  }

  // 천천히 도는 점무늬 고리 두 겹
  const d2 = Math.min(dpr, 2);
  const mkDots = (radii, n, a) => {
    const side = Math.ceil(Math.max(...radii) * 2 + 8); const [c, q] = mk(Math.round(side * d2), Math.round(side * d2)); q.scale(d2, d2);
    q.fillStyle = `rgba(200,255,220,${a})`;
    radii.forEach((r, j) => { const m = Math.round(n * r / R); for (let i = 0; i < m; i += 1) { const aa = (i / m) * TAU; const big = i % 6 === 0; q.beginPath(); q.arc(side / 2 + Math.cos(aa) * r, side / 2 + Math.sin(aa) * r, big ? 1.8 : 1 + j * 0.2, 0, TAU); q.fill(); } });
    return { c, side };
  };
  dotsA = mkDots([R * 0.6, R * 1.34], 48, 0.16);
  dotsB = mkDots([R * 0.78, R * 1.62, R * 1.95], 30, 0.1);
  motes = Array.from({ length: 36 }, () => (ART.bg ? newDust(true) : newMote(true)));
}
function newMote(any) { return { a: rnd(0, TAU), r: any ? rnd(R * 0.2, Math.max(W, H) * 0.7) : rnd(R * 0.1, R * 0.4), v: rnd(6, 18), s: rnd(0.8, 2) }; }
// 2026-12-07 실사 경기장에서는 우주 별처럼 퍼지는 점 대신 햇빛 속을 떠도는 따뜻한 먼지(천천히 오르내림, 창 쪽에서 더 반짝)
function newDust(any) { return { dust: true, x: rnd(0, W), y: any ? rnd(0, H) : H + 4, vx: rnd(-5, 5), vy: rnd(-9, -3), s: rnd(0.8, 2.2), ph: rnd(0, TAU) }; }

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  cx = W / 2; cy = H * 0.5; R = Math.min(W, H) * 0.36;
  buildSized();
}

// ---------- 규칙(그대로) ----------
function reset() {
  ang = -Math.PI / 2; dir = 1; speed = 1.6; spikes = []; sparks = []; score = 0; alive = true; t = 0; trail = []; nextSpike = 1.2;
  overIn = 0; nearN = 0; stagePop = 0; demoSpikes = []; demoSparks = []; setStat(false);
  caught = 0; streak = 0; streakT = 0; stage = 1; stageT = 0; pops = []; feverOn = false; ui.fever(false); ui.setIntensity(0);
  parts = []; waves = []; flares = []; deadT = 0; happyT = 0; sq = 0; sqV = 0; litArcs = []; hitA = null; knock = 0; skids = [];
  seedS = todaySeed(); news = []; got = []; toastQ = []; toastCur = null; shield = false; invuln = 0; slowT = 0; nextBonus = 5 + R01() * 3; nearT = 0; recFx = 0; passed = false; lastFresh = false; overOpts = {};
  baseSpeed = mode === 2 ? 2 : 1.6; speed = baseSpeed; rushT = mode === 2 ? RUSH_SEC : 0;
  try { prevBest = Number(JSON.parse(localStorage.getItem('mg.best.ringflip'))) || 0; } catch { prevBest = 0; }
  rs = { caught: 0, near: 0, score: 0, stage: 1, gold: 0, saved: 0, done: false };
  addSpark(); renderOpts();
}

function freeAngle(minFromPlayer) {
  for (let i = 0; i < 40; i += 1) {
    const a = R01() * TAU;
    if (adiff(a, ang) < minFromPlayer) continue;
    if (spikes.some((s) => adiff(a, s.a) < 0.35) || sparks.some((s) => adiff(a, s.a) < 0.3)) continue;
    return a;
  }
  return null;
}

// 줍는 것 넷: g 초록 불꽃(+1) · y 금불꽃(+3, 빨리 사라짐) · b 방울(한 번 막음) · i 얼음(3.5초 느려짐)
function addSpark(kind = 'g') { const a = freeAngle(0.9); if (a !== null) sparks.push({ a, life: kind === 'g' ? 7 : kind === 'y' ? 3.6 : 4.8, born: T, kind }); }
const greens = () => sparks.filter((s) => s.kind === 'g').length;
function addBonus() {
  const q = R01();
  let k = 'y';
  if (q > 0.55 && q <= 0.78 && stage >= 3) k = 'i';
  else if (q > 0.78 && !shield && stage >= 2) k = 'b';
  addSpark(k);
}
// 수정 셋: 0 박힌 수정 · 1 기는 수정(고리를 따라 천천히 움직임, 속도 3부터) · 2 깜박 수정(1.5초 솟고 1초 숨음, 속도 5부터)
function addSpike() {
  const a = freeAngle(1.0); if (a === null) return;
  const q = R01(); const rush = mode === 2;
  let kind = 0;
  if ((stage >= 5 || rush) && q < 0.2) kind = 2; else if ((stage >= 3 || rush) && q < 0.45) kind = 1;
  spikes.push({ a, warn: 0.9, life: 4.5 + R01() * 3, side: R01() < 0.5 ? -1 : 1, armed: false, seed: R01(), kind, v: (R01() < 0.5 ? -1 : 1) * (0.18 + stage * 0.015), cyc: 0 });
}
const hot = (s) => s.warn <= 0 && (s.kind !== 2 || s.cyc % 2.5 < 1.5);

function flip() {
  if (!alive) return;
  dir = -dir; pulse = 1; sound.beep(620, 0.04, 'square', 0.05);
  // 손맛: 눌림 + 작은 파동 + 뒤로 튀는 빛
  sq = 1; sqV = 0;
  skids.push({ a: ang, d: dir, life: 0, max: 0.8 }); if (skids.length > 5) skids.shift();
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
    if (overIn > 0) { overIn -= dt; if (overIn <= 0) { overIn = 0; endRound(); ui.over(score, overOpts); setStat(); renderOpts(); } }
    if (statLang && statLang !== ui.lang && !alive) setStat();
    if (optsLang !== ui.lang) renderOpts();
    if (alive && spikes) step(dt);
    else idle(dt);
    fx(dt);
    layout(dt);
    draw();
  }
  requestAnimationFrame(frame);
}

function step(dt) {
  t += dt;
  slowT = Math.max(0, slowT - dt); invuln = Math.max(0, invuln - dt); nearT = Math.max(0, nearT - dt); recFx = Math.max(0, recFx - dt);
  ang = (ang + dir * speed * (slowT > 0 ? 0.6 : 1) * dt + TAU) % TAU;
  pushTrail(dt);
  const maxSpikes = Math.min(2 + Math.floor(caught / 6) + (mode === 2 ? 1 : 0), mode === 2 ? 7 : 6);
  nextSpike -= dt;
  if (nextSpike <= 0 && spikes.length < maxSpikes) { addSpike(); nextSpike = Math.max(0.5, 1.6 - caught * 0.04) * (mode === 2 ? 0.75 : 1); }
  spikes.forEach((s) => {
    if (s.warn > 0) { s.warn -= dt; return; }
    s.life -= dt; s.cyc += dt;
    if (s.kind === 1) { // 기는 수정: 다른 수정에 닿을 듯하면 돌아선다
      const na = (s.a + s.v * dt + TAU) % TAU;
      if (spikes.some((o) => o !== s && adiff(o.a, na) < 0.3)) s.v = -s.v; else s.a = na;
    }
    if (s.kind === 2) { const up = s.cyc % 2.5 < 1.5; if (up && !s.wasUp) armFx(s, true); s.wasUp = up; }
  });
  spikes = spikes.filter((s) => s.life > 0);
  spikes.forEach((s) => { if (s.warn <= 0 && !s.armed) armFx(s); });
  sparks.forEach((s) => { s.life -= dt; });
  sparks = sparks.filter((s) => s.life > 0);
  if (!greens()) addSpark();
  nextBonus -= dt;
  if (nextBonus <= 0) { if (!sparks.some((s) => s.kind !== 'g')) addBonus(); nextBonus = (mode === 2 ? 4 : 6) + R01() * 4; }
  // 잡기
  sparks = sparks.filter((s) => {
    if (adiff(s.a, ang) < 0.13) {
      if (s.kind === 'b') { shield = true; popText('bubble', s.a); sound.beep(880, 0.1, 'sine', 0.06); bonusFx(s, '170,220,255'); return false; }
      if (s.kind === 'i') { slowT = 3.5; popText('ice', s.a); sound.beep(1320, 0.12, 'sine', 0.05); bonusFx(s, '200,235,255'); return false; }
      const gold = s.kind === 'y';
      caught += 1; score += (gold ? 3 : 1) * (feverOn ? 2 : 1); ui.setScore(score); speed = Math.min(baseSpeed + caught * 0.06, baseSpeed + 2.6);
      rs.caught = caught; rs.score = score; tot.sp += 1;
      if (gold) { rs.gold += 1; popText('gold', s.a); sound.beep(1046, 0.12, 'triangle', 0.08); } else sound.beep(700 + (caught % 8) * 60, 0.08, 'triangle');
      ui.feel('good', { sound: false, flash: false });
      collectFx(s, gold); chain(1); checkStage(); unlock('first');
      return false;
    }
    return true;
  });
  if (greens() < 1 + (caught > 15 ? 1 : 0)) addSpark();
  // 아슬: 수정 옆을 가까이 지나가면 보너스(정해진 거리, 운 아님). 숨은 깜박 수정은 세지 않는다
  spikes.forEach((s) => {
    if (!hot(s) || s.paid) return;
    const d = adiff(s.a, ang);
    if (s.min === undefined || d < s.min) s.min = d;
    if (s.min < 0.2 && d > 0.3) { s.paid = true; nearFx(s); }
  });
  streakT -= dt;
  if (streak > 0 && streakT <= 0) { streak = 0; setFever(false); }
  stageT = Math.max(0, stageT - dt);
  if (!passed && prevBest > 0 && score > prevBest) { passed = true; recFx = 1.6; toast('passBest'); sound.beep(1175, 0.14, 'triangle', 0.07); }
  checkGoals();
  // 부딪힘
  const h = invuln > 0 ? null : spikes.find((s) => hot(s) && adiff(s.a, ang) < 0.11);
  if (h && shield) { // 방울이 한 번 막는다: 수정은 부서지고 잠깐 무적
    shield = false; invuln = 0.8; rs.saved += 1; unlock('save');
    spikes = spikes.filter((s) => s !== h); popText('saved', h.a); shatterFx(h); bump(6); buzz(30);
    sound.beep(420, 0.12, 'square', 0.06);
  } else if (h) {
    alive = false; sound.beep(150, 0.35, 'sawtooth', 0.12); buzz(80);
    ui.feel('fail', { sound: false, flash: false, vibrate: false }); streak = 0; setFever(false);
    hitA = h.a;
    deathFx();
    overIn = 0.6;
  }
  if (alive && mode === 2) { // 몰아치기: 45초가 다 되면 끝
    rushT -= dt;
    if (rushT <= 0) { rushT = 0; alive = false; overOpts = { titleKey: 'timeUp' }; overIn = 0.5; sound.beep(880, 0.2, 'triangle', 0.08); streak = 0; setFever(false); }
  }
  pulse = Math.max(0, pulse - dt * 4);
}

// 판이 끝날 때: 목표·업적 마무리, 오늘의 고리 기록, 모두 합계 저장
function endRound() {
  if (!rs) return;
  rs.done = true; rs.score = score;
  if (mode === 1 && score > 0) unlock('daily');
  if (mode === 2 && score >= 30) unlock('rush30');
  checkGoals();
  lastFresh = score > prevBest && score > 0;
  sv('tot', tot);
  news = got.slice(-2); toastQ = []; toastCur = null; // 끝 화면에서는 캔버스 알림 대신 점수 아래 한 줄로
}
let news = [];

// 시작 전: 톡이 혼자 돌며 가끔 방향을 바꾼다
function idle(dt) {
  if (spikes && !alive) { pulse = Math.max(0, pulse - dt * 4); deadT += dt; trail = trail.filter((p) => (p.age += dt) < 0.25); return; }
  // 시작 화면: 손가락 시범과 같은 박자로 두 수정 사이를 오간다(누를 때마다 방향이 바뀜). 소리 없음
  if (!demoSpikes.length) {
    demoSpikes = [-1, 1].map((k, i) => ({ a: DEMO_C + k * (DEMO_HALF + 0.3), warn: 0, life: 99, side: k, armed: true, seed: 0.3 + i * 0.4 }));
    demoSparks = [{ a: DEMO_C - 0.42, life: 99, born: T, gone: 0 }, { a: DEMO_C + 0.38, life: 99, born: T, gone: 0 }];
  }
  const u = (((tapCycles() - 0.42) % 2) + 2) % 2;
  const nd = u < 1 ? 1 : -1;
  const target = u < 1 ? DEMO_C - DEMO_HALF + 2 * DEMO_HALF * u : DEMO_C + DEMO_HALF - 2 * DEMO_HALF * (u - 1);
  ang = (target + TAU) % TAU;
  if (nd !== demoDir) {
    demoDir = nd; dir = nd; sq = 1; sqV = 0; pulse = 0.6;
    skids.push({ a: ang, d: nd, life: 0, max: 0.8 }); if (skids.length > 5) skids.shift();
    const [x, y] = pos(ang); waves.push({ x, y, r0: 10, r1: 38, life: 0, max: 0.32, rgb: '255,190,110', w: 2.5 });
  }
  dir = nd;
  pushTrail(dt);
  demoSparks.forEach((s) => {
    if (s.gone > 0) { s.gone -= dt; if (s.gone <= 0) s.born = T; return; }
    if (adiff(s.a, ang) < 0.13) {
      s.gone = 1.4; const [x, y] = pos(s.a);
      waves.push({ x, y, r0: 6, r1: 40, life: 0, max: 0.45, rgb: '200,255,120', w: 3 });
      for (let i = 0; i < (reduce ? 3 : 8); i += 1) { const a = rnd(0, TAU); const v = rnd(60, 170); addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.3, 0.6), s: rnd(1.5, 3), col: i % 3 ? '#d6ff8a' : '#ffffff', kind: i % 2 ? 'star' : 'dot', rot: rnd(0, TAU), rv: rnd(-8, 8) }); }
      happyT = 0.45;
    }
  });
  pulse = Math.max(0, pulse - dt * 4);
}

// ---------- 화면 짜임 도우미 ----------
function isOut() { const a = document.getElementById('app'); return !!(a && a.classList.contains('out')); }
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
// 손가락 시범(껍데기 CSS 1.5초 한 바퀴, 42% 에서 누름)이 지금까지 돈 바퀴 수
function tapCycles() {
  try {
    const h = document.querySelector('.start:not(.hidden) .demo .hand');
    const an = h && h.getAnimations && h.getAnimations()[0];
    if (an && typeof an.currentTime === 'number') return an.currentTime / 1500;
  } catch { /* */ }
  return T / 1.5;
}
// 시작·끝 화면: 고리 전체(수정 끝까지)를 아래 판 위 빈 자리에 줄여 맞춘다. 게임 중에는 그대로
function layout(dt) {
  const out = isOut();
  let k = 1; let y = 0;
  if (out) {
    const room = freeBottom() - 14 - 12; const need = (R + 46) * 2;
    k = Math.min(1, room / need); y = 12 + room / 2 - cy * k;
  }
  view.k += (k - view.k) * damp(6, dt); view.y += (y - view.y) * damp(6, dt);
  tokA += ((out && spikes ? 0 : 1) - tokA) * damp(8, dt);
  stagePop = Math.max(0, stagePop - dt * 2.5);
}
// 끝 화면에 게임이 끼워 넣는 한 줄(먹은 불꽃 · 아슬 횟수). 언어를 바꾸면 다시 씀
let statLang = '';
function setStat(show = true) {
  let el = document.querySelector('.over .rf-stat');
  if (!show) { if (el) el.classList.add('hidden'); return; }
  const hero = document.querySelector('.over .hero'); if (!hero) return;
  if (!el) {
    el = document.createElement('p'); el.className = 'rf-stat';
    el.style.cssText = 'margin:2px 0 0;display:inline-block;line-height:30px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,.24);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);font-size:13px;font-weight:800;color:rgba(255,255,255,.74);font-variant-numeric:tabular-nums;animation-delay:.8s';
    hero.appendChild(el);
  }
  // 이번 판에 깬 목표·업적이 있으면 그것을 금빛으로(자리가 한 줄뿐이라 숫자 대신), 없으면 불꽃·아슬·업적 수
  el.classList.toggle('hidden', caught + nearN === 0 && !news.length);
  el.style.color = news.length ? '#F3C66D' : 'rgba(255,255,255,.74)';
  el.textContent = news.length ? news.map(toastTxt).join(' · ') : ui.t('stat', { c: caught, n: nearN, a: achList.length }); statLang = ui.lang;
}

// ---------- 목표·업적·알림(2026-12-08) ----------
let got = []; // 이번 판에 깬 목표·업적·새 색(끝 화면 한 줄)
function toast(key, vars = {}) { if (key !== 'passBest') got.push({ key, vars }); if (toastQ.length < 4) toastQ.push({ key, vars, t: 0 }); }
function unlock(id) {
  if (achList.includes(id)) return;
  achList.push(id); sv('ach', achList); toast('ach', { name: `a_${id}` });
}
function goalText(i) { const [k, n] = GOALS[i]; return ui.t(`g_${k}`, { n }); }
function goalOk(i) {
  const [k, n] = GOALS[i];
  if (k === 'caught') return rs.caught >= n;
  if (k === 'near') return rs.near >= n;
  if (k === 'score') return rs.score >= n;
  if (k === 'stage') return rs.stage >= n;
  if (k === 'gold') return rs.gold >= n;
  if (k === 'shield') return rs.saved >= n;
  if (k === 'daily') return mode === 1 && rs.done;
  if (k === 'rush') return mode === 2 && rs.score >= n;
  return false;
}
function checkGoals() {
  if (!rs) return;
  rs.score = score;
  if (score >= 50) unlock('s50');
  if (rs.gold >= 3) unlock('gold3');
  if (tot.sp >= 100) unlock('sp100');
  if (tot.nr >= 10) unlock('near10');
  let moved = false;
  while (goalI < GOALS.length && goalOk(goalI)) {
    toast('goalDone', { g: { raw: goalText(goalI) } }); goalI += 1; moved = true;
    THEMES.forEach((th, i) => { if (i > 0 && th.need === goalI) toast('themeNew', { name: `th${i}` }); });
    sound.beep(990, 0.1, 'triangle', 0.07);
  }
  if (moved) sv('goal', goalI);
}
const toastTxt = (q) => { const v = {}; Object.entries(q.vars).forEach(([k, x]) => { v[k] = x && x.raw ? x.raw : typeof x === 'string' && /^(a_|th\d)/.test(x) ? ui.t(x) : x; }); return ui.t(q.key, v); };

// 시작·끝 화면 아래 판에 끼우는 고르기 칸: 모드 셋 + 다음 목표 + 고리 색. 언어가 바뀌면 다시 씀
let optsLang = ''; let lockMsg = 0;
const OPT_CSS = '.rf-opts{display:flex;flex-direction:column;gap:6px}.rf-modes{display:flex;gap:6px}.rf-modes button{flex:1;min-width:0;height:34px;padding:0 6px;border:0;border-radius:10px;font-weight:800;font-size:13px;line-height:1;font-family:inherit;color:#fff;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}'
  + '.rf-modes button.on{background:#F3C66D;color:#2A1A0E;box-shadow:none}.rf-row{display:flex;gap:6px;align-items:center}.rf-goal{flex:1;min-width:0;margin:0;font-size:12.5px;font-weight:700;color:rgba(255,255,255,.86);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  + '.rf-th{flex:none;height:28px;padding:0 10px 0 8px;border:0;border-radius:999px;display:inline-flex;align-items:center;gap:6px;font-weight:800;font-size:12px;line-height:1;font-family:inherit;color:#fff;background:rgba(0,0,0,.24);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);cursor:pointer}.rf-th i{width:12px;height:12px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.5)}'
  + '.over .row.rf-has{grid-template-columns:auto auto 1fr}.rf-mbtn{padding:0 12px;gap:6px;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rf-mbtn svg{flex:none}'
  + '@media (max-height:700px){.rf-modes button{height:30px;font-size:12px}.rf-goal{font-size:12px}}';
function renderOpts() {
  if (!ui) return;
  if (!document.getElementById('rf-css')) { const st = document.createElement('style'); st.id = 'rf-css'; st.textContent = OPT_CSS; document.head.appendChild(st); }
  // 끝 화면: 높이를 늘리지 않게 아래 단추 줄에 '모드 바꾸기' 단추 하나(누를 때마다 다음 모드)
  const row = document.querySelector('.over .row');
  if (row) {
    let mb = row.querySelector('.rf-mbtn');
    if (!mb) {
      mb = document.createElement('button'); mb.type = 'button'; mb.className = 'btn sec rf-mbtn';
      mb.addEventListener('click', () => { mode = (mode + 1) % 3; sv('mode', mode); sound.beep(520, 0.05, 'sine', 0.05); renderOpts(); });
      row.insertBefore(mb, row.querySelector('.share')); row.classList.add('rf-has');
    }
    mb.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F3C66D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg><span>${ui.t(MODE_KEYS[mode])}</span>`;
  }
  [['.start .dock', '.play']].forEach(([dk, before]) => {
    const d = document.querySelector(dk); if (!d) return;
    let el = d.querySelector('.rf-opts');
    if (!el) {
      el = document.createElement('div'); el.className = 'rf-opts';
      el.innerHTML = '<div class="rf-modes" role="group"></div><div class="rf-row"><p class="rf-goal"></p><button class="rf-th" type="button"><i></i><span></span></button></div>';
      d.insertBefore(el, d.querySelector(before));
      el.querySelector('.rf-th').addEventListener('click', cycleTheme);
    }
    const md = el.querySelector('.rf-modes');
    md.innerHTML = MODE_KEYS.map((k, i) => `<button type="button" data-m="${i}" class="${i === mode ? 'on' : ''}" aria-pressed="${i === mode}">${ui.t(k)}</button>`).join('');
    md.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { mode = Number(b.dataset.m); sv('mode', mode); sound.beep(520, 0.05, 'sine', 0.05); renderOpts(); }));
    el.querySelector('.rf-goal').textContent = goalI >= GOALS.length ? ui.t('goalAll') : ui.t('goalLine', { i: goalI + 1, g: goalText(goalI) });
    const th = el.querySelector('.rf-th'); const lock = THEMES.find((x) => x.need > goalI);
    th.querySelector('i').style.background = THEMES[themeI].track;
    th.querySelector('span').textContent = lockMsg > performance.now() && lock ? ui.t('themeLock', { n: lock.need }) : ui.t('themeChip', { name: ui.t(`th${themeI}`) });
  });
  optsLang = ui.lang;
}
function cycleTheme() {
  let nx = themeI;
  for (let k = 0; k < THEMES.length; k += 1) { nx = (nx + 1) % THEMES.length; if (goalI >= THEMES[nx].need) break; }
  if (nx === themeI) { lockMsg = performance.now() + 1800; setTimeout(renderOpts, 1850); }
  else { themeI = nx; sv('theme', themeI); if (ctx && R) buildSized(); }
  sound.beep(660, 0.05, 'sine', 0.05); renderOpts();
}

function pushTrail(dt) {
  trail.forEach((p) => { p.age += dt; });
  trail.push({ a: ang, age: 0 });
  trail = trail.filter((p) => p.age < 0.24);
}

// ---------- 효과 ----------
function addPart(p) { if (parts.length < maxParts()) parts.push(p); }
// 빛 그림 효과: 별빛(불꽃 먹기·아슬), 광선(열 개마다·속도 단계 오름), 반짝 가루(아슬). 그림이 있을 때만, 한 번에 8개 안
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: reduce ? 0.3 : 0.5, s: size, kind });
}
function bump(n) { if (!reduce) shake = Math.max(shake, n); }
function pos(a, r = R) { return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }

function collectFx(s, gold = false) {
  const [x, y] = pos(s.a);
  if (gold) waves.push({ x, y, r0: 8, r1: 60, life: 0, max: 0.5, rgb: '255,214,120', w: 3 });
  waves.push({ x, y, r0: 6, r1: 46, life: 0, max: 0.45, rgb: '200,255,120', w: 3 });
  const n = reduce ? 5 : 14;
  for (let i = 0; i < n; i += 1) {
    const a = rnd(0, TAU); const v = rnd(70, 210);
    addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.35, 0.7), s: rnd(2, 4), col: i % 3 ? '#d6ff8a' : '#ffffff', kind: i % 2 ? 'star' : 'dot', rot: rnd(0, TAU), rv: rnd(-8, 8) });
  }
  scorePop = 1; happyT = 0.45;
  addFlare(x, y, 78, 'spark');
  litArcs.push({ a: s.a, life: 0, max: 1.1 }); if (litArcs.length > 6) litArcs.shift();
  if (caught % 10 === 0) { if (ui.flash) ui.flash('rgba(210,255,150,.12)', 160); waves.push({ x: cx, y: cy, r0: R * 0.2, r1: R * 0.95, life: 0, max: 0.6, rgb: '200,255,120', w: 2 }); }
}

function setFever(on) { if (on === feverOn) return; feverOn = on; ui.fever(on); }
function chain(n) {
  streak += n; streakT = 3.6; ui.event('combo', streak);
  if (streak >= 5) { setFever(true); unlock('fever'); }
}
function nearFx(s) {
  nearN += 1; nearT = 0.9; rs.near += 1; tot.nr += 1;
  score += 1; ui.setScore(score); ui.event('perfect', 1);
  ui.feel('perfect', { n: streak, flash: false, hitstop: false });
  const [x, y] = pos(ang);
  pops.push({ x, y: y - 26, life: 0.8, txt: `${ui.t('near')} +1` });
  waves.push({ x, y, r0: 8, r1: 54, life: 0, max: 0.4, rgb: '255,240,170', w: 3 });
  for (let i = 0; i < (reduce ? 4 : 10); i += 1) { const a = rnd(0, TAU); const v = rnd(60, 190); addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.3, 0.6), s: rnd(1.5, 3.5), col: '#fff6b0', kind: 'star', rot: rnd(0, TAU), rv: rnd(-8, 8) }); }
  scorePop = 1; chain(2);
  addFlare(x, y, 96, 'spark'); addFlare(x, y, 80, 'glitter');
}
function popText(key, a) { const [x, y] = pos(a); pops.push({ x, y: y - 26, life: 0.9, txt: ui.t(key) }); }
function bonusFx(s, rgb) {
  const [x, y] = pos(s.a);
  waves.push({ x, y, r0: 6, r1: 52, life: 0, max: 0.5, rgb, w: 3 });
  for (let i = 0; i < (reduce ? 4 : 12); i += 1) { const a = rnd(0, TAU); const v = rnd(60, 180); addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.3, 0.6), s: rnd(1.5, 3), col: `rgb(${rgb})`, kind: 'dot' }); }
  happyT = 0.45;
}
function shatterFx(h) {
  const [x, y] = pos(h.a);
  waves.push({ x, y, r0: 8, r1: 70, life: 0, max: 0.5, rgb: '170,220,255', w: 3 });
  for (let i = 0; i < (reduce ? 6 : 18); i += 1) { const a = rnd(0, TAU); const v = rnd(80, 240); addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.4, 0.8), s: rnd(2, 4), col: i % 2 ? '#6b7a88' : '#cfeaff', kind: 'shard', rot: rnd(0, TAU), rv: rnd(-10, 10) }); }
  if (ui.flash) ui.flash('rgba(170,220,255,.14)', 160);
}
// 속도 단계 14(0.2마다 하나). 가운데 점 7개가 한 바퀴 크림색으로 차고, 8단계부터 금빛으로 다시 찬다
function checkStage() {
  const n = Math.min(14, 1 + Math.floor((speed - baseSpeed) / 0.2 + 1e-6));
  if (n > stage) {
    stage = n; rs.stage = n; stageT = 1.5; stagePop = 1; ui.setIntensity(Math.min(1, (stage - 1) / 12));
    if (stage >= 14) unlock('spd14');
    ui.feel('combo', { n: stage, flash: 'accent', flashMs: 220 });
    waves.push({ x: cx, y: cy, r0: R * 0.3, r1: R * 1.25, life: 0, max: 0.7, rgb: '214,255,160', w: 3 });
    const [tx, ty] = pos(ang); addFlare(tx, ty, 130, 'rays');
  }
}

function armFx(s, quiet = false) {
  s.armed = true;
  const [x, y] = pos(s.a);
  waves.push({ x, y, r0: 4, r1: 26, life: 0, max: 0.3, rgb: '210,225,240', w: 1.5 });
  if (!quiet) sound.beep(1250, 0.03, 'sine', 0.025);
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
  bump(10); if (ui.flash) ui.flash('rgba(255,100,90,.16)', 180);
}

function fx(dt) {
  parts.forEach((p) => { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - damp(3, dt); p.vx *= k; p.vy *= k; if (p.rv) p.rot += p.rv * dt; });
  parts = parts.filter((p) => p.life < p.max);
  waves.forEach((w) => { w.life += dt; }); waves = waves.filter((w) => w.life < w.max);
  flares.forEach((f) => { f.t += dt / f.dur; }); flares = flares.filter((f) => f.t < 1);
  shake = Math.max(0, shake - dt * 32);
  sqV += (-sq * 320 - sqV * 13) * dt; sq += sqV * dt;
  scorePop = Math.max(0, scorePop - dt * 3.2);
  pops.forEach((q) => { q.life -= dt; q.y -= 40 * dt; }); pops = pops.filter((q) => q.life > 0);
  litArcs.forEach((l) => { l.life += dt; }); litArcs = litArcs.filter((l) => l.life < l.max);
  if (spikes && !alive) knock += (1 - knock) * damp(9, dt);
  happyT = Math.max(0, happyT - dt);
  const sp = alive ? speed : 1.2;
  rot1 += dt * 0.05 * sp; rot2 -= dt * 0.03 * sp;
  const rate = reduce ? 0.4 : (0.5 + sp * 0.6);
  const maxR = Math.max(W, H) * 0.75;
  const drift = reduce ? 0.4 : 1 + (sp - 1.2) * 0.25; // 빨라지면 공기도 조금 더 흔들린다
  motes.forEach((m, i) => {
    if (m.dust) {
      m.x += (m.vx + Math.sin(T * 0.7 + m.ph) * 4) * drift * dt; m.y += m.vy * drift * dt;
      if (m.y < -4 || m.x < -6 || m.x > W + 6) motes[i] = newDust(false);
      return;
    }
    m.r += m.v * rate * dt * (1 + m.r / R); if (m.r > maxR) motes[i] = newMote(false);
  });
  skids.forEach((k) => { k.life += dt; }); skids = skids.filter((k) => k.life < k.max);
  if (!toastCur && toastQ.length && alive) toastCur = toastQ.shift();
  if (toastCur) { toastCur.t += dt; if (toastCur.t > 1.9) toastCur = null; }
}

// ---------- 마스코트 「또르」(2026-12-08, 코드로 그림) ----------
// 1.6등신: 큰 호박빛 머리 + 작은 몸 + 뭉툭한 팔다리. 바뀌지 않는 상징: 이마의 청록 '돌아가는 화살' 무늬(가는 쪽을 따라 좌우만 뒤집힘).
// 표정 8: hello(인사) idle(기다림) happy(불꽃 먹음) close(아슬) focus(빨라짐) hurt(부딪힘) record(기록 넘음) sad(끝)
// o: { lx, ly 보는 방향(-1~1), dir 가는 쪽(1/-1), anim 시작·끝 화면용 혼자 움직임, outline 게임 안 2px 테두리 }
const MC = { head0: '#ffe2a8', head1: '#ffb04a', head2: '#e67a22', line: '#3a1c0c', belly: '#fff1d2', mark: '#1f8f80', markHi: '#7fe3d2', cheek: 'rgba(240,96,80,.42)' };
function drawPivvy(g, s, mood, tt, o = {}) {
  let lx = o.lx || 0; let ly = o.ly || 0; const dr = o.dir || 1;
  let hop = 0; let tilt = 0; let jx = 0;
  if (o.anim !== false) {
    if (mood === 'hello') { hop = Math.abs(Math.sin(tt * 3.2)) * s * 0.06; tilt = Math.sin(tt * 3.2) * 0.06; }
    else if (mood === 'happy' || mood === 'record') { hop = Math.abs(Math.sin(tt * (mood === 'record' ? 8 : 6))) * s * 0.14; tilt = Math.sin(tt * 8) * 0.05; }
    else if (mood === 'idle') { tilt = Math.sin(tt * 1.4) * 0.04; lx = lx || Math.sin(tt * 0.9) * 0.5; }
    else if (mood === 'close') jx = Math.sin(tt * 40) * s * 0.015;
    else if (mood === 'hurt') tilt = Math.sin(tt * 6) * 0.12;
    else if (mood === 'sad') tilt = -0.07;
  }
  const breath = Math.sin(tt * 2.4) * 0.02;
  const lw = Math.max(o.outline ? 1.6 : 1.2, s * 0.034);
  const hr = s * 0.34; const hy = -s * 0.13; // 머리
  const by = s * 0.2; const bw = s * 0.23; const bh = s * 0.17; // 몸
  g.save();
  // 바닥 그늘(혼자 움직일 때만, 게임 안에서는 고리 길 그늘이 따로 있음)
  if (o.anim !== false) { g.fillStyle = `rgba(30,12,4,${0.26 - Math.min(0.14, hop / s)})`; g.beginPath(); g.ellipse(0, s * 0.42, s * 0.3 * (1 - hop / s), s * 0.05, 0, 0, TAU); g.fill(); }
  g.translate(jx, -hop); g.rotate(tilt);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const ink = () => { g.strokeStyle = MC.line; g.lineWidth = lw; g.stroke(); };
  const up = mood === 'happy' || mood === 'record'; const sad = mood === 'sad' || mood === 'hurt';
  // 발(뭉툭)
  for (const d of [-1, 1]) { g.fillStyle = MC.head2; g.beginPath(); g.ellipse(d * bw * 0.5, by + bh * 0.95, s * 0.085, s * 0.055, 0, 0, TAU); g.fill(); ink(); }
  // 팔(뭉툭). 인사는 한 팔 흔들기, 좋을 땐 두 팔 위로, 슬플 땐 축 처짐
  const arm = (d, ang) => { g.save(); g.translate(d * bw * 0.92, by - bh * 0.25); g.rotate(ang); g.fillStyle = MC.head1; g.beginPath(); g.ellipse(0, s * 0.06, s * 0.05, s * 0.085, 0, 0, TAU); g.fill(); ink(); g.restore(); };
  const wav = Math.sin(tt * 9);
  arm(-1, up ? 2.4 + wav * 0.15 : mood === 'close' ? 1.2 : sad ? -0.05 : 0.35);
  if (mood !== 'hello') arm(1, up ? -2.4 - wav * 0.15 : mood === 'close' ? -1.2 : sad ? 0.05 : -0.35);
  // 몸 + 배
  let gr = g.createRadialGradient(-bw * 0.3, by - bh * 0.4, bw * 0.1, 0, by, bw * 1.2);
  gr.addColorStop(0, MC.head0); gr.addColorStop(0.5, MC.head1); gr.addColorStop(1, MC.head2);
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, by, bw * (1 + breath), bh * (1 - breath), 0, 0, TAU); g.fill(); ink();
  g.fillStyle = MC.belly; g.beginPath(); g.ellipse(0, by + bh * 0.15, bw * 0.55, bh * 0.6, 0, 0, TAU); g.fill();
  // 머리
  gr = g.createRadialGradient(-hr * 0.35, hy - hr * 0.45, hr * 0.08, 0, hy, hr * 1.1);
  gr.addColorStop(0, MC.head0); gr.addColorStop(0.45, MC.head1); gr.addColorStop(1, MC.head2);
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, hy, hr * (1 + breath * 0.5), hr * (0.94 - breath * 0.5), 0, 0, TAU); g.fill(); ink();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-hr * 0.38, hy - hr * 0.55, hr * 0.26, hr * 0.12, -0.5, 0, TAU); g.fill();
  if (mood === 'hello') { g.save(); g.translate(hr * 0.92, hy + hr * 0.45); g.rotate(-0.5 + wav * 0.35); g.fillStyle = MC.head1; g.beginPath(); g.ellipse(0, -s * 0.07, s * 0.05, s * 0.085, 0, 0, TAU); g.fill(); ink(); g.restore(); } // 인사: 머리 옆으로 손 흔들기
  // 상징: 이마의 돌아가는 화살(청록 호 + 화살촉). 가는 쪽으로 좌우만 뒤집힌다
  {
    const mx = lx * s * 0.04; const my = hy - hr * 0.5; const mr = hr * 0.24;
    g.save(); g.translate(mx, my); g.scale(dr, 1);
    g.strokeStyle = MC.mark; g.lineWidth = Math.max(1.4, s * 0.05);
    // 오른쪽 위가 트인 3/4 호(말발굽처럼 아래가 트이지 않게) + 호 끝에서 접선 방향으로 나가는 화살촉
    const a0 = Math.PI * 0.05; const a1 = Math.PI * 1.62;
    g.beginPath(); g.arc(0, 0, mr, a0, a1); g.stroke();
    const ex = Math.cos(a1) * mr; const ey = Math.sin(a1) * mr; const tx = -Math.sin(a1); const ty = Math.cos(a1); const ah = Math.max(2.2, s * 0.085);
    g.fillStyle = MC.mark; g.beginPath();
    g.moveTo(ex + tx * ah, ey + ty * ah); g.lineTo(ex - ty * ah * 0.75, ey + tx * ah * 0.75); g.lineTo(ex + ty * ah * 0.75, ey - tx * ah * 0.75); g.closePath(); g.fill();
    g.strokeStyle = MC.markHi; g.lineWidth = Math.max(0.6, s * 0.015); g.beginPath(); g.arc(0, 0, mr, Math.PI * 0.95, Math.PI * 1.35); g.stroke();
    g.restore();
  }
  // 얼굴
  const fx = lx * s * 0.06; const fy = hy + hr * 0.12 + ly * s * 0.03; const ex = hr * 0.38;
  g.fillStyle = MC.cheek; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * hr * 0.66 + fx, fy + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, TAU); g.fill(); }
  g.fillStyle = MC.line; g.strokeStyle = MC.line; g.lineWidth = Math.max(1.3, s * 0.04);
  const blink = (tt % 3.1) > 2.98 ? 0.15 : 1;
  if (up && mood === 'happy') {
    for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex + fx, fy + hr * 0.04, hr * 0.13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  } else if (mood === 'record') {
    g.fillStyle = '#F3C66D'; g.strokeStyle = MC.line; g.lineWidth = Math.max(0.8, s * 0.016);
    for (const d of [-1, 1]) { star5(g, d * ex + fx, fy, hr * 0.19); g.fill(); g.stroke(); }
    g.fillStyle = MC.line; g.lineWidth = Math.max(1.3, s * 0.04);
  } else if (mood === 'hurt') { // 빙글 눈
    g.lineWidth = Math.max(1, s * 0.02);
    for (const d of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 16; i += 1) { const a = i * 0.7 + tt * 6 * d; const r = hr * 0.02 + i * hr * 0.0095; const x = d * ex + fx + Math.cos(a) * r; const y = fy + Math.sin(a) * r; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
    g.lineWidth = Math.max(1.3, s * 0.04);
  } else if (mood === 'close') { // 놀라 동그래진 눈
    for (const d of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + fx, fy, hr * 0.16, 0, TAU); g.fill(); g.lineWidth = Math.max(1, s * 0.025); g.stroke(); g.fillStyle = MC.line; g.beginPath(); g.arc(d * ex + fx + lx * hr * 0.05, fy, hr * 0.07, 0, TAU); g.fill(); }
  } else {
    for (const d of [-1, 1]) {
      g.beginPath(); g.ellipse(d * ex + fx, fy + (sad ? hr * 0.04 : 0), hr * 0.1, hr * 0.13 * blink * (mood === 'focus' ? 0.75 : 1), 0, 0, TAU); g.fill();
      if (blink > 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + fx - hr * 0.03, fy - hr * 0.05, hr * 0.035, 0, TAU); g.fill(); g.fillStyle = MC.line; }
    }
    if (mood === 'focus' || sad) { // 눈썹: 집중은 안쪽이 내려가고, 슬픔은 바깥이 내려간다
      g.lineWidth = Math.max(1, s * 0.03);
      for (const d of [-1, 1]) { const inY = mood === 'focus' ? 0.12 : 0.3; const outY = mood === 'focus' ? 0.3 : 0.16; g.beginPath(); g.moveTo(d * ex + fx - d * hr * 0.14, fy - hr * inY); g.lineTo(d * ex + fx + d * hr * 0.14, fy - hr * outY); g.stroke(); }
      g.lineWidth = Math.max(1.3, s * 0.04);
    }
  }
  const my = fy + hr * 0.36;
  if (up) { g.beginPath(); g.moveTo(fx - hr * 0.17, my - hr * 0.04); g.quadraticCurveTo(fx, my + hr * 0.3, fx + hr * 0.17, my - hr * 0.04); g.closePath(); g.fill(); g.fillStyle = '#f07a8a'; g.beginPath(); g.ellipse(fx, my + hr * 0.1, hr * 0.07, hr * 0.045, 0, 0, TAU); g.fill(); }
  else if (mood === 'close') { g.beginPath(); g.ellipse(fx, my + hr * 0.03, hr * 0.07, hr * 0.08, 0, 0, TAU); g.fill(); }
  else if (mood === 'hurt') { g.lineWidth = Math.max(1, s * 0.03); g.beginPath(); for (let i = 0; i <= 4; i += 1) { const x = fx - hr * 0.16 + i * hr * 0.08; const y = my + (i % 2 ? -hr * 0.04 : hr * 0.03); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
  else if (mood === 'sad') { g.beginPath(); g.arc(fx, my + hr * 0.14, hr * 0.12, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (mood === 'focus') { g.beginPath(); g.moveTo(fx - hr * 0.09, my); g.lineTo(fx + hr * 0.09, my); g.stroke(); }
  else { g.beginPath(); g.arc(fx, my - hr * 0.06, hr * 0.12, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  // 땀(아슬·실수)과 눈물(끝), 반짝(기록)
  if (mood === 'close' || mood === 'hurt') {
    const dy = ((tt * 0.9) % 1) * hr * 0.2; g.fillStyle = 'rgba(140,210,250,.95)';
    const x0 = hr * 0.86; const y0 = hy - hr * 0.4 + dy;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + hr * 0.13, y0 + hr * 0.24, x0, y0 + hr * 0.28); g.quadraticCurveTo(x0 - hr * 0.13, y0 + hr * 0.24, x0, y0); g.fill();
  }
  if (mood === 'sad') { const dy = ((tt * 0.6) % 1) * hr * 0.3; g.fillStyle = 'rgba(140,210,250,.9)'; g.beginPath(); g.ellipse(-ex + fx - hr * 0.06, fy + hr * 0.22 + dy, hr * 0.05, hr * 0.08, 0, 0, TAU); g.fill(); }
  if (mood === 'record') { const k = 0.5 + 0.5 * Math.sin(tt * 8); g.fillStyle = '#F3C66D'; star5(g, -hr * 1.05, hy - hr * 0.75, s * (0.04 + k * 0.03)); g.fill(); star5(g, hr * 1.08, hy - hr * 0.9, s * (0.07 - k * 0.03)); g.fill(); }
  g.restore();
}
function star5(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i += 1) { const a = (i / 10) * TAU - Math.PI / 2; const rad = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  g.closePath();
}

// ---------- 수정(가시): 짙은 흑연빛 결정 ----------
// 기둥 결정 세 개 한 덩어리 [각도, 길이, 너비] (x=바깥). 뒤에 있는 것부터.
// 면은 두 색(밝은 면·그늘 면)만, 테두리는 톡·불꽃과 같은 2px 짙은 선 한 겹(크기와 상관없이 굵기 고정)
const SHARDS = [[-0.62, 17, 10], [0.58, 15, 9], [0, 29, 13]];
// rot: 화면에서 이 덩어리가 돌아간 각도. 주면 결정마다 창 쪽(LX,LY)을 보는 면을 밝은 면으로 고른다(2026-12-07: 전에는 고리 위치에 따라 밝은 면이 제멋대로 바뀜)
function drawCrystal(g, k, rot) {
  g.lineJoin = 'round'; g.lineWidth = STROKE * 2; // 칠하기 전에 그어 바깥으로 2px 만 남김
  for (const [a, L0, w0] of SHARDS) {
    const L = L0 * k; const w = (w0 * k) / 2; const body = L * 0.62; const b0 = -3 * k;
    const wa = (rot ?? 0) + a; const topLit = rot === undefined || Math.sin(wa) * LX - Math.cos(wa) * LY >= 0; // -w 쪽 면의 바깥 방향과 빛 방향의 내적
    g.save(); g.rotate(a);
    g.beginPath(); g.moveTo(b0, -w); g.lineTo(body, -w); g.lineTo(L, 0); g.lineTo(body, w); g.lineTo(b0, w); g.closePath();
    g.strokeStyle = OUTLINE; g.stroke();
    g.fillStyle = topLit ? '#6b7a88' : '#28313a'; g.beginPath(); g.moveTo(b0, -w); g.lineTo(body, -w); g.lineTo(L, 0); g.lineTo(b0, 0); g.closePath(); g.fill();
    g.fillStyle = topLit ? '#28313a' : '#6b7a88'; g.beginPath(); g.moveTo(b0, 0); g.lineTo(L, 0); g.lineTo(body, w); g.lineTo(b0, w); g.closePath(); g.fill();
    g.fillStyle = 'rgba(205,235,255,.5)'; g.fillRect(b0 + 2 * k, topLit ? -w + 1.5 : w - 2.7, body - b0 - 4 * k, 1.2); // 빛 받는 모서리 빛 한 줄
    g.restore();
  }
}

function star4(g, x, y, s, rot, outline = false) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  g.moveTo(0, -s); g.quadraticCurveTo(s * 0.2, -s * 0.2, s, 0); g.quadraticCurveTo(s * 0.2, s * 0.2, 0, s);
  g.quadraticCurveTo(-s * 0.2, s * 0.2, -s, 0); g.quadraticCurveTo(-s * 0.2, -s * 0.2, 0, -s); g.closePath();
  if (outline) g.stroke();
  g.fill(); g.restore();
}

// ---------- 그리기 ----------
function draw() {
  ctx.drawImage(bgC, 0, 0, W, H);
  // 햇빛 속 먼지(실사 배경일 때). 배경 자리라 고리 줄임·흔들림을 따르지 않는다
  if (motes.length && motes[0].dust) {
    ctx.fillStyle = '#ffe2b4';
    motes.forEach((m) => {
      const sun = clamp(0.35 + (m.x / W) * 0.5 - (m.y / H) * 0.3, 0.15, 0.85); // 창이 있는 오른쪽 위에서 더 밝게
      ctx.globalAlpha = sun * (0.35 + 0.3 * Math.sin(T * 1.3 + m.ph)); ctx.fillRect(m.x, m.y, m.s, m.s);
    });
    ctx.globalAlpha = 1;
  }
  ctx.save();
  if (Math.abs(view.k - 1) > 0.002 || Math.abs(view.y) > 0.3) { ctx.translate(W / 2, view.y); ctx.scale(view.k, view.k); ctx.translate(-W / 2, 0); }
  ctx.save();
  if (shake > 0) ctx.translate(rnd(-shake, shake) * 0.6, rnd(-shake, shake) * 0.6);
  // 도는 점무늬(시차)
  // (2026-12-07) 도는 점무늬·퍼지는 별 점은 그림 없는 바탕에서만. 실사 경기장 위에서는 우주처럼 보여 장소와 안 맞음
  if (dotsA && !ART.bg) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot1); ctx.drawImage(dotsA.c, -dotsA.side / 2, -dotsA.side / 2, dotsA.side, dotsA.side); ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot2); ctx.drawImage(dotsB.c, -dotsB.side / 2, -dotsB.side / 2, dotsB.side, dotsB.side); ctx.restore();
  }
  if (motes.length && !motes[0].dust) {
    ctx.fillStyle = '#d8ffe8';
    motes.forEach((m) => {
      const x = cx + Math.cos(m.a) * m.r; const y = cy + Math.sin(m.a) * m.r;
      ctx.globalAlpha = clamp((m.r - R * 0.1) / R, 0, 1) * 0.28; ctx.fillRect(x, y, m.s, m.s);
    });
    ctx.globalAlpha = 1;
  }
  // 고리 그림자(빛 반대쪽으로 9px)
  if (ringSh) { ctx.globalAlpha = 0.55; ctx.drawImage(ringSh, cx - ringSh.side / 2 - LX * 9, cy - ringSh.side / 2 - LY * 9, ringSh.side, ringSh.side); ctx.globalAlpha = 1; }
  if (ringC) ctx.drawImage(ringC, cx - ringC.side / 2, cy - ringC.side / 2, ringC.side, ringC.side);
  // 고리 가운데: 속도 단계(점 7개). 점수는 위 띠 하나만 쓴다
  if (spikes && alive) {
    const gap = Math.min(26, R * 0.19); const r0 = Math.max(5, Math.min(7, R * 0.045));
    ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f3e3c4'; ctx.fillText(ui.t('stage'), cx, cy - 24);
    const lap2 = stage > 7; const on2 = lap2 ? stage - 7 : stage; // 두 번째 바퀴는 금빛 점
    for (let i = 0; i < 7; i += 1) {
      const x = cx + (i - 3) * gap; const on = i < on2;
      const pop = on && i === on2 - 1 ? 1 + easeOutCubic(stagePop) * 0.7 : 1;
      if (on) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 * pop; ctx.drawImage(glowOrange, x - r0 * 3 * pop, cy + 8 - r0 * 3 * pop, r0 * 6 * pop, r0 * 6 * pop);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        ctx.fillStyle = lap2 ? ACC : '#f6e7c8'; ctx.beginPath(); ctx.arc(x, cy + 8, r0 * pop, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = lap2 ? '#f6e7c8' : 'rgba(0,0,0,0)'; ctx.strokeStyle = lap2 ? 'rgba(246,231,200,.9)' : 'rgba(246,231,200,.32)'; ctx.lineWidth = STROKE;
        ctx.beginPath(); ctx.arc(x, cy + 8, r0 - 1, 0, TAU); if (lap2) ctx.fill(); ctx.stroke();
      }
    }
    if (mode === 2) { // 몰아치기 남은 시간
      const left = Math.ceil(rushT); ctx.font = `900 22px ${FONT}`; ctx.fillStyle = left <= 10 ? '#ffb39a' : '#ffffff';
      ctx.fillText(ui.t('timeLeft', { n: left }), cx, cy + 40);
    }
    if (slowT > 0) { ctx.strokeStyle = `rgba(190,230,255,${0.25 + 0.15 * Math.sin(T * 10)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R - 14, 0, TAU); ctx.stroke(); }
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
  // 불꽃을 먹은 자리: 고리 길이 초록으로 잠깐 달아올랐다 식는다
  litArcs.forEach((l) => {
    const k = l.life / l.max; const sp = 0.12 + easeOutCubic(k) * 0.32;
    ctx.strokeStyle = `rgba(200,255,120,${(1 - k) * (1 - k) * 0.45})`; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(cx, cy, R, l.a - sp, l.a + sp); ctx.stroke();
  });
  ctx.globalCompositeOperation = 'source-over';
  // 방향 바꾼 자리 미끄럼 자국: 새 방향 쪽으로 짧게 끌린 짙은 자국 + 처음 0.15초 달아오른 주황, 0.8초에 걸쳐 사라짐
  skids.forEach((k) => {
    const u = k.life / k.max; const len = 0.035 + 0.05 * easeOutCubic(Math.min(1, k.life / 0.12));
    const a0 = Math.min(k.a, k.a + k.d * len); const a1 = Math.max(k.a, k.a + k.d * len);
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(14,24,20,${0.5 * (1 - u)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R + 1, a0, a1); ctx.stroke();
    if (k.life < 0.15) { ctx.strokeStyle = `rgba(255,170,80,${0.7 * (1 - k.life / 0.15)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R + 1, a0, a1); ctx.stroke(); }
    ctx.lineCap = 'butt';
  });
  // 수정이 돋아날 자리: 고리 길 위에 붉은 금이 먼저 그어진다(부딪힘 판정 거리와 같은 폭)
  if (spikes && alive) spikes.forEach((s) => {
    if (s.kind === 2 && s.warn <= 0 && s.cyc % 2.5 > 2.05) { // 깜박 수정이 곧 솟는다
      ctx.strokeStyle = `rgba(255,110,90,${0.35 + 0.3 * Math.sin(T * 30)})`; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, R, s.a - 0.11, s.a + 0.11); ctx.stroke(); ctx.lineCap = 'butt';
    }
    if (s.kind === 1 && s.warn <= 0) { // 기는 수정: 가는 쪽 길에 작은 꺾쇠 둘
      ctx.strokeStyle = 'rgba(255,170,140,.7)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      const sg = Math.sign(s.v);
      for (let j = 1; j <= 2; j += 1) {
        const a = s.a + sg * (0.16 + j * 0.07 + ((T * 0.6) % 0.07)); const [x1, y1] = pos(a, R - 6); const [x2, y2] = pos(a + sg * 0.035, R); const [x3, y3] = pos(a, R + 6);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
    if (s.warn <= 0) return;
    const p = 1 - s.warn / 0.9;
    ctx.strokeStyle = `rgba(255,110,90,${0.25 + 0.3 * p})`; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, R, s.a - 0.11 * easeOutCubic(clamp(p * 1.4, 0, 1)), s.a + 0.11 * easeOutCubic(clamp(p * 1.4, 0, 1))); ctx.stroke();
    ctx.lineCap = 'butt';
  });

  const SP = spikes || demoSpikes; const SK = spikes ? sparks : demoSparks.filter((q) => !(q.gone > 0));
  if (SP.length || SK.length) {
    // 불꽃(초록): 가까우면 톡 쪽으로 끌려가는 모습
    SK.forEach((s) => {
      const d = sdiff(ang, s.a); const near = Math.abs(d) < 0.5 && alive ? 1 - Math.abs(d) / 0.5 : 0;
      const a = s.a + d * near * 0.45;
      const [x, y] = pos(a, R - near * 3);
      const born = clamp((T - (s.born ?? -9)) / 0.35, 0, 1); const sc = easeOutBack(born) * (1 + Math.sin(T * 8 + s.a * 5) * 0.12) * (1 + near * 0.3);
      const blink = s.life < 1.5 && Math.floor(T * 8) % 2;
      const kd = s.kind || 'g';
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = blink ? 0.3 : 0.75;
      ctx.drawImage(kd === 'y' ? glowOrange : kd === 'g' ? glowLime : glowWhite, x - 24 * sc, y - 24 * sc, 48 * sc, 48 * sc);
      if (near > 0) {
        const [px, py] = pos(ang);
        ctx.strokeStyle = `rgba(210,255,140,${near * 0.4})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px, py); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = blink ? 0.45 : 1;
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = STROKE * 2; ctx.lineJoin = 'round';
      if (kd === 'b') { // 방울
        ctx.fillStyle = 'rgba(150,215,255,.55)'; ctx.beginPath(); ctx.arc(x, y, 9 * sc, 0, TAU); ctx.stroke(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(x - 3 * sc, y - 3.5 * sc, 2.6 * sc, 1.6 * sc, -0.6, 0, TAU); ctx.fill();
      } else if (kd === 'i') { // 얼음 조각
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(T * 2 + s.a) * 0.3);
        ctx.fillStyle = '#c4ecff'; ctx.beginPath(); ctx.moveTo(0, -11 * sc); ctx.lineTo(7 * sc, 0); ctx.lineTo(0, 11 * sc); ctx.lineTo(-7 * sc, 0); ctx.closePath(); ctx.stroke(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -11 * sc); ctx.lineTo(7 * sc, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.restore();
      } else {
        const gold = kd === 'y'; const sz = gold ? 12 : 10;
        ctx.fillStyle = gold ? '#ffd35a' : '#c8ff6a';
        star4(ctx, x, y, sz * sc, T * (gold ? 3 : 1.6) + s.a, true);
        ctx.fillStyle = '#ffffff'; star4(ctx, x, y, 4 * sc, T * 1.6 + s.a);
      }
      ctx.globalAlpha = 1;
    });
    // 수정
    const k0 = clamp(R / 140, 0.8, 1.3);
    SP.forEach((s) => {
      const [x, y] = pos(s.a);
      let k = k0; let al = 1;
      if (s.warn > 0) { const p = 1 - s.warn / 0.9; k *= 0.35 + 0.65 * easeOutBack(clamp(p, 0, 1)) * 0.85; al = 0.42; }
      if (s.life < 0.35) k *= Math.max(0.01, s.life / 0.35);
      if (s.kind === 2 && s.warn <= 0 && !hot(s)) { k *= 0.55; al = 0.3; } // 숨은 깜박 수정: 작고 흐리게(안 아픔)
      // 경고 빛(짧게, 부드럽게)
      ctx.globalCompositeOperation = 'lighter';
      const blinkA = s.warn > 0 ? 0.3 + 0.3 * (Math.sin(T * 22) * 0.5 + 0.5) : 0.13 + 0.04 * Math.sin(T * 3 + s.seed * 9);
      ctx.globalAlpha = blinkA; const gs = 70 * k0;
      if (s.kind === 2 && s.warn <= 0 && !hot(s)) ctx.globalAlpha = 0.04;
      ctx.drawImage(s.kind === 1 ? glowOrange : glowWarn, x - gs / 2, y - gs / 2, gs, gs);
      ctx.globalCompositeOperation = 'source-over';
      // 고리에 박힌 밑동 그늘
      ctx.globalAlpha = al * 0.4; ctx.fillStyle = '#04120f';
      ctx.save(); ctx.translate(x - LX * 3 * k, y - LY * 3 * k); ctx.rotate(s.a); ctx.beginPath(); ctx.ellipse(0, 0, 5 * k, 11 * k, 0, 0, TAU); ctx.fill(); ctx.restore(); // 그늘도 빛 반대쪽으로 조금
      ctx.globalAlpha = al;
      const cr = s.a + (s.side < 0 ? Math.PI : 0) + (s.seed - 0.5) * 0.4;
      ctx.save(); ctx.translate(x, y); ctx.rotate(cr);
      drawCrystal(ctx, k, cr); ctx.restore();
      // 부딪힌 수정: 흰 빛이 한 번 번졌다 식는다
      if (hitA !== null && s.a === hitA && !alive) {
        const g = Math.max(0, 1 - deadT * 2.2);
        if (g > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = g * 0.8; ctx.drawImage(glowWhite, x - 30 * k0, y - 30 * k0, 60 * k0, 60 * k0); ctx.globalCompositeOperation = 'source-over'; }
      }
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

  // 톡(시작 화면은 장면 속 주인공, 끝 화면은 껍데기 마스코트가 맡아 숨김)
  if (tokA > 0.02) {
    const dead = spikes && !alive;
    // 부딪히면 고리 안쪽으로 톡 튕겨 난다(줄인 움직임이면 제자리)
    const [px, py] = pos(ang, R - (dead && !reduce ? knock * 22 : 0));
    const th = ang + dir * Math.PI / 2; // 진행 방향
    const s = 40;
    const mood = dead ? 'hurt' : recFx > 0 ? 'record' : happyT > 0 ? 'happy' : nearT > 0 ? 'close' : stage >= 8 && spikes ? 'focus' : 'idle';
    // 닿은 자리 그늘: 빛 반대쪽(왼쪽 아래)으로 살짝, 튕겨 나면 길에서 떨어지며 옅어진다
    { const off = 5 + (dead && !reduce ? knock * 6 : 0); ctx.globalAlpha = tokA * 0.5 * (dead ? 1 - knock * 0.6 : 1); const ss = 34;
      ctx.drawImage(softShadow, px - LX * off - ss / 2, py - LY * off - ss / 2, ss, ss); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(px, py);
    const st = alive ? Math.min(0.14, (speed - 1.6) * 0.05) : 0;
    const a = 1 - 0.3 * sq + st; const b = 1 + 0.24 * sq - st * 0.6;
    ctx.rotate(th); ctx.scale(a, b); ctx.rotate(-th);
    if (dead) { const k = Math.max(0.55, 1 - deadT * 0.8); ctx.scale(k, k); }
    ctx.globalAlpha = tokA;
    drawPivvy(ctx, s, mood, T, { anim: false, lx: Math.cos(th), ly: Math.sin(th), dir, outline: true });
    ctx.restore();
    if (shield && alive) { // 방울 두른 모습
      ctx.globalAlpha = tokA * (0.55 + 0.15 * Math.sin(T * 6)); ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(px, py, 26, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(150,215,255,.12)'; ctx.fill();
    }
    if (invuln > 0 && alive) { ctx.globalAlpha = invuln; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 26 + (0.8 - invuln) * 30, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }

  // 파동
  waves.forEach((w) => {
    if (w.life < 0) return;
    const k = w.life / w.max; const r = w.r0 + (w.r1 - w.r0) * easeOutCubic(k);
    ctx.strokeStyle = `rgba(${w.rgb},${(1 - k) * 0.85})`; ctx.lineWidth = w.w * (1 - k) + 0.5;
    ctx.beginPath(); ctx.arc(w.x, w.y, r, 0, TAU); ctx.stroke();
  });
  // 빛 그림 효과
  if (flares.length) {
    ctx.globalCompositeOperation = 'lighter';
    flares.forEach((f) => {
      const k = f.t; const e = easeOutCubic(k); const a = (1 - k) * (1 - k);
      const img = f.kind === 'rays' ? ART.fx_rays : f.kind === 'glitter' ? ART.fx_glitter : ART.fx_spark;
      if (!img) return;
      const sz = f.s * (0.45 + e * 0.75); ctx.globalAlpha = Math.min(1, a * 1.1);
      if (f.kind === 'rays' && !reduce) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 0.9); ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
      else ctx.drawImage(img, f.x - sz / 2, f.y - sz / 2, sz, sz);
    });
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  // 파티클
  parts.forEach((p) => {
    const k = p.life / p.max; ctx.globalAlpha = 1 - k * k; ctx.fillStyle = p.col;
    if (p.kind === 'star') { if (ART.fx_spark) { const Rr = p.s * 2.6 * (1 - k * 0.4); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(ART.fx_spark, p.x - Rr, p.y - Rr, Rr * 2, Rr * 2); ctx.globalCompositeOperation = 'source-over'; } else star4(ctx, p.x, p.y, p.s * 1.5 * (1 - k * 0.5), p.rot); }
    else if (p.kind === 'shard') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.moveTo(-p.s, 0); ctx.lineTo(0, -p.s * 0.5); ctx.lineTo(p.s, 0); ctx.lineTo(0, p.s * 0.5); ctx.fill(); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 - k * 0.6), 0, TAU); ctx.fill(); }
  });
  ctx.globalAlpha = 1;
  if (spikes) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (alive) {
      if (feverOn) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,214,120,${0.25 + Math.sin(T * 9) * 0.1})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R + 12, 0, TAU); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    }
    if (stageT > 0 && alive) { const k = Math.min(1, stageT / 0.3); ctx.globalAlpha = k; ctx.font = `900 24px ${FONT}`; ctx.fillStyle = '#e6ffb8'; ctx.fillText(`${ui.t('stage')} ${stage}`, cx, cy - R - 38 - (1.5 - stageT) * 8); ctx.globalAlpha = 1; }
    pops.forEach((q) => { ctx.globalAlpha = Math.min(1, q.life * 2.5); ctx.font = `900 18px ${FONT}`; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(40,18,6,.75)'; ctx.strokeText(q.txt, q.x, q.y); ctx.fillStyle = '#fff2a6'; ctx.fillText(q.txt, q.x, q.y); });
    ctx.globalAlpha = 1;
  }
  // 알림 한 줄(목표·업적·새 색·최고 넘음): 고리 아래, 어두운 알약 + 금빛 테두리
  if (toastCur && alive) {
    const q = toastCur; const k = q.t < 0.25 ? easeOutBack(q.t / 0.25) : 1; const fade = q.t > 1.6 ? Math.max(0, 1 - (q.t - 1.6) / 0.3) : 1;
    const txt = toastTxt(q); ctx.font = `800 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(txt).width; const ph = 34; const ty = Math.min(H - 30, cy + R + 52);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(cx, ty); ctx.scale(k * Math.min(1, (W - 24) / (tw + 32)), k);
    ctx.fillStyle = 'rgba(36,20,10,.9)'; ctx.beginPath(); ctx.roundRect(-(tw + 32) / 2, -ph / 2, tw + 32, ph, ph / 2); ctx.fill();
    ctx.strokeStyle = ACC; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillText(txt, 0, 1); ctx.restore();
  }
  ctx.restore();
  ctx.restore(); // 고리 자리 맞춤 끝
}

ui = mountShell({
  id: 'ringflip', name: 'Ringflip', color: '#352416', accent: ACC, theme: { mode: 'dark', surface: '#493222', ink: '#FFFFFF', onAccent: '#2A1A0E' }, strings: STR, aiArt: true,
  demo: 'tap',
  music: { bpm: 118, key: 'A', scale: 'minor', mood: 'drive' }, events: ['perfect', 'combo'],
  // 껍데기는 시작 화면 'hello', 끝 화면은 신기록이면 'happy' 아니면 'sad' 를 준다 → 신기록은 별눈 'record'
  drawMascot(g, s, mood, tt) { drawPivvy(g, s * 1.05, mood === 'happy' ? 'record' : mood, tt, { dir: 1, lx: mood === 'hello' ? 0.3 : 0 }); },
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
    g.save(); g.translate(x, y); drawPivvy(g, 130, 'happy', 0.3, { anim: false, lx: 0.6, ly: -0.4, dir: 1 }); g.restore();
  },
});
resize();
window.addEventListener('resize', resize);
onTap(ui.canvas, flip);
document.addEventListener('keydown', (e) => { if (e.code === 'Space') flip(); });
requestAnimationFrame(frame);
// 자동 시험용(주소에 ?auto 가 있을 때만)
if (new URLSearchParams(location.search).has('auto')) window.__mgAuto = () => ({ alive, ang, dir, speed, mode, spikes: (spikes || []).map((s) => ({ a: s.a, warn: s.warn, kind: s.kind, hot: hot(s) })), sparks: sparks.map((s) => s.a) });
if (new URLSearchParams(location.search).has('auto')) window.__rfMascot = drawPivvy; // 표정 시험용
renderOpts();
