import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';
import { kstDay } from '../shared/meta.js';

const STR = {
  ko: { subtitle: '눈대중으로 딱 반으로 자르기', how: '선이 지나갈 때 화면을 탭해 딱 반으로 잘라 보세요! 많이 빗나가면 X가 하나 쌓여요. X가 3개 쌓이면 게임이 끝나요.',
    gGreat: '아주 좋아요!', gGood: '좋아요', combo: '콤보 {n}', fever: '피버!', avg: '평균 정확도 {n}%', avgAcc: '평균 정확도 {n}% · 최대 콤보 {c}', accChip: '평균 정확도 {n}%', comboChip: '최대 콤보 {c}', newShape: '새 모양이 나와요', spinShape: '모양이 돌아가요',
    driftShape: '모양이 미끄러져요', blinkBlade: '칼선이 깜빡여요', wobbleBlade: '칼선이 빨라졌다 느려져요', allMix: '이제 전부 섞여요',
    modeClassic: '클래식', modeDaily: '오늘의 판', modeSharp: '한 번에', tip0: 'X 세 개면 끝나요', tip1: '오늘은 모두 같은 12판이에요', tip2: 'X 하나면 끝, 대신 점수 2배!',
    plate: '접시', themeSet: '{name} 접시', themeLock: '업적 {n}개면 새 접시가 열려요', themeNew: '새 접시 열림 · {name}',
    th0: '대리석', th1: '호두나무', th2: '도자기', th3: '밤하늘',
    ach: '업적 · {name}', a_perf1: '첫 딱 반', a_perf3: '한 판에 딱 반 3번', a_c5: '콤보 5', a_c10: '콤보 10', a_s500: '500점', a_s1000: '1000점', a_r15: '15판까지', a_r25: '25판까지', a_daily: '오늘의 판 완주', a_shapes: '모양 18개 다 보기',
    stat: '업적 {a}/10 · 모양 {s}/18', dailyBest: '오늘의 판 최고 {n}점', dDone: '오늘의 판 끝!', pace: '신기록 가는 중!' },
  en: { subtitle: 'Cut it exactly in half', how: 'Tap to cut the shape exactly in half. If you’re way off, you get an X. Get three Xs and it’s game over.',
    gGreat: 'Great!', gGood: 'Good', combo: 'Combo {n}', fever: 'Fever!', avg: 'Avg {n}%', avgAcc: 'Avg accuracy {n}% · Best combo {c}', accChip: 'Avg accuracy {n}%', comboChip: 'Best combo {c}', newShape: 'New shapes ahead', spinShape: 'Shapes spin now',
    driftShape: 'Shapes slide now', blinkBlade: 'The line blinks now', wobbleBlade: 'The line speeds up and slows', allMix: 'Everything mixes now',
    modeClassic: 'Classic', modeDaily: 'Daily', modeSharp: 'One shot', tip0: 'Three X’s and you’re out', tip1: 'Same 12 cuts for everyone today', tip2: 'One X ends it. Double points!',
    plate: 'Plate', themeSet: '{name} plate', themeLock: 'New plate at {n} badges', themeNew: 'New plate · {name}',
    th0: 'Marble', th1: 'Walnut', th2: 'Porcelain', th3: 'Night',
    ach: 'Badge · {name}', a_perf1: 'First perfect', a_perf3: '3 perfects in a round', a_c5: 'Combo 5', a_c10: 'Combo 10', a_s500: '500 points', a_s1000: '1000 points', a_r15: 'Reach cut 15', a_r25: 'Reach cut 25', a_daily: 'Daily finished', a_shapes: 'Seen all 18 shapes',
    stat: 'Badges {a}/10 · Shapes {s}/18', dailyBest: 'Daily best {n}', dDone: 'Daily done!', pace: 'On record pace!' },
  zh: { subtitle: '凭眼力切成两半', how: '切割线扫到合适的位置时点一下，尽量切成一样大的两半！两半大小差太多就记一个 X，累计三个 X 就结束。',
    gGreat: '很准！', gGood: '不错', combo: '连击 {n}', fever: '狂热！', avg: '平均准确率 {n}%', avgAcc: '平均准确率 {n}% · 最高连击 {c}', accChip: '平均准确率 {n}%', comboChip: '最高连击 {c}', newShape: '出现新形状', spinShape: '形状开始转了',
    driftShape: '形状开始滑了', blinkBlade: '刀线会闪了', wobbleBlade: '刀线忽快忽慢', allMix: '全部混在一起了',
    modeClassic: '经典', modeDaily: '每日', modeSharp: '一刀定', tip0: '三个 X 就结束', tip1: '今天大家都切同样的 12 刀', tip2: '一个 X 就结束，分数翻倍！',
    plate: '盘子', themeSet: '{name}盘子', themeLock: '{n} 个成就解锁新盘子', themeNew: '解锁新盘子 · {name}',
    th0: '大理石', th1: '胡桃木', th2: '白瓷', th3: '夜空',
    ach: '成就 · {name}', a_perf1: '首次完美', a_perf3: '一局完美 3 次', a_c5: '5 连击', a_c10: '10 连击', a_s500: '500 分', a_s1000: '1000 分', a_r15: '切到第 15 刀', a_r25: '切到第 25 刀', a_daily: '完成每日', a_shapes: '18 种形状全见过',
    stat: '成就 {a}/10 · 形状 {s}/18', dailyBest: '今日最高 {n} 分', dDone: '今日完成！', pace: '冲新纪录中！' },
};
// 마스코트 이름(2026-12-08 새로 지음, 웹 검색으로 같은 이름의 게임 캐릭터 없음 확인. en 'Plumbit'은 같은 이름 게임이 있어 버림)
export const MASCOT_NAME = { ko: '반듯이', en: 'Halvo', zh: '平平' };

const TAU = Math.PI * 2;
// 2026-12-06 의환 님 '게임마다 현실 공간·실사 배경': 「Evenslice」는 한낮 제과점 대리석 작업대(GPT 색 안, docs/색 안 GPT 2026-12-06.json). 화면 틀은 밝은 바탕.
const THEME = { mode: 'light', surface: '#FFFAF0', ink: '#423022', onAccent: '#FFFFFF' };
const LIGHT = THEME.mode === 'light';
const BG = LIGHT ? '#F3E6D0' : '#2b2d42'; const UI_ACCENT = LIGHT ? '#80521B' : '#ffcf5a';
const ACCENT = '#ffcf5a'; const GOLD = '#ffcf4a'; // ACCENT = 판 안 빛 효과 색(그대로), GOLD = 공용 토큰 --gold
const HUD_INK = LIGHT ? THEME.ink : '#fff';
const DANGER = '#ff5d5d'; const INK2 = LIGHT ? 'rgba(66,48,34,.74)' : 'rgba(255,255,255,.74)'; const CHIP_BG = LIGHT ? 'rgba(255,250,240,.86)' : 'rgba(0,0,0,.24)'; const CHIP_LINE = LIGHT ? 'rgba(66,48,34,.16)' : 'rgba(255,255,255,.12)';
const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "PingFang SC", sans-serif';
const ROW_Y = 28; const ROW_H = 32; // 캔버스 맨 위 정보 줄(40px 줄 가운데, 칩 높이 32)
const INK = '#2a2440'; const LASER = '255,226,170'; // 2026-12-10 칼선 빛: 청록 네온 → 한낮 창빛이 쇠칼에 비친 따뜻한 흰빛
const STRIKE_DEV = 8; // 42 : 58 보다 나쁘면 X

// ---------- 그린 그림(2026-12-06 전문가급 그래픽) ----------
// 배경 한 장, 빛 효과 셋(마스코트는 2026-12-08부터 코드로 그림). 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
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
// 그림 파일이 site/halve/art/ 에 들어오면 true 로 바꾸고 sw.js 파일 목록·aiArt 도 같이 켠다(2026-12-06 GPT 그림 한도로 아직 못 만듦)
const ART_ON = true; // 2026-12-06 실사 배경(제과점 대리석)·빛 효과 셋(GPT 구독 Codex)
if (ART_ON && typeof document !== 'undefined') {
  ART_FILES.forEach((n) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg' && ctx && W) buildBg(); };
    im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
    im.src = `art/${n}.webp`;
  });
}

// ---------- 넓이 계산 (모든 모양은 꼭짓점 목록) ----------
export function polyArea(pts) {
  let s = 0;
  for (let i = 0, n = pts.length; i < n; i += 1) {
    const [x1, y1] = pts[i]; const [x2, y2] = pts[(i + 1) % n];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

// 선 n·p = d 로 자른다. keep = -1 이면 n·p <= d 쪽, +1 이면 >= d 쪽.
export function clipHalf(pts, nx, ny, d, keep) {
  const out = [];
  const side = (p) => keep * (p[0] * nx + p[1] * ny - d);
  for (let i = 0, n = pts.length; i < n; i += 1) {
    const a = pts[i]; const b = pts[(i + 1) % n];
    const sa = side(a); const sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

export function splitAreas(pts, nx, ny, d) {
  const A = clipHalf(pts, nx, ny, d, -1); const B = clipHalf(pts, nx, ny, d, 1);
  return { A, B, a: A.length > 2 ? polyArea(A) : 0, b: B.length > 2 ? polyArea(B) : 0, total: polyArea(pts) };
}

function centroid(pts) {
  let cx = 0; let cy = 0; let s = 0;
  for (let i = 0, n = pts.length; i < n; i += 1) {
    const [x1, y1] = pts[i]; const [x2, y2] = pts[(i + 1) % n];
    const c = x1 * y2 - x2 * y1; s += c; cx += (x1 + x2) * c; cy += (y1 + y2) * c;
  }
  if (Math.abs(s) < 1e-9) return pts[0] || [0, 0];
  return [cx / (3 * s), cy / (3 * s)];
}

// ---------- 모양 만들기 ----------
// 오늘의 판은 날짜로 시작하는 같은 수열로 모양을 만든다(makeRound 동안만 seedFn 이 켜진다)
let seedFn = null;
const rand = () => (seedFn ? seedFn() : Math.random());
const rnd = (a, b) => a + rand() * (b - a);
function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; h = (h + 0x9e3779b9) >>> 0; return h / 4294967296; };
}
function radial(n, f, off = 0) {
  return Array.from({ length: n }, (_, i) => { const a = off + (i / n) * TAU; const r = f(a, i); return [Math.cos(a) * r, Math.sin(a) * r]; });
}
// 2026-12-08 모양 9 → 18(뒤 아홉 개가 새것). 모두 꼭짓점 목록, 스스로 겹치지 않는 단순 다각형
export const SHAPES = {
  circle: () => radial(96, () => 1),
  ellipse: () => { const k = rnd(0.55, 0.8); return radial(96, () => 1).map(([x, y]) => [x, y * k]); },
  poly: () => radial(3 + Math.floor(rand() * 5), () => rnd(0.6, 1.05), rnd(0, TAU)),
  star: () => { const k = 4 + Math.floor(rand() * 4); const inner = rnd(0.38, 0.6); const lop = rnd(0.75, 1); return radial(k * 2, (a, i) => (i % 2 ? inner : (i % 4 ? lop : 1)), rnd(0, TAU)); },
  blob: () => { const w = [1, 2, 3, 4].map((f) => [f + 1, rnd(0, TAU), rnd(0.04, 0.16) / (f * 0.5 + 0.5)]); return radial(120, (a) => 0.8 + w.reduce((s, [f, p, m]) => s + Math.sin(a * f + p) * m, 0)); },
  heart: () => Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * TAU; return [(16 * Math.sin(t) ** 3) / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]; }),
  ell: () => { const a = rnd(0.35, 0.55); const b = rnd(0.3, 0.55); return [[-1, -1], [-1 + a, -1], [-1 + a, 1 - b], [1, 1 - b], [1, 1], [-1, 1]]; },
  moon: () => {
    const n = 60; const off = rnd(0.45, 0.7); const out = [];
    for (let i = 0; i <= n; i += 1) { const t = -Math.PI / 2 + (i / n) * Math.PI; out.push([-Math.cos(t), Math.sin(t)]); }
    for (let i = n - 1; i > 0; i -= 1) { const t = -Math.PI / 2 + (i / n) * Math.PI; out.push([-Math.cos(t) * off + 0.1, Math.sin(t) * 0.92]); }
    return out;
  },
  drop: () => radial(120, (a) => 0.6 + 0.4 * ((1 + Math.cos(a)) / 2) ** 3),
  egg: () => Array.from({ length: 96 }, (_, i) => { const t = (i / 96) * TAU; return [Math.cos(t), Math.sin(t) * 0.74 * (1 + 0.2 * Math.cos(t))]; }),
  house: () => { const o = rnd(-0.45, 0.45); const e = rnd(-0.3, 0.15); return [[-1, 1], [-1, e], [o, -1], [1, e], [1, 1]]; },
  arrow: () => { const a = rnd(0.2, 0.34); const b = rnd(0.62, 0.92); const k = rnd(-0.05, 0.35); return [[-1, -a], [k, -a], [k, -b], [1, 0], [k, b], [k, a], [-1, a]]; },
  tee: () => { const h = rnd(0.32, 0.52); const a = rnd(0.18, 0.32); const o = rnd(-0.45, 0.45); return [[-1, -1], [1, -1], [1, -1 + h], [o + a, -1 + h], [o + a, 1], [o - a, 1], [o - a, -1 + h], [-1, -1 + h]]; },
  cross: () => { const a = rnd(0.2, 0.32); const [l1, l2, l3, l4] = [0, 0, 0, 0].map(() => rnd(0.55, 1)); return [[-a, -l1], [a, -l1], [a, -a], [l2, -a], [l2, a], [a, a], [a, l3], [-a, l3], [-a, a], [-l4, a], [-l4, -a], [-a, -a]]; },
  arch: () => {
    const ri = rnd(0.38, 0.55); const L1 = rnd(0.25, 0.9); const L2 = rnd(0.25, 0.9); const out = [[-1, L1], [-1, 0]];
    for (let i = 1; i < 30; i += 1) { const t = Math.PI + (i / 30) * Math.PI; out.push([Math.cos(t), Math.sin(t)]); }
    out.push([1, 0], [1, L2], [ri, L2], [ri, 0]);
    for (let i = 29; i > 0; i -= 1) { const t = Math.PI + (i / 30) * Math.PI; out.push([Math.cos(t) * ri, Math.sin(t) * ri]); }
    out.push([-ri, 0], [-ri, L1]);
    return out;
  },
  cloud: () => { const k = 5 + Math.floor(rand() * 3); const p = rnd(0, TAU); const m = rnd(0.12, 0.2); return radial(140, (a) => 0.78 + m * Math.abs(Math.sin((a * k) / 2 + p))).map(([x, y]) => [x, y * 0.78]); },
  gear: () => { const k = 6 + Math.floor(rand() * 4); const d = rnd(0.72, 0.82); return radial(k * 8, (a, i) => { const q = i % 8; return q >= 1 && q <= 3 ? 1 : q === 0 || q === 4 ? (1 + d) / 2 : d; }, rnd(0, TAU)); },
  bolt: () => { const w = rnd(0.35, 0.55); return [[-0.15, -1], [0.7, -1], [0.2, -0.18], [0.2 + w, -0.18], [-0.45, 1], [-0.1, 0.12], [-0.1 - w, 0.12]]; },
};
export const KINDS = Object.keys(SHAPES);

