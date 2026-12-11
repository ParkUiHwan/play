import { mountShell, fitCanvas, sound, buzz } from '../shared/core.js';

const STR = {
  ko: { subtitle: '벽을 아슬아슬하게 스칠수록 점수가 올라요', how: '드래그해서 좌우로 움직여요. 벽을 아슬아슬하게 스쳐 지나가면 점수가 몇 배로 올라요! 방패·불꽃·모래시계를 먹어 보세요. 방패 없이 벽에 닿으면 게임이 끝나요.', skim: '아슬아슬!', zone: '구간', shield: '방패!', reached: '구간 {n}까지',
    spark: '불꽃! 점수 2배', slow: '천천히~', saved: '막았다!', stat: '구간 {n}까지 · 업적 {a}/10',
    mode0: '보통', mode1: '오늘의 길', mode2: '질주', modeL: '{name} 판', trailL: '꼬리 · {name}', trailLock: '구간 {n}에서 열림', trailNew: '새 꼬리 열림 · {name}',
    tr0: '등불', tr1: '옥빛', tr2: '노을', tr3: '별빛', ach: '업적 · {name}', dailyBest: '오늘의 길 최고 {n}',
    a_skim: '첫 스침', a_x8: '배수 ×8', a_z3: '구간 3 도착', a_z6: '구간 6 도착', a_z8: '구간 8 도착', a_save: '방패로 버티기', a_items: '세 가지 다 먹기', a_100: '한 판 100점', a_300: '한 판 300점', a_daily: '오늘의 길 완주' },
  en: { subtitle: 'Miss the walls by a hair', how: 'Drag to slide. Get close to the walls to score big. Grab shields, sparks and hourglasses. Hit a wall without a shield and it’s game over!', skim: 'Skim!', zone: 'Zone', shield: 'Shield!', reached: 'Reached zone {n}',
    spark: 'Spark! Double points', slow: 'Slow-mo~', saved: 'Blocked!', stat: 'Zone {n} · Badges {a}/10',
    mode0: 'Classic', mode1: 'Daily run', mode2: 'Rush', modeL: '{name}', trailL: 'Trail · {name}', trailLock: 'Unlocks at zone {n}', trailNew: 'New trail · {name}',
    tr0: 'Lantern', tr1: 'Jade', tr2: 'Dusk', tr3: 'Starlight', ach: 'Badge · {name}', dailyBest: 'Today’s best {n}',
    a_skim: 'First skim', a_x8: 'Hit ×8', a_z3: 'Made zone 3', a_z6: 'Made zone 6', a_z8: 'Made zone 8', a_save: 'Saved by a shield', a_items: 'Got all three', a_100: '100 in a run', a_300: '300 in a run', a_daily: 'Finished a daily run' },
  zh: { subtitle: '贴墙躲，分更高', how: '左右拖动来移动。擦着墙边过去，分数翻倍！护盾、火花、沙漏都能捡。没有护盾时，撞墙就结束。', skim: '好险！', zone: '区段', shield: '护盾！', reached: '冲到第 {n} 区段',
    spark: '火花！双倍分', slow: '慢下来啦～', saved: '挡住了！', stat: '第 {n} 区段 · 成就 {a}/10',
    mode0: '经典', mode1: '每日路线', mode2: '冲刺', modeL: '{name}模式', trailL: '尾巴 · {name}', trailLock: '第 {n} 区段解锁', trailNew: '解锁新尾巴 · {name}',
    tr0: '灯笼', tr1: '玉色', tr2: '晚霞', tr3: '星光', ach: '成就 · {name}', dailyBest: '今日最高 {n}',
    a_skim: '第一次擦边', a_x8: '倍数 ×8', a_z3: '到达第 3 区段', a_z6: '到达第 6 区段', a_z8: '到达第 8 区段', a_save: '护盾救了你', a_items: '三种都吃到', a_100: '单局 100 分', a_300: '单局 300 分', a_daily: '跑完每日路线' },
};

const TAU = Math.PI * 2;
const R = 12; // 구슬 반지름
const GRAZE = 14; // 구슬 가장자리에서 이만큼 안으로 지나가면 '스침'
// 2026-12-08 전면 업그레이드: 골목 사진(등불·젖은 돌)에 맞춰 네온 분홍·하늘색을 산호(강조색 하나)·옥빛으로 낮췄다
const PINK = '#F1A1AE'; const CYAN = '#8FE3D8'; const GOLD = '#FFE3A3';
// 비 온 뒤 밤 시장 골목(2026-12-06 배경 사진)에 맞춘 따뜻한 색: 등불빛·짙은 벽돌 먹색(옛 남색 대신, 2026-12-08)
const LAMP = '#F2C699'; const INK = '#39282E'; const INK_RGB = '57,40,46';
const DPR = Math.min(window.devicePixelRatio || 1, 2); // 미리 그리는 판 배율은 2까지(2026-12-06)
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PMAX = RM ? 76 : 186; // 조각(shards) 14개를 더해도 200을 넘지 않게

let ui; let ctx; let W = 0; let H = 0;
let ox; let oy; let rows; let parts = []; let floats = []; let hist = []; let score; let mult; let calm; let alive;
let t; let speed; let nextGap; let rowCount; let flash = 0;
let drag = null; const keys = { l: false, r: false };
// 보기 전용 상태(규칙에는 영향 없음)
let bgImg = null; let vigImg = null; let hy = 0; let stars = []; let streaks = []; let shards = [];
let phase = 0; let kick = 0; let shake = 0; let slow = 0; let hpulse = 0; let tier = 0;
let dist = 0; let shield = false; let itemNext = 1100; let zoneShow = 0; let zoneNo = 1; let feverOn = false; let shieldPop = 0; let prevGx = 0;
let vx = 0; let prevOx = 0; let arc = null; let ringK = 0; let dflash = 0; let gflash = 0;
let drops = []; let launch = 0; let tapK = 0; // 배수 칸이 떨어져 나가는 조각, 출발 고리(보기 전용)
// 구간 진행 막대(보기 전용): 혜성이 지나간 줄 수로 센다
let passed = 0; let zoneK = 0; let multK = 0;
// 끝 화면으로 넘어가는 시간은 게임 시계(rAF)로 센다: 일시 정지 동안 멈춘다
let overIn = 0;
// 시작 화면 뒤 장면(규칙과 무관): 혜성이 혼자 틈을 골라 지나간다
let demoRows = []; let demoGap = 0; let demoX = 0;
let trailGr = null; // 꼬리 그라데이션(한 번만 만듦)
let flares = []; // 빛 그림 효과(별빛·광선·반짝 가루). 그림이 오면 쓰고 없으면 건너뜀(점수와 무관)

