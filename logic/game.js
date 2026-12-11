import { mountShell, fitCanvas, sound, buzz, onTap } from '../shared/core.js';

// 규칙: 줄마다·세로줄마다·색 구역마다 보석 하나, 보석끼리는 대각선으로도 붙지 않는다.
// 오늘 퍼즐은 한국 날짜로 씨앗을 정해 모두 같은 판을 푼다. 답이 하나뿐인 판만 낸다.
const STR = {
  ko: {
    subtitle: '매일 새로 나오는 논리 퍼즐',
    how: '줄마다, 세로줄마다, 같은 색 구역마다 보석 하나씩! 보석끼리는 대각선으로도 붙으면 안 돼요.',
    gameOver: '풀었어요!', again: '다음 퍼즐',
    today: '오늘의 퍼즐', extra: '추가 퍼즐 {n}', todayDone: '오늘 퍼즐 {time}에 풀었어요',
    legend: '탭: ✕ → ◆ → 빈칸', took: '걸린 시간 {time}',
    shareToday: '{game} 오늘 퍼즐 {time} 만에 풀었어요! ({score}점) 도전해 볼래요?',
    shareExtra: '{game} 퍼즐 {time} 만에 풀었어요! ({score}점) 도전해 볼래요?',
    hint: '힌트 {n}', rec: '이 크기 최고 {time}', newRec: '새 기록! {time}', streakDays: '{n}일 연속', todayClear: '오늘 퍼즐 완료!', hintUsed: '힌트 {n}번', noHint: '힌트 없이 풀었어요', m_solve: '퍼즐 {n}개 풀기',
    stageDone: '여정 {n}단계 완료!', trailAll: '여정을 모두 마쳤어요!', ach: '업적 · {name}',
    a_first: '첫 퍼즐', a_solve10: '퍼즐 10개 풀기', a_solve50: '퍼즐 50개 풀기', a_nohint: '힌트 없이 풀기', a_fast: '1분 안에 풀기', a_big7: '7×7 풀기', a_big9: '9×9 풀기', a_streak3: '3일 연속', a_streak7: '7일 연속', a_trail: '여정 완주',
    skinNew: '새 보석 · {name}! {pet}를 눌러 바꿔요', skinSet: '{name} 보석', skinLock: '퍼즐 {n}개를 풀면 열려요',
    sk0: '푸른', sk1: '붉은', sk2: '초록', sk3: '호박',
  },
  en: {
    subtitle: 'A fresh logic puzzle every day',
    how: 'One gem in every row, column and color region. Gems can’t touch, not even diagonally!',
    gameOver: 'Solved!', again: 'Next puzzle',
    today: 'Today’s puzzle', extra: 'Bonus puzzle {n}', todayDone: 'Today solved in {time}',
    legend: 'Tap: ✕ → ◆ → empty', took: 'Time {time}',
    shareToday: 'Solved today’s {game} in {time}! ({score} pts) Your turn?',
    shareExtra: 'Solved a {game} puzzle in {time}! ({score} pts) Your turn?',
    hint: 'Hint {n}', rec: 'Best at this size {time}', newRec: 'New best! {time}', streakDays: '{n}-day streak', todayClear: 'Today cleared!', hintUsed: '{n} hints used', noHint: 'No hints used', m_solve: 'Solve {n} puzzles',
    stageDone: 'Trail stage {n} cleared!', trailAll: 'Trail complete!', ach: 'Badge · {name}',
    a_first: 'First puzzle', a_solve10: 'Solve 10 puzzles', a_solve50: 'Solve 50 puzzles', a_nohint: 'Solve with no hints', a_fast: 'Solve in under 1 min', a_big7: 'Solve a 7×7', a_big9: 'Solve a 9×9', a_streak3: '3-day streak', a_streak7: '7-day streak', a_trail: 'Finish the trail',
    skinNew: 'New gem · {name}! Tap {pet} to switch', skinSet: '{name} gems', skinLock: 'Solve {n} puzzles to unlock',
    sk0: 'Sapphire', sk1: 'Ruby', sk2: 'Emerald', sk3: 'Amber',
  },
  zh: {
    subtitle: '每天一道新逻辑题',
    how: '每行、每列、每个色块各放一颗宝石！宝石不能相邻，斜着也不行。',
    gameOver: '解开了！', again: '下一题',
    today: '今日谜题', extra: '加练 {n}', todayDone: '今日谜题用时 {time}',
    legend: '点击：✕ → ◆ → 空', took: '用时 {time}',
    shareToday: '我 {time} 就解开了今天的 {game}！（{score} 分）你也来试试？',
    shareExtra: '我 {time} 就解开了一道 {game}！（{score} 分）你也来试试？',
    hint: '提示 {n}', rec: '该尺寸最快 {time}', newRec: '新纪录！{time}', streakDays: '连续 {n} 天', todayClear: '今日谜题完成！', hintUsed: '用了 {n} 次提示', noHint: '没用提示', m_solve: '解开 {n} 道题',
    stageDone: '旅程第 {n}关完成！', trailAll: '旅程全部通关！', ach: '成就 · {name}',
    a_first: '第一道题', a_solve10: '解开 10 道题', a_solve50: '解开 50 道题', a_nohint: '不用提示通关', a_fast: '1 分钟内解开', a_big7: '解开 7×7', a_big9: '解开 9×9', a_streak3: '连续 3 天', a_streak7: '连续 7 天', a_trail: '旅程通关',
    skinNew: '新宝石 · {name}！点 {pet} 就能换', skinSet: '{name}宝石', skinLock: '解开 {n} 道题后解锁',
    sk0: '蓝宝石', sk1: '红宝石', sk2: '绿宝石', sk3: '琥珀',
  },
};

// 마스코트 이름(2026-12-08 새로 지음): 웹 검색으로 겹침을 아직 못 봄 [이름 확인 필요]
const MASCOT_NAME = { ko: '쏙이', en: 'Nibbo', zh: '小琢' };