// 바운딩 상자 가운데를 0,0 으로, 긴 쪽 반이 1 이 되게 (무게중심이 가운데가 아니라서 눈대중이 어렵다)
function normalize(pts) {
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  pts.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  const mx = (x0 + x1) / 2; const my = (y0 + y1) / 2; const s = 2 / Math.max(x1 - x0, y1 - y0);
  return pts.map(([x, y]) => [(x - mx) * s, (y - my) * s]);
}

// 판마다 맛(색)이 바뀐다. 놀이 판단 요소라 단순하게: 속 무늬 없이 색 한 벌(윗면·그늘·옆면·테두리)만(2026-12-06 "불필요한 현실감 디테일은 안 살려도 돼")
// 2026-12-08 맛 8 → 16. 한낮 제과점 대리석 사진에 맞춰 조금 더 맑고 진하게(옅은 노랑·민트는 테두리를 한 단 짙게), 뒤 여덟이 새 맛
const FLAVORS = [
  { hi: '#ffe4ec', top: '#ffb3c8', base: '#fb84a6', deep: '#d4527c', dark: '#8f2a52' }, // 딸기
  { hi: '#eef8d6', top: '#c6e597', base: '#93c862', deep: '#63973c', dark: '#3d6626' }, // 쑥
  { hi: '#fff3d2', top: '#ffd486', base: '#ffad45', deep: '#db7f18', dark: '#97520a' }, // 살구
  { hi: '#eeebff', top: '#c8c1ff', base: '#998ef2', deep: '#685cd0', dark: '#423a96' }, // 블루베리
  { hi: '#fff0e8', top: '#ffcab0', base: '#fb977a', deep: '#d96852', dark: '#9c4033' }, // 자몽
  { hi: '#e4fbf3', top: '#b0ecd9', base: '#66d0b1', deep: '#36a586', dark: '#1f6e58' }, // 민트
  { hi: '#fff9df', top: '#fbe89a', base: '#f0cf52', deep: '#cfa52a', dark: '#8a6a10' }, // 레몬
  { hi: '#f4e0d0', top: '#cc9d7c', base: '#9c6a4a', deep: '#71472f', dark: '#46291a' }, // 초코
  { hi: '#fde6f6', top: '#f3b6e2', base: '#e083c8', deep: '#b8559f', dark: '#7d3069' }, // 자두
  { hi: '#e3f3ff', top: '#a9d6fb', base: '#6db4ee', deep: '#3e86c6', dark: '#245a8a' }, // 소다
  { hi: '#fff5e6', top: '#f6dcb2', base: '#e7bb7f', deep: '#c08f4f', dark: '#7e5926' }, // 카스텔라
  { hi: '#f2f6e0', top: '#dbe6a8', base: '#b9cc6a', deep: '#8ca23e', dark: '#586b1f' }, // 말차라떼
  { hi: '#ffe9e2', top: '#ffb9a6', base: '#f4866d', deep: '#cc5a44', dark: '#8c3526' }, // 홍시
  { hi: '#ecf0ff', top: '#bfcaf6', base: '#8d9fe4', deep: '#5e70c0', dark: '#384784' }, // 라벤더
  { hi: '#fff0f0', top: '#ffc4c4', base: '#f39494', deep: '#cf6464', dark: '#8f3a3a' }, // 체리
  { hi: '#eaf7ef', top: '#bfe3cb', base: '#8cc9a2', deep: '#5a9e74', dark: '#356b4a' }, // 피스타치오
];

// 단계 2026-12-08: 4 → 8. 새 넷은 미끄러짐(drift)·깜빡이는 칼선(blink)·출렁이는 속도(wobble)·전부 섞기
export const TIERS = [
  { at: 0, pool: ['circle', 'ellipse'] },
  { at: 2, pool: ['poly', 'ellipse', 'drop', 'ell', 'egg', 'house'], note: 'newShape' },
  { at: 5, pool: ['star', 'blob', 'heart', 'poly', 'moon', 'arrow', 'tee'], angled: true, note: 'newShape' },
  { at: 8, pool: ['star', 'blob', 'heart', 'moon', 'ell', 'drop', 'cross', 'arch', 'cloud'], angled: true, spin: true, note: 'spinShape' },
  { at: 11, pool: ['heart', 'moon', 'cross', 'arch', 'cloud', 'gear', 'bolt', 'tee', 'arrow'], angled: true, spin: true, drift: true, note: 'driftShape' },
  { at: 14, pool: ['star', 'blob', 'gear', 'bolt', 'cloud', 'house', 'egg', 'arch'], angled: true, spin: true, blink: true, note: 'blinkBlade' },
  { at: 17, pool: ['moon', 'cross', 'gear', 'bolt', 'tee', 'heart', 'drop', 'blob'], angled: true, spin: true, wobble: true, note: 'wobbleBlade' },
  { at: 20, pool: null, angled: true, spin: true, mix: true, note: 'allMix' },
];
const tierOf = (r) => { let k = 0; TIERS.forEach((t, i) => { if (r >= t.at) k = i; }); return k; };
const DAILY_R = [0, 2, 3, 5, 6, 8, 10, 11, 13, 14, 17, 20]; // 오늘의 판 12판: 단계를 빨리 훑는다

function makeRound(r) {
  const T = TIERS[tierOf(r)];
  const pool = T.pool || KINDS;
  const kind = r === 0 ? 'circle' : pool[Math.floor(rand() * pool.length)];
  let spin = 0; let drift = 0; let blink = 0; let wobble = 0;
  if (T.spin) spin = (rand() < 0.5 ? -1 : 1) * Math.min(0.25 + (r - 8) * 0.04, 0.7);
  if (T.drift) drift = rnd(0.16, 0.26);
  if (T.blink) blink = 1;
  if (T.wobble) wobble = 1;
  if (T.mix) { const q = rand(); drift = q < 0.5 ? rnd(0.14, 0.24) : 0; blink = q > 0.35 && q < 0.75 ? 1 : 0; wobble = q > 0.6 ? 1 : 0; }
  return {
    kind,
    shape: normalize(SHAPES[kind]()),
    rot: r >= 2 ? rnd(0, TAU) : 0,
    spin,
    drift, dph: rnd(0, TAU), blink, wobble, wph: rnd(0, TAU),
    lineAng: T.angled ? rnd(-0.8, 0.8) : 0, // 0 이면 세로 선(법선이 x 축)
    pass: Math.max(0.55, 1.5 - r * 0.07), // 선이 한 번 지나가는 초, 판이 갈수록 빨라짐
    fl: 0,
  };
}