// ---------- 2026-12-08 전면 업그레이드: 모드 3·꼬리 4벌·업적 10·아이템 3·무늬 6·구간 8 ----------
// 저장 칸(모두 mg.graze. 로 시작, 개인정보 없음): mode(0 보통 1 오늘의 길 2 질주) trail(고른 꼬리) zmax(가 본 가장 먼 구간) ach(업적 목록) daily({d, s} 오늘 최고)
const KP = 'mg.graze.';
const ld = (k, d) => { try { const v = localStorage.getItem(KP + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const sv = (k, v) => { try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
const ACH_IDS = ['skim', 'x8', 'z3', 'z6', 'z8', 'save', 'items', '100', '300', 'daily'];
let mode = Math.max(0, Math.min(2, Number(ld('mode', 0)) || 0));
let zmax = Math.max(1, Number(ld('zmax', 1)) || 1);
let achList = (() => { const a = ld('ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
// 꼬리 4벌: [앞 색, 뒤 색, 열리는 구간]
const TRAILS = [['#FFE3A3', '#F1A1AE', 1], ['#8FE3D8', '#9BE8A8', 3], ['#FFB27A', '#C9A2F2', 5], ['#E8F1FF', '#8FD0F5', 8]];
let trailI = Math.max(0, Math.min(3, Number(ld('trail', 0)) || 0)); if (zmax < TRAILS[trailI][2]) trailI = 0;
// 구간 8개의 벽 색(앞 색, 셋째 줄마다 뒤 색). 골목 먹색 위에서 밝기 대비가 나는 맑은 색만
const ZPAL = [['#F1A1AE', '#F2C699'], ['#8FE3D8', '#B9A8F0'], ['#9BE8A8', '#F1A1AE'], ['#FFD98A', '#F59E7A'], ['#C9A2F2', '#8FD0F5'], ['#FF9F7A', '#FFE3A3'], ['#7FD6F0', '#9BE8A8'], ['#FF8FB8', '#FFD98A']];
let seedS = 1; let toastQ = []; let bestRun = 0; let recShown = false; let gotKinds = new Set();
let sparkT = 0; let slowT = 0; let slowK = 0; let moodT = { happy: 0, oops: 0, record: 0 }; let itemCycle = 0;
const kst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
function rnd() { if (mode !== 1) return Math.random(); seedS = (seedS * 1664525 + 1013904223) >>> 0; return seedS / 4294967296; } // 오늘의 길: 날짜로 시작하는 같은 수열
function toast(key, vars = {}) { if (toastQ.length < 4) toastQ.push({ key, vars, t: 0 }); }
function unlock(id) { if (achList.includes(id)) return; achList.push(id); sv('ach', achList); toast('ach', { name: `a_${id}` }); }

// ---------- 그린 그림(2026-12-06 전문가급 그래픽) ----------
// 배경 사진 한 장만 파일. 마스코트 「쌩이」는 코드로 그린다(2026-12-08). 빛 효과 그림이 오면 쓰고 없으면 건너뛴다.
const ART = {};
const ART_FILES = ['bg', 'fx_spark', 'fx_rays', 'fx_glitter'];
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
// 그림 파일이 site/graze/art/ 에 들어오면 true 로 바꾸고 sw.js 파일 목록·aiArt 도 같이 켠다(2026-12-06 아직 못 만듦)
const ART_HAVE = ['bg']; // 지금 있는 그림: 실사 배경 사진(GPT 구독, 2026-12-06). 빛 그림은 아직
const ART_ON = true;
if (ART_ON && typeof document !== 'undefined') {
  ART_FILES.filter((n) => ART_HAVE.includes(n)).forEach((n) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg' && ctx && W > 0 && H > 0) { bakeBg(); if (rows) rows.forEach(bakeRow); demoRows.forEach(bakeRow); } };
    im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
    im.src = `art/${n}.webp`;
  });
}
const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "PingFang SC", "Noto Sans SC", sans-serif';
const font = (w, px) => `${w} ${px}px ${FONT}`;

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const ease = (k, dt) => 1 - Math.exp(-k * dt);
function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * DPR)); c.height = Math.max(1, Math.ceil(h * DPR));
  const g = c.getContext('2d'); g.scale(DPR, DPR);
  return { c, g };
}
function rr(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ---------- 미리 그려 두는 빛 조각 ----------
function radial(stops, size = 64) {
  const { c, g } = mk(size, size);
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return c;
}
const SPR = {
  glowC: radial([[0, rgba(CYAN, 0.75)], [0.25, rgba(CYAN, 0.35)], [1, rgba(CYAN, 0)]]),
  glowP: radial([[0, rgba(PINK, 0.8)], [0.3, rgba(PINK, 0.3)], [1, rgba(PINK, 0)]]),
  glowW: radial([[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]),
  glowR: radial([[0, 'rgba(255,60,90,.7)'], [1, 'rgba(255,60,90,0)']]),
  glowB: radial([[0, 'rgba(60,140,255,.7)'], [1, 'rgba(60,140,255,0)']]),
  glowG: radial([[0, rgba(GOLD, 0.9)], [0.3, rgba(GOLD, 0.35)], [1, rgba(GOLD, 0)]]),
  // 바닥 격자에 비친 혜성 빛(납작하게 늘려 그림)
  pool: radial([[0, 'rgba(160,250,255,.55)'], [0.35, 'rgba(79,243,255,.22)'], [0.7, 'rgba(255,79,216,.08)'], [1, 'rgba(255,79,216,0)']], 96),
};
const spr = (img, x, y, s) => ctx.drawImage(img, x - s / 2, y - s / 2, s, s);
// 꼬리 색 빛 조각(꼬리를 바꾸면 새로 만든다)
const trailSprs = {};
function trailSpr(i) {
  const k = `${trailI}.${i}`;
  if (!trailSprs[k]) { const c = TRAILS[trailI][i]; trailSprs[k] = radial([[0, rgba(c, 0.8)], [0.28, rgba(c, 0.32)], [1, rgba(c, 0)]]); }
  return trailSprs[k];
}

// 배경: 하늘 그라데이션 + 지평선 해 + 먼 산 + 바닥 색. 크기가 바뀔 때만 새로 그린다.
function bakeBg() {
  hy = Math.round(H * 0.24);
  const { c, g } = mk(W, H);
  const sky = g.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, '#05021a'); sky.addColorStop(0.55, '#1d0a45'); sky.addColorStop(1, '#4a1262');
  g.fillStyle = sky; g.fillRect(0, 0, W, hy + 1);
  // 해 뒤 번짐
  const sr = Math.min(W, H) * 0.2; const sx = W / 2;
  const halo = g.createRadialGradient(sx, hy, sr * 0.3, sx, hy, sr * 2.6);
  halo.addColorStop(0, 'rgba(255,90,180,.45)'); halo.addColorStop(0.5, 'rgba(160,40,180,.15)'); halo.addColorStop(1, 'rgba(80,20,120,0)');
  g.fillStyle = halo; g.fillRect(0, 0, W, hy);
  // 줄무늬 해
  const sun = mk(sr * 2, sr * 2);
  const sg = sun.g.createLinearGradient(0, 0, 0, sr * 2);
  sg.addColorStop(0, '#fff3a8'); sg.addColorStop(0.45, '#ff9a6a'); sg.addColorStop(0.8, '#ff3fb4'); sg.addColorStop(1, '#c21ea8');
  sun.g.fillStyle = sg; sun.g.beginPath(); sun.g.arc(sr, sr, sr, 0, TAU); sun.g.fill();
  sun.g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 7; i += 1) { const y = sr * (0.42 + i * 0.12); sun.g.fillRect(0, y, sr * 2, 1 + i * 1.1); }
  g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
  g.drawImage(sun.c, sx - sr, hy - sr * 1.25, sr * 2, sr * 2);
  // 먼 산 두 겹
  const ridge = (base, amp, col, rim, seed) => {
    g.beginPath(); g.moveTo(0, hy);
    for (let x = 0; x <= W + 10; x += 10) {
      const y = base - amp * (0.5 + 0.5 * Math.sin(x * 0.021 + seed) * Math.cos(x * 0.007 + seed * 2)) - amp * 0.35 * Math.abs(Math.sin(x * 0.05 + seed));
      g.lineTo(x, y);
    }
    g.lineTo(W, hy); g.closePath(); g.fillStyle = col; g.fill();
    g.strokeStyle = rim; g.lineWidth = 1; g.stroke();
  };
  ridge(hy, hy * 0.22, '#2a0b4a', 'rgba(255,79,216,.35)', 1.3);
  ridge(hy, hy * 0.12, '#170631', 'rgba(79,243,255,.25)', 4.1);
  g.restore();
  // 바닥
  const fl = g.createLinearGradient(0, hy, 0, H);
  fl.addColorStop(0, '#2b0a4d'); fl.addColorStop(0.25, '#16062e'); fl.addColorStop(1, '#0c0420');
  g.fillStyle = fl; g.fillRect(0, hy, W, H - hy);
  if (ART.bg) { // 네온 지평선 그림: 화면을 덮게 맞추고, 지평선 아래(벽이 내려오는 자리)는 어둡게 눌러 벽·혜성보다 튀지 않게
    const im = ART.bg; const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
    g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
    g.fillStyle = 'rgba(57,40,46,.22)'; g.fillRect(0, 0, W, H);
    const pd = g.createLinearGradient(0, hy, 0, H);
    pd.addColorStop(0, 'rgba(57,40,46,.35)'); pd.addColorStop(0.3, 'rgba(57,40,46,.62)'); pd.addColorStop(1, 'rgba(57,40,46,.7)');
    g.fillStyle = pd; g.fillRect(0, hy, W, H - hy);
  }
  // 지평선 빛줄(실사 사진이 있으면 그리지 않는다: 골목 사진 위에 네온 줄이 겉돌지 않게)
  if (!ART.bg) {
  g.fillStyle = rgba(PINK, 0.18); g.fillRect(0, hy - 5, W, 10); g.fillStyle = rgba(PINK, 0.35); g.fillRect(0, hy - 2.5, W, 5);
  g.fillStyle = '#ff9be9'; g.fillRect(0, hy - 1, W, 2);
  const hz = g.createLinearGradient(0, hy - 30, 0, hy + 40);
  hz.addColorStop(0, 'rgba(255,79,216,0)'); hz.addColorStop(0.45, 'rgba(255,79,216,.28)'); hz.addColorStop(1, 'rgba(255,79,216,0)');
  g.fillStyle = hz; g.fillRect(0, hy - 30, W, 70);
  }
  bgImg = c;
  // 가장자리 어둡게(맨 위에 덮는 판)
  const v = mk(W, H);
  const vg = v.g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75);
  const vc = ART.bg ? '24,14,18' : '5,0,20'; // 골목 사진이면 가장자리도 따뜻한 먹색으로(남색이 겉돌지 않게)
  vg.addColorStop(0, `rgba(${vc},0)`); vg.addColorStop(1, `rgba(${vc},.6)`);
  v.g.fillStyle = vg; v.g.fillRect(0, 0, W, H);
  vigImg = v.c;
  stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({ x: Math.random() * W, y: Math.random() * hy, s: Math.random() < 0.15 ? 2 : 1, l: i % 2, tw: Math.random() * TAU });
  }
}

// 벽 한 줄을 통째로 미리 그린다: 유리 막대 + 안쪽 그라데이션 + 네온 테두리(그림자 흐림은 여기서 한 번만).
function bakeRow(r) {
  const pad = 18; const col = r.hue;
  const { c, g } = mk(W + pad * 2, r.h + pad * 2);
  g.translate(pad, pad);
  for (const [a, b] of r.segs) {
    const x0 = Math.max(a, -8); const x1 = Math.min(b, W + 8); const w = x1 - x0;
    if (w <= 0) continue;
    // 끝은 완전히 둥글게(막대 높이의 절반). 빛 번짐은 흐림 없이 넓은 선 세 겹으로(게임 중 shadowBlur 금지)
    const rad = r.h / 2;
    // 바닥에 떨어진 그림자(빛은 위쪽 등불 하나): 아래로 조금 비켜 두 겹, 미리 그림이라 게임 중 흐림 없음(2026-12-08)
    for (const [dy, grow, a] of [[7, 3, 0.16], [5, 0, 0.26]]) { g.fillStyle = `rgba(16,8,12,${a})`; rr(g, x0 + 2 - grow, dy - grow * 0.5, w - 4 + grow * 2, r.h + grow, rad + grow); g.fill(); }
    // 놀이 판단 요소라 단순하게(2026-12-06): 바깥 네온 번짐 두 겹 + 면 2단(본색 한 단, 아래 그늘 한 단) + 윗모서리 빛 한 줄 + 색 테두리.
    // 사선 빛줄 무늬·4색 유리 그라데이션은 뺐다(속 질감이라 틈 가늠에 방해)
    for (const [grow, a] of [[8, 0.08], [4, 0.16]]) { g.fillStyle = rgba(col, a); rr(g, x0 - grow, -grow, w + grow * 2, r.h + grow * 2, rad + grow); g.fill(); }
    g.fillStyle = col; rr(g, x0, 0, w, r.h, rad); g.fill(); // 테두리 몫(바깥 1.5px)
    g.save(); rr(g, x0 + 1.5, 1.5, w - 3, r.h - 3, rad - 1); g.clip();
    // 속 바탕은 골목 먹색(옛 남보라 #2c0f5c 는 사진 위에서 겉돌았다, 2026-12-08)
    g.fillStyle = ART.bg ? '#2a1d22' : '#2c0f5c'; g.fillRect(x0, 0, w, r.h); g.fillStyle = rgba(col, 0.42); g.fillRect(x0, 0, w, r.h); // 본색 단
    g.fillStyle = ART.bg ? 'rgba(20,10,14,.45)' : 'rgba(8,2,26,.45)'; g.fillRect(x0, r.h * 0.6, w, r.h); // 아래 그늘 단
    g.fillStyle = 'rgba(255,255,255,.55)'; rr(g, x0 + rad, 3, Math.max(0, w - rad * 2), 1.5, 0.75); g.fill(); // 윗모서리 빛 한 줄
    g.restore();
    g.strokeStyle = col; g.lineWidth = 1.6; rr(g, x0 + 0.8, 0.8, w - 1.6, r.h - 1.6, rad); g.stroke();
    // 스치는 끝면은 더 밝게: 둥근 끝을 따라 흰 호
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.6; g.lineCap = 'round';
    if (a > -8) { g.beginPath(); g.arc(x0 + rad, rad, rad - 2.2, Math.PI * 0.62, Math.PI * 1.38); g.stroke(); }
    if (b < W + 8) { g.beginPath(); g.arc(x1 - rad, rad, rad - 2.2, -Math.PI * 0.38, Math.PI * 0.38); g.stroke(); }
  }
  r.img = c; r.pad = pad;
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas)); trailGr = null;
  oy = H - Math.max(70, H * 0.13);
  if (ox !== undefined) ox = Math.max(R, Math.min(W - R, ox));
  if (W > 0 && H > 0) { bakeBg(); if (rows) rows.forEach(bakeRow); }
}