// GEN-START (저장소 밖 시험에서 이 사이만 떼어 돌린다)
function mulberry32(a) {
  return function rnd() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 답 개수 세기(limit 개에서 멈춤). reg[r*N+c] = 구역 번호. found 가 있으면 찾은 답을 담는다.
function countSolutions(N, reg, limit = 2, found = null) {
  let n = 0; const cols = new Array(N);
  (function go(r, colMask, regMask, prev) {
    if (r === N) { n += 1; if (found) found.push(cols.slice()); return; }
    for (let c = 0; c < N; c += 1) {
      if (colMask & (1 << c)) continue;
      if (prev >= 0 && Math.abs(prev - c) <= 1) continue;
      const g = reg[r * N + c];
      if (regMask & (1 << g)) continue;
      cols[r] = c;
      go(r + 1, colMask | (1 << c), regMask | (1 << g), c);
      if (n >= limit) return;
    }
  }(0, 0, 0, -1));
  return n;
}

function shuffled(N, rnd) {
  const a = [...Array(N).keys()];
  for (let i = N - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function randomPlacement(N, rnd) {
  const p = new Array(N);
  const go = (r, used) => {
    if (r === N) return true;
    for (const c of shuffled(N, rnd)) {
      if (used & (1 << c)) continue;
      if (r > 0 && Math.abs(p[r - 1] - c) <= 1) continue;
      p[r] = c;
      if (go(r + 1, used | (1 << c))) return true;
    }
    return false;
  };
  go(0, 0);
  return p;
}

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function growRegions(N, p, rnd) {
  const reg = new Int8Array(N * N).fill(-1);
  for (let r = 0; r < N; r += 1) reg[r * N + p[r]] = r;
  const size = new Array(N).fill(1);
  let left = N * N - N;
  while (left > 0) {
    // 아직 빈 칸 가운데 구역에 붙은 칸을 하나 골라 그 이웃 구역으로
    const cand = [];
    for (let i = 0; i < N * N; i += 1) {
      if (reg[i] >= 0) continue;
      const r = (i / N) | 0; const c = i % N;
      for (const [dr, dc] of D4) {
        const rr = r + dr; const cc = c + dc;
        if (rr >= 0 && rr < N && cc >= 0 && cc < N && reg[rr * N + cc] >= 0) cand.push([i, reg[rr * N + cc]]);
      }
    }
    // 둘 뽑아 더 작은 구역 쪽으로(한 구역만 너무 커지지 않게)
    const a = cand[Math.floor(rnd() * cand.length)]; const b = cand[Math.floor(rnd() * cand.length)];
    const [i, g] = size[a[1]] <= size[b[1]] ? a : b;
    reg[i] = g; size[g] += 1; left -= 1;
  }
  return reg;
}

function connectedWithout(N, reg, g, skip) {
  let start = -1; let total = 0;
  for (let i = 0; i < N * N; i += 1) if (reg[i] === g && i !== skip) { total += 1; if (start < 0) start = i; }
  if (total === 0) return false;
  const seen = new Uint8Array(N * N); const st = [start]; seen[start] = 1; let cnt = 0;
  while (st.length) {
    const i = st.pop(); cnt += 1;
    const r = (i / N) | 0; const c = i % N;
    for (const [dr, dc] of D4) {
      const rr = r + dr; const cc = c + dc; const j = rr * N + cc;
      if (rr >= 0 && rr < N && cc >= 0 && cc < N && !seen[j] && j !== skip && reg[j] === g) { seen[j] = 1; st.push(j); }
    }
  }
  return cnt === total;
}

// 답이 하나뿐인 판 만들기: 보석 자리 → 구역 키우기 → 다른 답이 있으면 그 답의 칸을 옆 구역으로 넘겨 깬다
function generate(N, seed) {
  const rnd = mulberry32(seed);
  for (let attempt = 0; attempt < 400; attempt += 1) {
    const p = randomPlacement(N, rnd);
    const reg = growRegions(N, p, rnd);
    const gemCell = new Set(p.map((c, r) => r * N + c));
    for (let fix = 0; fix < 40; fix += 1) {
      const sols = [];
      const n = countSolutions(N, reg, 2, sols);
      if (n === 1) return { N, reg, sol: p };
      const alt = sols.find((s) => s.some((c, r) => c !== p[r]));
      const cells = [];
      alt.forEach((c, r) => { if (c !== p[r]) cells.push(r * N + c); });
      let moved = false;
      for (const i of cells) {
        if (gemCell.has(i)) continue;
        const r = (i / N) | 0; const c = i % N; const g = reg[i];
        if (!connectedWithout(N, reg, g, i)) continue;
        const nbs = [];
        for (const [dr, dc] of D4) {
          const rr = r + dr; const cc = c + dc;
          if (rr >= 0 && rr < N && cc >= 0 && cc < N && reg[rr * N + cc] !== g) nbs.push(reg[rr * N + cc]);
        }
        if (!nbs.length) continue;
        reg[i] = nbs[Math.floor(rnd() * nbs.length)]; moved = true; break;
      }
      if (!moved) break;
    }
  }
  return null;
}
// GEN-END

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } },
};
const kstDay = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, '');
const dayOff = (k) => new Date(Date.now() + 9 * 3600 * 1000 + k * 86400000).toISOString().slice(0, 10).replace(/-/g, '');
function streakNow() { const v = store.get('mg.logic.streak', null); return v && (v.last === kstDay() || v.last === dayOff(-1)) ? v.n : 0; }
const fmt = (sec) => { const s = Math.max(0, Math.round(sec)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// 부드러운 파스텔 구역 색: 밝기를 맞춰 다시 고름(노랑이 튀고 보라가 가라앉던 것을 고르게, 이웃 색끼리 색상 차이를 넓게)
// 2026-12-08 색 다듬기: 채도를 조금 올려 구역이 더 맑게 갈리고, 보석 테두리·✕ 와의 대비는 4.5:1 이상(보석 테두리 #1f2670 계열은 모든 구역색과 7:1 이상)
const REGION = ['#9ad8d4', '#f6c0a6', '#cdbdf0', '#f2da92', '#b4e3b4', '#abcdf6', '#f4b3c6', '#d9cab6'];
// 2026-12-08 열리는 보석 4벌(푼 퍼즐 수로 열림): 푸른·붉은·초록·호박
const SKIN_NEED = [0, 5, 15, 40];
const SKINS = [
  { base: '#7f9bff', shade: '#4d62e0', rim: '#1f2670' },
  { base: '#ff7f98', shade: '#d93f68', rim: '#6e1230' },
  { base: '#5fdca0', shade: '#1fa56c', rim: '#0c4a31' },
  { base: '#ffc94a', shade: '#e08a1c', rim: '#5c3206' },
];
const TRAIL = 30; // 여정: 5×5 부터 9×9 까지 6단계씩, 판은 단계마다 정해진 씨앗
// 2026-12-07 디자인-1 판정: 흐린 오전 도서관 사진이라 화면 겉(위 띠·표시 칸·글자·힌트 단추)은 밝게, 판 틀은 짙은 보랏빛(docs/정한 것.md 12-07)
const THEME = { mode: 'light', surface: '#F8F5FC', ink: '#342A42', onAccent: '#FFFFFF' };
const LIGHT = THEME.mode === 'light'; const UI_ACCENT = '#624B80';
const HUD_INK = LIGHT ? THEME.ink : '#fff'; const LEG = LIGHT ? '52,42,66' : '241,250,238'; // 탭 안내 줄 색(rgb)
const NAVY = '#1d3557'; const BORDER = LIGHT ? '#342A42' : '#22395f';
const GOLD = '#ffcf4a'; const DANGER = '#ff5d5d'; const INK2 = LIGHT ? 'rgba(52,42,66,.74)' : 'rgba(255,255,255,.74)'; const CHIP_BG = LIGHT ? 'rgba(248,245,252,.86)' : 'rgba(0,0,0,.24)'; const CHIP_LINE = LIGHT ? 'rgba(52,42,66,.16)' : 'rgba(255,255,255,.12)';
const FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "PingFang SC", sans-serif';
const ROW_Y = 28; const ROW_H = 32; const CTRL_H = 48; // 맨 위 정보 줄(40px 줄, 칩 32) · 판 아래 조작 줄
const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAXP = REDUCED ? 60 : 200; // 파티클 200 이하(디자인 규칙)

// ---------- 그린 그림(2026-12-06 전문가급 그래픽) ----------
// 배경 한 장, 「보석 얼굴」 세 표정, 빛 효과 셋. 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
const ART_FILES = ['bg', 'gem_hello', 'gem_happy', 'gem_sad', 'fx_spark', 'fx_rays', 'fx_glitter'];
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
// 그림 파일이 site/logic/art/ 에 들어오면 true 로 바꾸고 sw.js 파일 목록·aiArt 도 같이 켠다(2026-12-06 그림 아직 못 만듦)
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

let ui; let ctx; let W; let H; let geo; let dpr = 1;
let puz = null; let marks; let mode = null; let extraN = 0; let t0 = 0; let solvedAt = 0; let solveSec = 0; let total = 0; let bad = new Set();
// 움직임(초 단위 시계)
let clock = 0; let boardAt = 0; let winAt = -1; let markAt; let gone = []; let presses = []; let rings = []; let parts = []; let floats = [];
let nervous = 0; let badSince = 0; let badPairs = []; let regFx = []; let hintPressAt = -9;
let hints = 2; let hintUsed = 0; let hintFx = null; let hintRect = null; let streakAfter = 0; let newRecord = false; let prevBest = 0;
const cache = {};
let flares = []; // 빛 그림 효과(별빛·광선·반짝 가루). 그림이 오면 쓰고 없으면 건너뜀
const PM1 = typeof DOMMatrix === 'function' ? new DOMMatrix() : null; const PM2 = PM1 ? new DOMMatrix() : null; // 배경 무늬 흐름용(매 프레임 새로 만들지 않고 값만 바꾼다)
// 시작 화면 뒤 살아 있는 장면: 고정 씨앗의 5×5 판이 스스로 풀린다(오늘 퍼즐 답은 보이지 않음, 점수·소리·미션 없음)
const DEMO_SEEDS = [20261204, 77031, 51129, 90417];
let demo = true; let demoN = 0; let demoStep = 0; let demoNext = 0; let demoWinAt = -1; let scene = null; let sceneAt = -9;
let pendingOver = null; // 다 푼 뒤 끝 화면까지 기다리는 시간(일시 정지에 같이 멈추게 setTimeout 대신 게임 시계로 잼)

// ---------- 작은 도구 ----------
const clamp01 = (k) => (k < 0 ? 0 : k > 1 ? 1 : k);
const easeOutBack = (k) => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
const easeOutCubic = (k) => 1 - (1 - k) ** 3;
const follow = (cur, to, k, dt) => cur + (to - cur) * (1 - Math.exp(-k * dt));
function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, k) { const A = hex(a); const B = hex(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; }
function rr(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function offscreen(w, h) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * dpr)); c.height = Math.max(1, Math.ceil(h * dpr));
  const g = c.getContext('2d'); g.scale(dpr, dpr); return { c, g, w, h };
}
function star4(g, x, y, s) {
  g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill();
}

// ---------- 보석(다이아몬드 실루엣), 가운데 0,0 · 너비 w ----------
// 놀이 판단 요소라 단순하게(2026-12-06): 본색 한 단 + 오른쪽 그늘 한 단 + 윗모서리 빛 한 줄 + 짙은 테두리. 면마다 다른 색·그라디언트·광택 조각 없음
const GEM = { ...SKINS[0] };
// 2026-12-08 저장 칸(모두 mg.logic. 로 시작): n(푼 퍼즐 수) stage(여정 단계) ach(업적 목록) skin(고른 보석) today streak bt(기존)
const ACH_IDS = ['first', 'solve10', 'solve50', 'nohint', 'fast', 'big7', 'big9', 'streak3', 'streak7', 'trail'];
let solvedN = Math.max(0, Number(store.get('mg.logic.n', 0)) || 0);
let stage = Math.max(0, Math.min(TRAIL, Number(store.get('mg.logic.stage', 0)) || 0));
let achList = (() => { const a = store.get('mg.logic.ach', []); return Array.isArray(a) ? a.filter((x) => ACH_IDS.includes(x)) : []; })();
let skinI = Math.max(0, Math.min(3, Number(store.get('mg.logic.skin', 0)) || 0));
if (solvedN < SKIN_NEED[skinI]) skinI = 0;
Object.assign(GEM, SKINS[skinI]);
let toastQ = []; let newAch = []; let newSkin = -1; let toastNow = null; let mascotHit = null;
const trailSize = (k) => 5 + Math.min(4, Math.floor(k / 6));
const todaySize = () => [6, 5, 6, 7, 6, 7, 8][new Date(Date.now() + 9 * 3600 * 1000).getUTCDay()]; // 요일마다 다른 크기(일 6 · 월 5 · 화 6 · 수 7 · 목 6 · 금 7 · 토 8)
function toast(key, vars = {}) { if (toastQ.length < 4) toastQ.push({ key, vars, t: 0 }); }
function unlock(id) {
  if (achList.includes(id)) return;
  achList.push(id); store.set('mg.logic.ach', achList); newAch.push(id); toast('ach', { name: `a_${id}` });
}
function setSkin(i) {
  skinI = i; Object.assign(GEM, SKINS[i]); store.set('mg.logic.skin', i);
  if (puz && ctx && geo) { const gw = geo.cell * 0.56; const gs = offscreen(gw * 1.3, gw * 1.3); gs.g.translate(gw * 0.65, gw * 0.65 - gw * 0.04); paintGem(gs.g, gw); cache.gem = gs.c; }
  const lg = document.createElement('canvas'); lg.width = lg.height = Math.ceil(30 * dpr); const g = lg.getContext('2d'); g.scale(dpr, dpr); g.translate(15, 15.5); paintGem(g, 22); cache.legendGem = lg;
}
function cycleSkin() {
  const open = SKIN_NEED.map((n, i) => (solvedN >= n ? i : -1)).filter((i) => i >= 0);
  const nx = open[(open.indexOf(skinI) + 1) % open.length];
  if (open.length < 2) { const nextNeed = SKIN_NEED.find((n) => n > solvedN); if (nextNeed) toast('skinLock', { n: nextNeed }); return; }
  setSkin(nx); toast('skinSet', { name: `sk${nx}` }); sound.beep(700, 0.06, 'triangle', 0.1);
}
function paintGem(g, w) {
  const h = w * 0.92; const X = (v) => v * w; const Y = (v) => v * h;
  const T1 = [X(-0.27), Y(-0.42)]; const T2 = [X(0.27), Y(-0.42)];
  const G0 = [X(-0.5), Y(-0.12)]; const G2 = [X(0.17), Y(-0.12)]; const G3 = [X(0.5), Y(-0.12)];
  const C = [0, Y(0.5)];
  const poly = (pts, col) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 1) g.lineTo(...pts[i]); g.closePath(); g.fillStyle = col; g.fill(); };
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  // 바깥 테두리(둥근 이음)
  g.lineWidth = w * 0.09; g.strokeStyle = GEM.rim;
  g.beginPath(); g.moveTo(...T1); g.lineTo(...T2); g.lineTo(...G3); g.lineTo(...C); g.lineTo(...G0); g.closePath(); g.stroke();
  poly([T1, T2, G3, C, G0], GEM.base); // 본색
  poly([T2, G3, C, G2], GEM.shade); // 그늘 한 단(오른쪽 면)
  // 윗모서리 빛 한 줄
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, w * 0.06);
  g.beginPath(); g.moveTo(X(-0.4), Y(-0.17)); g.lineTo(X(-0.22), Y(-0.34)); g.lineTo(X(0.18), Y(-0.34)); g.stroke();
  g.restore();
}