// ---------- 움직임 도우미 ----------
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (k) => 1 - (1 - k) ** 3;
const easeInCubic = (k) => k * k * k;
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const easeOutBack = (k) => { const c1 = 1.9; const c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ---------- 마스코트 「반듯이 / Halvo / 平平」(2026-12-08, 코드로 그림) ----------
// 1.7등신 통통한 반죽 아이(큰 머리, 뭉툭한 팔다리, 강조색 앞치마). 바뀌지 않는 상징: 「반반 두 색」. 이마의 머리띠와 앞치마가 한가운데에서
// 왼쪽 다홍 / 오른쪽 청록으로 딱 반씩 나뉜다('반으로 자르기' 규칙 그대로, 대리석 베이지 바탕과도 또렷이 갈린다). 12-08 판정으로 수평계 방울 상징은 뺐다(「고르미」와 겹침).
// 가운데 이음매는 표정이 바뀌어도 늘 한가운데. 기다릴 때는 칼선 쪽으로 눈이 따라간다. 신기록이면 띠에 금빛 테가 반짝인다.
// 표정 7: hello(인사) look(기다림) happy(잘함) record(딱 반·신기록) oops(실수) worried(X 하나 남음) sad(끝)
const MS = { skin0: '#fff3e2', skin1: '#f8d7ae', skin2: '#e4b07c', line: '#5a3420', ink: '#2e1c12', halfL: '#d8473f', halfR: '#17808a', seam: '#fff6e6' };
function star5(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i += 1) { const a = (i / 10) * TAU - Math.PI / 2; const q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath();
}
export function drawHalvo(g, s, mood, t, o = {}) {
  const look = Math.max(-1, Math.min(1, o.look || 0));
  const up = mood === 'happy' || mood === 'record';
  const sad = mood === 'sad'; const oops = mood === 'oops'; const worried = mood === 'worried';
  const breath = Math.sin(t * 2.4) * 0.02;
  let hop = 0; let tilt = 0; let jx = 0;
  if (mood === 'record') { hop = Math.abs(Math.sin(t * 8)) * s * 0.12; tilt = Math.sin(t * 8) * 0.06; }
  else if (mood === 'happy') hop = Math.abs(Math.sin(t * 6)) * s * 0.06;
  else if (mood === 'hello') tilt = Math.sin(t * 2.2) * 0.05;
  else if (oops) { jx = RM ? 0 : Math.sin(t * 38) * s * 0.025 * Math.max(0.2, 1 - t); tilt = -0.08; }
  else if (worried) jx = RM ? 0 : Math.sin(t * 22) * s * 0.006;
  else if (sad) tilt = 0.06;
  if (RM) hop *= 0.3;
  const lw = Math.max(1.2, s * 0.024);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = `rgba(60,36,20,${0.26 - Math.min(0.14, hop / s)})`;
  g.beginPath(); g.ellipse(0, s * 0.47, Math.max(1, s * (0.3 - (hop / s) * 0.6)), s * 0.05, 0, 0, TAU); g.fill();
  g.translate(jx, -hop); g.translate(0, s * 0.46); g.rotate(tilt); g.translate(0, -s * 0.46);
  const line = (w = 1) => { g.strokeStyle = MS.line; g.lineWidth = lw * w; g.stroke(); };
  // 발 둘
  for (const d of [-1, 1]) { g.fillStyle = MS.skin2; g.beginPath(); g.ellipse(d * s * 0.12, s * 0.42, s * 0.085, s * 0.05, 0, 0, TAU); g.fill(); line(); }
  // 팔 둘(뭉툭, 잘하면 위로, 인사는 한 팔 흔들기)
  const arm = (d, ang) => { g.save(); g.translate(d * s * 0.2, s * 0.2); g.rotate(ang); g.fillStyle = MS.skin1; g.beginPath(); g.ellipse(0, s * 0.075, s * 0.055, s * 0.09, 0, 0, TAU); g.fill(); line(); g.restore(); };
  const wave = Math.sin(t * 9);
  const rest = (d) => (sad ? -d * 0.12 : worried ? d * 0.5 : -d * 0.42);
  arm(-1, up ? 2.5 + wave * 0.15 : oops ? 1.9 : rest(-1));
  arm(1, mood === 'hello' ? -2.35 + wave * 0.4 : up ? -2.5 - wave * 0.15 : oops ? -1.9 : rest(1));
  // 몸 + 앞치마(강조색)
  const by = s * 0.27; const bw = s * 0.25 * (1 + breath); const bh = s * 0.17 * (1 - breath);
  g.fillStyle = MS.skin1; g.beginPath(); g.ellipse(0, by, bw, bh, 0, 0, TAU); g.fill();
  g.save(); g.clip();
  for (const d of [-1, 1]) { // 앞치마도 반반 두 색
    g.fillStyle = d < 0 ? MS.halfL : MS.halfR; g.beginPath(); g.moveTo(0, by - bh * 0.55); g.lineTo(d * bw * 0.5, by - bh * 0.55); g.lineTo(d * bw * 0.75, by + bh); g.lineTo(0, by + bh); g.closePath(); g.fill();
  }
  g.strokeStyle = MS.seam; g.lineWidth = lw * 0.6; g.beginPath(); g.moveTo(0, by - bh * 0.55); g.lineTo(0, by + bh); g.stroke();
  g.restore();
  g.beginPath(); g.ellipse(0, by, bw, bh, 0, 0, TAU); line();
  // 머리(크고 둥근 반죽)
  const hy = -s * 0.1 + breath * s * 0.3; const hrx = s * 0.36; const hry = s * 0.31;
  const hg = g.createRadialGradient(-hrx * 0.35, hy - hry * 0.45, s * 0.03, 0, hy, hrx * 1.1);
  hg.addColorStop(0, MS.skin0); hg.addColorStop(0.7, MS.skin1); hg.addColorStop(1, MS.skin2);
  g.fillStyle = hg; g.beginPath(); g.ellipse(0, hy, hrx, hry, 0, 0, TAU); g.fill();
  // 상징: 반반 두 색 머리띠(왼쪽 다홍 / 오른쪽 청록, 한가운데 이음매)
  const bandY = hy - hry * 0.45; const bandH = s * 0.11;
  g.save(); g.beginPath(); g.ellipse(0, hy, hrx, hry, 0, 0, TAU); g.clip();
  g.fillStyle = MS.halfL; g.fillRect(-hrx, bandY - bandH / 2, hrx, bandH);
  g.fillStyle = MS.halfR; g.fillRect(0, bandY - bandH / 2, hrx, bandH);
  g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(-hrx, bandY - bandH / 2, hrx * 2, s * 0.018);
  g.strokeStyle = MS.line; g.lineWidth = lw * 0.7; g.beginPath(); for (const k of [-1, 1]) { g.moveTo(-hrx, bandY + k * bandH / 2); g.lineTo(hrx, bandY + k * bandH / 2); } g.stroke();
  g.strokeStyle = MS.seam; g.lineWidth = lw * 0.75; g.beginPath(); g.moveTo(0, bandY - bandH / 2); g.lineTo(0, bandY + bandH / 2); g.stroke();
  if (mood === 'record') { g.strokeStyle = `rgba(255,207,74,${0.6 + 0.4 * Math.sin(t * 9)})`; g.lineWidth = lw * 0.9; g.beginPath(); for (const k of [-1, 1]) { g.moveTo(-hrx, bandY + k * bandH / 2); g.lineTo(hrx, bandY + k * bandH / 2); } g.stroke(); } // 두 색은 가리지 않고 위아래 테만 금빛
  g.restore();
  g.beginPath(); g.ellipse(0, hy, hrx, hry, 0, 0, TAU); line();
  // 머리 위 반죽 꼬리 한 가닥
  g.beginPath(); g.arc(s * 0.035, hy - hry - s * 0.035, s * 0.04, Math.PI * 0.75, Math.PI * 2.35); line(0.95);
  // 얼굴
  const ey = hy + hry * 0.14; const ex = s * 0.13; const lx = look * s * 0.035;
  g.fillStyle = 'rgba(240,110,110,.42)';
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * s * 0.22, ey + s * 0.075, s * 0.055, s * 0.033, 0, 0, TAU); g.fill(); }
  g.fillStyle = MS.ink; g.strokeStyle = MS.ink; g.lineWidth = Math.max(1.4, s * 0.03);
  const blink = (mood === 'look' || mood === 'hello') && (t % 3.4) > 3.27;
  if (up && mood === 'happy') { for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex + lx, ey + s * 0.015, s * 0.04, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
  else if (mood === 'record') { for (const d of [-1, 1]) { star5(g, d * ex, ey, s * 0.06); g.fillStyle = '#ffc93a'; g.fill(); g.strokeStyle = MS.ink; g.lineWidth = Math.max(1, s * 0.016); g.stroke(); } g.lineWidth = Math.max(1.4, s * 0.03); g.fillStyle = MS.ink; }
  else if (oops) { for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex - d * s * 0.04, ey - s * 0.035); g.lineTo(d * ex + d * s * 0.025, ey); g.lineTo(d * ex - d * s * 0.04, ey + s * 0.035); g.stroke(); } }
  else if (blink) { for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex + lx - s * 0.035, ey); g.lineTo(d * ex + lx + s * 0.035, ey); g.stroke(); } }
  else {
    const er = worried ? 0.034 : sad ? 0.038 : 0.042; const sy = sad ? s * 0.012 : 0; // 슬픔: 두 눈을 똑같이 뜨고 조금 처지게(윙크로 안 읽히게)
    for (const d of [-1, 1]) {
      g.beginPath(); g.ellipse(d * ex + lx, ey + sy, s * er * 0.85, s * er, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + lx - s * 0.012, ey + sy - s * 0.015, s * 0.012, 0, TAU); g.fill(); g.fillStyle = MS.ink;
    }
  }
  if (worried || sad) { g.lineWidth = Math.max(1.2, s * 0.022); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex - d * s * 0.05, ey - s * (sad ? 0.085 : 0.09)); g.lineTo(d * ex + d * s * 0.04, ey - s * (sad ? 0.045 : 0.065)); g.stroke(); } }
  // 입
  const my = ey + s * 0.095; g.lineWidth = Math.max(1.3, s * 0.026);
  if (mood === 'record' || mood === 'hello' || mood === 'happy') {
    const w = mood === 'record' ? 0.075 : mood === 'happy' ? 0.065 : 0.05;
    g.beginPath(); g.moveTo(-s * w, my - s * 0.01); g.quadraticCurveTo(0, my + s * w * 1.5, s * w, my - s * 0.01); g.closePath(); g.fill();
    g.fillStyle = '#f0788c'; g.beginPath(); g.ellipse(0, my + s * w * 0.5, s * w * 0.45, s * w * 0.25, 0, 0, TAU); g.fill(); g.fillStyle = MS.ink;
  } else if (oops) {
    g.beginPath(); g.moveTo(-s * 0.05, my); for (let i = 1; i <= 4; i += 1) g.lineTo(-s * 0.05 + i * s * 0.025, my + (i % 2 ? -s * 0.015 : s * 0.01)); g.stroke();
  } else if (worried) { g.beginPath(); g.ellipse(0, my + s * 0.005, s * 0.02, s * 0.026, 0, 0, TAU); g.fill(); }
  else if (sad) { g.beginPath(); g.arc(0, my + s * 0.04, s * 0.045, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else { g.beginPath(); g.arc(0, my - s * 0.02, s * 0.035, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  // 덧붙임: 식은땀(실수·걱정), 눈물(끝), 반짝(기록)
  if (oops || worried) {
    const dy = ((t * 0.8) % 1) * s * 0.05; g.fillStyle = 'rgba(110,190,240,.95)';
    const sx = hrx * 0.82; const sy = hy - hry * 0.1 + dy;
    g.beginPath(); g.moveTo(sx, sy - s * 0.05); g.quadraticCurveTo(sx + s * 0.035, sy, sx, sy + s * 0.012); g.quadraticCurveTo(sx - s * 0.035, sy, sx, sy - s * 0.05); g.fill();
  }
  if (sad) { // 눈물도 두 눈 아래 같은 자리, 같은 박자
    const dy = ((t * 0.6) % 1) * s * 0.05; g.fillStyle = 'rgba(70,170,235,.95)';
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * (ex + s * 0.005), ey + s * 0.075 + dy, s * 0.016, s * 0.025, 0, 0, TAU); g.fill(); }
  }
  if (mood === 'record') {
    const k = 0.5 + 0.5 * Math.sin(t * 8); g.fillStyle = '#ffcf4a';
    star5(g, -hrx * 1.05, hy - hry * 0.8, s * (0.04 + k * 0.03)); g.fill();
    star5(g, hrx * 1.08, hy - hry * 0.95, s * (0.07 - k * 0.03)); g.fill();
  }
  g.restore();
}

// ---------- 게임 상태 ----------
let ui; let ctx; let W; let H; let cx; let cy; let S; let D = 10; let DPR = 1;
let state = 'idle'; let round = 0; let rd; let u = 0.2; let dirU = 1; let score = 0; let strikes = 0; let cut = null;
let tState = 0; let clock = 0; let lineA = 0; let lastFl = -1;
let pieces = []; let parts = []; let rings = [];
const fx = { flash: 0, shake: 0, red: 0, burst: 0, slow: -1, slash: 0 };
let strikeAnim = null; const slotPop = [-9, -9, -9];
let result = null; let combo = 0; let maxCombo = 0; let accSum = 0; let accN = 0; let comboAt = -9; let noteT = -9; let noteKey = ''; let feverOn = false;
const mas = { mood: 'look', t: 0 };
let bgCanvas = null; let motes = []; let cache = {};
let sparkT = 0;
let flares = []; // 빛 그림 효과(별빛·광선·반짝 가루). 그림이 오면 쓰고 없으면 건너뜀
// 시작 화면 뒤 살아 있는 장면: 껍데기 덮개가 떠 있는 동안 게임이 스스로 딱 반을 잘라 보인다(점수·소리·미션 없음)
let demo = true; let demoU = 0.5; let demoPrevU = 0; const view = { k: 0 }; let scene = null; let sceneAt = -9; let plateCan = null;
const SHX = 0.5; // 그림자 오른쪽 밀림(D 배)
const DROP_T = 0.6; const OUT_T = 0.38; const MAXP = 200; // 파티클 200 이하(디자인 규칙)

// 2026-12-08 저장 칸(모두 mg.halve. 로 시작, 개인정보 없음): mode(0 클래식 1 오늘의 판 2 한 번에) ach(업적 목록) theme(고른 접시) seen(본 모양 목록) daily({d, s} 오늘 최고)
const KP = 'mg.halve.';
const ld = (k, d) => { try { const v = localStorage.getItem(KP + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const sv = (k, v) => { try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } };
const ACH_IDS = ['perf1', 'perf3', 'c5', 'c10', 's500', 's1000', 'r15', 'r25', 'daily', 'shapes'];
const MODE_KEYS = ['modeClassic', 'modeDaily', 'modeSharp'];
const DAILY_N = 12;
let mode = Math.max(0, Math.min(2, Number(ld('mode', 0)) || 0));
let achList = (() => { const a = ld('ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
let seenKinds = (() => { const a = ld('seen', []); return Array.isArray(a) ? a.filter((x) => KINDS.includes(x)) : []; })();
// 접시 4벌(열리는 것: 업적 수). 대리석 사진 위에서 케이크가 먼저 보이게 접시는 한 톤, 테두리만 다르게
const PLATES = [
  { rim: '#cdc3b6', in0: '#f6f2eb', in1: '#dcd3c6', gloss: 'rgba(255,255,255,.75)', ring: null, vein: true }, // 대리석(2026-12-10: 옛 어두운 테마의 짙은 회색 → 이름대로 따뜻한 회백 돌 접시 + 결)
  { rim: '#6b4426', in0: '#9c6c45', in1: '#6c4426', gloss: 'rgba(255,232,200,.24)', ring: '#c99766' },
  { rim: '#c9d1dc', in0: '#ffffff', in1: '#e6ebf1', gloss: 'rgba(255,255,255,.7)', ring: '#3d6fb0' },
  { rim: '#1c223d', in0: '#323a66', in1: '#1b213c', gloss: 'rgba(255,255,255,.14)', ring: '#d9a93a' },
];
const PLATE_NEED = [0, 2, 5, 8];
let themeI = Math.max(0, Math.min(3, Number(ld('theme', 0)) || 0));
if (achList.length < PLATE_NEED[themeI]) themeI = 0;
let perfN = 0; let paced = false; let bestAtStart = 0; let dailyDone = false;
const maxStrikes = () => (mode === 2 ? 1 : 3);

// 껍데기의 알림 자리(.toasts)에 같은 모양으로 짧은 글을 띄운다
function note(text) {
  const box = document.querySelector('.toasts'); if (!box) return;
  const d = document.createElement('div'); d.className = 'toast'; const sp = document.createElement('span'); sp.textContent = text; d.appendChild(sp);
  box.appendChild(d);
  setTimeout(() => d.classList.add('out'), 2400); setTimeout(() => d.remove(), 2900);
}
function unlock(id) {
  if (demo || achList.includes(id)) return;
  const before = achList.length;
  achList.push(id); sv('ach', achList);
  note(ui.t('ach', { name: ui.t(`a_${id}`) }));
  PLATE_NEED.forEach((n, i) => { if (i > 0 && before < n && achList.length >= n) setTimeout(() => note(ui.t('themeNew', { name: ui.t(`th${i}`) })), 600); });
  sound.beep(1180, 0.08, 'triangle', 0.06);
}
function markSeen(kind) {
  if (demo || seenKinds.includes(kind)) return;
  seenKinds.push(kind); sv('seen', seenKinds);
  if (seenKinds.length >= KINDS.length) unlock('shapes');
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  cx = W / 2; S = Math.min(W * 0.35, H * 0.27); cy = H * 0.47;
  D = Math.max(7, S * 0.085);
  buildBg(); buildPlate(); buildBlade(); buildLight(); buildCache();
}

// 배경(그라데이션·식탁 무늬·접시)은 한 번만 그려 둔다
// 접시는 따로 한 장으로 그려 둔다(시작 화면에서는 장면 칸에 맞게 줄여 그린다)
function buildPlate() {
  const P = S * 1.3; const M = 60; const sz = (P + M) * 2;
  const c = plateCan || document.createElement('canvas'); plateCan = c;
  c.width = Math.max(1, Math.round(sz * DPR)); c.height = Math.max(1, Math.round(sz * DPR));
  const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const x = sz / 2; const y = sz / 2 - 6; const oy = cy - (cy + D * 0.6); // 접시 가운데 기준
  const PL = PLATES[themeI];
  // 그림자는 왼쪽 위 창빛 반대쪽(오른쪽 아래)으로: 넓고 옅은 그늘 + 작업대에 닿는 짧고 짙은 그늘(미리 한 번만 그림)
  g.save(); g.shadowColor = LIGHT ? 'rgba(70,45,20,.32)' : 'rgba(6,5,20,.55)'; g.shadowBlur = 34 * DPR; g.shadowOffsetX = 9 * DPR; g.shadowOffsetY = 13 * DPR;
  g.fillStyle = PL.rim; g.beginPath(); g.arc(x, y, P, 0, TAU); g.fill(); g.restore();
  g.save(); g.shadowColor = LIGHT ? 'rgba(60,36,18,.34)' : 'rgba(6,5,20,.5)'; g.shadowBlur = 5 * DPR; g.shadowOffsetX = 2 * DPR; g.shadowOffsetY = 3 * DPR;
  g.fillStyle = PL.rim; g.beginPath(); g.arc(x, y, P, 0, TAU); g.fill(); g.restore();
  let grd = g.createRadialGradient(x - P * 0.25, y + oy - P * 0.35, P * 0.1, x, y + oy, P);
  grd.addColorStop(0, PL.in0); grd.addColorStop(1, PL.in1);
  g.fillStyle = grd; g.beginPath(); g.arc(x, y, P, 0, TAU); g.fill();
  if (PL.vein) { // 대리석 결: 옅은 회갈색 곡선 몇 줄(정해진 값이라 늘 같은 무늬)
    g.save(); g.beginPath(); g.arc(x, y, P, 0, TAU); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < 4; i += 1) { // 한쪽 가장자리에서 들어와 천천히 굽이치며 건너가는 가는 결(정해진 사인 값으로 늘 같은 모양)
      let a = 2.3 + i * 0.55; let px = x + Math.cos(a) * P * 1.02; let py = y + Math.sin(a) * P * 1.02; let dir = a + Math.PI + 0.35 * Math.sin(i * 2.7);
      const step = P * 0.07; const pts = [[px, py]];
      for (let k = 0; k < 34; k += 1) { dir += 0.16 * Math.sin(k * 0.55 + i * 1.9) + 0.05 * Math.sin(k * 1.7 + i); px += Math.cos(dir) * step; py += Math.sin(dir) * step; pts.push([px, py]); }
      for (const [w, al] of [[2.6, 0.035], [1 + (i % 2) * 0.5, 0.09]]) { // 번진 결 + 가는 심
        g.strokeStyle = `rgba(140,118,96,${al})`; g.lineWidth = w; g.lineJoin = 'round';
        g.beginPath(); pts.forEach(([qx, qy], k) => (k ? g.lineTo(qx, qy) : g.moveTo(qx, qy))); g.stroke();
      }
    }
    g.restore();
  }
  // 테 빗면: 왼쪽 위는 창빛, 오른쪽 아래는 옅은 그늘
  g.lineCap = 'round'; g.lineWidth = 2.2;
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x, y, P - 1.2, Math.PI * 0.95, Math.PI * 1.55); g.stroke();
  g.strokeStyle = LIGHT ? 'rgba(70,45,20,.2)' : 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x, y, P - 1.2, -Math.PI * 0.05, Math.PI * 0.55); g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(x, y, P - 1.5, 0, TAU); g.stroke();
  if (PL.ring) { g.strokeStyle = PL.ring; g.lineWidth = Math.max(2, P * 0.025); g.beginPath(); g.arc(x, y, P * 0.93, 0, TAU); g.stroke(); }
  grd = g.createRadialGradient(x, y, P * 0.5, x, y, P * 0.8);
  const well = themeI === 3 || !LIGHT ? '20,18,45' : '90,60,30'; // 오목한 안쪽 그늘: 밝은 접시는 남색 대신 따뜻한 갈색
  grd.addColorStop(0, `rgba(${well},0)`); grd.addColorStop(1, `rgba(${well},${themeI === 3 || !LIGHT ? 0.22 : 0.14})`);
  g.fillStyle = grd; g.beginPath(); g.arc(x, y, P * 0.8, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y + 1, P * 0.8, 0, TAU); g.stroke();
  g.strokeStyle = PL.gloss; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(x, y, P * 0.86, Math.PI * 1.08, Math.PI * 1.38); g.stroke();
  plateCan.sz = sz; plateCan.oy = 6;
}
function drawPlate() {
  if (!plateCan) return;
  const py = cy + D * 0.6; const z = plateCan.sz;
  ctx.drawImage(plateCan, cx - z / 2, py - z / 2 + plateCan.oy, z, z);
}

function buildBg() {
  const c = bgCanvas || document.createElement('canvas'); bgCanvas = c;
  c.width = Math.max(1, Math.round((W + 16) * DPR)); c.height = Math.max(1, Math.round((H + 16) * DPR));
  const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 8 * DPR, 8 * DPR);
  let grd = g.createLinearGradient(0, 0, 0, H);
  if (LIGHT) { grd.addColorStop(0, '#f8eedd'); grd.addColorStop(0.55, '#f1e3cb'); grd.addColorStop(1, '#e2cfb0'); }
  else { grd.addColorStop(0, '#363859'); grd.addColorStop(0.55, '#2b2d47'); grd.addColorStop(1, '#1b1c31'); }
  g.fillStyle = grd; g.fillRect(-8, -8, W + 16, H + 16);
  if (ART.bg) { // 찻상 그림: 화면을 덮게 맞추고, 가운데(접시 자리)는 어둡게 눌러 케이크보다 튀지 않게(배경은 화려, 놀이 요소가 먼저)
    const im = ART.bg; const kk = Math.max((W + 16) / im.width, (H + 16) / im.height); const iw = im.width * kk; const ih = im.height * kk;
    g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
    if (!LIGHT) { g.fillStyle = 'rgba(20,18,45,.2)'; g.fillRect(-8, -8, W + 16, H + 16); }
    const cg = g.createRadialGradient(cx, cy, S * 0.8, cx, cy, Math.max(W, H) * 0.62);
    cg.addColorStop(0, LIGHT ? 'rgba(255,250,240,.25)' : 'rgba(24,22,48,.55)'); cg.addColorStop(1, LIGHT ? 'rgba(255,250,240,0)' : 'rgba(24,22,48,0)');
    g.fillStyle = cg; g.fillRect(-8, -8, W + 16, H + 16);
  }
  grd = g.createRadialGradient(cx, cy - S * 1.3, 0, cx, cy - S * 1.3, H * 0.75);
  grd.addColorStop(0, 'rgba(255,236,214,.13)'); grd.addColorStop(1, 'rgba(255,236,214,0)');
  g.fillStyle = grd; g.fillRect(-8, -8, W + 16, H + 16);
  g.fillStyle = ART.bg || LIGHT ? 'rgba(255,255,255,0)' : 'rgba(255,255,255,.035)'; // 식탁보 점무늬(밝은 바탕·사진에는 없음)
  if (!LIGHT && !ART.bg) for (let y = 4; y < H + 8; y += 22) for (let x = (Math.round(y / 22) % 2) * 11 - 2; x < W + 8; x += 22) { g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); }
  grd = g.createRadialGradient(cx, H * 0.45, Math.min(W, H) * 0.35, cx, H * 0.45, Math.max(W, H) * 0.8);
  grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, LIGHT ? 'rgba(70,45,20,.22)' : 'rgba(0,0,0,.4)');
  g.fillStyle = grd; g.fillRect(-8, -8, W + 16, H + 16);
  if (!motes.length) {
    motes = Array.from({ length: 18 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: rnd(1.5, 5), sp: rnd(0.006, 0.02), ph: rnd(0, TAU), col: LIGHT ? ['255,244,222', '255,236,200'][i % 2] : ['255,184,203', '182,240,222', '255,218,140', '203,197,255'][i % 4], a: rnd(0.08, 0.2) })); // 밝은 화면: 창빛 먼지(따뜻한 흰빛)
  }
}