function reset() {
  ox = W / 2; rows = []; parts = []; floats = []; hist = []; score = 0; mult = 1; calm = 0; alive = true;
  t = 0; speed = 170; nextGap = 60; rowCount = 0; flash = 0; drag = null;
  streaks = []; shards = []; kick = 0; shake = 0; slow = 0; hpulse = 0; tier = 0; vx = 0; prevOx = ox; arc = null;
  ringK = 0; dflash = 0; gflash = 0; drops = []; launch = 1;
  dist = 0; shield = false; itemNext = 1100; zoneShow = 0; zoneNo = 1; shieldPop = 0; prevGx = W / 2; feverOn = false; ui.fever(false);
  passed = 0; zoneK = 0; multK = 0; overIn = 0; demoRows = []; flares = []; oy = H - Math.max(70, H * 0.13);
  // 모드: 오늘의 길은 날짜로 정한 같은 벽, 질주는 구간 5·빠른 속도에서 시작
  seedS = 0; const ds = kst(); for (let i = 0; i < ds.length; i += 1) seedS = (Math.imul(seedS, 31) + ds.charCodeAt(i)) >>> 0;
  if (mode === 2) { t = 28; rowCount = 48; zoneNo = 5; passed = 48; }
  sparkT = 0; slowT = 0; slowK = 0; moodT = { happy: 0, oops: 0, record: 0 }; recShown = false; gotKinds = new Set(); itemCycle = 0; toastQ = [];
  try { bestRun = Number(JSON.parse(localStorage.getItem('mg.best.graze'))) || 0; } catch { bestRun = 0; }
}

// 미끄럼 벽은 r.off 만큼 옆으로 옮겨진 자리로 판단한다
const segsOf = (r) => (r.off ? r.segs.map(([a, b]) => [a + r.off, b + r.off]) : r.segs);

// 줄 하나: 화면 폭을 막고 틈을 남긴다. 4줄마다 한 번은 구슬이 있는 곳을 막아서, 가만히 있으면 반드시 맞는다.
// 무늬 6가지(2026-12-08, 옛 3가지의 두 배): 틈 벽 · 틈+기둥 · 떠 있는 블록 · 쌍틈 · 미끄럼 벽 · 격자. 구간 8개가 돌아가며 무늬 비중이 바뀐다.
function spawnRow() {
  rowCount += 1;
  const h = 18 + rnd() * 10;
  const gapW = Math.max(R * 2 + 26, 104 - t * 0.9) + rnd() * 20;
  const forced = rowCount >= 6 && rowCount % 4 === 2; // 6, 10, 14번째 줄
  const zone = Math.floor((rowCount - 1) / 12) % 8; // 12줄마다 무늬가 바뀐다
  let segs; let gapGx = null; let pillar = false; let slide = null; let itemX = null;
  const late = rowCount > 3 && !forced;
  const roll = rnd();
  const kind = !late ? 'gap'
    : zone === 1 ? (roll < 0.5 ? 'float' : 'gap')
    : zone === 4 ? (roll < 0.55 ? 'twin' : 'gap')
    : zone === 5 ? (roll < 0.5 ? 'slide' : 'gap')
    : zone === 6 ? (roll < 0.45 ? 'lattice' : 'gap')
    : zone === 7 ? ['gap', 'float', 'twin', 'slide', 'lattice', 'gap'][Math.floor(roll * 6)]
    : (roll < 0.28 ? 'float' : 'gap');
  if (kind === 'float') {
    // 떠 있는 블록 한두 개: 옆을 스치기 좋다
    segs = []; const n = 1 + Math.floor(rnd() * 2);
    for (let i = 0; i < n; i += 1) {
      const bw = 50 + rnd() * 70; const x = rnd() * (W - bw);
      if (!segs.some(([a, b]) => x < b + 40 && x + bw > a - 40)) segs.push([x, x + bw]);
    }
  } else if (kind === 'twin') {
    // 쌍틈: 좁은 틈 둘, 가운데 블록 하나(어느 틈으로 갈지 고른다)
    const gw = Math.max(R * 2 + 22, gapW * 0.74); const mid = 40 + rnd() * 60;
    const x1 = R + 4 + rnd() * Math.max(1, W - (gw * 2 + mid) - 2 * R - 8);
    segs = [[-20, x1], [x1 + gw, x1 + gw + mid], [x1 + gw * 2 + mid, W + 20]]; itemX = x1 + gw / 2;
  } else if (kind === 'slide') {
    // 미끄럼 벽: 블록 하나가 좌우로 오간다(옮기는 폭과 빠르기는 정해진 범위)
    const bw = 70 + rnd() * 40; const cx = W / 2 + (rnd() - 0.5) * W * 0.1;
    segs = [[cx - bw / 2, cx + bw / 2]];
    slide = { amp: Math.max(20, W / 2 - bw / 2 - 10) * (0.6 + rnd() * 0.3), sp: 1.1 + rnd() * 0.9, ph: rnd() * TAU };
  } else if (kind === 'lattice') {
    // 격자: 짧은 블록 셋이 틈 넷을 만든다
    const bw = W * 0.15; const gp = (W - bw * 3) / 4; const sh = (rnd() - 0.5) * 16;
    segs = [0, 1, 2].map((i) => { const x = gp * (i + 1) + bw * i + sh; return [x, x + bw]; });
  } else {
    const pick = () => R + 4 + rnd() * Math.max(1, W - gapW - 2 * R - 8);
    let gx = pick();
    // 구간 4: 틈이 좌우로 번갈아 옮겨 간다(옮기는 폭은 정해져 있음)
    if (zone === 3 && late) gx = Math.max(R + 4, Math.min(W - gapW - R - 4, prevGx + (rowCount % 2 ? 1 : -1) * W * 0.26));
    prevGx = gx; gapGx = gx;
    if (forced) for (let i = 0; i < 20 && ox > gx - R && ox < gx + gapW + R; i += 1) gx = pick();
    gapGx = gx;
    segs = [[-20, gx], [gx + gapW, W + 20]];
    if ((t > 25 || zone === 2) && late && rnd() < (zone === 2 ? 0.55 : 0.35) && gapW > R * 4 + 40) {
      pillar = true;
      // 틈 가운데 기둥: 틈이 둘로 갈린다
      const pw = 16; const px = gx + gapW / 2 - pw / 2;
      segs.splice(1, 0, [px, px + pw]);
    }
    itemX = gapGx + gapW * (pillar ? 0.2 : 0.5);
  }
  const pal = ZPAL[zone];
  const r = { y: -h, h, segs, clear: Infinity, done: false, hue: rowCount % 3 === 0 ? pal[1] : pal[0], seed: rowCount, zap: 0, slide, off: 0, zs: rowCount > 1 && (rowCount - 1) % 12 === 0 ? Math.floor((rowCount - 1) / 12) + 1 : 0 };
  if (slide) r.off = Math.sin(t * slide.sp + slide.ph) * slide.amp;
  // 아이템 3가지(방패·불꽃·모래시계): 정해진 거리마다 틈 안에 하나. 방패를 들고 있으면 불꽃·모래시계만
  if (dist >= itemNext && itemX !== null) {
    const order = ['shield', 'spark', 'slow'];
    let k = order[itemCycle % 3]; itemCycle += 1;
    if (k === 'shield' && shield) k = itemCycle % 2 ? 'spark' : 'slow';
    r.item = { x: itemX, got: false, k }; itemNext = dist + 1100;
  }
  bakeRow(r);
  rows.push(r);
}

function clearance(r) {
  let m = Infinity;
  for (const [a, b] of segsOf(r)) m = Math.min(m, Math.max(a - (ox + R), (ox - R) - b));
  return m;
}

function nearestEdge(r) {
  const sg = segsOf(r); let best = sg[0][0];
  for (const [a, b] of sg) for (const e of [a, b]) if (Math.abs(e - ox) < Math.abs(best - ox)) best = e;
  return best;
}

function hit(r) {
  for (const [a, b] of segsOf(r)) {
    const nx = Math.max(a, Math.min(ox, b)); const ny = Math.max(r.y, Math.min(oy, r.y + r.h));
    if ((nx - ox) ** 2 + (ny - oy) ** 2 < R * R) return true;
  }
  return false;
}

function burst(x, y, n, col, sp = 160, kind = 0) {
  if (RM) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * TAU; const v = sp * (0.3 + Math.random());
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + speed * 0.3, life: 0.4 + Math.random() * 0.4, col, kind });
  }
  if (parts.length > PMAX) parts.splice(0, parts.length - PMAX);
}

// 빛 그림 효과: 별빛(스침 성공·방패), 반짝 가루(배수 크게·방패), 광선(속도 단계·구간 바뀜). 그림이 있을 때만, 한 번에 8개 안. 점수와 무관한 겉 효과
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: RM ? 0.3 : kind === 'rays' ? 0.8 : 0.55, s: size, kind });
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

let last = 0;
function frame(ts) {
  const rdt = Math.min((ts - last) / 1000, 0.05) || 0; last = ts;
  if (ctx && W > 0) {
    if (rows && alive) step(rdt);
    else if (rows) {
      let d = rdt;
      if (slow > 0) { slow -= rdt; d = rdt * 0.22; } // 부딪힌 직후 0.3초 느린 화면
      for (const r of rows) r.y += speed * d * 0.25;
      stepFx(d, rdt);
      if (overIn > 0) { overIn -= rdt; if (overIn <= 0) { overLine(); ui.over(score); } }
    } else { demoStep(rdt); stepFx(rdt, rdt); }
    draw(ts, rdt);
  }
  requestAnimationFrame(frame);
}