// ---------- 마스코트 「쏙이」(Nibbo/小琢): 보석 파는 보랏빛 통통 꼬마 ----------
// 1.7등신 콩 몸 + 머리 위에 늘 붙어 있는 금빛 보석 조각(상징). 표정 여섯: hello(인사) idle(기다림) happy(잘함) record(기록 경신) nervous(겹침) sad(실수).
// 모두 코드로 그림. 그림 파일 없음.
function drawGemFace(g, s, mood, t, jitter = 0) {
  const u = s / 100;
  const happy = mood === 'happy'; const rec = mood === 'record'; const sad = mood === 'sad'; const hello = mood === 'hello'; const nerv = mood === 'nervous';
  const up = happy || rec;
  const lift = rec ? -Math.abs(Math.sin(t * 8)) * 16 * u : happy ? -Math.abs(Math.sin(t * 7)) * 11 * u : hello ? -Math.abs(Math.sin(t * 3.4)) * 5 * u : Math.sin(t * 2.2) * 1.6 * u;
  const jx = nerv ? Math.sin(t * 40) * 1.6 * u * (0.5 + jitter * 0.5) : 0;
  const INKC = '#2a2146'; const BODY = '#bda9f0'; const SHADE = '#9d88de'; const LINE = '#4b3a85'; const BELLY = '#e6defb';
  g.save();
  g.fillStyle = 'rgba(30,15,60,.22)';
  g.beginPath(); g.ellipse(0, 45 * u, 28 * u * (1 + lift / (110 * u)), 5 * u, 0, 0, Math.PI * 2); g.fill();
  g.translate(jx, lift);
  if (sad) g.rotate(-0.07);
  const breathe = 1 + Math.sin(t * 2.6) * 0.022 - (sad ? 0.03 : 0);
  g.translate(0, 40 * u); g.scale(1 / Math.sqrt(breathe), breathe); g.translate(0, -40 * u);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // 발
  g.fillStyle = SHADE; g.strokeStyle = LINE; g.lineWidth = 2.6 * u;
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 14 * u, 40 * u, 10 * u, 5.5 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  // 팔(몸 뒤)
  const arm = (sd, ang, len) => {
    g.save(); g.translate(sd * 31 * u, 8 * u); g.rotate(ang);
    g.strokeStyle = LINE; g.lineWidth = 11.5 * u; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.stroke();
    g.strokeStyle = SHADE; g.lineWidth = 6.5 * u; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.stroke();
    g.restore();
  };
  if (up) { arm(-1, 2.55 + Math.sin(t * 12) * 0.25, 21 * u); arm(1, -2.55 - Math.sin(t * 12 + 1) * 0.25, 21 * u); }
  else if (hello) { arm(-1, 0.35, 19 * u); arm(1, -2.5 + Math.sin(t * 9) * 0.4, 21 * u); }
  else if (sad) { arm(-1, 0.15, 17 * u); arm(1, -0.15, 17 * u); }
  else if (nerv) { arm(-1, 0.9 + Math.sin(t * 30) * 0.1, 16 * u); arm(1, -0.9 - Math.sin(t * 30) * 0.1, 16 * u); }
  else { arm(-1, 0.3, 18 * u); arm(1, -0.3, 18 * u); }
  // 몸: 콩 모양(아래가 조금 넓음) + 그늘 띠 + 배
  g.beginPath(); g.ellipse(0, 8 * u, 35 * u, 34 * u, 0, 0, Math.PI * 2);
  g.fillStyle = SHADE; g.fill();
  g.save(); g.clip();
  g.fillStyle = BODY; g.beginPath(); g.ellipse(0, 4 * u, 35 * u, 33 * u, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = BELLY; g.beginPath(); g.ellipse(0, 24 * u, 19 * u, 13 * u, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3 * u; g.beginPath(); g.arc(0, 8 * u, 28 * u, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
  g.restore();
  g.strokeStyle = LINE; g.lineWidth = 3 * u; g.beginPath(); g.ellipse(0, 8 * u, 35 * u, 34 * u, 0, 0, Math.PI * 2); g.stroke();
  // 머리 위 보석 조각(상징): 기록이면 빛나고 실수면 흐려진다
  g.save(); g.translate(0, -28 * u); if (nerv) g.rotate(Math.sin(t * 30) * 0.12); if (sad) g.rotate(-0.25);
  if (rec) { g.fillStyle = `rgba(255,236,150,${0.35 + 0.25 * Math.sin(t * 10)})`; g.beginPath(); g.arc(0, -5 * u, 17 * u, 0, Math.PI * 2); g.fill(); }
  const cw = 17 * u; const ch = 17 * u;
  g.beginPath(); g.moveTo(-cw / 2, -ch * 0.15); g.lineTo(-cw * 0.28, -ch * 0.8); g.lineTo(cw * 0.28, -ch * 0.8); g.lineTo(cw / 2, -ch * 0.15); g.lineTo(0, ch * 0.45); g.closePath();
  g.fillStyle = sad ? '#d9c27a' : '#ffcf4a'; g.fill();
  g.beginPath(); g.moveTo(cw * 0.28, -ch * 0.8); g.lineTo(cw / 2, -ch * 0.15); g.lineTo(0, ch * 0.45); g.lineTo(cw * 0.1, -ch * 0.15); g.closePath(); g.fillStyle = sad ? '#b79a4a' : '#e08a1c'; g.fill();
  g.strokeStyle = '#6b3a08'; g.lineWidth = 2.2 * u; g.beginPath(); g.moveTo(-cw / 2, -ch * 0.15); g.lineTo(-cw * 0.28, -ch * 0.8); g.lineTo(cw * 0.28, -ch * 0.8); g.lineTo(cw / 2, -ch * 0.15); g.lineTo(0, ch * 0.45); g.closePath(); g.stroke();
  g.restore();
  // 볼
  g.fillStyle = 'rgba(255,125,160,.5)'; g.beginPath(); g.ellipse(-22 * u, 14 * u, 5.5 * u, 3.8 * u, 0, 0, Math.PI * 2); g.ellipse(22 * u, 14 * u, 5.5 * u, 3.8 * u, 0, 0, Math.PI * 2); g.fill();
  // 눈
  const look = nerv ? Math.sin(t * 6) * 3 * u : (!up && !hello && !sad ? Math.sin(t * 0.9) * 2.4 * u : 0);
  const blink = (t % 3.3) < 0.11 && !nerv && !up ? 0.12 : 1;
  const ey = (sad ? 4 : 1) * u;
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineWidth = 3.4 * u;
  for (const sd of [-1, 1]) {
    const x = sd * 13 * u + look;
    if (rec) { g.fillStyle = '#ffcf4a'; g.strokeStyle = INKC; g.lineWidth = 1.6 * u; g.beginPath(); for (let k = 0; k < 10; k += 1) { const a = -Math.PI / 2 + (k * Math.PI) / 5; const r = (k % 2 ? 3.4 : 7.4) * u; if (k) g.lineTo(x + Math.cos(a) * r, ey + Math.sin(a) * r); else g.moveTo(x + Math.cos(a) * r, ey + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = INKC; g.lineWidth = 3.4 * u; continue; }
    if (happy) { g.beginPath(); g.arc(x, ey + 3 * u, 5.5 * u, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    g.beginPath(); g.ellipse(x, ey, 4.8 * u, (nerv ? 6.6 : 5.8) * u * blink, 0, 0, Math.PI * 2); g.fill();
    if (blink === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.5 * u, ey - 2 * u, 1.7 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = INKC; }
    if (sad || nerv) { g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(x - sd * 6 * u, ey - 11 * u); g.lineTo(x + sd * 4 * u, ey - 8 * u - (nerv ? 2 : 0) * u); g.stroke(); g.lineWidth = 3.4 * u; }
  }
  // 입
  g.lineWidth = 2.8 * u;
  if (up || hello) {
    const mw = rec ? 9 : happy ? 8 : 5.8;
    g.fillStyle = '#3b1f55'; g.beginPath(); g.arc(0, 15 * u, mw * u, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = '#ff8fa3'; g.beginPath(); g.arc(0, (rec ? 20 : 19) * u, (rec ? 4.6 : 3.2) * u, Math.PI, 0); g.fill();
  } else if (nerv) {
    g.beginPath(); g.moveTo(-8 * u, 19 * u); for (let i = 1; i <= 4; i += 1) g.lineTo(-8 * u + i * 4 * u, 19 * u + (i % 2 ? -2.5 : 0) * u); g.stroke();
    g.fillStyle = '#bfe9ff'; g.strokeStyle = 'rgba(30,80,120,.55)'; g.lineWidth = 1.4 * u;
    const dy = ((t * 0.8) % 1) * 6 * u;
    g.beginPath(); g.moveTo(33 * u, -8 * u + dy); g.quadraticCurveTo(40 * u, 3 * u + dy, 33 * u, 6 * u + dy); g.quadraticCurveTo(26 * u, 3 * u + dy, 33 * u, -8 * u + dy); g.fill(); g.stroke();
  } else if (sad) {
    g.beginPath(); g.arc(0, 25 * u, 6 * u, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  } else {
    g.beginPath(); g.arc(0, 14 * u, 5.5 * u, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  }
  // 기록 경신: 둘레 반짝
  if (rec) { g.fillStyle = '#ffe58a'; for (let k = 0; k < 4; k += 1) { const a = t * 2 + k * 1.57; const r = (46 + (k % 2) * 6) * u; const q = 0.5 + 0.5 * Math.sin(t * 9 + k * 2); g.save(); g.translate(Math.cos(a) * r, 4 * u + Math.sin(a) * r * 0.8); g.beginPath(); g.moveTo(0, -4 * u * q - 1); g.lineTo(1.6 * u, 0); g.lineTo(0, 4 * u * q + 1); g.lineTo(-1.6 * u, 0); g.closePath(); g.fill(); g.restore(); } }
  g.restore();
}

// ---------- 캐시 ----------
function buildBg() {
  const bg = offscreen(W, H); const g = bg.g;
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#26446d'); gr.addColorStop(0.5, '#1d3557'); gr.addColorStop(1, '#101e36');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H * 0.45, W * 0.95);
  gr.addColorStop(0, 'rgba(168,218,220,.14)'); gr.addColorStop(1, 'rgba(168,218,220,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (ART.bg) { // 보석 동굴 그림: 화면을 덮게 맞추고, 가운데(판 자리)는 어둡게 눌러 판·보석보다 튀지 않게(배경은 화려, 놀이 요소가 먼저)
    const im = ART.bg; const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
    g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
    if (!LIGHT) { g.fillStyle = 'rgba(40,32,52,.22)'; g.fillRect(0, 0, W, H); }
    const cg = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.3, W / 2, H * 0.48, Math.max(W, H) * 0.62);
    cg.addColorStop(0, LIGHT ? 'rgba(248,245,252,.25)' : 'rgba(12,26,50,.55)'); cg.addColorStop(1, LIGHT ? 'rgba(248,245,252,0)' : 'rgba(12,26,50,0)');
    g.fillStyle = cg; g.fillRect(0, 0, W, H);
  }
  cache.bg = bg;
  // 무늬: 옅은 마름모 격자, 작은 반짝 점
  const t1 = offscreen(64, 64);
  t1.g.strokeStyle = LIGHT ? 'rgba(52,42,66,.04)' : 'rgba(255,255,255,.04)'; t1.g.lineWidth = 1.2;
  t1.g.beginPath(); t1.g.moveTo(32, 0); t1.g.lineTo(64, 32); t1.g.lineTo(32, 64); t1.g.lineTo(0, 32); t1.g.closePath(); t1.g.stroke();
  const t2 = offscreen(120, 120);
  t2.g.fillStyle = LIGHT ? 'rgba(98,75,128,.16)' : 'rgba(255,255,255,.12)'; // 밝은 사진 위에서는 흰 반짝이가 안 보여 보랏빛
  star4(t2.g, 22, 30, 3); star4(t2.g, 88, 84, 2.2); t2.g.beginPath(); t2.g.arc(70, 20, 1.2, 0, Math.PI * 2); t2.g.arc(30, 96, 1, 0, Math.PI * 2); t2.g.fill();
  cache.p1 = ctx.createPattern(t1.c, 'repeat'); cache.p2 = ctx.createPattern(t2.c, 'repeat');
}

function buildBoard() {
  const { N, reg } = puz; const { cell, x0, y0 } = geo; const S = cell * N;
  const pad = Math.max(6, cell * 0.12); const gap = Math.max(2.2, cell * 0.05);
  const bw = S + pad * 2 + 24; const b = offscreen(bw, bw + 6); const g = b.g;
  const ox = 12 + pad; const oy = 10 + pad; // 판 안 (0,0) 자리
  // 받침(그림자 + 테두리 색)
  g.save(); g.shadowColor = LIGHT ? 'rgba(52,42,66,.3)' : 'rgba(0,0,20,.45)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
  g.fillStyle = BORDER; rr(g, ox - pad, oy - pad, S + pad * 2, S + pad * 2, cell * 0.3); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1.5; rr(g, ox - pad + 0.75, oy - pad + 0.75, S + pad * 2 - 1.5, S + pad * 2 - 1.5, cell * 0.3); g.stroke();
  // 구역 칸: 놀이 판단 요소라 단순하게(2026-12-06) 본색 한 단 + 구역 아래 가장자리 그늘 한 단 + 구역 윗모서리 빛 한 줄.
  // 칸마다 퍼지던 빛(radial)·판 전체 빛(3단 linear)은 뺌. 구역 색 8종 구별은 그대로
  g.save(); rr(g, ox, oy, S, S, cell * 0.22); g.clip();
  const band = gap + Math.max(2, cell * 0.08); const lw = Math.max(1.5, cell * 0.035);
  for (let i = 0; i < N * N; i += 1) {
    const r = (i / N) | 0; const c = i % N; const k = reg[i]; const base = REGION[k % REGION.length];
    const x = ox + c * cell; const y = oy + r * cell;
    g.fillStyle = mix(base, '#ffffff', 0.2); g.fillRect(x - 0.5, y - 0.5, cell + 1, cell + 1);
    if (r + 1 >= N || reg[i + N] !== k) { g.fillStyle = mix(base, '#1d3557', 0.1); g.fillRect(x - 0.5, y + cell - band, cell + 1, band + 0.5); }
  }
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath();
  for (let i = 0; i < N * N; i += 1) {
    const r = (i / N) | 0; const c = i % N;
    if (r > 0 && reg[i - N] === reg[i]) continue;
    const x = ox + c * cell; const y = oy + r * cell + (r > 0 ? gap : 0) + lw * 0.5 + 1;
    g.moveTo(x, y); g.lineTo(x + cell, y);
  }
  g.stroke();
  // 같은 구역 안 칸 구분: 아주 옅은 점선 대신 얇은 선
  g.strokeStyle = 'rgba(29,53,87,.10)'; g.lineWidth = 1; g.beginPath();
  for (let r = 0; r < N; r += 1) for (let c = 0; c < N; c += 1) {
    const i = r * N + c; const x = ox + c * cell; const y = oy + r * cell;
    if (c + 1 < N && reg[i + 1] === reg[i]) { g.moveTo(x + cell, y + cell * 0.2); g.lineTo(x + cell, y + cell * 0.8); }
    if (r + 1 < N && reg[i + N] === reg[i]) { g.moveTo(x + cell * 0.2, y + cell); g.lineTo(x + cell * 0.8, y + cell); }
  }
  g.stroke();
  // 구역 경계: 둥근 굵은 선 + 안쪽 옅은 그늘
  const edges = new Path2D();
  for (let r = 0; r < N; r += 1) for (let c = 0; c < N; c += 1) {
    const i = r * N + c; const x = ox + c * cell; const y = oy + r * cell;
    if (c + 1 < N && reg[i + 1] !== reg[i]) { edges.moveTo(x + cell, y); edges.lineTo(x + cell, y + cell); }
    if (r + 1 < N && reg[i + N] !== reg[i]) { edges.moveTo(x, y + cell); edges.lineTo(x + cell, y + cell); }
  }
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(20,40,80,.10)'; g.lineWidth = gap * 2 + cell * 0.12; g.stroke(edges);
  g.strokeStyle = BORDER; g.lineWidth = gap * 2; g.stroke(edges);
  // 구역의 볼록한 모서리를 둥글게(테두리 색 모서리 조각)
  const rc = cell * 0.2; g.fillStyle = BORDER;
  const diff = (r, c, k) => r < 0 || c < 0 || r >= N || c >= N || reg[r * N + c] !== k;
  for (let r = 0; r < N; r += 1) for (let c = 0; c < N; c += 1) {
    const k = reg[r * N + c];
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      if (!diff(r, c + dx, k) || !diff(r + dy, c, k)) continue;
      const edgeX = (c + dx < 0 || c + dx >= N); const edgeY = (r + dy < 0 || r + dy >= N);
      const kx = ox + (c + (dx > 0 ? 1 : 0)) * cell - dx * (edgeX ? 0 : gap); const ky = oy + (r + (dy > 0 ? 1 : 0)) * cell - dy * (edgeY ? 0 : gap);
      g.beginPath(); g.moveTo(kx - dx * rc, ky); g.arcTo(kx, ky, kx, ky - dy * rc, rc); g.lineTo(kx, ky); g.closePath(); g.fill();
    }
  }
  g.restore();
  cache.board = { ...b, ox: x0 - ox, oy: y0 - oy, ix: ox, iy: oy };
  // 보석 그림
  const gw = cell * 0.56; const gs = offscreen(gw * 1.3, gw * 1.3); gs.g.translate(gw * 0.65, gw * 0.65 - gw * 0.04); paintGem(gs.g, gw);
  cache.gem = gs.c; cache.gemS = gw * 1.3;
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  dpr = Math.min(window.devicePixelRatio || 1, 2); // 화면 캔버스(fitCanvas)와 같은 2배 상한
  buildBg();
  if (puz) layout();
}
// 짜임: 맨 위 정보 줄(8~48) → 판 → 바로 아래 조작 줄(48). 남는 높이는 판 위 38% · 아래 62%로 나눠 판이 엄지 쪽으로 조금 내려오게.
function layout() {
  const N = puz.N;
  if (demo) {
    const sc = sceneRect() || { top: 72, bottom: H * 0.5 };
    const size = Math.min(W * 0.62, (sc.bottom - sc.top) * 0.92); const cell = Math.floor(size / N);
    geo = { cell, x0: Math.round((W - cell * N) / 2), y0: Math.round((sc.top + sc.bottom) / 2 - (cell * N) / 2) };
    buildBoard(); return;
  }
  const rowB = 48; const pad = 10; const size = Math.min(W - 28, H - rowB - 2 * pad - 16 - CTRL_H - 12);
  const cell = Math.floor(size / N); const S = cell * N;
  const free = Math.max(0, H - rowB - 2 * pad - S - 16 - CTRL_H - 12);
  geo = { cell, x0: Math.round((W - S) / 2), y0: Math.round(rowB + pad + 6 + free * 0.38) };
  // 자동 시험용: 정답 칸의 화면 좌표(캔버스 왼쪽 위 기준)
  if (/^(localhost|127.0.0.1)$/.test(location.hostname) || new URLSearchParams(location.search).has("notrack")) window.__mgSolution = { sol: puz.sol.slice(), taps: puz.sol.map((c, r) => [geo.x0 + (c + 0.5) * cell, geo.y0 + (r + 0.5) * cell]) };
  buildBoard();
}

function newPuzzle() {
  demo = false; pendingOver = null;
  const today = kstDay();
  const doneToday = store.get('mg.logic.today', null);
  if (mode === null && !(doneToday && doneToday.day === today)) {
    mode = 'today';
    puz = generate(todaySize(), Number(today));
  } else {
    mode = 'extra'; extraN += 1;
    if (stage < TRAIL) { const N = trailSize(stage); puz = generate(N, 7000 + stage * 131 + N) || generate(N, stage * 7919 + 1); } // 여정: 단계마다 같은 판
    else puz = generate(9, (Math.random() * 2 ** 31) | 0) || generate(9, extraN * 7919);
  }
  toastQ = []; newAch = []; newSkin = -1; toastNow = null;
  marks = new Uint8Array(puz.N * puz.N); bad = new Set(); markAt = new Float32Array(puz.N * puz.N).fill(-9);
  t0 = performance.now(); solvedAt = 0; winAt = -1; boardAt = clock;
  gone = []; presses = []; rings = []; parts = []; floats = []; flares = []; nervous = 0; badPairs = []; regFx = [];
  hints = 2; hintUsed = 0; hintFx = null; newRecord = false;
  layout();
}

function check() {
  const N = puz.N; const gems = [];
  for (let i = 0; i < N * N; i += 1) if (marks[i] === 2) gems.push(i);
  bad = new Set(); badPairs = [];
  for (let a = 0; a < gems.length; a += 1) {
    for (let b = a + 1; b < gems.length; b += 1) {
      const i = gems[a]; const j = gems[b];
      const ri = (i / N) | 0; const ci = i % N; const rj = (j / N) | 0; const cj = j % N;
      if (ri === rj || ci === cj || puz.reg[i] === puz.reg[j] || (Math.abs(ri - rj) <= 1 && Math.abs(ci - cj) <= 1)) { bad.add(i); bad.add(j); badPairs.push([i, j]); }
    }
  }
  if (gems.length === N && bad.size === 0) solved();
}

function puff(x, y, n, opt) {
  for (let i = 0; i < n && parts.length < MAXP; i += 1) {
    const a = Math.random() * Math.PI * 2; const v = (opt.v ?? 80) * (0.4 + Math.random() * 0.8);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (opt.vy ?? 0), t: 0, life: (opt.life ?? 0.6) * (0.7 + Math.random() * 0.6),
      r: (opt.r ?? 3) * (0.6 + Math.random() * 0.8), col: opt.col ?? '#ffffff', g: opt.g ?? 0, kind: opt.kind ?? 'star', drag: opt.drag ?? 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
  }
}

function solved() {
  solvedAt = performance.now(); winAt = clock;
  solveSec = (solvedAt - t0) / 1000;
  const N = puz.N;
  const pts = 100 * (N - 5) + Math.max(0, Math.round(300 - solveSec));
  total += pts; ui.setScore(total);
  const time = fmt(solveSec);
  if (mode === 'today') {
    store.set('mg.logic.today', { day: kstDay(), sec: Math.round(solveSec) });
    const sv = store.get('mg.logic.streak', null);
    streakAfter = sv && sv.last === kstDay() ? sv.n : sv && sv.last === dayOff(-1) ? sv.n + 1 : 1;
    store.set('mg.logic.streak', { last: kstDay(), n: streakAfter });
  }
  const bt = store.get('mg.logic.bt', {});
  prevBest = bt[N] || 0;
  newRecord = prevBest > 0 && solveSec < prevBest;
  if (!prevBest || solveSec < prevBest) { bt[N] = Math.round(solveSec); store.set('mg.logic.bt', bt); }
  ui.event('solve');
  // 2026-12-08 진행: 푼 수·여정·업적·보석 열림
  solvedN += 1; store.set('mg.logic.n', solvedN);
  const wasTrail = mode === 'extra' && stage < TRAIL;
  if (wasTrail) { stage += 1; store.set('mg.logic.stage', stage); }
  unlock('first'); if (solvedN >= 10) unlock('solve10'); if (solvedN >= 50) unlock('solve50');
  if (!hintUsed) unlock('nohint'); if (N >= 6 && solveSec < 60) unlock('fast');
  if (N >= 7) unlock('big7'); if (N >= 9) unlock('big9');
  if (mode === 'today') { if (streakAfter >= 3) unlock('streak3'); if (streakAfter >= 7) unlock('streak7'); }
  if (wasTrail && stage >= TRAIL) unlock('trail');
  SKIN_NEED.forEach((need, i) => { if (i > 0 && solvedN === need) { newSkin = i; toast('skinNew', { name: `sk${i}`, pet: MASCOT_NAME[ui.lang] || MASCOT_NAME.en }); } });
  // 공유 글에 걸린 시간을 넣는다
  ['ko', 'en', 'zh'].forEach((l) => { STR[l].shareText = STR[l][mode === 'today' ? 'shareToday' : 'shareExtra'].replace('{time}', time); });
  [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => sound.beep(f, 0.12, 'triangle', 0.12), k * 90));
  buzz(40);
  const midY = geo.y0 + (N * geo.cell) / 2;
  const big = mode === 'today';
  floats.push({ text: `+${pts}`, x: W / 2, y: midY - (big ? 26 : 0), t: 0, life: big ? 2 : 1.4 });
  if (big) {
    floats.push({ text: ui.t('todayClear'), x: W / 2, y: midY + 26, t: 0, life: 2, size: 26, col: '#ffffff' });
    if (streakAfter > 1) floats.push({ text: ui.t('streakDays', { n: streakAfter }), x: W / 2, y: midY + 60, t: 0, life: 2, size: 20, col: '#ffb27a' });
    for (let k = 0; k < 3; k += 1) rings.push({ x: W / 2, y: midY, t: -k * 0.18, life: 0.9, r0: geo.cell * 0.5, r1: geo.cell * (2.6 + k), col: '255,209,102', a: 0.8 });
  } else if (newRecord) floats.push({ text: ui.t('newRec', { time }), x: W / 2, y: midY + 40, t: 0, life: 1.8, size: 22, col: '#9fd8dc' });
  if (wasTrail) floats.push({ text: ui.t(stage >= TRAIL ? 'trailAll' : 'stageDone', { n: stage }), x: W / 2, y: midY + (big ? 90 : newRecord ? 74 : 40), t: 0, life: 1.8, size: 20, col: '#ffd9a0' });
  { // 빛 그림 효과(겉 효과만): 판 가운데 광선 + 판 양 윗모서리 별빛 + 반짝 가루, 새 기록이면 별빛 하나 더
    const S = N * geo.cell;
    addFlare(W / 2, midY, S * 1.3, 'rays'); addFlare(geo.x0, geo.y0, geo.cell * 1.8, 'spark'); addFlare(geo.x0 + S, geo.y0, geo.cell * 1.8, 'spark');
    addFlare(W / 2, midY - geo.cell * 0.3, S * 0.8, 'glitter');
    if (newRecord) addFlare(W / 2, midY + 40, geo.cell * 2, 'spark');
  }
  if (big || newRecord) ui.feel('big'); else ui.feel('clear', { sound: false });
  // 색종이
  const cols = ['#ffd166', '#9fd8dc', '#f7a6b8', '#cbb6e2', '#b3e3c3', '#7f9bff', '#ffffff'];
  for (let i = 0; i < (REDUCED ? 30 : mode === 'today' ? 220 : 140) && parts.length < MAXP; i += 1) {
    parts.push({ x: Math.random() * W, y: -10 - Math.random() * 120, vx: (Math.random() - 0.5) * 80, vy: 60 + Math.random() * 160, t: 0, life: 2.2 + Math.random(),
      r: 4 + Math.random() * 4, col: cols[i % cols.length], g: 180, kind: 'conf', drag: 0.6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
  }
  pendingOver = { at: clock + 1.7, time };
}

// 끝 화면에 끼워 넣는 줄: 걸린 시간 칩(숫자만 굵게) + 기록·연속·힌트 한 줄
function finishOver() {
  const { time } = pendingOver; pendingOver = null;
  const over = document.querySelector('.over');
  let p = over.querySelector('.lg-time');
  if (!p) { p = document.createElement('p'); p.className = 'lg-time'; over.querySelector('.final').after(p); }
  p.style.cssText = `margin:2px 0 0;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:999px;background:${LIGHT ? 'rgba(52,42,66,.08)' : 'rgba(0,0,0,.28)'};box-shadow:inset 0 0 0 1px var(--line);font-size:13px;font-weight:600;color:var(--ink-2);white-space:pre`;
  const [ta, tb = ''] = ui.t('took', { time: '' }).split('');
  p.textContent = '';
  p.append(ta); const bt = document.createElement('b'); bt.style.cssText = 'font-size:15px;font-weight:900;color:var(--ink);font-variant-numeric:tabular-nums'; bt.textContent = time; p.append(bt, tb);
  let q = over.querySelector('.lg-rec');
  if (!q) { q = document.createElement('p'); q.className = 'lg-rec'; p.after(q); }
  q.style.cssText = 'margin:0;font-size:13px;font-weight:600;color:var(--ink-2)';
  const bits = [];
  if (newRecord) bits.push(ui.t('newRec', { time })); else if (prevBest) bits.push(ui.t('rec', { time: fmt(prevBest) }));
  if (mode === 'today' && streakAfter > 1) bits.push(ui.t('streakDays', { n: streakAfter }));
  bits.push(hintUsed ? ui.t('hintUsed', { n: hintUsed }) : ui.t('noHint'));
  q.textContent = bits.join(' · ');
  let a = over.querySelector('.lg-ach');
  if (newAch.length || newSkin > 0) {
    if (!a) { a = document.createElement('p'); a.className = 'lg-ach'; q.after(a); }
    a.style.cssText = 'margin:2px 0 0;font-size:13px;font-weight:800;color:var(--ink);max-width:300px;text-align:center';
    const parts2 = newAch.map((id) => `★ ${ui.t('ach', { name: ui.t(`a_${id}`) })}`);
    if (newSkin > 0) parts2.push(`◆ ${ui.t('skinNew', { name: ui.t(`sk${newSkin}`), pet: MASCOT_NAME[ui.lang] || MASCOT_NAME.en })}`);
    a.textContent = parts2.join('\n'); a.style.whiteSpace = 'pre-line';
  } else if (a) a.remove();
  ui.over(total);
}

// ---------- 시작 화면 시범 ----------
function sceneRect() {
  if (clock - sceneAt < 0.25) return scene;
  sceneAt = clock;
  const st = document.querySelector('.overlay.start');
  const dk = st && !st.classList.contains('hidden') ? st.querySelector('.dock') : null;
  if (!dk || !ui) return scene;
  const top = 72; const bottom = dk.getBoundingClientRect().top - ui.canvas.getBoundingClientRect().top - 44;
  if (bottom - top > 120 && (!scene || Math.abs(scene.bottom - bottom) > 2)) scene = { top, bottom }; // 바뀐 때만 새로(판을 다시 그리는 횟수를 줄임)
  return scene;
}
function startDemo() {
  puz = generate(5, DEMO_SEEDS[demoN % DEMO_SEEDS.length]); demoN += 1;
  const NN = puz.N * puz.N;
  marks = new Uint8Array(NN); bad = new Set(); markAt = new Float32Array(NN).fill(-9);
  winAt = -1; boardAt = clock; demoStep = 0; demoNext = clock + 1.1;
  gone = []; presses = []; rings = []; parts = []; floats = []; flares = []; badPairs = []; regFx = []; hintFx = null;
  layout();
}
// 줄마다 보석 하나를 놓고, 그 대각선 이웃에 ✕ 를 그어 '붙으면 안 된다'를 보여 준다
function demoTick() {
  if (!demo || !puz) return;
  if (winAt >= 0) { if (clock - winAt > 2.4) startDemo(); return; }
  if (clock < demoNext) return;
  const N = puz.N; const r = demoStep; const c = puz.sol[r]; const i = r * N + c;
  marks[i] = 2; markAt[i] = clock; presses.push({ i, t: 0 }); regFx.push({ k: puz.reg[i], t: 0 });
  for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const rr2 = r + dr; const cc = c + dc; if (rr2 < 0 || cc < 0 || rr2 >= N || cc >= N) continue;
    const j = rr2 * N + cc; if (!marks[j]) { marks[j] = 1; markAt[j] = clock + 0.16; }
  }
  demoStep += 1; demoNext = clock + 0.62;
  if (demoStep >= N) winAt = clock + 0.35;
}

function useHint() {
  if (!puz || solvedAt || hints <= 0 || demo) return;
  const N = puz.N; let wrong = -1;
  for (let i = 0; i < N * N; i += 1) if (marks[i] === 2 && puz.sol[(i / N) | 0] !== i % N) { wrong = i; break; }
  if (wrong >= 0) {
    hintFx = { i: wrong, t: 0, kind: 'bad' };
    sound.beep(300, 0.1, 'triangle', 0.08);
  } else {
    const rows = []; for (let r = 0; r < N; r += 1) if (marks[r * N + puz.sol[r]] !== 2) rows.push(r);
    if (!rows.length) return;
    const r = rows[Math.floor(Math.random() * rows.length)]; const i = r * N + puz.sol[r];
    marks[i] = 2; markAt[i] = clock; presses.push({ i, t: 0 }); hintFx = { i, t: 0, kind: 'good' };
    const cx = geo.x0 + (puz.sol[r] + 0.5) * geo.cell; const cy = geo.y0 + (r + 0.5) * geo.cell;
    puff(cx, cy, REDUCED ? 4 : 12, { v: 140, life: 0.6, r: 3, col: '#ffd166', drag: 4 });
    addFlare(cx, cy, geo.cell * 1.4, 'spark');
    sound.beep(880, 0.08, 'triangle', 0.1);
  }
  hints -= 1; hintUsed += 1; hintPressAt = clock;
  ui.feel('good', { sound: false }); buzz(12);
  check();
}

function tapCell(r, c) {
  if (!puz || solvedAt || demo) return;
  const i = r * puz.N + c;
  const prev = marks[i];
  marks[i] = (marks[i] + 1) % 3;
  markAt[i] = clock;
  presses.push({ i, t: 0 });
  const cx = geo.x0 + (c + 0.5) * geo.cell; const cy = geo.y0 + (r + 0.5) * geo.cell;
  if (marks[i] === 2) {
    sound.beep(660, 0.06, 'triangle', 0.1); buzz(10);
    puff(cx, cy - geo.cell * 0.05, REDUCED ? 3 : 8, { v: 120, life: 0.5, r: 3, col: '#ffffff', drag: 4 });
    rings.push({ x: cx, y: cy, t: 0, life: 0.4, r0: geo.cell * 0.2, r1: geo.cell * 0.6, col: '255,255,255', a: 0.7 });
  } else sound.beep(marks[i] ? 380 : 260, 0.04, 'sine', 0.06);
  if (prev === 2) gone.push({ i, t: 0 });
  check();
  if (bad.has(i)) { sound.beep(150, 0.12, 'square', 0.05); buzz(25); }
  else if (marks[i] === 2 && !solvedAt) regFx.push({ k: puz.reg[i], t: 0 }); // 겹치지 않게 놓으면 그 구역이 한 번 환해진다
}

// ---------- 머리줄(캔버스 맨 위 정보 줄) ----------
function chipBg(x, w, y = ROW_Y, h = ROW_H, r = 8) {
  ctx.fillStyle = CHIP_BG; rr(ctx, x, y - h / 2, w, h, r); ctx.fill();
  ctx.strokeStyle = CHIP_LINE; ctx.lineWidth = 1; rr(ctx, x + 0.5, y - h / 2 + 0.5, w - 1, h - 1, r - 0.5); ctx.stroke();
}
// 작은 달력(날짜 숫자가 들어 있음): 왼쪽 x, 가운데 y
function calendarIcon(x, y, day) {
  const w = 20; const h = 22;
  ctx.save(); ctx.translate(x, y - h / 2 + 1);
  ctx.fillStyle = '#f8fbff'; rr(ctx, 0, 0, w, h, 5); ctx.fill();
  ctx.save(); rr(ctx, 0, 0, w, h, 5); ctx.clip(); ctx.fillStyle = '#f06a7e'; ctx.fillRect(0, 0, w, 6.5); ctx.restore();
  ctx.fillStyle = '#c94f63'; rr(ctx, 4.5, -2, 2.4, 5, 1.2); ctx.fill(); rr(ctx, w - 6.9, -2, 2.4, 5, 1.2); ctx.fill();
  ctx.fillStyle = NAVY; ctx.font = `900 11.5px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(day), w / 2, 14.6);
  ctx.restore();
}
function flame(x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (!cache.flameG) { cache.flameG = ctx.createLinearGradient(0, -9, 0, 9); cache.flameG.addColorStop(0, GOLD); cache.flameG.addColorStop(1, '#ff7a45'); } // 한 번만 만든다(그릴 때 좌표계 기준이라 옮겨도 맞음)
  ctx.fillStyle = cache.flameG; ctx.beginPath(); ctx.moveTo(0, -10); ctx.bezierCurveTo(7, -4, 8, 1, 6, 5); ctx.bezierCurveTo(5, 9, -5, 9, -6, 5); ctx.bezierCurveTo(-8, 1, -3, -2, 0, -10); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(0, 4.5, 2.6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function miniGrid(x, y, s, cols) {
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) {
    ctx.fillStyle = cols ? REGION[(r * 2 + c) % 5] : LIGHT ? ((r + c) % 2 ? 'rgba(98,75,128,.45)' : 'rgba(98,75,128,.9)') : ((r + c) % 2 ? 'rgba(168,218,220,.55)' : 'rgba(168,218,220,.95)');
    rr(ctx, x + c * (s + 1.5), y - (3 * s + 3) / 2 + r * (s + 1.5), s, s, 1.4); ctx.fill();
  }
}
function clockIcon(x, y, r) {
  ctx.strokeStyle = LIGHT ? UI_ACCENT : '#a8dadc'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const a = (clock % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.65); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.45); ctx.stroke();
}
// 정보 줄 한 줄: 왼쪽 = 오늘(달력·연속 일수) 또는 추가 퍼즐 번호 / 가운데 = 시계(이 게임의 주인공이라 가장 크게) / 오른쪽 = 판 크기
function drawHeader() {
  const N = puz.N; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let lw;
  if (mode === 'today') {
    const sk = solvedAt ? streakAfter : streakNow();
    ctx.font = `900 15px ${FONT}`; const sw = sk > 0 ? ctx.measureText(String(sk)).width : 0;
    lw = 10 + 20 + (sk > 0 ? 9 + 1 + 9 + 13 + 5 + sw : 0) + 10;
    chipBg(14, lw); calendarIcon(24, ROW_Y, Number(kstDay().slice(6)));
    if (sk > 0) {
      const dx = 24 + 20 + 9; ctx.fillStyle = CHIP_LINE; ctx.fillRect(dx, ROW_Y - 8, 1, 16);
      flame(dx + 10 + 6.5, ROW_Y + 1, 0.85); ctx.fillStyle = HUD_INK; ctx.font = `900 15px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(String(sk), dx + 10 + 13 + 5, ROW_Y + 1);
    }
  } else {
    const done = store.get('mg.logic.today', null); const td = done && done.day === kstDay() ? fmt(done.sec) : '';
    ctx.font = `900 15px ${FONT}`; const t1 = stage < TRAIL ? `${stage + 1}/${TRAIL}` : `∞`; const w1 = ctx.measureText(t1).width;
    ctx.font = `600 13px ${FONT}`; const w2 = td ? ctx.measureText(td).width : 0;
    lw = 10 + 15 + 6 + w1 + (td ? 9 + 1 + 9 + 14 + 4 + w2 : 0) + 10;
    chipBg(14, lw); miniGrid(24, ROW_Y, 4, true);
    ctx.fillStyle = HUD_INK; ctx.font = `900 15px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(t1, 24 + 15 + 6, ROW_Y + 1);
    if (td) { // 오늘 퍼즐은 이미 풀었음: 체크 + 걸린 시간
      const dx = 24 + 15 + 6 + w1 + 9; ctx.fillStyle = CHIP_LINE; ctx.fillRect(dx, ROW_Y - 8, 1, 16);
      ctx.strokeStyle = '#5fe3a1'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(dx + 10, ROW_Y + 1); ctx.lineTo(dx + 14, ROW_Y + 5); ctx.lineTo(dx + 21, ROW_Y - 3); ctx.stroke();
      ctx.fillStyle = INK2; ctx.font = `600 13px ${FONT}`; ctx.fillText(td, dx + 10 + 14 + 4, ROW_Y + 1);
    }
  }
  // 오른쪽: 판 크기
  ctx.font = `900 15px ${FONT}`; const st = `${N}×${N}`; const stw = ctx.measureText(st).width; const rw = 10 + 16 + 6 + stw + 10;
  chipBg(W - 14 - rw, rw); miniGrid(W - 14 - rw + 10, ROW_Y, 4.2, false);
  ctx.fillStyle = HUD_INK; ctx.textAlign = 'left'; ctx.fillText(st, W - 14 - rw + 10 + 16 + 6, ROW_Y + 1);
  // 가운데: 시계
  const sec = solvedAt ? solveSec : (performance.now() - t0) / 1000; const tt = fmt(sec);
  ctx.font = `900 24px ${FONT}`; const tw = ctx.measureText(tt).width; const cw = 18 + 6 + tw;
  let tx = W / 2 - cw / 2; tx = Math.max(14 + lw + 8, Math.min(W - 14 - rw - 8 - cw, tx));
  if (LIGHT) chipBg(tx - 10, cw + 20); // 밝은 화면: 시계도 표시 칸 안에(사진 위 맨글자 없음)
  clockIcon(tx + 9, ROW_Y, 8.5);
  ctx.fillStyle = solvedAt ? (LIGHT ? '#8a5a00' : GOLD) : LIGHT ? HUD_INK : '#eaf6f6'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(tt, tx + 24, ROW_Y + 1.5);
}
// 힌트: 조작 단추(높이 44, 둥글기 14, 바닥 모서리 3px)
function hintButton(x, y, w, h) {
  const on = hints > 0 && !solvedAt;
  ctx.save(); ctx.globalAlpha = on ? 1 : 0.45;
  const hp = clock - hintPressAt; const down = hp < 0.18 ? Math.sin((hp / 0.18) * Math.PI) : 0; // 누르면 바닥 모서리만큼 내려앉음
  ctx.fillStyle = LIGHT ? 'rgba(52,42,66,.28)' : 'rgba(0,0,0,.3)'; rr(ctx, x, y + 3, w, h, 14); ctx.fill();
  ctx.translate(0, down * 2.5);
  ctx.fillStyle = on ? (LIGHT ? UI_ACCENT : '#33496a') : LIGHT ? 'rgba(248,245,252,.86)' : 'rgba(255,255,255,.08)'; rr(ctx, x, y, w, h, 14); ctx.fill();
  if (on) { ctx.strokeStyle = 'rgba(255,207,74,.5)'; ctx.lineWidth = 1.2; rr(ctx, x + 0.6, y + 0.6, w - 1.2, h - 1.2, 13.4); ctx.stroke(); }
  const bx = x + 20; const by = y + h / 2;
  ctx.fillStyle = on ? GOLD : '#cfe3e6'; ctx.beginPath(); ctx.arc(bx, by - 2.5, 7, 0, Math.PI * 2); ctx.fill();
  rr(ctx, bx - 3.5, by + 3.5, 7, 3.5, 1.2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(bx - 2.5, by - 5, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = LIGHT && !on ? HUD_INK : '#fff'; ctx.font = `800 15px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(ui.t('hint', { n: hints }), x + 34, by + 0.5);
  ctx.restore();
}

// 탭 순서 안내: [빈칸] → [✕] → [◆] ↺
function legend(cx, y) {
  const s = 22; const gapW = 18; const total = s * 3 + gapW * 2 + 22; let x = cx - total / 2;
  ctx.save();
  // 손가락 탭 점
  ctx.fillStyle = `rgba(${LEG},.18)`; ctx.beginPath(); ctx.arc(x - 16, y, 8 + Math.sin(clock * 4) * 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(${LEG},.7)`; ctx.beginPath(); ctx.arc(x - 16, y, 3.5, 0, Math.PI * 2); ctx.fill();
  const box = (bx, kind, hi) => {
    ctx.fillStyle = hi ? `rgba(${LEG},.32)` : `rgba(${LEG},.16)`; rr(ctx, bx, y - s / 2, s, s, 6); ctx.fill();
    if (kind === 1) { ctx.strokeStyle = `rgba(${LEG},.85)`; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; const d = 4.5; ctx.beginPath(); ctx.moveTo(bx + s / 2 - d, y - d); ctx.lineTo(bx + s / 2 + d, y + d); ctx.moveTo(bx + s / 2 + d, y - d); ctx.lineTo(bx + s / 2 - d, y + d); ctx.stroke(); }
    if (kind === 2) ctx.drawImage(cache.legendGem, bx + 2, y - s / 2 + 2, s - 4, s - 4);
  };
  const step = Math.floor(clock / 0.9) % 3;
  for (let k = 0; k < 3; k += 1) {
    box(x, k, step === k);
    x += s;
    if (k < 2) {
      ctx.strokeStyle = `rgba(${LEG},.5)`; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x + 6, y - 4); ctx.lineTo(x + 11, y); ctx.lineTo(x + 6, y + 4); ctx.stroke();
      x += gapW;
    }
  }
  // 돌아가는 화살표
  ctx.strokeStyle = `rgba(${LEG},.5)`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 12, y, 6, -Math.PI * 0.8, Math.PI * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12 + Math.cos(-Math.PI * 0.8) * 6 - 3, y + Math.sin(-Math.PI * 0.8) * 6 - 1); ctx.lineTo(x + 12 + Math.cos(-Math.PI * 0.8) * 6, y + Math.sin(-Math.PI * 0.8) * 6); ctx.lineTo(x + 12 + Math.cos(-Math.PI * 0.8) * 6 + 1, y + Math.sin(-Math.PI * 0.8) * 6 - 4); ctx.stroke();
  ctx.restore();
}

// 빛 그림 효과: 별빛(풀기·새 기록·힌트), 광선(풀기), 반짝 가루(풀기). 그림이 있을 때만, 한 번에 8개 안. 점수와 상관없는 겉 효과
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: REDUCED ? 0.3 : kind === 'rays' ? 0.9 : 0.6, s: size, kind });
}
function drawFlares() {
  if (!flares.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of flares) {
    const k = f.t; const e = easeOutCubic(k); const a = (1 - k) * (1 - k);
    const img = f.kind === 'rays' ? ART.fx_rays : f.kind === 'glitter' ? ART.fx_glitter : ART.fx_spark;
    if (!img) continue;
    const sz = f.s * (0.45 + e * 0.75); ctx.globalAlpha = Math.min(1, a * 1.1);
    if (f.kind === 'rays' && !REDUCED) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 0.9); ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
    else ctx.drawImage(img, f.x - sz / 2, f.y - sz / 2, sz, sz);
  }
  ctx.restore();
}

// 알림 알약(업적·보석 열림·잠김): 판 위쪽에 2초
function drawToast(dt) {
  if (demo || !puz || !geo) return;
  if (!toastNow && toastQ.length) toastNow = toastQ.shift();
  if (!toastNow) return;
  toastNow.t += dt; if (toastNow.t > 2.2) { toastNow = null; return; }
  const k = toastNow; const sc = easeOutBack(clamp01(k.t / 0.3)); const fade = k.t > 1.8 ? clamp01(1 - (k.t - 1.8) / 0.4) : 1;
  const vars = { ...k.vars }; if (vars.name) vars.name = ui.t(vars.name);
  const txt = ui.t(k.key, vars); const sz = 15;
  ctx.font = `800 ${sz}px ${FONT}`; const tw = ctx.measureText(txt).width; const pw = tw + 36; const ph = 34; const fit = Math.min(1, (W - 16) / pw);
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(W / 2, ROW_Y + ROW_H / 2 + 28 - Math.min(1, k.t) * 4); ctx.scale(sc * fit, sc * fit);
  ctx.fillStyle = 'rgba(42,33,70,.94)'; rr(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 1);
  ctx.restore();
}

// ---------- 그리기 ----------
let last = 0;
function frame(ts) {
  const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts;
  clock += dt;
  if (demo) demoTick();
  if (pendingOver && clock >= pendingOver.at) finishOver();
  if (ctx) draw(dt);
  requestAnimationFrame(frame);
}

function draw(dt) {
  if (!cache.bg) return;
  ctx.drawImage(cache.bg.c, 0, 0, W, H);
  if (cache.p1 && cache.p1.setTransform && PM1) { // 이동 후 1/dpr 축소 = a·d 에 1/dpr, e·f 에 이동량
    PM1.a = PM1.d = PM2.a = PM2.d = 1 / dpr;
    PM1.e = (clock * 3) % 64; PM1.f = (clock * 2) % 64; PM2.e = (-clock * 5) % 120; PM2.f = (-clock * 7) % 120;
    cache.p1.setTransform(PM1); cache.p2.setTransform(PM2);
  }
  if (cache.p1) { if (ART.bg) ctx.globalAlpha = 0.6; ctx.fillStyle = cache.p1; ctx.fillRect(0, 0, W, H); ctx.fillStyle = cache.p2; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (!puz || !geo || !cache.board) return;
  const { N } = puz; const { cell, x0, y0 } = geo; const S = cell * N;

  [gone, presses, rings, parts, floats, regFx].forEach((a) => a.forEach((q) => { q.t += dt; }));
  flares.forEach((f) => { f.t += dt / f.dur; }); if (flares.length) flares = flares.filter((f) => f.t < 1);
  regFx = regFx.filter((q) => q.t < 0.45);
  gone = gone.filter((q) => q.t < 0.25); presses = presses.filter((q) => q.t < 0.2);
  rings = rings.filter((q) => q.t < q.life); parts = parts.filter((p) => p.t < p.life); floats = floats.filter((q) => q.t < q.life);
  nervous = follow(nervous, bad.size ? 1 : 0, 6, dt);

  // ---- 머리줄(시작 화면 시범 중에는 숨김). 장면 칸이 바뀌면(판이 올라오는 중) 시범 판 자리를 다시 잡는다
  if (!demo) drawHeader();
  else { const sc = scene; sceneRect(); if (sc !== scene) { layout(); return; } }
  const mood = winAt >= 0 && clock >= winAt ? (newRecord || newAch.length ? 'record' : 'happy') : nervous > 0.5 ? 'nervous' : 'idle';

  // ---- 판: 칸이 대각선 차례로 튀어 들어온다
  const B = cache.board; const sinceB = clock - boardAt;
  const entering = sinceB < 0.4 + (2 * N) * 0.03;
  if (!entering) ctx.drawImage(B.c, B.ox, B.oy, B.w, B.h);
  else {
    // 받침은 먼저 살짝 커지며 나타난다
    const pk = easeOutCubic(clamp01(sinceB / 0.25));
    const pad = Math.max(6, cell * 0.12);
    ctx.globalAlpha = pk; ctx.fillStyle = BORDER; rr(ctx, x0 - pad, y0 - pad, S + pad * 2, S + pad * 2, cell * 0.3); ctx.fill(); ctx.globalAlpha = 1;
    for (let r = 0; r < N; r += 1) for (let c = 0; c < N; c += 1) {
      const k = clamp01((sinceB - (r + c) * 0.03) / 0.4); if (k <= 0) continue;
      const sc = easeOutBack(k); const cx = x0 + (c + 0.5) * cell; const cy = y0 + (r + 0.5) * cell;
      const sx = (B.ix + c * cell) * dpr; const sy = (B.iy + r * cell) * dpr;
      ctx.globalAlpha = Math.min(1, k * 2.5);
      ctx.drawImage(B.c, sx, sy, cell * dpr, cell * dpr, cx - (cell * sc) / 2, cy - (cell * sc) / 2, cell * sc, cell * sc);
    }
    ctx.globalAlpha = 1;
  }

  // ---- 풀었을 때: 줄마다 빛 물결
  const wt = winAt >= 0 ? clock - winAt : -1;
  if (wt >= 0) {
    ctx.save(); rr(ctx, x0, y0, S, S, cell * 0.22); ctx.clip();
    for (let r = 0; r < N; r += 1) {
      const k = (wt - r * 0.07) / 0.45; if (k <= 0 || k >= 1) continue;
      ctx.fillStyle = `rgba(255,255,240,${0.5 * Math.sin(k * Math.PI)})`; ctx.fillRect(x0, y0 + r * cell, S, cell);
    }
    ctx.restore();
  }

  // ---- 구역 빛: 막 놓은 보석의 구역이 한 번 환해진다
  if (regFx.length) {
    ctx.save(); rr(ctx, x0, y0, S, S, cell * 0.22); ctx.clip();
    for (const q of regFx) {
      const a = 0.24 * Math.sin(clamp01(q.t / 0.45) * Math.PI);
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath();
      for (let i = 0; i < N * N; i += 1) if (puz.reg[i] === q.k) ctx.rect(x0 + (i % N) * cell, y0 + ((i / N) | 0) * cell, cell, cell);
      ctx.fill();
    }
    ctx.restore();
  }
  // ---- 부딪힌 보석끼리 점선으로 이어 왜 안 되는지 보여 준다
  if (badPairs.length && !solvedAt) {
    const pulse = 0.5 + 0.5 * Math.sin(clock * 6);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, cell * 0.05);
    ctx.strokeStyle = `rgba(232,86,104,${0.4 + 0.3 * pulse})`; ctx.setLineDash([cell * 0.09, cell * 0.11]);
    ctx.lineDashOffset = REDUCED ? 0 : -clock * cell * 0.6;
    ctx.beginPath();
    for (const [i, j] of badPairs) {
      const ax = x0 + ((i % N) + 0.5) * cell; const ay = y0 + (((i / N) | 0) + 0.5) * cell;
      const bx = x0 + ((j % N) + 0.5) * cell; const by = y0 + (((j / N) | 0) + 0.5) * cell;
      const L = Math.hypot(bx - ax, by - ay); if (L < cell * 0.8) continue;
      const ux = (bx - ax) / L; const uy = (by - ay) / L; const m = cell * 0.32;
      ctx.moveTo(ax + ux * m, ay + uy * m); ctx.lineTo(bx - ux * m, by - uy * m);
    }
    ctx.stroke(); ctx.restore();
  }
  // ---- 다 풀면 판 테두리를 금빛이 한 바퀴 돈다
  if (wt >= 0 && wt < 1.8) {
    const pad = Math.max(6, cell * 0.12); const bx = x0 - pad; const by = y0 - pad; const bs = S + pad * 2; const br = cell * 0.3;
    const env = Math.sin(clamp01(wt / 1.8) * Math.PI);
    ctx.save(); ctx.lineJoin = 'round';
    [[12, 0.1], [7, 0.2], [3, 0.65]].forEach(([lw, a]) => { ctx.strokeStyle = `rgba(255,209,102,${a * env})`; ctx.lineWidth = lw; rr(ctx, bx, by, bs, bs, br); ctx.stroke(); });
    if (!REDUCED) {
      const per = bs * 4; ctx.setLineDash([per * 0.16, per]); ctx.lineDashOffset = -easeOutCubic(clamp01(wt / 1.4)) * per;
      ctx.strokeStyle = `rgba(255,252,230,${0.95 * env})`; ctx.lineWidth = 4; rr(ctx, bx, by, bs, bs, br); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- 표시
  let gemIdx = 0;
  for (let r = 0; r < N; r += 1) for (let c = 0; c < N; c += 1) {
    const i = r * N + c; const cx = x0 + (c + 0.5) * cell; let cy = y0 + (r + 0.5) * cell;
    const pr = presses.length ? presses.find((q) => q.i === i) : undefined;
    const press = pr ? 1 - 0.08 * Math.sin((pr.t / 0.2) * Math.PI) : 1;
    const age = clock - markAt[i];
    if (pr) { ctx.fillStyle = `rgba(255,255,255,${0.25 * (1 - pr.t / 0.2)})`; rr(ctx, x0 + c * cell + 3, y0 + r * cell + 3, cell - 6, cell - 6, cell * 0.18); ctx.fill(); }
    if (marks[i] === 1 && age >= 0) {
      // 펜으로 긋듯 한 획씩 그어진다
      const d = cell * 0.13 * press;
      const p1 = REDUCED ? 1 : easeOutCubic(clamp01(age / 0.09)); const p2 = REDUCED ? 1 : easeOutCubic(clamp01((age - 0.07) / 0.09));
      ctx.strokeStyle = 'rgba(29,53,87,.82)'; ctx.lineWidth = cell * 0.07; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx - d + 2 * d * p1, cy - d + 2 * d * p1);
      if (p2 > 0) { ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx + d - 2 * d * p2, cy - d + 2 * d * p2); }
      ctx.stroke();
    } else if (marks[i] === 2) {
      const isBad = bad.has(i);
      if (isBad) {
        const pulse = 0.5 + 0.5 * Math.sin(clock * 6);
        ctx.fillStyle = `rgba(255,120,135,${0.12 + 0.1 * pulse})`; rr(ctx, x0 + c * cell + 3, y0 + r * cell + 3, cell - 6, cell - 6, cell * 0.2); ctx.fill();
        ctx.strokeStyle = `rgba(232,86,104,${0.45 + 0.35 * pulse})`; ctx.lineWidth = 2.5 + pulse;
        rr(ctx, x0 + c * cell + 4, y0 + r * cell + 4, cell - 8, cell - 8, cell * 0.2); ctx.stroke();
      }
      let k = easeOutBack(clamp01(age / 0.26)) * press;
      let sy = 1;
      if (!REDUCED && age < 0.34) { // 위에서 톡 떨어져 살짝 눌렸다 펴진다
        const f = clamp01(age / 0.2);
        if (f < 1) cy -= (1 - f * f) * cell * 0.3;
        else { const q = Math.sin(((age - 0.2) / 0.14) * Math.PI); sy = 1 - 0.14 * q; }
      }
      if (wt >= 0) {
        const bk = (wt - 0.15 - gemIdx * 0.1) / 0.4;
        if (bk > 0 && bk < 1) { cy -= Math.sin(bk * Math.PI) * cell * 0.32; sy = 1 + 0.08 * Math.sin(bk * Math.PI); }
        else if (bk >= 1 && bk < 1.25) { const q = Math.sin(((bk - 1) / 0.25) * Math.PI); k *= 1 + 0.1 * q; sy = 1 - 0.18 * q; }
      }
      const wob = isBad ? Math.sin(clock * 14) * 0.08 : 0;
      // 그림자
      ctx.fillStyle = 'rgba(29,53,87,.18)';
      ctx.beginPath(); ctx.ellipse(cx, y0 + (r + 0.5) * cell + cell * 0.27, cell * 0.2 * k, cell * 0.06 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(wob); ctx.scale(k / Math.sqrt(sy), k * sy);
      const GS = cache.gemS; ctx.drawImage(cache.gem, -GS / 2, -GS / 2, GS, GS);
      // 반짝임: 보석마다 때가 다르게
      const ph = ((clock + gemIdx * 0.77 + i * 0.13) % 3.2) / 3.2;
      if (ph < 0.16 || wt >= 0) {
        const q = wt >= 0 ? 0.6 + 0.4 * Math.sin(clock * 9 + gemIdx) : Math.sin((ph / 0.16) * Math.PI);
        ctx.fillStyle = '#ffffff'; star4(ctx, -GS * 0.13, -GS * 0.24, GS * 0.16 * q);
      }
      ctx.restore();
      gemIdx += 1;
    }
  }
  // 사라지는 보석(줄어들며 흐려짐)
  for (const q of gone) {
    if (marks[q.i] === 2) continue;
    const r = (q.i / N) | 0; const c = q.i % N; const k = 1 - q.t / 0.25;
    ctx.globalAlpha = k; const GS = cache.gemS * (0.6 + 0.4 * k);
    ctx.drawImage(cache.gem, x0 + (c + 0.5) * cell - GS / 2, y0 + (r + 0.5) * cell - GS / 2, GS, GS);
    ctx.globalAlpha = 1;
  }

  // 고리, 파티클(반짝·색종이)
  for (const q of rings) {
    if (q.t < 0) continue;
    const k = q.t / q.life;
    ctx.strokeStyle = `rgba(${q.col},${q.a * (1 - k)})`; ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(q.x, q.y, q.r0 + (q.r1 - q.r0) * easeOutCubic(k), 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of parts) {
    p.vx -= p.vx * p.drag * dt; p.vy -= p.vy * p.drag * dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    const k = p.t / p.life;
    ctx.fillStyle = p.col;
    if (p.kind === 'conf') {
      ctx.globalAlpha = Math.min(1, (1 - k) * 3);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.rot * 1.7));
      ctx.fillRect(-p.r / 2, -p.r * 0.35, p.r, p.r * 0.7); ctx.restore();
    } else {
      ctx.globalAlpha = 1 - k; star4(ctx, p.x, p.y, p.r * (k < 0.25 ? k / 0.25 : 1) * 1.5);
    }
  }
  ctx.globalAlpha = 1;
  drawFlares();

  // 힌트 표시: 틀린 보석은 붉은 고리, 열어 준 보석은 금빛 고리
  if (hintFx) {
    hintFx.t += dt;
    if (hintFx.t > 3.2 || (hintFx.kind === 'bad' && marks[hintFx.i] !== 2)) hintFx = null;
    else {
      const r = (hintFx.i / N) | 0; const c = hintFx.i % N; const a = 0.55 + 0.45 * Math.sin(clock * 8); const fade = clamp01((3.2 - hintFx.t) / 0.5);
      ctx.strokeStyle = hintFx.kind === 'bad' ? `rgba(255,96,112,${a * fade})` : `rgba(255,209,102,${a * fade})`; ctx.lineWidth = 3.5;
      rr(ctx, x0 + c * cell + 3, y0 + r * cell + 3, cell - 6, cell - 6, cell * 0.2); ctx.stroke();
    }
  }
  // 판 아래 조작 줄(높이 48): 왼쪽 마스코트 · 가운데 탭 순서 안내 · 오른쪽 힌트 단추(44px)
  if (!demo) {
    const pad = Math.max(6, cell * 0.12); const ly = Math.min(H - CTRL_H / 2 - 4, y0 + S + pad + 14 + CTRL_H / 2);
    ctx.save(); ctx.translate(x0 + 24, ly - 2); drawGemFace(ctx, 44, mood, clock, nervous); ctx.restore();
    mascotHit = { x: x0 - 4, y: ly - 28, w: 56, h: 56 };
    legend(W / 2, ly);
    const bw = 100; const bh = 44; hintRect = { x: x0 + S - bw, y: ly - bh / 2, w: bw, h: bh }; hintButton(hintRect.x, hintRect.y, bw, bh);
  } else { hintRect = null; mascotHit = null; }
  drawToast(dt);

  // 점수 떠오름
  for (const f of floats) {
    const k = f.t / f.life; const sc = easeOutBack(clamp01(f.t / 0.35));
    ctx.save(); ctx.globalAlpha = 1 - clamp01((k - 0.7) / 0.3); ctx.translate(f.x, f.y - easeOutCubic(k) * 40); ctx.scale(sc, sc);
    ctx.font = `900 ${f.size || 44}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(16,30,54,.75)'; ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle = f.col || '#ffd166'; ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }
}

ui = mountShell({
  id: 'logic', name: 'Plotwise', color: '#E7E2F0', accent: UI_ACCENT, theme: THEME, aiArt: true, strings: STR,
  demo: 'tap', events: ['solve'], // 시작 화면 뒤에 진짜 판이 풀리고 있어서 손가락만 보인다(격자 시범을 겹치지 않음)
  music: { bpm: 76, key: 'Eb', scale: 'major', mood: 'dreamy' },
  drawMascot(g, s, mood, t) { drawGemFace(g, s, mood, t); },
  onStart(api) {
    resize();
    newPuzzle();
    api.setScore(total);
  },
  drawCardArt(g, CW) {
    // 위쪽 양옆에 작은 판 조각과 보석
    const s = 46;
    [[60, 120, 1], [CW - 60 - 3 * s, 140, -1]].forEach(([bx, by, dir]) => {
      g.save(); g.globalAlpha = 0.55; g.translate(bx + 1.5 * s, by + 1.5 * s); g.rotate(dir * 0.12); g.translate(-1.5 * s, -1.5 * s);
      for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) { g.fillStyle = REGION[(r + c * 2 + (dir > 0 ? 0 : 3)) % REGION.length]; rr(g, c * s, r * s, s - 5, s - 5, 10); g.fill(); }
      g.translate(((dir > 0 ? 1 : 2) + 0.5) * s - 2.5, 1.5 * s - 2.5); g.globalAlpha = 0.95; paintGem(g, s * 0.62);
      g.restore();
    });
    [[200, 420, 60], [CW - 210, 400, 52], [90, 1180, 44], [CW - 100, 1150, 48]].forEach(([x, y, w]) => { g.save(); g.globalAlpha = 0.6; g.translate(x, y); paintGem(g, w); g.restore(); });
  },
});
{ const lg = document.createElement('canvas'); dpr = Math.min(window.devicePixelRatio || 1, 2); lg.width = lg.height = Math.ceil(30 * dpr); const g = lg.getContext('2d'); g.scale(dpr, dpr); g.translate(15, 15.5); paintGem(g, 22); cache.legendGem = lg; }
resize();
startDemo();
window.addEventListener('resize', resize);
onTap(ui.canvas, (e) => {
  if (!geo || !puz) return;
  const rect = ui.canvas.getBoundingClientRect();
  const c = Math.floor((e.clientX - rect.left - geo.x0) / geo.cell);
  const r = Math.floor((e.clientY - rect.top - geo.y0) / geo.cell);
  if (mascotHit) { const mx = e.clientX - rect.left; const my = e.clientY - rect.top; if (mx >= mascotHit.x && mx <= mascotHit.x + mascotHit.w && my >= mascotHit.y && my <= mascotHit.y + mascotHit.h) { cycleSkin(); return; } }
  if (hintRect) { const px = e.clientX - rect.left; const py = e.clientY - rect.top; if (px >= hintRect.x && px <= hintRect.x + hintRect.w && py >= hintRect.y && py <= hintRect.y + hintRect.h) { useHint(); return; } }
  if (r >= 0 && r < puz.N && c >= 0 && c < puz.N) tapCell(r, c);
});
requestAnimationFrame(frame);