// 케이크 그림자: 흐림은 판마다(또는 자를 때) 한 번만 작은 캔버스에 그려 둔다. 게임 중에는 shadowBlur 를 쓰지 않는다
function shadowSprite(pts) {
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (const [x, y] of pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  const pad = 22; const w = x1 - x0 + pad * 2; const h = y1 - y0 + pad * 2;
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * DPR)); c.height = Math.max(1, Math.ceil(h * DPR));
  const g = c.getContext('2d'); g.scale(DPR, DPR);
  const far = 4000; // 모양은 화면 밖에 그리고 그림자만 안으로 떨어뜨린다
  g.shadowColor = LIGHT ? 'rgba(60,36,18,.44)' : 'rgba(8,6,24,.5)'; g.shadowBlur = 16 * DPR; g.shadowOffsetX = far * DPR;
  g.translate(pad - x0 - far, pad - y0);
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = '#000'; g.fill();
  return { c, x: x0 - pad, y: y0 - pad, w, h };
}
function drawShadow(sh, rot = 0, alpha = 1, scale = 1) {
  if (!sh || alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.translate(cx + ((rd && rd.ox) || 0) + D * SHX, cy + D * 1.15); if (rot) ctx.rotate(rot); if (scale !== 1) ctx.scale(scale, scale * 0.96); ctx.translate(-cx, -cy); // 창빛이 왼쪽 위라 그림자는 오른쪽 아래로
  ctx.drawImage(sh.c, sh.x, sh.y, sh.w, sh.h);
  ctx.restore();
}

// ---------- 쇠칼 칼선·창빛(2026-12-10, 미리 그림) ----------
// 칼선은 놀이 판단 도구라 또렷하게: 흰 테 + 짙은 갈색 날 테두리 + 쇠 빛 심(위 밝음 → 아래 회청). 길이 쪽 양 끝만 옅어지므로 길이로 늘려 그려도 된다.
// 게임 중에는 그라데이션을 새로 만들지 않고 이 그림들만 돌려 그린다.
const BL = 512; const BT = 28;
let bladeCan = null; let bladeShadow = null; let glintCan = null; let lightCan = null;
function endFade(g, w, h) {
  const f = g.createLinearGradient(0, 0, w, 0);
  f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(0.14, 'rgba(0,0,0,1)'); f.addColorStop(0.86, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}
function buildBlade() {
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(BL * DPR); c.height = Math.round(BT * DPR); const g = c.getContext('2d'); g.scale(DPR, DPR); return [c, g]; };
  const m = BT / 2;
  let [c, g] = mk();
  g.fillStyle = 'rgba(255,252,244,.42)'; g.fillRect(0, m - 5.5, BL, 11); // 바탕과 가르는 옅은 흰 테(초코·블루베리 위에서도 보이게)
  g.fillStyle = LIGHT ? 'rgba(58,40,26,.8)' : 'rgba(20,16,40,.8)'; g.fillRect(0, m - 2.6, BL, 5.2); // 날 테두리
  const st = g.createLinearGradient(0, m - 1.6, 0, m + 1.6);
  st.addColorStop(0, '#ffffff'); st.addColorStop(0.45, '#eef1f3'); st.addColorStop(1, '#98a4ae');
  g.fillStyle = st; g.fillRect(0, m - 1.6, BL, 3.2); // 쇠 빛 심
  endFade(g, BL, BT); bladeCan = c;
  [c, g] = mk(); // 칼날 그림자(오른쪽 아래로 떨어뜨려 그린다)
  const far = 4000; g.shadowColor = LIGHT ? 'rgba(60,36,18,.32)' : 'rgba(0,0,0,.4)'; g.shadowBlur = 4 * DPR; g.shadowOffsetX = far * DPR;
  g.fillStyle = '#000'; g.fillRect(-far, m - 2.5, BL, 5); g.shadowColor = 'transparent';
  endFade(g, BL, BT); bladeShadow = c;
  const G = 48; [c, g] = [document.createElement('canvas'), null]; c.width = c.height = Math.round(G * DPR); g = c.getContext('2d'); g.scale(DPR, DPR);
  const rg = g.createRadialGradient(G / 2, G / 2, 0, G / 2, G / 2, G / 2); // 햇빛 반짝: 따뜻한 흰 점 + 가는 십자 빛살
  rg.addColorStop(0, 'rgba(255,255,250,1)'); rg.addColorStop(0.22, `rgba(${LASER},.7)`); rg.addColorStop(1, `rgba(${LASER},0)`);
  g.fillStyle = rg; g.beginPath(); g.arc(G / 2, G / 2, G / 2, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,253,245,.85)'; g.fillRect(2, G / 2 - 0.6, G - 4, 1.2); g.fillRect(G / 2 - 0.6, 6, 1.2, G - 12);
  glintCan = c; glintCan.sz = G;
}
// 케이크 윗면 창빛: 왼쪽 위가 밝고 오른쪽 아래가 아주 조금 그늘(세상에 고정된 빛이라 모양이 돌아도 빛은 그대로)
function buildLight() {
  const sz = Math.ceil(S * 3.2); const c = document.createElement('canvas'); c.width = c.height = Math.max(1, sz); // 부드러운 빛이라 1배 해상도로 충분(메모리 절약)
  const g = c.getContext('2d'); const o = sz / 2;
  let rg = g.createRadialGradient(o - S * 0.5, o - S * 0.6, 0, o - S * 0.5, o - S * 0.6, S * 1.25);
  rg.addColorStop(0, 'rgba(255,255,252,.3)'); rg.addColorStop(0.55, 'rgba(255,255,252,.1)'); rg.addColorStop(1, 'rgba(255,255,252,0)');
  g.fillStyle = rg; g.fillRect(0, 0, sz, sz);
  rg = g.createRadialGradient(o + S * 0.75, o + S * 0.7, 0, o + S * 0.75, o + S * 0.7, S * 1.1);
  rg.addColorStop(0, 'rgba(90,50,20,.1)'); rg.addColorStop(1, 'rgba(90,50,20,0)');
  g.fillStyle = rg; g.fillRect(0, 0, sz, sz);
  lightCan = c; lightCan.sz = sz;
}
// 자른 조각의 단면: 자른 선 위 두 점을 옆면 높이만큼 내려 빵 속 색 + 가운데 크림 한 줄(앞을 보는 면만 윗면 아래로 드러난다)
function cutFace(poly, cl, f) {
  const [nx, ny] = cl.n; const tx = -ny; const ty = nx; let a = null; let b = null; let ta = Infinity; let tb = -Infinity;
  for (const p of poly) {
    if (Math.abs(p[0] * nx + p[1] * ny - cl.d) > 0.6) continue;
    const q = p[0] * tx + p[1] * ty; if (q < ta) { ta = q; a = p; } if (q > tb) { tb = q; b = p; }
  }
  if (!a || !b || a === b) return;
  const quad = (k0, k1) => { ctx.beginPath(); ctx.moveTo(a[0], a[1] + D * k0); ctx.lineTo(b[0], b[1] + D * k0); ctx.lineTo(b[0], b[1] + D * k1); ctx.lineTo(a[0], a[1] + D * k1); ctx.closePath(); };
  quad(0, 1); ctx.fillStyle = f.hi; ctx.fill();
  quad(0.4, 0.62); ctx.fillStyle = 'rgba(255,250,238,.95)'; ctx.fill();
  quad(0.62, 0.7); ctx.fillStyle = f.top; ctx.globalAlpha *= 0.6; ctx.fill(); ctx.globalAlpha /= 0.6;
}

// 판마다 맛 색과 그림자 스프라이트를 미리 만든다(윗면·옆면은 그라데이션 없는 면 색)
function buildCache() {
  if (!rd || !ctx) return;
  const f = FLAVORS[rd.fl];
  const flat = rd.shape.map(([x, y]) => [cx + x * S, cy + y * S]); // 돌기 전 모양(그릴 때 돌린다)
  cache = { f, sh: shadowSprite(flat) };
}

function worldPoly() {
  const c = Math.cos(rd.rot); const s = Math.sin(rd.rot);
  const ox = cx + (rd.ox || 0);
  return rd.shape.map(([x, y]) => [ox + (x * c - y * s) * S, cy + (x * s + y * c) * S]);
}
function lineNormal() { return [Math.cos(rd.lineAng), Math.sin(rd.lineAng)]; }
function lineD(poly, n) {
  let lo = Infinity; let hi = -Infinity;
  poly.forEach(([x, y]) => { const p = x * n[0] + y * n[1]; lo = Math.min(lo, p); hi = Math.max(hi, p); });
  const m = (hi - lo) * 0.03; lo -= m; hi += m;
  return lo + (hi - lo) * u;
}
// 선이 모양 테두리와 만나는 양 끝 점
function chord(poly, n, d) {
  const out = [];
  for (let i = 0, k = poly.length; i < k; i += 1) {
    const a = poly[i]; const b = poly[(i + 1) % k];
    const sa = a[0] * n[0] + a[1] * n[1] - d; const sb = b[0] * n[0] + b[1] * n[1] - d;
    if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  if (out.length < 2) return [];
  const tx = -n[1]; const ty = n[0];
  out.sort((p, q) => (p[0] * tx + p[1] * ty) - (q[0] * tx + q[1] * ty));
  return [out[0], out[out.length - 1]];
}
// (cx,cy) 에서 선 위로 가장 가까운 점
function nearOnLine(n, d) { const k = n[0] * cx + n[1] * cy - d; return [cx - n[0] * k, cy - n[1] * k]; }

function reset() {
  demo = false;
  combo = 0; maxCombo = 0; accSum = 0; accN = 0; noteT = -9; feverOn = false; ui.fever(false);
  round = 0; score = 0; strikes = 0; parts = []; rings = []; flares = []; strikeAnim = null; result = null;
  slotPop.fill(-9); fx.flash = 0; fx.shake = 0; fx.red = 0; fx.burst = 0; fx.slash = 0; fx.slow = -1;
  perfN = 0; paced = false; dailyDone = false; bestAtStart = (() => { try { return Number(JSON.parse(localStorage.getItem('mg.best.halve'))) || 0; } catch { return 0; } })();
  mas.mood = 'look'; mas.t = 0; next();
}
function pickFlavor() { let f; do f = Math.floor(rand() * FLAVORS.length); while (f === lastFl); lastFl = f; return f; }
function next() {
  const daily = !demo && mode === 1;
  const r = demo ? 2 + (round % 6) : daily ? DAILY_R[Math.min(round, DAILY_N - 1)] : round;
  seedFn = daily ? seeded(`halve|${kstDay()}|${round}`) : null;
  rd = makeRound(r); rd.fl = pickFlavor(); seedFn = null;
  rd.ox = 0; rd.tt = 0;
  if (demo) { rd.spin = 0; rd.drift = 0; rd.blink = 0; rd.wobble = 0; }
  buildCache();
  u = Math.random() < 0.5 ? 0 : 1; dirU = u ? -1 : 1; cut = null; pieces = []; result = null;
  state = 'drop'; tState = 0; lineA = 0;
  if (demo) { demoU = halfU(); demoPrevU = u; return; }
  markSeen(rd.kind);
  if (round + 1 >= 15) unlock('r15');
  if (round + 1 >= 25) unlock('r25');
  const T = TIERS[tierOf(r)];
  if (T.note && (daily ? (round === 0 ? false : tierOf(DAILY_R[round - 1]) !== tierOf(r)) : r === T.at)) { noteT = clock; noteKey = T.note; }
}
// 넓이가 딱 반이 되는 선 자리(u)를 반으로 나눠 찾는다(시작 화면 시범용)
function halfU() {
  const poly = worldPoly(); const n = lineNormal(); const save = u; let lo = 0; let hi = 1;
  for (let i = 0; i < 28; i += 1) { u = (lo + hi) / 2; const r = splitAreas(poly, n[0], n[1], lineD(poly, n)); if (r.a / r.total < 0.5) lo = u; else hi = u; }
  const out = (lo + hi) / 2; u = save; return out;
}

// ---------- 파티클 ----------
function emit(p) { if (parts.length < MAXP) parts.push(p); }
const PK = RM ? 0.3 : 1;
function crumbs(a, b, n, f) {
  const cols = [f.top, f.base, f.hi, f.deep];
  for (let i = 0; i < Math.round(24 * PK); i += 1) {
    const k = Math.random(); const sg = Math.random() < 0.5 ? -1 : 1; const sp = rnd(30, 150);
    emit({ k: 'dot', x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, vx: n[0] * sg * sp + rnd(-30, 30), vy: n[1] * sg * sp + rnd(-220, -50), g: 900, life: rnd(0.5, 0.95), max: 0.95, r: rnd(1.6, 4), col: cols[i % 4] });
  }
  for (let i = 0; i < Math.round(12 * PK); i += 1) {
    const e = i % 2 ? a : b; const ang = rnd(0, TAU); const sp = rnd(120, 380);
    emit({ k: 'spark', x: e[0], y: e[1], vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 200, life: rnd(0.2, 0.4), max: 0.4, r: rnd(1, 2), col: i % 3 ? `rgb(${LASER})` : '#ffffff' });
  }
}
function confetti(x, y, n) {
  const cols = [GOLD, '#ffe9a8', '#ffb8cb', '#b6f0de', '#ffffff', '#cbc5ff'];
  for (let i = 0; i < Math.round(n * PK); i += 1) {
    emit({ k: 'conf', x: x + rnd(-20, 20), y, vx: rnd(-340, 340), vy: rnd(-680, -260), g: 760, drag: 1.6, life: rnd(1.1, 1.8), max: 1.8, r: rnd(3, 6), col: cols[i % cols.length], rot: rnd(0, TAU), vr: rnd(-12, 12) });
  }
}
// 빛 그림 효과: 별빛(딱 반·아주 좋아요), 광선(딱 반), 반짝 가루(딱 반). 그림이 있을 때만, 한 번에 8개 안
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: RM ? 0.3 : kind === 'rays' ? 0.8 : 0.55, s: size, kind });
}
function ring(x, y, r0, r1, life, col, w = 3) { rings.push({ x, y, r0, r1, t: 0, life, col, w }); }