function step(dt) {
  t += dt;
  // 모래시계: 3초 동안 60% 빠르기(부드럽게 들어가고 나온다)
  slowT = Math.max(0, slowT - dt); sparkT = Math.max(0, sparkT - dt);
  slowK += ((slowT > 0 ? 1 : 0) - slowK) * ease(6, dt);
  speed = Math.min(170 + t * 7, 560) * (1 - slowK * 0.4);
  for (const k of Object.keys(moodT)) moodT[k] = Math.max(0, moodT[k] - dt);
  if (keys.l) ox -= 420 * dt;
  if (keys.r) ox += 420 * dt;
  ox = Math.max(R, Math.min(W - R, ox));
  const dy = speed * dt;
  dist += dy;
  nextGap -= dy;
  if (nextGap <= 0) { spawnRow(); nextGap = Math.max(130, 250 - t * 1.6) + rnd() * 70; }
  calm += dt;
  if (calm > 3.5 && mult > 1) { // 안전하게만 가면 배수가 줄어든다
    mult -= 1; calm = 2.2; moodT.oops = 0.5;
    // 잃은 칸 하나가 고리에서 떨어져 나간다(보기 전용)
    const a0 = -Math.PI / 2; const i = mult - 1;
    drops.push({ s: a0 + (i / 7) * TAU + 0.06, e: a0 + ((i + 1) / 7) * TAU - 0.06, t: 0 });
  }

  arc = null;
  for (const r of rows) {
    r.y += dy;
    if (r.slide) r.off = Math.sin(t * r.slide.sp + r.slide.ph) * r.slide.amp;
    if (r.done) continue;
    if (r.y < oy + R && r.y + r.h > oy - R) {
      if (r.item && !r.item.got && Math.abs(ox - r.item.x) < R + 16) {
        const k = r.item.k; r.item.got = true; gotKinds.add(k); moodT.happy = 0.8;
        if (k === 'shield') { shield = true; shieldPop = 1; } else if (k === 'spark') sparkT = 6; else slowT = 3;
        const col = ITEM_COL[k];
        burst(r.item.x, oy, 12, col, 200, 1); sound.beep(k === 'slow' ? 520 : 880, 0.08, 'triangle', 0.1); ui.feel('good', { sound: false, flash: 'accent' });
        floats.push({ x: ox, y: oy - 40, txt: ui.t(k), life: 1, big: false, col });
        addFlare(r.item.x, oy, 70, 'spark'); addFlare(r.item.x, oy, 60, 'glitter');
        if (gotKinds.size >= 3) unlock('items');
      }
      if (hit(r)) {
        if (shield) {
          shield = false; r.done = true; shieldPop = 1; gflash = 1; slow = 0.12;
          burst(ox, oy, 24, GOLD, 280); burst(ox, oy, 10, '#ffffff', 200, 1);
          sound.beep(300, 0.12, 'square', 0.1); ui.feel('big', { sound: false });
          moodT.oops = 1; floats.push({ x: ox, y: oy - 44, txt: ui.t('saved'), life: 0.9, big: false, col: GOLD }); unlock('save');
          continue;
        }
        die(); return;
      }
      const c = clearance(r);
      if (c < r.clear) r.clear = c;
      if (c < GRAZE) {
        const ex = nearestEdge(r);
        arc = { x: ex, y: Math.max(r.y + 2, Math.min(oy, r.y + r.h - 2)), col: r.hue };
        r.zap = 1;
        if (Math.random() < 0.7) burst(ex, oy, 1, GOLD, 120, 1);
      }
    }
    if (r.y > oy + R) {
      r.done = true; passed = Math.max(passed, r.seed);
      if (r.clear < GRAZE) {
        const pts = 3 * mult * (sparkT > 0 ? 2 : 1);
        score += pts; calm = 0; moodT.happy = 0.6; unlock('skim');
        floats.push({ x: ox, y: oy - 40, txt: `+${pts}`, life: 0.9, big: true });
        burst(ox, oy, 14, r.hue, 200);
        burst(ox, oy, 6, GOLD, 260, 1);
        mult = Math.min(8, mult + 1); flash = 1; gflash = 1; if (mult >= 8) unlock('x8');
        addFlare(ox, oy, 54 + mult * 4, 'spark'); if (mult >= 4) addFlare(ox, oy - 10, 80, 'glitter');
        ui.event('perfect', 1); ui.event('combo', mult);
        sound.beep(660 + mult * 90, 0.07, 'triangle', 0.12); buzz(10);
      } else {
        score += 1;
        floats.push({ x: ox, y: oy - 30, txt: '+1', life: 0.6, big: false });
        sound.beep(420, 0.03, 'sine', 0.05);
      }
      ui.setScore(score);
      if (score >= 100) unlock('100'); if (score >= 300) unlock('300');
      if (!recShown && bestRun > 0 && score > bestRun) { recShown = true; moodT.record = 1.8; floats.push({ x: W / 2, y: oy - 90, txt: ui.t('newBest'), life: 1.4, big: false, col: GOLD }); sound.beep(990, 0.12, 'triangle', 0.1); }
    }
  }
  for (const r of rows) if (r.zs && r.y > H * 0.22 && !r.zsDone) { r.zsDone = true; zoneNo = r.zs; reachZone(zoneNo); zoneShow = 1.6; hpulse = 1; addFlare(W / 2, hy, W * 0.9, 'rays'); ui.feel('combo', { n: 3, flash: false }); }
  const wantFever = mult >= 4;
  if (wantFever !== feverOn) { feverOn = wantFever; ui.fever(wantFever); }
  rows = rows.filter((r) => r.y < H + 40);
  // 속도 단계가 오르면 지평선이 번쩍이고 화면이 살짝 당겨진다
  const nt = Math.floor((speed - 170) / 70);
  if (nt > tier) { tier = nt; hpulse = 1; kick = 1; addFlare(W / 2, hy, W * 0.7, 'rays'); sound.beep(220 + tier * 40, 0.12, 'sine', 0.05); }
  // 꼬리: 지난 자리를 아래로 흘려보낸다
  // (밧줄처럼 앞 마디를 늦게 따라가서 부드럽게 휜다)
  const gap = 6 + speed * 0.012;
  if (!hist.length) for (let i = 0; i < 16; i += 1) hist.push({ x: ox, y: oy + i * gap });
  hist[0].x = ox; hist[0].y = oy;
  for (let i = 1; i < hist.length; i += 1) { const p = hist[i]; p.x += (hist[i - 1].x - p.x) * ease(32, dt); p.y = oy + i * gap; }
  const v = dt > 0 ? (ox - prevOx) / dt : 0; prevOx = ox;
  vx += (v - vx) * ease(14, dt);
  // 속도선
  const sk = (speed - 230) / 330;
  if (sk > 0 && !RM && Math.random() < sk * 1.4) {
    streaks.push({ x: Math.random() * W, y: -40, len: 30 + Math.random() * 70 * sk, a: 0.15 + Math.random() * 0.35 * sk });
    if (streaks.length > 40) streaks.shift();
  }
  for (const s of streaks) s.y += speed * 2.6 * dt;
  streaks = streaks.filter((s) => s.y - s.len < H);
  stepFx(dt, dt);
}

function stepFx(dt, rdt) {
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96 ** (dt * 60); p.life -= dt; }
  parts = parts.filter((p) => p.life > 0);
  for (const s of shards) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; s.rot += s.vr * dt; s.life -= dt * 0.9;
  }
  shards = shards.filter((s) => s.life > 0);
  for (const f of floats) { f.y -= 50 * dt; f.life -= dt; }
  floats = floats.filter((f) => f.life > 0);
  if (rows) for (const r of rows) r.zap = Math.max(0, r.zap - rdt * 4);
  flash = Math.max(0, flash - dt * 3);
  gflash = Math.max(0, gflash - rdt * 4);
  dflash = Math.max(0, dflash - rdt * 2.2);
  kick = Math.max(0, kick - rdt * 1.6);
  hpulse = Math.max(0, hpulse - rdt * 1.2);
  zoneShow = Math.max(0, zoneShow - rdt); shieldPop = Math.max(0, shieldPop - rdt * 2.5);
  shake = Math.max(0, shake - rdt * 2.5);
  flares.forEach((f) => { f.t += rdt / f.dur; }); flares = flares.filter((f) => f.t < 1);
  for (const d of drops) d.t += rdt;
  drops = drops.filter((d) => d.t < 0.55);
  launch = Math.max(0, launch - rdt * 1.6);
  tapK = Math.max(0, tapK - rdt * 2.4);
  const target = mult > 1 ? 1 : 0;
  ringK += (target - ringK) * ease(10, rdt);
}

const ITEM_COL = { shield: GOLD, spark: PINK, slow: CYAN };
function reachZone(n) {
  if (n >= 3) unlock('z3'); if (n >= 6) unlock('z6'); if (n >= 8) unlock('z8');
  if (n > zmax) {
    TRAILS.forEach(([, , need], i) => { if (i > 0 && n >= need && zmax < need) toast('trailNew', { name: `tr${i}` }); });
    zmax = n; sv('zmax', zmax);
  }
}

function die() {
  if (mode === 1) { const d = ld('daily', null); if (!d || d.d !== kst() || score > d.s) sv('daily', { d: kst(), s: score }); if (score > 0) unlock('daily'); }
  reachZone(zoneNo);
  alive = false; drag = null; arc = null; ui.fever(false); feverOn = false;
  ui.feel('fail', { sound: false, flash: false, vibrate: false });
  ui.flash('rgba(255,120,170,.5)', 220); // 화면 번쩍임은 껍데기 규칙(1초 3번)으로
  burst(ox, oy, 34, PINK, 260); burst(ox, oy, 18, '#ffffff', 180); burst(ox, oy, 10, CYAN, 320);
  const n = RM ? 6 : 14;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * TAU + Math.random() * 0.4; const v = 120 + Math.random() * 220;
    shards.push({
      x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 14,
      s: 4 + Math.random() * 7, life: 1, col: i % 3 === 0 ? PINK : (i % 3 === 1 ? CYAN : '#ffffff'),
    });
  }
  slow = 0.3; shake = RM ? 0.3 : 1; dflash = 0; hist = [];
  sound.beep(150, 0.35, 'sawtooth', 0.12); buzz(90);
  overIn = 0.7;
}