// ---------- 자르기 ----------
function doCut(src) {
  if (state !== 'aim') return;
  if (demo && src !== 'auto') return; // 시작 화면 시범은 스스로만 자른다(스페이스 키도 막음)
  const poly = worldPoly(); const n = lineNormal(); const d = lineD(poly, n);
  const r = splitAreas(poly, n[0], n[1], d);
  const pa = (r.a / r.total) * 100; const pb = 100 - pa;
  const dev = Math.abs(pa - 50);
  const strike = dev > STRIKE_DEV;
  const pts = (dev < 0.5 ? 100 : Math.max(0, Math.round(100 - 12 * dev))) * (mode === 2 && !demo ? 2 : 1); // 한 번에 모드는 2배
  const perfect = !strike && dev < 0.5;
  accSum += Math.max(0, 100 - 2 * dev); accN += 1;
  cut = { ...r, n, d, pa, pb, dev, strike, perfect, ca: centroid(r.A.length > 2 ? r.A : poly), cb: centroid(r.B.length > 2 ? r.B : poly), rot: rd.rot };
  const to = perfect ? 18 : strike ? 9 : 14;
  pieces = [[r.A, cut.ca, -1], [r.B, cut.cb, 1]].filter(([p]) => p.length > 2).map(([p, c, sg]) => ({
    pts: p, c, sg, sh: shadowSprite(p), o: 0, v: perfect ? 420 : 380, to, a: 0, w: sg * rnd(0.8, 1.8), ta: sg * rnd(0.03, 0.08) * (strike ? 0.5 : 1),
  }));
  tState = 0; state = 'split';
  fx.slash = 1; // 화면 번쩍임은 껍데기(ui.flash, 1초 3번 상한)에 맡긴다
  const ch = chord(poly, n, d);
  if (ch.length === 2) crumbs(ch[0], ch[1], n, cache.f);
  if (!demo && !strike && ch.length === 2) { // 빛 그림 효과(점수와 상관없는 겉 효과)
    const mx = (ch[0][0] + ch[1][0]) / 2; const my = (ch[0][1] + ch[1][1]) / 2;
    if (perfect) { addFlare(mx, my, S * 2.6, 'rays'); addFlare(ch[0][0], ch[0][1], S * 0.8, 'spark'); addFlare(ch[1][0], ch[1][1], S * 0.8, 'spark'); addFlare(mx, my - S * 0.2, S * 1.5, 'glitter'); }
    else if (dev < 2) addFlare(mx, my, S * 0.9, 'spark');
  }
  if (demo) { accSum = 0; accN = 0; ring(cx, cy, S * 0.4, S * 1.7, 0.8, '255,207,74', 3); return; }
  sound.beep(1900, 0.035, 'square', 0.035); sound.beep(700, 0.07, 'triangle', 0.06);
  if (strike) {
    strikes += 1; result = { kind: 'strike' };
    strikeAnim = { t: 0, i: strikes - 1 };
    fx.red = 1; fx.shake = RM ? 0 : 1;
    mas.mood = 'oops'; mas.t = 0;
    sound.beep(160, 0.25, 'sawtooth', 0.1); buzz(60);
    ui.feel('fail', { sound: false, shake: false, vibrate: false });
    combo = 0; if (feverOn) { feverOn = false; ui.fever(false); }
  } else {
    score += pts; ui.setScore(score);
    if (score >= 500) unlock('s500');
    if (score >= 1000) unlock('s1000');
    result = { kind: perfect ? 'perfect' : dev < 2 ? 'great' : 'good', pts };
    if (dev < 2) {
      combo += 1; comboAt = clock; maxCombo = Math.max(maxCombo, combo);
      if (combo >= 2) ui.event('combo', combo);
      if (combo >= 3 && !feverOn) { feverOn = true; ui.fever(true); }
      if (combo >= 3) ui.feel('combo', { n: combo });
      if (combo >= 5) unlock('c5');
      if (combo >= 10) unlock('c10');
    } else { combo = 0; if (feverOn) { feverOn = false; ui.fever(false); } }
    if (perfect) {
      ui.event('perfect'); perfN += 1; unlock('perf1'); if (perfN >= 3) unlock('perf3');
      ui.feel('perfect', { sound: false, flash: 'accent' });
      fx.burst = 1; fx.slow = RM ? -1 : 0;
      confetti(cx, cy - S * 0.3, 90);
      ring(cx, cy, S * 0.4, S * 2.1, 0.9, '255,209,102', 5); ring(cx, cy, S * 0.2, S * 1.6, 0.7, '255,255,255', 3);
      mas.mood = 'record'; mas.t = 0;
      sound.beep(880, 0.1, 'triangle'); setTimeout(() => sound.beep(1320, 0.12, 'triangle'), 90); setTimeout(() => sound.beep(1760, 0.2, 'triangle', 0.1), 190); buzz(25);
    } else {
      ring(cx, cy, S * 0.5, S * 1.5, 0.5, dev < 2 ? '127,240,200' : '255,255,255', 2.5);
      mas.mood = 'happy'; mas.t = 0;
      ui.feel('good', { sound: false, flash: 'rgba(255,255,255,.2)', flashMs: 120 });
      sound.beep(420 + Math.min(100, pts) * 4, 0.09, 'triangle'); buzz(10);
    }
    if (!paced && bestAtStart > 0 && score > bestAtStart) { paced = true; note(ui.t('pace')); mas.mood = 'record'; mas.t = 0; }
  }
}

// 끝 화면: 점수 아래 작은 칩 한 줄(평균 정확도, 콤보가 2 넘었을 때만 최고 콤보). 숫자만 굵게.
function showAvg() {
  const el = document.querySelector('.over .avgacc');
  if (!el) return;
  const chip = (key, v) => {
    const [a, b = ''] = ui.t(key, { n: '\u0001', c: '\u0001' }).split('\u0001');
    const esc = (x) => x.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
    return `<span style="display:inline-flex;align-items:center;height:30px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,.28);box-shadow:inset 0 0 0 1px var(--line);font-size:13px;font-weight:600;color:var(--ink-2);white-space:pre">${esc(a)}<b style="margin:0 1px;font-weight:900;font-size:15px;color:var(--ink);font-variant-numeric:tabular-nums">${v}</b>${esc(b)}</span>`;
  };
  el.innerHTML = accN ? chip('accChip', Math.round(accSum / accN)) + (maxCombo >= 2 ? chip('comboChip', maxCombo) : '') : '';
}

function sweep(dt, pass) {
  u += (dirU * dt) / pass;
  if (u > 1) { u = 2 - u; dirU = -1; }
  if (u < 0) { u = -u; dirU = 1; }
}

function step(rdt) {
  clock += rdt;
  let ts = 1;
  if (fx.slow >= 0) { // 퍼펙트 슬로모션
    fx.slow += rdt;
    ts = fx.slow < 0.45 ? 0.28 : Math.min(1, 0.28 + ((fx.slow - 0.45) / 0.35) * 0.72);
    if (fx.slow > 0.8) fx.slow = -1;
  }
  const dt = rdt * ts;
  mas.t += dt;
  if (state === 'idle') { sweep(dt, 1.8); lineA = 1; }
  else if (state === 'drop') {
    const T = RM ? 0.3 : DROP_T; const was = tState / T; tState += dt; const f = tState / T;
    if (was < 0.5 && f >= 0.5) { // 착지
      if (!demo) sound.beep(110, 0.12, 'sine', 0.12);
      for (let i = 0; i < Math.round(12 * PK); i += 1) { const sg = i % 2 ? 1 : -1; emit({ k: 'dot', x: cx + sg * rnd(S * 0.3, S * 0.9), y: cy + S * 0.75, vx: sg * rnd(40, 140), vy: rnd(-90, -20), g: 300, life: rnd(0.3, 0.55), max: 0.55, r: rnd(2, 4), col: LIGHT ? 'rgba(196,176,150,.5)' : 'rgba(255,255,255,.35)' }); } // 착지 때 밀가루 먼지
    }
    if (f >= 1) { state = 'aim'; tState = 0; }
  } else if (state === 'aim') {
    rd.tt += dt;
    const pass = demo ? 1.25 : rd.pass * (rd.wobble ? 1 / (1 + 0.65 * Math.sin(rd.tt * 3.1 + rd.wph)) : 1); // 출렁이는 속도: 빨라졌다 느려짐
    sweep(dt, pass); rd.rot += rd.spin * dt;
    if (rd.drift) rd.ox = Math.sin(rd.dph + rd.tt * 1.7) * rd.drift * S; // 미끄러짐: 접시 위에서 좌우로
    tState += dt;
    if (demo) { // 한 번 훑고 난 뒤 딱 반 자리를 지나는 순간 자른다
      if (tState > 0.9 && (demoPrevU - demoU) * (u - demoU) <= 0) { u = demoU; doCut('auto'); }
      demoPrevU = u;
    }
    lineA += (1 - lineA) * (1 - Math.exp(-12 * dt));
    sparkT -= dt;
    if (sparkT <= 0 && !RM) {
      sparkT = 0.06;
      const poly = worldPoly(); const n = lineNormal();
      chord(poly, n, lineD(poly, n)).forEach((e) => { if (Math.random() < 0.6) { const a = rnd(0, TAU); emit({ k: 'spark', x: e[0], y: e[1], vx: Math.cos(a) * rnd(40, 120), vy: Math.sin(a) * rnd(40, 120) - 30, g: 160, life: rnd(0.15, 0.3), max: 0.3, r: 1.2, col: `rgb(${LASER})` }); } });
    }
  } else if (state === 'split' || state === 'done' || state === 'out') {
    tState += dt;
    for (const p of pieces) { // 스프링으로 벌어짐
      const k = 170; const c = 12;
      p.v += (-k * (p.o - p.to) - c * p.v) * dt; p.o += p.v * dt;
      p.w += (-k * (p.a - p.ta) - c * p.w) * dt; p.a += p.w * dt;
    }
    if (state === 'split' && tState > (cut.perfect ? 1.45 : 1.3)) {
      const fin = !demo && mode === 1 && round + 1 >= DAILY_N && strikes < maxStrikes();
      if (!demo && (strikes >= maxStrikes() || fin)) {
        state = 'done'; cut.doneAt = tState; mas.mood = fin ? 'record' : 'sad'; mas.t = 0;
        if (mode === 1) { // 오늘의 판: 오늘 최고만 남긴다(날짜와 숫자뿐)
          const dd = ld('daily', null); if (!dd || dd.d !== kstDay() || score > dd.s) sv('daily', { d: kstDay(), s: score });
          if (fin) { dailyDone = true; unlock('daily'); }
        }
        if (fin) sound.beep(880, 0.2, 'triangle', 0.08); else sound.beep(150, 0.35, 'sawtooth', 0.1);
        showAvg(); showStat(); ui.over(score, fin ? { titleKey: 'dDone', won: true } : {});
      }
      else {
        state = 'out'; tState = 0; if (!demo) sound.beep(520, 0.05, 'sine', 0.04);
        const f = cache.f; const [nx, ny] = cut.n; // 밀려 나가는 조각에서 부스러기가 몇 개 떨어진다
        for (const p of pieces) for (let i = 0; i < Math.round(6 * PK); i += 1) {
          const bx = p.c[0] + nx * p.sg * p.o; const by = p.c[1] + ny * p.sg * p.o;
          emit({ k: 'dot', x: bx + rnd(-S * 0.3, S * 0.3), y: by + rnd(0, S * 0.35), vx: nx * p.sg * rnd(60, 160), vy: rnd(-120, -20), g: 900, life: rnd(0.4, 0.7), max: 0.7, r: rnd(1.4, 3), col: [f.top, f.base, f.deep][i % 3] });
        }
      }
    } else if (state === 'out' && tState > OUT_T) { round += 1; next(); }
  }
  if (strikeAnim) {
    strikeAnim.t += dt;
    if (strikeAnim.t > 0.26 && !strikeAnim.hit) { strikeAnim.hit = true; fx.shake = RM ? 0 : 0.8; }
    if (strikeAnim.t > 0.9) { slotPop[strikeAnim.i] = clock; strikeAnim = null; buzz(20); }
  }
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const p = parts[i]; p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
  }
  flares.forEach((f) => { f.t += dt / f.dur; }); flares = flares.filter((f) => f.t < 1);
  for (let i = rings.length - 1; i >= 0; i -= 1) { rings[i].t += dt; if (rings[i].t > rings[i].life) rings.splice(i, 1); }
  fx.flash = Math.max(0, fx.flash - rdt * 1.6);
  fx.shake = Math.max(0, fx.shake - rdt * 5);
  fx.red = Math.max(0, fx.red - dt * 1.2);
  fx.burst = Math.max(0, fx.burst - dt * 0.8);
  fx.slash = Math.max(0, fx.slash - dt * 4.5);
  for (const m of motes) { m.y -= m.sp * rdt; if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); } }
  view.k += ((demo ? 0 : 1) - view.k) * (1 - Math.exp(-(RM ? 40 : 7) * rdt));
}

// 시작 덮개가 떠 있으면 판(dock) 위로 보이는 칸(캔버스 좌표)을 잰다. 언어 고르기·마스코트 자리는 비운다.
function sceneRect() {
  if (clock - sceneAt < 0.25) return scene;
  sceneAt = clock; scene = null;
  const st = document.querySelector('.overlay.start');
  if (!st || st.classList.contains('hidden')) return scene;
  const dk = st.querySelector('.dock'); if (!dk) return scene;
  const top = 68; const bottom = dk.getBoundingClientRect().top - ui.canvas.getBoundingClientRect().top - 44;
  if (bottom - top > 120) scene = { top, bottom };
  return scene;
}
// 시작 화면에서는 접시와 케이크를 그 칸에 맞게 줄여 올린다(게임이 시작되면 제자리로 부드럽게)
function applyView() {
  if (view.k > 0.999) return;
  const sc = sceneRect(); if (!sc) return;
  const py = cy + D * 0.6; const P = S * 1.3 + 14;
  const ks = Math.min(1, (sc.bottom - sc.top) / (P * 2)); const dy = (sc.top + sc.bottom) / 2 - py;
  const k = view.k; const z = ks + (1 - ks) * k;
  ctx.translate(0, dy * (1 - k)); ctx.translate(cx, py); ctx.scale(z, z); ctx.translate(-cx, -py);
}

let last = 0;
function frame(ts) {
  const dt = Math.min((ts - last) / 1000, 0.05); last = ts;
  if (ctx && rd) { step(dt); draw(); }
  requestAnimationFrame(frame);
}

// ---------- 그리기 ----------
function path(pts, ox = 0, oy = 0) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + ox, y + oy) : ctx.moveTo(x + ox, y + oy))); ctx.closePath();
}
// 두께(옆면): 같은 모양을 조금씩 내려 겹친 길 하나
function bodyPath(poly) {
  ctx.beginPath();
  const steps = Math.max(3, Math.ceil(D / 2.2));
  for (let k = steps; k >= 0; k -= 1) {
    const oy = (D * k) / steps;
    poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + oy) : ctx.moveTo(x, y + oy))); ctx.closePath();
  }
}
function halfPlane(n, d, sg) {
  const tx = -n[1]; const ty = n[0]; const L = (W + H) * 2; const px = n[0] * d; const py = n[1] * d;
  ctx.beginPath(); ctx.moveTo(px - tx * L, py - ty * L); ctx.lineTo(px + tx * L, py + ty * L);
  ctx.lineTo(px + tx * L + n[0] * sg * L, py + ty * L + n[1] * sg * L); ctx.lineTo(px - tx * L + n[0] * sg * L, py - ty * L + n[1] * sg * L); ctx.closePath();
}
function fullLine(n, d) {
  const tx = -n[1]; const ty = n[0]; const px = n[0] * d; const py = n[1] * d; const L = W + H;
  ctx.beginPath(); ctx.moveTo(px - tx * L, py - ty * L); ctx.lineTo(px + tx * L, py + ty * L);
}

// 놀이 판단 요소라 단순하게: 옆면 한 색 + 윗면 2단(본색, 아래쪽 그늘 한 줄) + 윗모서리 빛 한 줄 + 깔끔한 테두리. 속 무늬·번쩍 광택 없음
function drawCake(poly, o = {}) {
  const c = cache; const A = ctx.globalAlpha;
  ctx.save(); ctx.lineJoin = 'round';
  bodyPath(poly); ctx.fillStyle = c.f.deep; ctx.fill();
  if (o.cutLine) cutFace(poly, o.cutLine, c.f);
  path(poly, 0, D); ctx.strokeStyle = c.f.dark; ctx.lineWidth = 3; ctx.stroke(); // 옆면 아래 테두리
  path(poly); ctx.fillStyle = c.f.base; ctx.fill(); // 윗면 그늘 단
  ctx.save(); ctx.clip();
  path(poly, 0, -Math.max(5, S * 0.09)); ctx.fillStyle = c.f.top; ctx.fill(); // 윗면 본색 단(아래에 그늘 띠가 남는다)
  if (lightCan) { const lz = lightCan.sz; ctx.drawImage(lightCan, cx + ((rd && rd.ox) || 0) - lz / 2, cy - lz / 2, lz, lz); } // 왼쪽 위 창빛이 윗면에 닿음(미리 그린 빛, 세상에 고정)
  if (o.preview && o.preview.a > 0.01) { // 선 양쪽이 미리 살짝 다른 빛
    const { n, d, a } = o.preview;
    ctx.globalAlpha = A * a;
    halfPlane(n, d, -1); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
    halfPlane(n, d, 1); ctx.fillStyle = LIGHT ? 'rgba(80,44,18,.12)' : 'rgba(30,12,50,.13)'; ctx.fill();
    ctx.globalAlpha = A;
  }
  if (o.cutLine) { // 막 자른 면: 크림 소
    fullLine(o.cutLine.n, o.cutLine.d);
    ctx.strokeStyle = 'rgba(255,246,228,.9)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = c.f.deep; ctx.globalAlpha = A * 0.35; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = A;
    if (o.gold >= 0) { // 딱 반: 자른 면이 금빛으로 물들고 빛이 한 번 훑고 지나간다
      const { n, d } = o.cutLine; const tx = -n[1]; const ty = n[0]; const q = nearOnLine(n, d);
      const fade = clamp01(1.5 - o.gold);
      ctx.strokeStyle = `rgba(255,206,92,${0.55 * fade})`; ctx.lineWidth = 6; fullLine(n, d); ctx.stroke();
      if (!RM) {
        const k = clamp01((o.gold - 0.12) / 0.7); const m = -S * 1.3 + k * S * 2.6;
        const sx = q[0] + tx * m; const sy = q[1] + ty * m; const L = S * 0.45;
        const sg = ctx.createLinearGradient(sx - tx * L, sy - ty * L, sx + tx * L, sy + ty * L);
        sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, `rgba(255,250,225,${0.95 * fade})`); sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = sg; ctx.lineWidth = 5; fullLine(n, d); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
      }
    }
  }
  path(poly, 0, 2.4); ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.6; ctx.stroke(); // 윗모서리 빛 한 줄
  ctx.restore(); // 클립 끝
  path(poly); ctx.strokeStyle = c.f.dark; ctx.globalAlpha = A * 0.85; ctx.lineWidth = 2.5; ctx.stroke(); // 깔끔한 테두리
  ctx.restore();
}

// 깜빡이는 칼선: 0.12~1 사이로 숨쉬듯(완전히 사라지지는 않는다). 움직임 줄이기 설정이면 0.45 고정
function bladeVis() {
  if (!rd || !rd.blink || state !== 'aim') return 1;
  if (RM) return 0.45;
  return 0.12 + 0.88 * (0.5 + 0.5 * Math.cos(rd.tt * 5.2));
}
function drawBlade(poly, n, d, alpha) {
  if (alpha < 0.02 || !bladeCan) return;
  const tx = -n[1]; const ty = n[0];
  let lo = Infinity; let hi = -Infinity;
  for (const [x, y] of poly) { const p = x * tx + y * ty; if (p < lo) lo = p; if (p > hi) hi = p; }
  lo -= S * 0.38; hi += S * 0.38;
  const bx = n[0] * d; const by = n[1] * d;
  const x0 = bx + tx * lo; const y0 = by + ty * lo; const len = hi - lo; const ang = Math.atan2(ty, tx);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.save(); ctx.translate(x0 + 3, y0 + 4); ctx.rotate(ang); ctx.drawImage(bladeShadow, 0, -BT / 2, len, BT); ctx.restore(); // 칼날 그림자(오른쪽 아래)
  ctx.translate(x0, y0); ctx.rotate(ang);
  ctx.drawImage(bladeCan, 0, -BT / 2, len, BT); // 쇠칼 날
  // 칼날을 따라 미끄러지는 햇빛 반짝(미리 그린 그림 하나)
  const G = glintCan.sz; const k = 0.1 + ((clock * 0.75) % 1) * 0.8; const sx = len * k;
  ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fillRect(sx - len * 0.06, -1.3, len * 0.12, 2.6);
  ctx.drawImage(glintCan, sx - G * 0.4, -G * 0.4, G * 0.8, G * 0.8);
  ctx.restore();
  // 날이 테두리와 만나는 곳: 작은 햇빛 반짝
  const pulse = 0.75 + 0.25 * Math.sin(clock * 18);
  ctx.save(); ctx.globalAlpha = alpha * pulse;
  for (const e of chord(poly, n, d)) ctx.drawImage(glintCan, e[0] - G * 0.25, e[1] - G * 0.25, G * 0.5, G * 0.5);
  ctx.restore();
}