// ---------- 그리기 ----------
function drawFloor(scrollV, rdt) {
  // 두 칸 주기로 흘려 굵은 줄·가는 줄이 번갈아 보이게(줄 굵기 두 단계)
  phase = (phase + (scrollV * rdt) / 230) % 2;
  const fh = H - hy; const vxp = W / 2;
  const fa = ART.bg ? 0.4 : 1; // 실사 사진 위에서는 흐르는 줄을 옅게(빠르기 느낌만 남김)
  // 골목 사진 위에서는 분홍 네온 격자 대신 젖은 돌바닥 이음매에 비친 등불빛(따뜻한 색)으로(2026-12-08)
  const fc = ART.bg ? LAMP : PINK;
  ctx.save();
  // 가로줄: 멀수록 촘촘(원근). 짝수 줄은 굵게(2px), 홀수 줄은 가늘게(1px)
  const N = 11;
  for (let i = -2; i < N; i += 1) {
    const u = (i + phase) / N; if (u < 0 || u > 1) continue;
    const y = hy + fh * u * u * u; const major = (i & 1) === 0;
    ctx.lineWidth = major ? 1 + u : 1;
    ctx.strokeStyle = rgba(fc, fa * (major ? 0.07 + u * 0.34 : 0.03 + u * 0.16));
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // 세로줄: 한 점으로 모인다. 다섯 줄마다 굵게
  const st = W / 7;
  for (const major of [false, true]) {
    ctx.lineWidth = major ? 2 : 1; ctx.strokeStyle = rgba(fc, fa * (ART.bg ? (major ? 0.12 : 0.06) : (major ? 0.22 : 0.12)));
    ctx.beginPath();
    for (let i = -10; i <= 10; i += 1) {
      if ((i % 5 === 0) !== major) continue;
      ctx.moveTo(vxp + i * st * 0.12, hy); ctx.lineTo(vxp + i * st * 1.6, H);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawStars(ts, scrollV, rdt) {
  if (ART.bg) return; // 실사 골목 사진에는 별을 띄우지 않는다
  ctx.globalCompositeOperation = 'lighter';
  for (const s of stars) {
    s.y += scrollV * rdt * (s.l ? 0.035 : 0.015);
    if (s.y > hy) { s.y = 0; s.x = Math.random() * W; }
    const a = (0.35 + 0.35 * Math.sin(ts / 600 + s.tw)) * Math.min(1, (hy - s.y) / (hy * 0.4));
    ctx.fillStyle = s.l ? `rgba(200,240,255,${a})` : `rgba(255,190,240,${a * 0.8})`;
    ctx.fillRect(s.x, s.y, s.s, s.s);
  }
  ctx.globalCompositeOperation = 'source-over';
}

function drawArc() {
  if (!arc) return;
  const dx = arc.x - ox; const sx = ox + Math.sign(dx || 1) * R; const sy = oy;
  const ex = arc.x; const ey = arc.y;
  const n = 6; const pts = [[sx, sy]];
  for (let i = 1; i < n; i += 1) {
    const k = i / n; pts.push([sx + (ex - sx) * k + (Math.random() - 0.5) * 3, sy + (ey - sy) * k + (Math.random() - 0.5) * 9]);
  }
  pts.push([ex, ey]);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineJoin = 'round';
  [[6, rgba(arc.col, 0.35)], [2.5, rgba(GOLD, 0.8)], [1, '#ffffff']].forEach(([lw, col]) => {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  });
  spr(SPR.glowG, ex, ey, 34 + Math.random() * 10);
  spr(SPR.glowW, ex, ey, 12);
  ctx.globalCompositeOperation = 'source-over';
}

// 혜성 아래 바닥에 번진 빛: 움직이는 쪽으로 살짝 끌리고, 스치면 밝아진다
function drawPool(ts) {
  if (!alive) return;
  const w = R * (8 + flash * 2 + Math.sin(ts / 260) * 0.3); const h = R * 1.7;
  const lean = Math.max(-1, Math.min(1, vx / 600)) * R * 0.8;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9;
  ctx.drawImage(SPR.pool, ox - w / 2 - lean, oy + R * 1.35 - h / 2, w, h);
  if (launch > 0) { // 출발: 바닥에 두 겹 고리가 퍼진다
    for (let i = 0; i < 2; i += 1) {
      const k = Math.min(1, (1 - launch) * 1.25 + i * -0.25); if (k <= 0) continue;
      ctx.globalAlpha = (1 - k) * 0.7; ctx.strokeStyle = i ? PINK : CYAN; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(ox, oy + R * 1.35, R * (1.5 + k * 7), R * (0.35 + k * 1.6), 0, 0, TAU); ctx.stroke();
    }
  }
  if (tapK > 0) { // 누름 반응: 등불빛 물결 한 겹(줄인 움직임이면 퍼지지 않고 옅어지기만)
    const k = 1 - tapK; const sp = RM ? 0 : k * 3.2;
    ctx.globalAlpha = tapK * 0.55; ctx.strokeStyle = LAMP; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(ox, oy + R * 1.35, R * (1.3 + sp), R * (0.32 + sp * 0.24), 0, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

function drawTrail() {
  if (!alive || hist.length < 3) return;
  const n = hist.length;
  const L = []; const Rt = [];
  for (let i = 0; i < n; i += 1) {
    const p = hist[i]; const q = hist[Math.min(n - 1, i + 1)]; const o = hist[Math.max(0, i - 1)];
    let tx = q.x - o.x; let ty = q.y - o.y; const len = Math.hypot(tx, ty) || 1; tx /= len; ty /= len;
    const w = R * 0.95 * (1 - i / n) ** 0.8;
    L.push([p.x - ty * w, p.y + tx * w]); Rt.push([p.x + ty * w, p.y - tx * w]);
  }
  // 꼬리 색 흐름: 그라데이션은 한 번만 만들어 두고(0→1 세로) 꼬리 길이만큼 늘려 쓴다(매 프레임 새로 만들지 않음, 2026-12-08)
  const tl = Math.max(1, hist[n - 1].y - oy + 1);
  if (!trailGr) { // 고른 꼬리 색(4벌)
    const [c0, c1] = TRAILS[trailI];
    trailGr = ctx.createLinearGradient(0, 0, 0, 1);
    trailGr.addColorStop(0, rgba(c0, 0.85)); trailGr.addColorStop(0.45, rgba(c1, 0.5)); trailGr.addColorStop(1, rgba(c1, 0));
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.save(); ctx.translate(0, oy); ctx.scale(1, tl);
  ctx.fillStyle = trailGr; ctx.beginPath();
  L.forEach(([x, y], i) => (i ? ctx.lineTo(x, (y - oy) / tl) : ctx.moveTo(x, (y - oy) / tl)));
  for (let i = n - 1; i >= 0; i -= 1) ctx.lineTo(Rt[i][0], (Rt[i][1] - oy) / tl);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // 꼬리를 따라 옅어지는 빛 알갱이
  for (let i = 1; i < n; i += 2) {
    const k = 1 - i / n; ctx.globalAlpha = 0.55 * k;
    spr(trailSpr(i < n / 2 ? 0 : 1), hist[i].x, hist[i].y, R * (1.5 + 2.5 * k));
  }
  ctx.globalAlpha = 1;
  // 가운데 밝은 심
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < Math.min(n, 6); i += 1) (i ? ctx.lineTo(hist[i].x, hist[i].y) : ctx.moveTo(hist[i].x, hist[i].y));
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}

function drawComet(ts) {
  if (!alive) return;
  ctx.globalCompositeOperation = 'lighter';
  if (gflash > 0) { // 색 갈라짐 번쩍
    ctx.globalAlpha = gflash; spr(SPR.glowR, ox - 5 * gflash, oy, R * 5); spr(SPR.glowB, ox + 5 * gflash, oy, R * 5); ctx.globalAlpha = 1;
  }
  spr(trailSpr(mult > 1 ? 1 : 0), ox, oy, R * (6 + flash * 3 + Math.sin(ts / 140) * 0.4));
  ctx.globalCompositeOperation = 'source-over';
  // 「쌩이」 머리(구슬 자리, 판정 원 R 과 같은 크기). 움직이는 쪽으로 살짝 기울고 그쪽을 본다
  ctx.save(); ctx.translate(ox, oy); ctx.rotate(Math.max(-0.35, Math.min(0.35, vx / 1400)));
  drawWhiz(ctx, (R * 1.08) / 0.36, playMood(), ts / 1000, { head: true, look: Math.max(-1, Math.min(1, vx / 300)) });
  ctx.restore();
}
function playMood() {
  if (!rows) return 'idle';
  if (moodT.record > 0) return 'record';
  if (moodT.oops > 0) return 'oops';
  if (moodT.happy > 0) return 'happy';
  return mult >= 4 ? 'focus' : 'idle';
}

function drawRing(ts) {
  if (!alive) return;
  const rad = R + 9 + flash * 4;
  ctx.lineCap = 'round';
  if (shield || shieldPop > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba(GOLD, shield ? 0.55 + Math.sin(ts / 120) * 0.15 : shieldPop * 0.6); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ox, oy, rad + 11 + (shield ? 0 : (1 - shieldPop) * 18), 0, TAU); ctx.stroke();
    ctx.fillStyle = rgba(GOLD, 0.1); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  // 배수 칸: 7칸 중 (mult-1)칸 채움
  const segs = 7; const gap = 0.12; const a0 = -Math.PI / 2;
  for (let i = 0; i < segs; i += 1) {
    const s = a0 + (i / segs) * TAU + gap / 2; const e = a0 + ((i + 1) / segs) * TAU - gap / 2;
    const on = i < mult - 1;
    ctx.strokeStyle = on ? (i === mult - 2 && flash > 0 ? '#ffffff' : PINK) : 'rgba(255,255,255,.12)';
    ctx.lineWidth = on ? 3 : 2;
    ctx.beginPath(); ctx.arc(ox, oy, rad, s, e); ctx.stroke();
  }
  // 떨어져 나가는 칸 조각: 바깥으로 밀려나며 옅어진다
  for (const d of drops) {
    const k = d.t / 0.55; const rr2 = rad + 4 + k * 16;
    ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = k < 0.2 ? '#ffffff' : PINK; ctx.lineWidth = 3 * (1 - k * 0.5);
    ctx.beginPath(); ctx.arc(ox, oy + k * k * 14, rr2, d.s + k * 0.2, d.e + k * 0.2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // 배수가 줄어들기까지 남은 시간: 바깥 얇은 고리
  if (ringK > 0.02 && mult > 1) {
    const k = Math.max(0, 1 - calm / 3.5);
    ctx.globalAlpha = ringK * (k < 0.3 ? 0.5 + 0.5 * Math.sin(ts / 60) : 1);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(ox, oy, rad + 5, a0, a0 + TAU * k); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// 아이템 3가지 모양: 방패(육각형, 금빛) · 불꽃(네 갈래 별, 산호) · 모래시계(옥빛)
function drawItem(it, iy, ts) {
  const ix = it.x; const bob = Math.sin(ts / 220) * 2; const y = iy + bob; const col = ITEM_COL[it.k];
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; spr(it.k === 'shield' ? SPR.glowG : it.k === 'spark' ? SPR.glowP : SPR.glowC, ix, y, 46); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = col; ctx.fillStyle = rgba(col, 0.25); ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath();
  if (it.k === 'shield') {
    for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU - Math.PI / 2; const px = ix + Math.cos(a) * 11; const py = y + Math.sin(a) * 11; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (it.k === 'spark') {
    const r = 12 + Math.sin(ts / 120); ctx.moveTo(ix, y - r); ctx.quadraticCurveTo(ix + 2, y - 2, ix + r, y); ctx.quadraticCurveTo(ix + 2, y + 2, ix, y + r); ctx.quadraticCurveTo(ix - 2, y + 2, ix - r, y); ctx.quadraticCurveTo(ix - 2, y - 2, ix, y - r);
    ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix, y, 2.5, 0, TAU); ctx.fill();
  } else {
    ctx.moveTo(ix - 8, y - 11); ctx.lineTo(ix + 8, y - 11); ctx.lineTo(ix, y); ctx.lineTo(ix + 8, y + 11); ctx.lineTo(ix - 8, y + 11); ctx.lineTo(ix, y); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ix - 5, y + 9); ctx.lineTo(ix + 5, y + 9); ctx.lineTo(ix, y + 3); ctx.closePath(); ctx.fill();
  }
}
// 불꽃·모래시계 남은 시간: 구슬 둘레 바깥 호
function drawBuffs(ts) {
  if (!alive || !rows) return;
  const rad = R + 22; const a0 = -Math.PI / 2;
  [[sparkT, 6, PINK, 0], [slowT, 3, CYAN, 5]].forEach(([v, full, col, gap]) => {
    if (v <= 0) return;
    ctx.globalAlpha = v < 1 ? 0.5 + 0.5 * Math.sin(ts / 60) : 0.95; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(ox, oy, rad + gap, a0, a0 + TAU * (v / full)); ctx.stroke();
  });
  ctx.globalAlpha = 1;
}
// 업적·꼬리 열림 알림: 화면 위쪽 가운데 알약(먹색 바탕 + 흰 글자, 대비 12:1 이상)
function drawToasts(rdt) {
  if (!toastQ.length) return;
  const p = toastQ[0]; p.t += rdt;
  if (p.t > 2.2) { toastQ.shift(); return; }
  const vars = { ...p.vars }; if (vars.name) vars.name = ui.t(vars.name);
  const txt = ui.t(p.key, vars);
  const a = Math.min(1, p.t * 5, (2.2 - p.t) * 4); const pop = 1 + Math.max(0, 0.15 - p.t) * 1.5;
  ctx.font = font(800, 15); const tw = ctx.measureText(txt).width; const pw = Math.min(W - 24, tw + 40); const ph = 34;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * 0.2); ctx.scale(pop, pop);
  ctx.fillStyle = `rgba(${INK_RGB},.92)`; rr(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.strokeStyle = PINK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = GOLD; star4(ctx, -pw / 2 + 18, 0, 7);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 8, 1, pw - 44);
  ctx.restore();
}

function drawShards() {
  for (const s of shards) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
    ctx.globalAlpha = Math.min(1, s.life * 1.5);
    ctx.fillStyle = s.col;
    ctx.beginPath(); ctx.moveTo(0, -s.s); ctx.lineTo(s.s * 0.7, s.s * 0.6); ctx.lineTo(-s.s * 0.6, s.s * 0.4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function draw(ts, rdt) {
  const scrollV = rows ? (alive ? speed : speed * 0.15) : 150;
  const list = rows || (demoRows.length ? demoRows : null);
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * 12 * shake, (Math.random() - 0.5) * 12 * shake);
  if (bgImg) ctx.drawImage(bgImg, -6, -6, W + 12, H + 12);
  drawStars(ts, scrollV, rdt);
  drawFloor(scrollV, rdt);
  if (hpulse > 0 && !ART.bg) { // 골목 사진에는 지평선이 없어 가로 빛줄이 허공에 뜬다: 사진일 때는 구간 원·글자로만 알린다
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = hpulse; ctx.drawImage(SPR.glowP, -W * 0.2, hy - 50, W * 1.4, 100); ctx.fillStyle = '#fff'; ctx.fillRect(0, hy - 1, W, 2 * hpulse);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  if (list) {
    ctx.strokeStyle = 'rgba(200,240,255,1)'; ctx.lineWidth = 1.2;
    ctx.globalCompositeOperation = 'lighter';
    for (const s of streaks) { ctx.globalAlpha = s.a; ctx.beginPath(); ctx.moveTo(s.x, s.y - s.len); ctx.lineTo(s.x, s.y); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    // 빨라질수록 살짝 당겨 보인다(시야)
    const zoom = 1 + Math.min(1, Math.max(0, (speed - 170) / 390)) * 0.035 + kick * 0.02;
    ctx.save();
    ctx.translate(W / 2, oy); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -oy);
    for (const r of list) {
      const rx = -r.pad + (r.off || 0);
      ctx.drawImage(r.img, rx, r.y - r.pad, W + r.pad * 2, r.h + r.pad * 2);
      if (r.item && !r.item.got) drawItem(r.item, r.y + r.h / 2, ts);
      if (r.zap > 0) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = r.zap * 0.45;
        ctx.drawImage(r.img, rx, r.y - r.pad, W + r.pad * 2, r.h + r.pad * 2);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    }
    if (gflash > 0) { // 벽도 잠깐 색이 갈라진다
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = gflash * 0.3;
      for (const r of list) { ctx.drawImage(r.img, -r.pad + (r.off || 0) + 3 * gflash, r.y - r.pad, W + r.pad * 2, r.h + r.pad * 2); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    drawArc();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      ctx.globalAlpha = Math.min(1, p.life * 2.5);
      if (p.kind === 1) { ctx.strokeStyle = p.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); } else {
        ctx.fillStyle = p.col; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    drawPool(ts);
    drawTrail();
    drawComet(ts);
    drawRing(ts);
    drawBuffs(ts);
    drawShards();
    drawFlares();
    ctx.restore();
    if (vigImg) ctx.drawImage(vigImg, -6, -6, W + 12, H + 12);

    // 떠오르는 점수
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const f of floats) {
      const a = Math.min(1, f.life * 2); const pop = f.big ? 1 + Math.max(0, f.life - 0.7) * 2.5 : 1;
      ctx.globalAlpha = a;
      if (f.big) {
        ctx.globalCompositeOperation = 'lighter'; spr(SPR.glowP, f.x, f.y, 70); ctx.globalCompositeOperation = 'source-over';
        ctx.font = font(900, Math.round(24 * pop)); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(${INK_RGB},.7)`; ctx.strokeText(f.txt, f.x, f.y); ctx.fillStyle = GOLD; ctx.fillText(f.txt, f.x, f.y);
        ctx.font = font(800, 13); ctx.lineWidth = 3; ctx.strokeText(ui.t('skim'), f.x, f.y - 22); ctx.fillStyle = '#FFD3DA'; ctx.fillText(ui.t('skim'), f.x, f.y - 22);
      } else {
        ctx.font = font(800, 15);
        if (f.col) { ctx.lineWidth = 4; ctx.strokeStyle = `rgba(${INK_RGB},.75)`; ctx.strokeText(f.txt, f.x, f.y); }
        ctx.fillStyle = f.col || (f.txt === '+1' ? 'rgba(255,255,255,.74)' : GOLD); ctx.fillText(f.txt, f.x, f.y);
      }
    }
    ctx.globalAlpha = 1;

    if (rows && alive) {
      drawZoneBar();
      drawToasts(rdt);
      if (zoneShow > 0) { // 구간이 바뀔 때 가운데 한 번(34/900)
        const k = Math.min(1, zoneShow * 2); const z = 1 + Math.max(0, zoneShow - 1.3) * 0.6;
        ctx.globalAlpha = k; ctx.save(); ctx.translate(W / 2, H * 0.36); ctx.scale(z, z);
        ctx.font = font(900, 34); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(${INK_RGB},.7)`;
        const tx = `${ui.t('zone')} ${zoneNo}`; ctx.strokeText(tx, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(tx, 0, 0);
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }
    // 배수: 진행 막대 아래 가운데 칩(나올 때 톡, 줄어들 때 스르륵)
    multK += ((mult > 1 && alive && rows ? 1 : 0) - multK) * ease(14, rdt);
    if (multK > 0.02 && rows) drawMult(ts);
  }
  if (!list && vigImg) ctx.drawImage(vigImg, -6, -6, W + 12, H + 12);
  ctx.restore();
  // 화면 전체 번쩍임은 그리지 않는다: 스침 성공은 혜성·벽 빛으로, 부딪힘은 ui.flash 로(1초 3번 상한)
}

// ---------- 정보: 위 띠 바로 아래 얇은 구간 진행 막대 + 배수 칩 ----------
const MX = 14;
let lastMult = 2;
function drawZoneBar() {
  const want = Math.max(0, Math.min(1, (passed - (zoneNo - 1) * 12) / 12));
  zoneK = want < zoneK - 0.3 ? want : zoneK + (want - zoneK) * 0.18;
  const col = ZPAL[(zoneNo - 1) % 8][0]; const y = 16; const bx = MX + 30; const bw = W - MX - bx;
  // 막대
  ctx.fillStyle = `rgba(${INK_RGB},.6)`; rr(ctx, bx, y - 3, bw, 6, 3); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; rr(ctx, bx + 0.5, y - 2.5, bw - 1, 5, 2.5); ctx.stroke();
  if (zoneK > 0.002) { ctx.fillStyle = col; rr(ctx, bx, y - 3, Math.max(6, bw * zoneK), 6, 3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.45)'; rr(ctx, bx + 2, y - 2, Math.max(2, bw * zoneK - 4), 1.5, 0.75); ctx.fill(); }
  // 구간 번호 원(구간이 바뀌면 톡)
  const z = 1 + hpulse * 0.25;
  ctx.save(); ctx.translate(MX + 12, y); ctx.scale(z, z);
  ctx.fillStyle = `rgba(${INK_RGB},.8)`; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = font(900, 13); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(zoneNo), 0, 1);
  ctx.restore();
}
function drawMult(ts) {
  if (mult > 1) lastMult = mult;
  const k = multK; const s = (0.7 + 0.3 * k) * (1 + flash * 0.25);
  const w = 84; const h = 50; const y0 = 30;
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.2); ctx.translate(W / 2, y0 + h / 2); ctx.scale(s, s);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.5; spr(SPR.glowP, 0, 0, 120); ctx.globalAlpha = Math.min(1, k * 1.2); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = `rgba(${INK_RGB},.78)`; rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.2)'; rr(ctx, -w / 2 + 14, -h / 2 + 2.5, w - 28, 1.5, 0.75); ctx.fill(); // 윗모서리 빛 한 줄(빛은 위에서, 벽·혜성과 같은 쪽)
  ctx.strokeStyle = rgba(PINK, 0.55); ctx.lineWidth = 1.5; rr(ctx, -w / 2 + 0.75, -h / 2 + 0.75, w - 1.5, h - 1.5, 14); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = font(900, 30); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`×${lastMult}`, 0, -4);
  // 배수가 줄어들기까지 남은 시간
  const left = Math.max(0, 1 - calm / 3.5); const bw = w - 28;
  ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(ctx, -bw / 2, h / 2 - 10, bw, 4, 2); ctx.fill();
  if (left > 0) { ctx.globalAlpha *= left < 0.3 ? 0.55 + 0.45 * Math.sin(ts / 60) : 1; ctx.fillStyle = PINK; rr(ctx, -bw / 2, h / 2 - 10, bw * left, 4, 2); ctx.fill(); }
  ctx.restore();
}

// 끝 화면 큰 점수 아래 '구간 N까지' 한 줄(껍데기 .final 뒤에 끼워 넣는 약속)
function overLine() {
  const f = document.querySelector('.over .final'); if (!f) return;
  let el = document.querySelector('.over .gz-zone');
  if (!el) { el = document.createElement('p'); el.className = 'gz-zone'; el.style.cssText = 'margin:0;font-size:15px;font-weight:800;color:rgba(255,255,255,.74);letter-spacing:-.01em'; f.insertAdjacentElement('afterend', el); }
  let line = ui.t('stat', { n: zoneNo, a: achList.length });
  if (mode === 1) { const d = ld('daily', null); line += ` · ${ui.t('dailyBest', { n: d && d.d === kst() ? d.s : score })}`; } else if (mode === 2) line += ` · ${ui.t('mode2')}`;
  el.textContent = line;
}

// ---------- 시작 화면 뒤 장면 ----------
let demoSeed = 0;
function spawnDemoRow(y = -22) {
  const h = 20 + Math.random() * 6; const gapW = 100 + Math.random() * 26;
  const gx = R + 24 + Math.random() * Math.max(1, W - gapW - 2 * R - 48);
  demoSeed += 1;
  const r = { y, h, segs: [[-20, gx], [gx + gapW, W + 20]], hue: demoSeed % 3 === 0 ? CYAN : PINK, seed: demoSeed, zap: 0, gx: gx + gapW / 2 };
  bakeRow(r); demoRows.push(r);
}
function demoStep(dt) {
  if (!W || !H) return;
  const v = RM ? 60 : 150; alive = true; mult = 1; speed = 170; // 줄인 움직임이면 천천히 흐른다
  oy = Math.min(H * 0.4, 236);
  if (!demoRows.length) { for (let y = oy - 60; y > -40; y -= 210) spawnDemoRow(y); demoGap = 210; ox = W / 2; }
  demoGap -= v * dt; if (demoGap <= 0) { spawnDemoRow(); demoGap = 190 + Math.random() * 60; }
  for (const r of demoRows) r.y += v * dt;
  demoRows = demoRows.filter((r) => r.y < H + 40);
  // 다음에 닿을 줄의 틈 가운데로 미끄러진다
  let tgt = demoX || W / 2; let near = Infinity;
  for (const r of demoRows) { const d = oy - (r.y + r.h); if (d > -R && d < near) { near = d; tgt = r.gx; } }
  demoX = tgt; ox += (tgt - ox) * ease(near < 140 ? 4.5 : 1.6, dt);
  const gap = 6 + 170 * 0.012;
  if (!hist.length) for (let i = 0; i < 16; i += 1) hist.push({ x: ox, y: oy + i * gap });
  hist[0].x = ox; hist[0].y = oy;
  for (let i = 1; i < hist.length; i += 1) { const p = hist[i]; p.x += (hist[i - 1].x - p.x) * ease(32, dt); p.y = oy + i * gap; }
  const vv = dt > 0 ? (ox - prevOx) / dt : 0; prevOx = ox; vx += (vv - vx) * ease(14, dt);
}

// ---------- 마스코트 「쌩이」(2026-12-08, 코드로 그림) ----------
// 1.6등신 통통한 몸: 큰 살구빛 머리 + 산호색 후드 몸 + 뭉툭한 손발. 바뀌지 않는 상징: 이마에 얹은 둥근 질주 고글(집중하면 눈으로 내린다).
// 표정 7: hello(인사) idle(기다림) happy(잘함) focus(배수 ×4 이상) oops(실수) record(기록 경신) sad(끝)
// 게임 중에는 머리만(o.head) 그려 구슬 자리에 둔다. 맞는 판정은 옛 구슬과 같은 원(R).
const SKIN = '#FFE2C6'; const SKIN_SH = '#F3BE9A'; const HOOD = '#F1A1AE'; const HOOD_SH = '#D7788C'; const SCARF = '#FFD98A';
const LENS = '#A8ECF2'; const RIM = '#F2C699'; const STRAP = '#5A3C44'; const HAIR = '#7A4652';
function star4(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
function drawWhiz(g, s, mood, t, o = {}) {
  const head = !!o.head; const look = o.look || 0;
  const lw = Math.max(1.2, s * (head ? 0.05 : 0.024));
  let hop = 0; let tilt = 0; let jx = 0;
  if (!head) {
    if (mood === 'hello') { hop = Math.abs(Math.sin(t * 3.2)) * s * 0.06; tilt = Math.sin(t * 3.2) * 0.05; }
    if (mood === 'idle') hop = Math.sin(t * 2.2) * s * 0.015;
    if (mood === 'happy') hop = Math.abs(Math.sin(t * 7.5)) * s * 0.12;
    if (mood === 'record') { hop = Math.abs(Math.sin(t * 9)) * s * 0.15; tilt = Math.sin(t * 9) * 0.07; }
    if (mood === 'focus') tilt = 0.06;
    if (mood === 'oops') { jx = Math.sin(t * 40) * s * 0.02; tilt = -0.1; }
    if (mood === 'sad') tilt = -0.07;
  } else if (mood === 'oops') jx = Math.sin(t * 50) * s * 0.03;
  const up = mood === 'happy' || mood === 'record'; const sad = mood === 'sad';
  const hr = s * 0.36; const hy = head ? 0 : -s * 0.14;
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (!head) { // 바닥 그림자
    g.fillStyle = `rgba(20,8,12,${0.3 - Math.min(0.15, hop / s)})`;
    g.beginPath(); g.ellipse(0, s * 0.54, Math.max(1, s * (0.3 - hop / s)), s * 0.05, 0, 0, TAU); g.fill();
  }
  g.translate(jx, -hop); g.rotate(tilt);
  const ink = () => { g.strokeStyle = INK; g.lineWidth = lw; };
  // 목도리 꼬리(뒤로 펄럭): 몸 뒤에 먼저
  const flap = Math.sin(t * (up ? 12 : 5)) * 0.18; const droop = sad ? 0.9 : 0;
  if (!head) {
    g.save(); g.translate(-s * 0.12, s * 0.08); g.rotate(2.6 - flap - droop * 0.9 + (mood === 'focus' ? 0.5 : 0));
    g.beginPath(); g.moveTo(0, -s * 0.04); g.quadraticCurveTo(s * 0.16, -s * 0.07 + flap * s * 0.1, s * 0.3, -s * 0.02); g.lineTo(s * 0.27, s * 0.06); g.quadraticCurveTo(s * 0.14, s * 0.02 - flap * s * 0.1, 0, s * 0.05); g.closePath();
    g.fillStyle = SCARF; g.fill(); ink(); g.stroke(); g.restore();
    // 발 둘(뭉툭)
    for (const d of [-1, 1]) { g.fillStyle = STRAP; g.beginPath(); g.ellipse(d * s * 0.13, s * 0.49, s * 0.1, s * 0.06, 0, 0, TAU); g.fill(); ink(); g.stroke(); }
    // 몸(후드)
    g.fillStyle = HOOD; g.beginPath(); g.ellipse(0, s * 0.3, s * 0.27, s * 0.21, 0, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.ellipse(0, s * 0.3, s * 0.27, s * 0.21, 0, 0, TAU); g.clip();
    g.fillStyle = HOOD_SH; g.fillRect(-s * 0.3, s * 0.38, s * 0.6, s * 0.2); g.restore();
    ink(); g.beginPath(); g.ellipse(0, s * 0.3, s * 0.27, s * 0.21, 0, 0, TAU); g.stroke();
    // 팔 둘(뭉툭): 기쁠 땐 위로, 인사할 땐 한 손 흔들기, 집중할 땐 앞으로
    const arm = (d, ang) => { g.save(); g.translate(d * s * 0.24, s * 0.24); g.rotate(ang); g.fillStyle = HOOD; g.beginPath(); g.ellipse(0, s * 0.07, s * 0.06, s * 0.1, 0, 0, TAU); g.fill(); ink(); g.stroke(); g.fillStyle = SKIN; g.beginPath(); g.arc(0, s * 0.15, s * 0.045, 0, TAU); g.fill(); g.stroke(); g.restore(); };
    const wave = Math.sin(t * 9);
    arm(-1, up ? 2.4 + wave * 0.15 : sad ? 0.1 : mood === 'focus' ? -0.9 : 0.45);
    arm(1, mood === 'hello' ? -2.4 + wave * 0.4 : up ? -2.4 - wave * 0.15 : sad ? -0.1 : mood === 'focus' ? 0.9 : -0.45);
    // 목도리 매듭
    g.fillStyle = SCARF; g.beginPath(); g.ellipse(0, s * 0.12, s * 0.2, s * 0.06, 0, 0, TAU); g.fill(); ink(); g.stroke();
  }
  // 머리
  g.save(); g.translate(look * hr * 0.06, hy);
  g.fillStyle = SKIN; g.beginPath(); g.arc(0, 0, hr, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, hr, 0, TAU); g.clip();
  g.fillStyle = SKIN_SH; g.beginPath(); g.ellipse(hr * 0.1, hr * 0.95, hr * 1.2, hr * 0.42, 0, 0, TAU); g.fill();
  g.restore();
  // 앞머리(자두빛 갈색): 물결 아래선, 고글 띠가 그 위에 얹힌다
  g.save(); g.beginPath(); g.arc(0, 0, hr, 0, TAU); g.clip();
  g.fillStyle = HAIR; g.beginPath(); g.moveTo(-hr * 1.1, -hr * 1.2); g.lineTo(hr * 1.1, -hr * 1.2); g.lineTo(hr * 1.1, -hr * 0.42);
  for (let i = 4; i >= 0; i -= 1) { const x = -hr + (i / 4) * hr * 2; g.quadraticCurveTo(x + hr * 0.25, -hr * 0.18, x, -hr * 0.4); }
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(-hr * 0.35, -hr * 0.78, hr * 0.22, hr * 0.08, -0.4, 0, TAU); g.fill();
  g.restore();
  ink(); g.beginPath(); g.arc(0, 0, hr, 0, TAU); g.stroke();
  // 볼
  g.fillStyle = 'rgba(240,110,120,.42)';
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * hr * 0.58, hr * 0.3, hr * 0.17, hr * 0.1, 0, 0, TAU); g.fill(); }
  // 얼굴
  const ex = hr * 0.36; const ey = hr * 0.08; const lx = look * hr * 0.08;
  const fw = Math.max(1.2, s * (head ? 0.07 : 0.034));
  g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = fw;
  const goggleDown = mood === 'focus';
  if (mood === 'happy' || mood === 'hello' && (t % 2.4) > 1.6) {
    for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex + lx, ey + hr * 0.06, hr * 0.12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  } else if (mood === 'record') {
    g.fillStyle = '#E8A000'; for (const d of [-1, 1]) star4(g, d * ex + lx, ey, hr * 0.2); g.fillStyle = INK;
  } else if (mood === 'oops') {
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex + lx - d * hr * 0.11, ey - hr * 0.1); g.lineTo(d * ex + lx + d * hr * 0.06, ey); g.lineTo(d * ex + lx - d * hr * 0.11, ey + hr * 0.1); g.stroke(); }
  } else if (!goggleDown) {
    const blink = (t % 3.3) < 0.12 && mood !== 'sad';
    for (const d of [-1, 1]) {
      if (blink) { g.beginPath(); g.moveTo(d * ex + lx - hr * 0.09, ey); g.lineTo(d * ex + lx + hr * 0.09, ey); g.stroke(); continue; }
      g.beginPath(); g.ellipse(d * ex + lx, ey + (sad ? hr * 0.04 : 0), hr * 0.095, hr * (sad ? 0.09 : 0.13), 0, 0, TAU); g.fill();
      if (!head || s > 30) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + lx - hr * 0.03, ey - hr * 0.05, hr * 0.035, 0, TAU); g.fill(); g.fillStyle = INK; }
    }
    if (sad) { // 아쉬운 눈썹: 안쪽 끝이 올라간 'ㅅ'
      g.lineWidth = fw * 0.8;
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex + d * hr * 0.14 + lx, ey - hr * 0.2); g.lineTo(d * ex - d * hr * 0.1 + lx, ey - hr * 0.3); g.stroke(); }
      g.lineWidth = fw;
    }
  }
  const my = hr * 0.42;
  if (up || mood === 'hello') {
    g.beginPath(); g.moveTo(-hr * 0.2, my - hr * 0.04); g.quadraticCurveTo(0, my + hr * 0.3, hr * 0.2, my - hr * 0.04); g.closePath(); g.fill();
    if (!head) { g.fillStyle = '#F0788C'; g.beginPath(); g.ellipse(0, my + hr * 0.13, hr * 0.08, hr * 0.05, 0, 0, TAU); g.fill(); }
  } else if (sad) {
    g.beginPath(); g.arc(0, my + hr * 0.16, hr * 0.12, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
  } else if (mood === 'oops') {
    g.beginPath(); g.ellipse(0, my + hr * 0.04, hr * 0.08, hr * 0.07, 0, 0, TAU); g.fill();
  } else if (goggleDown) {
    g.beginPath(); g.moveTo(-hr * 0.14, my); g.quadraticCurveTo(hr * 0.02, my + hr * 0.12, hr * 0.18, my - hr * 0.04); g.stroke();
  } else {
    g.beginPath(); g.arc(0, my - hr * 0.06, hr * 0.13, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  }
  // 상징: 둥근 질주 고글(띠 + 렌즈 둘). 평소엔 이마 위, 집중하면 눈 위로
  const gy = goggleDown ? ey : -hr * 0.55; const lr = hr * 0.24; const gx = hr * 0.34;
  g.save(); g.beginPath(); g.arc(0, 0, hr + lw * 0.5, 0, TAU); g.clip();
  g.fillStyle = STRAP; g.fillRect(-hr * 1.1, gy - hr * 0.08, hr * 2.2, hr * 0.16); g.restore();
  for (const d of [-1, 1]) {
    g.fillStyle = RIM; g.beginPath(); g.arc(d * gx + lx * 0.5, gy, lr, 0, TAU); g.fill(); ink(); g.stroke();
    g.fillStyle = goggleDown ? 'rgba(168,236,242,.82)' : LENS; g.beginPath(); g.arc(d * gx + lx * 0.5, gy, lr * 0.66, 0, TAU); g.fill();
    if (goggleDown) { g.strokeStyle = INK; g.lineWidth = fw * 0.9; g.beginPath(); g.moveTo(d * gx + lx * 0.5 - lr * 0.35, gy + lr * 0.05); g.lineTo(d * gx + lx * 0.5 + lr * 0.35, gy - lr * 0.05 * d); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(d * gx + lx * 0.5 - lr * 0.25, gy - lr * 0.25, lr * 0.18, 0, TAU); g.fill();
  }
  if (mood === 'oops') { // 식은땀
    const dy = ((t * 0.8) % 1) * hr * 0.2; g.fillStyle = 'rgba(150,215,240,.95)';
    g.beginPath(); g.moveTo(hr * 0.86, -hr * 0.2 + dy); g.quadraticCurveTo(hr * 1.02, hr * 0.12 + dy, hr * 0.86, hr * 0.16 + dy); g.quadraticCurveTo(hr * 0.7, hr * 0.12 + dy, hr * 0.86, -hr * 0.2 + dy); g.fill();
  }
  g.restore();
  if (mood === 'record' || (mood === 'happy' && !head)) { // 반짝이
    g.fillStyle = GOLD; const k = 0.5 + 0.5 * Math.sin(t * 8);
    star4(g, -s * 0.5, hy - s * 0.3, s * (0.05 + k * 0.04)); star4(g, s * 0.52, hy - s * 0.36, s * (0.09 - k * 0.04)); if (!head) star4(g, s * 0.46, hy + s * 0.1, s * 0.04);
  }
  g.restore();
}
function drawMascot(g, s, mood, tt) { drawWhiz(g, s, mood, tt); }

// ---------- 입력: 화면 어디서든 끌면, 손가락이 움직인 만큼 구슬이 따라간다 ----------
function down(e) {
  e.preventDefault();
  if (!alive || !rows) return;
  try { ui.canvas.setPointerCapture(e.pointerId); } catch { /* */ }
  drag = { id: e.pointerId, x: e.clientX, ox }; tapK = 1; // 누른 순간 젖은 바닥에 작은 물결 하나(보기 전용)
}
function move(e) {
  if (!drag || e.pointerId !== drag.id) return;
  e.preventDefault();
  if (alive) ox = Math.max(R, Math.min(W - R, drag.ox + (e.clientX - drag.x) * 1.25));
}
function up(e) { if (drag && e.pointerId === drag.id) drag = null; }

ui = mountShell({
  id: 'graze', name: 'Skimdash', color: '#39282E', accent: '#F1A1AE', theme: { mode: 'dark', surface: '#503740', ink: '#FFFFFF', onAccent: '#39282E' }, aiArt: true, strings: STR,
  demo: 'drag-x', drawMascot,
  music: { bpm: 126, key: 'E', scale: 'minor', mood: 'drive' }, events: ['perfect', 'combo'],
  onStart() { resize(); reset(); },
  drawCardArt(g, CW, CH) {
    g.save();
    // 골목 등불 번짐 + 젖은 돌바닥 이음매(등불빛) + 내려오는 벽 셋(구간 색)
    const hzy = CH * 0.62;
    const halo = g.createRadialGradient(CW / 2, hzy * 0.7, 40, CW / 2, hzy * 0.7, 720);
    halo.addColorStop(0, 'rgba(242,198,153,.38)'); halo.addColorStop(1, 'rgba(242,198,153,0)');
    g.fillStyle = halo; g.fillRect(0, 0, CW, CH);
    g.strokeStyle = 'rgba(242,198,153,.22)'; g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i < 9; i += 1) { const u = i / 9; const y = hzy + (CH - hzy) * u * u; g.moveTo(0, y); g.lineTo(CW, y); }
    for (let i = -8; i <= 8; i += 1) { g.moveTo(CW / 2 + i * 20, hzy); g.lineTo(CW / 2 + i * 260, CH); }
    g.stroke();
    [[0.12, 0.38, ZPAL[0][0]], [0.6, 0.95, ZPAL[1][0]], [0.05, 0.3, ZPAL[3][0]]].forEach(([a, b2, col], i) => {
      const y = CH * (0.2 + i * 0.17); g.fillStyle = col; g.globalAlpha = 0.5; rr(g, CW * a, y, CW * (b2 - a), 44, 22); g.fill();
    });
    g.globalAlpha = 1;
    g.restore();
  },
});
ui.canvas.style.touchAction = 'none';
ui.canvas.addEventListener('pointerdown', down, { passive: false });
ui.canvas.addEventListener('pointermove', move, { passive: false });
ui.canvas.addEventListener('pointerup', up);
ui.canvas.addEventListener('pointercancel', up);
document.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft') { keys.l = true; e.preventDefault(); }
  if (e.code === 'ArrowRight') { keys.r = true; e.preventDefault(); }
});
document.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft') keys.l = false;
  if (e.code === 'ArrowRight') keys.r = false;
});
// ---------- 시작 화면: 모드 · 꼬리 고르기 단추 둘(.play 위) ----------
const optBox = document.createElement('div');
optBox.className = 'gz-opts';
optBox.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px';
optBox.innerHTML = '<button class="btn sec gz-mode" type="button" style="min-height:44px;font-size:15px;padding:6px 10px;white-space:nowrap;overflow:hidden"></button>'
  + '<button class="btn sec gz-trail" type="button" style="min-height:44px;font-size:15px;padding:6px 10px;white-space:nowrap;overflow:hidden"><i class="gz-sw" aria-hidden="true" style="width:14px;height:14px;border-radius:50%;flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.35)"></i><span></span></button>';
const playBtn = document.querySelector('.start .play');
if (playBtn) playBtn.insertAdjacentElement('beforebegin', optBox);
const modeBtn = optBox.querySelector('.gz-mode'); const trailBtn = optBox.querySelector('.gz-trail');
let lockMsg = 0;
function paintOpts() {
  modeBtn.textContent = ui.t('modeL', { name: ui.t(`mode${mode}`) });
  const [c0, c1] = TRAILS[trailI];
  trailBtn.querySelector('.gz-sw').style.background = `linear-gradient(135deg, ${c0}, ${c1})`;
  const next = TRAILS.find(([, , need]) => need > zmax);
  trailBtn.querySelector('span').textContent = lockMsg && next ? ui.t('trailLock', { n: next[2] }) : ui.t('trailL', { name: ui.t(`tr${trailI}`) });
}
modeBtn.addEventListener('click', () => { mode = (mode + 1) % 3; sv('mode', mode); paintOpts(); sound.beep(620 + mode * 120, 0.05, 'triangle', 0.08); });
trailBtn.addEventListener('click', () => {
  const open = TRAILS.map((x, i) => i).filter((i) => zmax >= TRAILS[i][2]);
  const nx = open[(open.indexOf(trailI) + 1) % open.length] ?? 0;
  if (nx <= trailI && TRAILS.some(([, , need]) => need > zmax)) { lockMsg = 1; setTimeout(() => { lockMsg = 0; paintOpts(); }, 1800); } // 한 바퀴 돌면 다음 꼬리 여는 법 알림
  if (nx !== trailI) { trailI = nx; sv('trail', trailI); trailGr = null; }
  paintOpts(); sound.beep(760, 0.05, 'triangle', 0.08);
});
document.querySelectorAll('.lang').forEach((el) => el.addEventListener('change', () => setTimeout(paintOpts, 0)));
paintOpts();

resize();
window.addEventListener('resize', () => { resize(); if (!rows) demoRows.forEach(bakeRow); });
requestAnimationFrame(frame);
// 자동 시험용 읽기 창(?notrack 일 때만)
if (new URLSearchParams(location.search).has('notrack')) window.__skim = () => ({ rows: rows && rows.map((r) => ({ y: r.y, h: r.h, segs: segsOf(r) })), ox, oy, W, H, alive });