function pill(x, y, text, o) {
  const { size, bg, fg, scale = 1, alpha = 1, border = null, minText = text, round = null } = o;
  if (alpha <= 0.01 || scale <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.font = `800 ${size}px ${FONT}`;
  const w = Math.max(ctx.measureText(text).width, ctx.measureText(minText).width) + size * 1.15; const h = size * 1.8;
  const R = round === null ? h / 2 : round; // 숫자 칩만 알약, 말 칩은 둥글기 12
  ctx.fillStyle = 'rgba(8,6,24,.3)'; rr(ctx, -w / 2, -h / 2 + 3, w, h, R); ctx.fill(); // 깊이 1: 단단한 바닥 모서리
  ctx.fillStyle = bg; rr(ctx, -w / 2, -h / 2, w, h, R); ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1.5; rr(ctx, -w / 2, -h / 2, w, h, R); ctx.stroke(); }
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}

// X 표: 채워지면 실패색(--danger) 동그라미 + 흰 X, 빈 칸은 옅은 테두리와 옅은 X
function drawStrikeIcon(x, y, r, filled, scale = 1, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
  const q = r * 0.36; ctx.lineCap = 'round';
  if (filled) {
    ctx.fillStyle = '#a8343f'; ctx.beginPath(); ctx.arc(0, 1.5, r, 0, TAU); ctx.fill(); // 깊이 1 바닥
    ctx.fillStyle = DANGER; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, r * 0.24);
  } else {
    const em = LIGHT ? 'rgba(66,48,34,' : 'rgba(255,255,255,'; // 빈칸: 밝은 바탕이면 짙은 선
    ctx.strokeStyle = em + (LIGHT ? '.3)' : '.2)'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, r - 0.75, 0, TAU); ctx.stroke();
    ctx.strokeStyle = em + (LIGHT ? '.32)' : '.22)'); ctx.lineWidth = Math.max(1.6, r * 0.18);
  }
  ctx.beginPath(); ctx.moveTo(-q, -q); ctx.lineTo(q, q); ctx.moveTo(q, -q); ctx.lineTo(-q, q); ctx.stroke();
  ctx.restore();
}
// 정보 줄 칩 바탕(높이 32, 둥글기 8, 들어간 면)
function chipBg(x, w) {
  ctx.fillStyle = CHIP_BG; rr(ctx, x, ROW_Y - ROW_H / 2, w, ROW_H, 8); ctx.fill();
  ctx.strokeStyle = CHIP_LINE; ctx.lineWidth = 1; rr(ctx, x + 0.5, ROW_Y - ROW_H / 2 + 0.5, w - 1, ROW_H - 1, 7.5); ctx.stroke();
}
// 판 번호 앞 작은 떡 아이콘(반쪽씩 색이 다름)
function cakeGlyph(x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.fillStyle = '#ff9dba'; ctx.fillRect(x - r, y - r, r, r * 2); ctx.fillStyle = '#7fd9bd'; ctx.fillRect(x, y - r, r, r * 2);
  ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(x - 0.75, y - r - 1, 1.5, r * 2 + 2);
}
let STRIKE_W = 92; // 한 번에 모드는 X 한 칸
const slotXY = (i) => [W - 14 - STRIKE_W + 20 + i * 26, ROW_Y];
const resultY = () => Math.max(84, cy - S - 50);
const fmt = (v) => `${v.toFixed(1)}%`;

function drawPieces() {
  const [nx, ny] = cut.n;
  const out = state === 'out' ? easeInCubic(clamp01(tState / OUT_T)) : 0;
  for (const p of pieces) {
    let ang = p.a; let o = p.o;
    if (cut.strike) ang += p.sg * Math.sin(tState * 32) * 0.09 * Math.exp(-tState * 3.2);
    o += out * W * 0.9; ang += p.sg * out * 0.7;
    ctx.save(); ctx.globalAlpha = 1 - out * 0.5;
    ctx.translate(p.c[0] + nx * p.sg * o, p.c[1] + ny * p.sg * o + out * 40); ctx.rotate(ang); ctx.translate(-p.c[0], -p.c[1]);
    if (p.sh) { ctx.save(); ctx.globalAlpha *= 1 - out * 0.6; ctx.drawImage(p.sh.c, p.sh.x + D * SHX, p.sh.y + D * 1.15, p.sh.w, p.sh.h); ctx.restore(); }
    drawCake(p.pts, { cutLine: { n: cut.n, d: cut.d }, gold: cut.perfect ? tState : -1 });
    if (cut.strike && fx.red > 0) { // 빗나감: 붉은 맥박
      path(p.pts); ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(255,77,106,${0.25 * fx.red})`; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = `rgba(255,120,140,${fx.red * (0.6 + 0.4 * Math.sin(tState * 22))})`; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.restore();
    if (out > 0.04 && !RM) { // 빠르게 나가는 조각 뒤 바람 줄
      const px = p.c[0] + nx * p.sg * o; const py = p.c[1] + ny * p.sg * o + out * 40;
      const dx = nx * p.sg; const dy = ny * p.sg + 0.25; const dl = Math.hypot(dx, dy); const ux = dx / dl; const uy = dy / dl;
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,255,255,${0.22 * (1 - out)})`; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (const k of [-0.32, 0, 0.32]) {
        const ox = -uy * S * k; const oy = ux * S * k; const back = S * (0.55 + Math.abs(k) * 0.4); const len = S * 0.5 * Math.min(1, out * 3);
        ctx.moveTo(px + ox - ux * back, py + oy - uy * back); ctx.lineTo(px + ox - ux * (back + len), py + oy - uy * (back + len));
      }
      ctx.stroke(); ctx.restore();
    }
  }
}

function drawBadges() {
  const [nx, ny] = cut.n;
  const k = easeOutCubic(clamp01((tState - 0.1) / 0.5));
  const sc = easeOutBack(clamp01((tState - 0.08) / 0.24));
  const out = state === 'out' ? clamp01(tState / (OUT_T * 0.6)) : state === 'done' ? clamp01((tState - (cut.doneAt || 0)) / 0.25) : 0;
  const size = Math.max(13, Math.min(18, S * 0.12));
  const small = cut.pa < cut.pb ? -1 : 1;
  for (const [p, sg, part, c] of [[cut.pa, -1, cut.A, cut.ca], [cut.pb, 1, cut.B, cut.cb]]) {
    const pc = pieces.find((q) => q.sg === sg);
    const o = (pc ? pc.o : 15) + (p < 14 ? 30 : 0);
    let bx; let by;
    if (part.length > 2) { bx = c[0] + nx * sg * o; by = c[1] + ny * sg * o; }
    else { const q = nearOnLine(cut.n, cut.d); bx = q[0] + nx * sg * 44; by = q[1] + ny * sg * 44; }
    bx = Math.min(W - 44, Math.max(44, bx)); by = Math.min(H - 30, Math.max(30, by));
    let bg = 'rgba(255,255,255,.94)'; let fg = INK;
    if (cut.perfect) { const g = ctx.createLinearGradient(bx, by - size, bx, by + size); g.addColorStop(0, '#ffe7a3'); g.addColorStop(1, '#ffbf3c'); bg = g; fg = '#4a2c00'; }
    else if (cut.strike && sg === small) { bg = 'rgba(232,44,76,.95)'; fg = '#fff'; }
    pill(bx, by, fmt(p * k), { size, bg, fg, scale: sc, alpha: 1 - out, minText: '00.0%' });
  }
}

function drawResult() {
  if (!result || result.kind === 'strike') return;
  const y0 = resultY();
  const sc = easeOutBack(clamp01(tState / 0.3));
  const al = state === 'out' ? 1 - clamp01(tState / 0.25) : clamp01(tState / 0.08);
  const y = y0 - easeOutCubic(clamp01(tState / 0.6)) * 6;
  if (result.kind === 'perfect') {
    const size = Math.min(30, W * 0.075);
    const g = ctx.createLinearGradient(0, y - size, 0, y + size); g.addColorStop(0, '#fff1c2'); g.addColorStop(1, '#ffb52e');
    pill(cx, y, ui.t('perfect'), { size, bg: g, fg: '#4a2c00', scale: sc * (1 + 0.04 * Math.sin(clock * 10)), alpha: al, round: 12 });
    ctx.font = `800 ${size}px ${FONT}`;
    const pw = ctx.measureText(ui.t('perfect')).width;
    pill(cx + pw / 2 + size * 0.55, y - size * 0.85, '+100', { size: size * 0.5, bg: 'rgba(20,16,40,.6)', fg: GOLD, scale: easeOutBack(clamp01((tState - 0.15) / 0.3)), alpha: al, border: 'rgba(255,209,102,.5)' });
  } else {
    const great = result.kind === 'great';
    const gs = Math.min(great ? 26 : 22, W * (great ? 0.066 : 0.056));
    const gt = ui.t(great ? 'gGreat' : 'gGood');
    pill(cx, y, gt, { size: gs, bg: great ? 'rgba(18,60,52,.78)' : 'rgba(20,16,40,.62)', fg: great ? '#86f2cf' : '#ffffff', scale: sc, alpha: al, border: great ? 'rgba(134,242,207,.55)' : 'rgba(255,255,255,.2)', round: 12 });
    ctx.font = `800 ${gs}px ${FONT}`;
    const gw = ctx.measureText(gt).width;
    pill(cx + gw / 2 + gs * 0.55, y - gs * 0.85, `+${result.pts}`, { size: gs * 0.5, bg: 'rgba(20,16,40,.6)', fg: '#ffffff', scale: easeOutBack(clamp01((tState - 0.15) / 0.3)), alpha: al, border: 'rgba(255,255,255,.2)' });
  }
}

function drawBurst() {
  if (fx.burst <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const R = S * 2.2 * (0.8 + 0.2 * (1 - fx.burst)); const a = fx.burst;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, `rgba(255,214,110,${0.45 * a})`); g.addColorStop(0.5, `rgba(255,190,70,${0.12 * a})`); g.addColorStop(1, 'rgba(255,190,70,0)');
  ctx.fillStyle = g;
  ctx.translate(cx, cy); ctx.rotate(clock * 0.5);
  const n = 14;
  ctx.beginPath();
  for (let i = 0; i < n; i += 1) { const a0 = (i / n) * TAU; const w = TAU / n / 3.2; ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0 - w, a0 + w); ctx.closePath(); }
  ctx.fill();
  ctx.restore();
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

function drawParts() {
  ctx.save();
  for (const p of parts) {
    const a = clamp01((p.life / p.max) * 1.4);
    if (p.k === 'spark') {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.strokeStyle = p.col; ctx.lineWidth = p.r * 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    } else if (p.k === 'conf') {
      ctx.globalAlpha = a; ctx.fillStyle = p.col;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.cos(p.rot * 1.3)) + 0.15);
      ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); ctx.restore();
    } else {
      ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
  for (const r of rings) {
    const k = r.t / r.life; const e = easeOutCubic(k);
    ctx.strokeStyle = `rgba(${r.col},${(1 - k) * 0.8})`; ctx.lineWidth = r.w * (1 - k) + 0.5;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * e, 0, TAU); ctx.stroke();
  }
}

// 캔버스 맨 위 정보 줄(높이 40, 좌우 14): 왼쪽 칩 = 판 번호 · 평균, 오른쪽 칩 = X 세 칸, 가운데 = 콤보
function drawHud() {
  if (state === 'idle' || demo) return;
  ctx.textBaseline = 'middle';
  ctx.font = `900 15px ${FONT}`; const rt = mode === 1 ? `${Math.min(round + 1, DAILY_N)}/${DAILY_N}` : String(round + 1); const rw = ctx.measureText(rt).width;
  let at = ''; let aw = 0;
  if (accN > 0) { at = ui.t('avg', { n: Math.round(accSum / accN) }); ctx.font = `600 13px ${FONT}`; aw = ctx.measureText(at).width; }
  const lw = 12 + 14 + 6 + rw + (at ? 9 + 1 + 9 + aw : 0) + 12;
  chipBg(14, lw);
  cakeGlyph(14 + 12 + 7, ROW_Y, 7);
  ctx.font = `900 15px ${FONT}`; ctx.fillStyle = HUD_INK; ctx.textAlign = 'left'; ctx.fillText(rt, 14 + 12 + 14 + 6, ROW_Y + 1);
  if (at) {
    const dx = 14 + 12 + 14 + 6 + rw + 9;
    ctx.fillStyle = CHIP_LINE; ctx.fillRect(dx, ROW_Y - 8, 1, 16);
    ctx.font = `600 13px ${FONT}`; ctx.fillStyle = INK2; ctx.fillText(at, dx + 10, ROW_Y + 1);
  }
  const ms = maxStrikes(); STRIKE_W = 40 + (ms - 1) * 26;
  chipBg(W - 14 - STRIKE_W, STRIKE_W);
  for (let i = 0; i < ms; i += 1) { // X 칸(클래식·오늘 셋, 한 번에 하나)
    const [x, y] = slotXY(i);
    const filled = i < strikes && !(strikeAnim && strikeAnim.i === i);
    const k = clock - slotPop[i];
    const pop = k < 0.4 ? 1 + Math.sin((k / 0.4) * Math.PI) * 0.4 : 1;
    if (filled && k < 0.5) { ctx.strokeStyle = `rgba(255,93,93,${1 - k / 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 10 + k * 40, 0, TAU); ctx.stroke(); }
    drawStrikeIcon(x, y, 9.5, filled, filled ? pop : 1);
  }
  if (combo >= 2) { // 콤보: 가운데 빈자리에 넣고, 좁으면 줄 아래로
    const ct = feverOn ? `${ui.t('fever')} ${ui.t('combo', { n: combo })}` : ui.t('combo', { n: combo });
    const pop = 1 + Math.max(0, 0.3 - (clock - comboAt)) * 1.2;
    ctx.font = `800 13px ${FONT}`; const cw = ctx.measureText(ct).width + 15;
    const free = (W - 14 - STRIKE_W - 8) - (14 + lw + 8);
    const y = cw <= free ? ROW_Y : ROW_Y + 34;
    const x = cw <= free ? 14 + lw + 8 + free / 2 : cx;
    pill(x, y, ct, { size: 13, bg: feverOn ? GOLD : 'rgba(20,16,40,.6)', fg: feverOn ? '#14141f' : GOLD, scale: pop, border: feverOn ? null : 'rgba(255,207,74,.45)' });
  }
  if (noteKey && clock - noteT < 2 && (state === 'drop' || state === 'aim')) { // 새 모양 알림
    const k = clock - noteT;
    pill(cx, resultY(), ui.t(noteKey), { size: 14, bg: 'rgba(20,16,40,.66)', fg: '#ffffff', scale: easeOutBack(clamp01(k / 0.3)), alpha: k > 1.6 ? clamp01((2 - k) / 0.4) : 1, border: 'rgba(255,255,255,.22)', round: 12 });
  }
  if (strikeAnim) { // 큰 X 가 쾅 → 제자리로 날아감
    const t = strikeAnim.t; const [sx, sy] = slotXY(strikeAnim.i); const fx0 = cx; const fy0 = resultY();
    let x = fx0; let y = fy0; let sc; let al = 1;
    if (t < 0.26) { sc = 3.6 - 1.8 * easeOutCubic(t / 0.26); al = clamp01(t / 0.08); }
    else if (t < 0.58) sc = 1.8 + Math.sin((t - 0.26) * 40) * 0.08 * Math.exp(-(t - 0.26) * 8);
    else { const k = easeInOut(clamp01((t - 0.58) / 0.32)); x = fx0 + (sx - fx0) * k; y = fy0 + (sy - fy0) * k - Math.sin(k * Math.PI) * 40; sc = 1.8 - 0.8 * k; }
    drawStrikeIcon(x, y, 12, true, sc * (9.5 / 12) * 1.26, al);
  }
}

function drawMascotInGame() {
  if (state === 'idle' || demo) return;
  const ms = Math.max(44, Math.min(66, H * 0.09)); let my = H - ms * 0.62;
  let mood = 'look'; let look = 0; let ox = 0;
  const t = mas.t;
  if (state === 'aim' || state === 'drop') { // 눈이 칼날을 따라간다
    const poly = worldPoly(); const n = lineNormal();
    look = Math.max(-1, Math.min(1, (nearOnLine(n, lineD(poly, n))[0] - cx) / (S * 1.1)));
  }
  if (mas.mood === 'record') {
    mood = 'record'; my -= Math.sin(clamp01(t / 0.5) * Math.PI) * ms * 0.4;
    if (t > 1.6 && state !== 'done') mas.mood = 'look';
  } else if (mas.mood === 'happy') {
    mood = 'happy'; my -= Math.sin(clamp01(t / 0.42) * Math.PI) * ms * 0.3;
    if (t > 0.9) mas.mood = 'look';
  } else if (mas.mood === 'oops') {
    mood = 'oops';
    if (t > 1.3) mas.mood = state === 'done' ? 'sad' : 'look';
  } else if (mas.mood === 'sad') {
    mood = 'sad'; ox = RM ? 0 : Math.sin(t * 40) * 3 * Math.exp(-t * 5);
    if (t > 1.2 && state !== 'done' && strikes < maxStrikes()) mas.mood = 'look';
  }
  if (mood === 'look' && maxStrikes() > 1 && strikes === maxStrikes() - 1) mood = 'worried';
  ctx.save(); ctx.translate(cx + ox, my);
  if (state === 'drop' && mood === 'look') { const f = clamp01(tState / DROP_T); const sq = f > 0.5 ? Math.sin((f - 0.5) * 2 * Math.PI) * 0.08 : 0; ctx.scale(1 + sq, 1 - sq); }
  drawHalvo(ctx, ms, mood, mood === 'look' || mood === 'worried' ? clock : t, { look });
  ctx.restore();
}

function draw() {
  ctx.save();
  if (fx.shake > 0) ctx.translate((Math.random() - 0.5) * 12 * fx.shake, (Math.random() - 0.5) * 12 * fx.shake);
  if (bgCanvas) ctx.drawImage(bgCanvas, -8, -8, W + 16, H + 16); else { ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; // 떠다니는 빛 알갱이
  for (const m of motes) {
    ctx.fillStyle = `rgba(${m.col},${m.a * (0.6 + 0.4 * Math.sin(clock * 1.3 + m.ph))})`;
    ctx.beginPath(); ctx.arc(m.x * W + Math.sin(clock * 0.4 + m.ph) * 10, m.y * H, m.r, 0, TAU); ctx.fill();
  }
  ctx.restore();
  ctx.save(); applyView();
  drawPlate();
  drawBurst();
  if (state === 'aim' || state === 'idle' || state === 'drop') {
    const poly = worldPoly(); const n = lineNormal(); const d = lineD(poly, n);
    { // 그림자는 접시에 남아 있고, 케이크가 떨어질수록 진하고 커진다
      let sa = 1; let ss = 1;
      if (state === 'drop') { const f = clamp01(tState / (RM ? 0.3 : DROP_T)); if (f < 0.5) { const k = (f / 0.5) ** 2; sa = 0.2 + 0.8 * k; ss = 0.72 + 0.28 * k; } }
      drawShadow(cache.sh, rd.rot, sa, ss);
    }
    ctx.save();
    if (state === 'drop') { // 위에서 떨어져 찌그러졌다 펴짐
      const T = RM ? 0.3 : DROP_T; const f = clamp01(tState / T); let dy = 0; let sx = 1; let sy = 1; let al = 1;
      if (f < 0.5) { const k = f / 0.5; dy = -H * (RM ? 0.15 : 0.6) * (1 - k * k); sx = 0.94; sy = 1.07; al = clamp01(k * 2.5); }
      else { const g = (f - 0.5) / 0.5; const q = Math.cos(g * Math.PI * 2.2) * Math.exp(-g * 4) * (RM ? 0.04 : 0.16); sx = 1 + q * 0.8; sy = 1 - q; }
      const base = cy + S * 0.9;
      ctx.globalAlpha = al; ctx.translate(0, dy); ctx.translate(cx, base); ctx.scale(sx, sy); ctx.translate(-cx, -base);
    }
    drawCake(poly, { preview: state === 'drop' ? null : { n, d, a: lineA * bladeVis() } });
    ctx.restore();
    if (state !== 'drop') drawBlade(poly, n, d, lineA * bladeVis());
  } else if (cut) {
    drawPieces();
    if (fx.slash > 0) { // 칼질 번쩍
      ctx.save(); ctx.lineCap = 'round'; // 쇠칼이 지나간 자리: 퍼지는 따뜻한 빛 + 가는 흰 날(밝은 바탕에서도 보이게 source-over)
      fullLine(cut.n, cut.d);
      ctx.strokeStyle = `rgba(${LASER},${0.45 * fx.slash})`; ctx.lineWidth = 6 + 22 * (1 - fx.slash); ctx.stroke();
      ctx.strokeStyle = `rgba(255,253,246,${fx.slash})`; ctx.lineWidth = 3 * fx.slash + 0.5; ctx.stroke();
      ctx.restore();
    }
    drawBadges();
  }
  drawFlares();
  drawParts();
  ctx.restore();
  drawResult();
  drawHud();
  drawMascotInGame();
  if (fx.red > 0) {
    const g = ctx.createRadialGradient(cx, H / 2, Math.min(W, H) * 0.35, cx, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(255,60,90,0)'); g.addColorStop(1, `rgba(255,60,90,${0.32 * fx.red})`);
    ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20);
  }
  ctx.restore();
}

// ---------- 모드 고르기·접시 바꾸기(시작·끝 화면 판 안, 2026-12-08) ----------
function buildControls() {
  if (!document.getElementById('hv-css')) {
    const st = document.createElement('style'); st.id = 'hv-css';
    st.textContent = '.hv-modes{display:flex;gap:6px;align-items:center}'
      + '.hv-mode{flex:1;min-width:0;height:40px;padding:0 6px;border:0;border-radius:12px;font:inherit;font-size:14px;font-weight:800;color:var(--ink);background:rgba(var(--fg),.07);box-shadow:inset 0 0 0 1px var(--line);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.hv-mode[aria-pressed="true"]{background:var(--accent);color:var(--on-accent);box-shadow:none}'
      + '.hv-plate{flex:none;width:40px;height:40px;border:0;border-radius:50%;cursor:pointer;box-shadow:inset 0 0 0 1px var(--line);background:rgba(var(--fg),.07);display:grid;place-items:center}'
      + '.hv-plate i{display:block;width:24px;height:24px;border-radius:50%}'
      + '.over .hv-stat{margin:0;font-size:13px;font-weight:600;color:var(--ink-2);text-align:center}';
    document.head.appendChild(st);
  }
  for (const [sel, anchor] of [['.start .dock', '.play'], ['.over .dock', '.again']]) {
    const dock = document.querySelector(sel); if (!dock || dock.querySelector('.hv-modes')) continue;
    const row = document.createElement('div'); row.className = 'hv-modes';
    MODE_KEYS.forEach((k, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hv-mode'; b.dataset.m = String(i);
      const sp = document.createElement('span'); sp.dataset.t = k; sp.textContent = ui.t(k); b.appendChild(sp);
      b.onclick = () => pickMode(i); row.appendChild(b);
    });
    const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'hv-plate'; pb.dataset.tAria = 'plate'; pb.setAttribute('aria-label', ui.t('plate'));
    pb.appendChild(document.createElement('i')); pb.onclick = cyclePlate; row.appendChild(pb);
    dock.insertBefore(row, dock.querySelector(anchor));
  }
  paintControls();
}
function paintControls() {
  document.querySelectorAll('.hv-mode').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.m) === mode)));
  const PL = PLATES[themeI];
  document.querySelectorAll('.hv-plate i').forEach((i) => { i.style.background = `radial-gradient(circle at 35% 35%, ${PL.in0}, ${PL.in1})`; i.style.boxShadow = `0 0 0 3px ${PL.ring || PL.rim}`; });
}
function pickMode(i) {
  if (i === mode) { note(ui.t(`tip${i}`)); return; }
  mode = i; sv('mode', mode); paintControls(); note(ui.t(`tip${i}`));
  sound.beep(620, 0.05, 'sine', 0.06);
}
function cyclePlate() {
  let nx = themeI;
  for (let k = 0; k < PLATES.length; k += 1) { nx = (nx + 1) % PLATES.length; if (achList.length >= PLATE_NEED[nx]) break; }
  if (nx === themeI) { const need = PLATE_NEED.find((n) => achList.length < n); if (need) note(ui.t('themeLock', { n: need })); return; }
  themeI = nx; sv('theme', themeI); paintControls(); if (ctx) buildPlate();
  note(ui.t('themeSet', { name: ui.t(`th${themeI}`) }));
  sound.beep(760, 0.05, 'sine', 0.06);
}
// 끝 화면 한 줄: 업적 수 · 본 모양 수(오늘의 판이면 오늘 최고도)
function showStat() {
  const f = document.querySelector('.over .avgacc'); if (!f) return;
  let el = document.querySelector('.over .hv-stat');
  if (!el) { el = document.createElement('p'); el.className = 'hv-stat'; f.insertAdjacentElement('afterend', el); }
  let txt = ui.t('stat', { a: achList.length, s: seenKinds.length });
  const dd = ld('daily', null);
  if (mode === 1 && dd && dd.d === kstDay()) txt += ` · ${ui.t('dailyBest', { n: dd.s })}`;
  el.textContent = txt;
}

// node 에서 넓이 함수만 시험할 때는 화면을 띄우지 않는다
if (typeof document !== 'undefined') {
  ui = mountShell({
    id: 'halve', name: 'Evenslice', color: BG, accent: UI_ACCENT, theme: THEME, strings: STR, aiArt: true, // aiArt: 배경 사진·빛 효과가 AI 그림

    demo: 'tap',
    music: { bpm: 88, key: 'Bb', scale: 'major', mood: 'calm' }, events: ['perfect', 'combo'],
    drawMascot(g, s, mood, t) {
      // 껍데기: 시작 화면 hello(인사), 끝 화면 happy(신기록·오늘의 판 끝) / sad(끝)
      g.save();
      const z = s * 1.3; g.translate(0, -s * 0.04); // 껍데기 칸(s 의 1.85배)을 알맞게 채운다
      if (mood === 'hello') drawHalvo(g, z, 'hello', t, { look: Math.sin(t * 1.3) * 0.6 });
      else if (mood === 'happy') drawHalvo(g, z, 'record', t);
      else drawHalvo(g, z, 'sad', t);
      g.restore();
    },
    onStart() {
      if (!document.querySelector('.over .avgacc')) {
        const f = document.querySelector('.over .final');
        if (f) { const p = document.createElement('p'); p.className = 'avgacc'; p.style.cssText = 'margin:2px 0 4px;display:flex;flex-wrap:wrap;justify-content:center;gap:8px'; f.insertAdjacentElement('afterend', p); }
      }
      buildControls(); paintControls();
      resize(); reset();
    },
    drawCardArt(g, CW) {
      g.save(); g.translate(CW / 2, 640);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${LASER},.35)`; g.lineWidth = 26; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, -330); g.lineTo(0, 330); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.stroke(); g.restore();
      g.globalAlpha = 0.95; drawHalvo(g, 440, 'record', 0.4);
      g.restore();
    },
  });
  buildControls();
  resize();
  round = 0; next(); // 시작 화면 시범(demo) 한 판
  window.addEventListener('resize', resize);
  onTap(ui.canvas, doCut);
  document.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); doCut(); } });
  requestAnimationFrame(frame);
}
