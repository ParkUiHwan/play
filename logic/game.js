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
    hint: '힌트 {n}', rec: '이 크기 최고 {time}', newRec: '새 기록! {time}', streakDays: '{n}일 연속', todayClear: '오늘 퍼즐 완료!', hintUsed: '힌트 {n}번', noHint: '힌트 없이 풀었어요', m_conquer: '퍼즐 {n}개 풀기',
  },
  en: {
    subtitle: 'A fresh logic puzzle every day',
    how: 'One gem in every row, column and color region. Gems can’t touch, not even diagonally!',
    gameOver: 'Solved!', again: 'Next puzzle',
    today: 'Today’s puzzle', extra: 'Bonus puzzle {n}', todayDone: 'Today solved in {time}',
    legend: 'Tap: ✕ → ◆ → empty', took: 'Time {time}',
    shareToday: 'Solved today’s {game} in {time}! ({score} pts) Your turn?',
    shareExtra: 'Solved a {game} puzzle in {time}! ({score} pts) Your turn?',
    hint: 'Hint {n}', rec: 'Best at this size {time}', newRec: 'New best! {time}', streakDays: '{n}-day streak', todayClear: 'Today cleared!', hintUsed: '{n} hints used', noHint: 'No hints used', m_conquer: 'Solve {n} puzzles',
  },
  zh: {
    subtitle: '每天一道新逻辑题',
    how: '每行、每列、每个色块各放一颗宝石！宝石不能相邻，斜着也不行。',
    gameOver: '解开了！', again: '下一题',
    today: '今日谜题', extra: '加练 {n}', todayDone: '今日谜题用时 {time}',
    legend: '点击：✕ → ◆ → 空', took: '用时 {time}',
    shareToday: '我 {time} 就解开了今天的 {game}！（{score} 分）你也来试试？',
    shareExtra: '我 {time} 就解开了一道 {game}！（{score} 分）你也来试试？',
    hint: '提示 {n}', rec: '该尺寸最快 {time}', newRec: '新纪录！{time}', streakDays: '连续 {n} 天', todayClear: '今日谜题完成！', hintUsed: '用了 {n} 次提示', noHint: '没用提示', m_conquer: '解开 {n} 道题',
  },
};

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

// 부드러운 파스텔 구역 색
const REGION = ['#9fd8dc', '#f7c4b0', '#cbb6e2', '#ffe199', '#b3e3c3', '#b9d9fb', '#f6b3c3', '#ddd0c0'];
const NAVY = '#1d3557'; const BORDER = '#22395f';
const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAXP = REDUCED ? 60 : 250;

let ui; let ctx; let W; let H; let geo; let dpr = 1;
let puz = null; let marks; let mode = null; let extraN = 0; let t0 = 0; let solvedAt = 0; let solveSec = 0; let total = 0; let bad = new Set();
// 움직임(초 단위 시계)
let clock = 0; let boardAt = 0; let winAt = -1; let markAt; let gone = []; let presses = []; let rings = []; let parts = []; let floats = [];
let nervous = 0; let badSince = 0;
let hints = 2; let hintUsed = 0; let hintFx = null; let hintRect = null; let streakAfter = 0; let newRecord = false; let prevBest = 0;
const cache = {};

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

// ---------- 보석(면이 나뉜 다이아몬드), 가운데 0,0 · 너비 w ----------
const GEM = { light: '#c3d3ff', mid: '#7f9bff', base: '#5a72ee', dark: '#3a48c4', deep: '#2a3290', rim: '#1f2670' };
function paintGem(g, w) {
  const h = w * 0.92; const X = (v) => v * w; const Y = (v) => v * h;
  const T1 = [X(-0.27), Y(-0.42)]; const T2 = [X(0.27), Y(-0.42)];
  const G0 = [X(-0.5), Y(-0.12)]; const G1 = [X(-0.17), Y(-0.12)]; const G2 = [X(0.17), Y(-0.12)]; const G3 = [X(0.5), Y(-0.12)];
  const C = [0, Y(0.5)];
  const poly = (pts, col) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 1) g.lineTo(...pts[i]); g.closePath(); g.fillStyle = col; g.fill(); };
  // 바깥 테두리(둥근 이음)
  g.save(); g.lineJoin = 'round'; g.lineWidth = w * 0.09; g.strokeStyle = GEM.rim;
  g.beginPath(); g.moveTo(...T1); g.lineTo(...T2); g.lineTo(...G3); g.lineTo(...C); g.lineTo(...G0); g.closePath(); g.stroke(); g.restore();
  poly([G0, T1, G1], GEM.mid);
  const gr = g.createLinearGradient(0, Y(-0.42), 0, Y(-0.12)); gr.addColorStop(0, '#e6edff'); gr.addColorStop(1, GEM.light);
  poly([T1, T2, G2, G1], gr);
  poly([T2, G3, G2], GEM.base);
  poly([G0, G1, C], GEM.base);
  poly([G1, G2, C], GEM.mid);
  poly([G2, G3, C], GEM.dark);
  // 면 사이 가는 빛줄
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(0.8, w * 0.02);
  g.beginPath(); g.moveTo(...G0); g.lineTo(...G3); g.moveTo(...G1); g.lineTo(...C); g.moveTo(...G2); g.lineTo(...C); g.stroke();
  // 하이라이트
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.beginPath(); g.moveTo(X(-0.2), Y(-0.36)); g.lineTo(X(-0.05), Y(-0.36)); g.lineTo(X(-0.13), Y(-0.18)); g.lineTo(X(-0.27), Y(-0.18)); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.beginPath(); g.moveTo(X(-0.36), Y(-0.08)); g.lineTo(X(-0.2), Y(-0.08)); g.lineTo(X(-0.04), Y(0.3)); g.closePath(); g.fill();
}

// ---------- 마스코트: 둥근 보석 얼굴 ----------
function drawGemFace(g, s, mood, t, jitter = 0) {
  const u = s / 100;
  const happy = mood === 'happy'; const sad = mood === 'sad'; const hello = mood === 'hello'; const nerv = mood === 'nervous';
  const lift = happy ? -Math.abs(Math.sin(t * 7)) * 12 * u : hello ? -Math.abs(Math.sin(t * 3.4)) * 6 * u : Math.sin(t * 2.2) * 1.8 * u;
  const jx = nerv ? Math.sin(t * 40) * 1.6 * u * (0.5 + jitter * 0.5) : 0;
  g.save();
  g.fillStyle = 'rgba(0,0,15,.25)';
  g.beginPath(); g.ellipse(0, 44 * u, 28 * u * (1 + lift / (100 * u)), 5.5 * u, 0, 0, Math.PI * 2); g.fill();
  g.translate(jx, lift);
  if (sad) g.rotate(-0.08);
  // 팔(응원·인사)
  if (happy || hello) {
    for (const side of [-1, 1]) {
      if (hello && side < 0) continue;
      g.save(); g.translate(side * 36 * u, 6 * u);
      g.rotate(side * (happy ? -2.5 + Math.sin(t * 12 + side) * 0.3 : -2.6 + Math.sin(t * 9) * 0.35));
      g.fillStyle = '#3aa3bd'; rr(g, -4.5 * u, 0, 9 * u, 20 * u, 4.5 * u); g.fill(); g.fillStyle = '#8fe3e6'; g.beginPath(); g.arc(0, 20 * u, 5.5 * u, 0, Math.PI * 2); g.fill(); g.restore();
    }
  }
  // 둥근 보석 몸(위에서 본 브릴리언트 컷)
  const R = 40 * u;
  let gr = g.createRadialGradient(-12 * u, -14 * u, 4 * u, 0, 0, R);
  gr.addColorStop(0, '#e9fffd'); gr.addColorStop(0.45, '#8fe3e6'); gr.addColorStop(1, '#3aa3bd');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2b7f99'; g.lineWidth = 3 * u; g.stroke();
  // 면: 팔각 테이블 + 별 모양 삼각면(위에서 본 브릴리언트 컷)
  const tr = R * 0.52; const V = []; const P = [];
  for (let i = 0; i < 8; i += 1) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; V.push([Math.cos(a) * tr, Math.sin(a) * tr]); P.push([Math.cos(a + Math.PI / 8) * R * 0.94, Math.sin(a + Math.PI / 8) * R * 0.94]); }
  for (let i = 0; i < 8; i += 1) {
    const q = V[(i + 1) % 8];
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(10,70,100,.1)';
    g.beginPath(); g.moveTo(...V[i]); g.lineTo(...q); g.lineTo(...P[i]); g.closePath(); g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); V.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v))); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.4 * u; g.lineJoin = 'round'; g.stroke();
  g.beginPath();
  for (let i = 0; i < 8; i += 1) { const q = V[(i + 1) % 8]; g.moveTo(...V[i]); g.lineTo(...P[i]); g.lineTo(...q); }
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath(); g.ellipse(-17 * u, -20 * u, 7 * u, 4 * u, -0.7, 0, Math.PI * 2); g.fill();
  // 반짝(가끔)
  const gl = (t % 3.6) / 3.6;
  if (gl < 0.12 || happy) { g.fillStyle = '#fff'; star4(g, 24 * u, -26 * u, (happy ? 6 + Math.sin(t * 10) * 2 : Math.sin((gl / 0.12) * Math.PI) * 8) * u); }
  // 볼
  g.fillStyle = 'rgba(255,120,150,.45)';
  g.beginPath(); g.arc(-22 * u, 10 * u, 5.5 * u, 0, Math.PI * 2); g.arc(22 * u, 10 * u, 5.5 * u, 0, Math.PI * 2); g.fill();
  // 눈
  const look = nerv ? Math.sin(t * 6) * 4 * u : 0;
  const ey = sad ? 2 * u : -2 * u;
  g.fillStyle = NAVY; g.strokeStyle = NAVY; g.lineCap = 'round'; g.lineWidth = 3.6 * u;
  const blink = (t % 3.1) < 0.12 && !nerv ? 0.15 : 1;
  for (const side of [-1, 1]) {
    const x = side * 13 * u + look;
    if (happy) { g.beginPath(); g.arc(x, ey + 3 * u, 5.5 * u, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    g.beginPath(); g.ellipse(x, ey, 5 * u, (nerv ? 6.4 : 5.6) * u * blink, 0, 0, Math.PI * 2); g.fill();
    if (blink === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.6 * u, ey - 2 * u, 1.6 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = NAVY; }
    if (sad) { g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(x - side * 6 * u, ey - 10 * u); g.lineTo(x + side * 3 * u, ey - 7.5 * u); g.stroke(); g.lineWidth = 3.6 * u; }
  }
  // 입
  g.lineWidth = 3 * u;
  if (happy || hello) {
    g.fillStyle = '#163a5a'; g.beginPath(); g.arc(0, 11 * u, (happy ? 8 : 5.5) * u, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = '#ff8fa3'; g.beginPath(); g.arc(0, (happy ? 15 : 13.5) * u, (happy ? 4 : 2.6) * u, 0, Math.PI); g.fill();
  } else if (nerv) {
    g.beginPath(); g.moveTo(-8 * u, 14 * u);
    for (let i = 1; i <= 4; i += 1) g.lineTo(-8 * u + i * 4 * u, 14 * u + (i % 2 ? -2.5 : 0) * u);
    g.stroke();
    // 땀방울
    g.fillStyle = '#bfe9ff'; g.strokeStyle = 'rgba(30,80,120,.5)'; g.lineWidth = 1.4 * u;
    const dy = ((t * 0.8) % 1) * 6 * u;
    g.beginPath(); g.moveTo(34 * u, -20 * u + dy); g.quadraticCurveTo(41 * u, -9 * u + dy, 34 * u, -6 * u + dy); g.quadraticCurveTo(27 * u, -9 * u + dy, 34 * u, -20 * u + dy); g.fill(); g.stroke();
  } else if (sad) {
    g.beginPath(); g.arc(0, 20 * u, 6 * u, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  } else {
    g.beginPath(); g.arc(0, 8 * u, 6 * u, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  }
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
  cache.bg = bg;
  // 무늬: 옅은 마름모 격자, 작은 반짝 점
  const t1 = offscreen(64, 64);
  t1.g.strokeStyle = 'rgba(255,255,255,.04)'; t1.g.lineWidth = 1.2;
  t1.g.beginPath(); t1.g.moveTo(32, 0); t1.g.lineTo(64, 32); t1.g.lineTo(32, 64); t1.g.lineTo(0, 32); t1.g.closePath(); t1.g.stroke();
  const t2 = offscreen(120, 120);
  t2.g.fillStyle = 'rgba(255,255,255,.12)';
  star4(t2.g, 22, 30, 3); star4(t2.g, 88, 84, 2.2); t2.g.beginPath(); t2.g.arc(70, 20, 1.2, 0, Math.PI * 2); t2.g.arc(30, 96, 1, 0, Math.PI * 2); t2.g.fill();
  cache.p1 = ctx.createPattern(t1.c, 'repeat'); cache.p2 = ctx.createPattern(t2.c, 'repeat');
}

function buildBoard() {
  const { N, reg } = puz; const { cell, x0, y0 } = geo; const S = cell * N;
  const pad = Math.max(6, cell * 0.12); const gap = Math.max(2.2, cell * 0.05);
  const bw = S + pad * 2 + 24; const b = offscreen(bw, bw + 6); const g = b.g;
  const ox = 12 + pad; const oy = 10 + pad; // 판 안 (0,0) 자리
  // 받침(그림자 + 테두리 색)
  g.save(); g.shadowColor = 'rgba(0,0,20,.45)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
  g.fillStyle = BORDER; rr(g, ox - pad, oy - pad, S + pad * 2, S + pad * 2, cell * 0.3); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1.5; rr(g, ox - pad + 0.75, oy - pad + 0.75, S + pad * 2 - 1.5, S + pad * 2 - 1.5, cell * 0.3); g.stroke();
  // 구역 중심(부드러운 안쪽 빛용)
  const cen = []; for (let k = 0; k < N; k += 1) cen.push([0, 0, 0]);
  for (let i = 0; i < N * N; i += 1) { const q = cen[reg[i]]; q[0] += (i % N) + 0.5; q[1] += ((i / N) | 0) + 0.5; q[2] += 1; }
  g.save(); rr(g, ox, oy, S, S, cell * 0.22); g.clip();
  for (let i = 0; i < N * N; i += 1) {
    const r = (i / N) | 0; const c = i % N; const k = reg[i]; const base = REGION[k % REGION.length];
    const q = cen[k]; const cx = ox + (q[0] / q[2]) * cell; const cy = oy + (q[1] / q[2]) * cell;
    const gr = g.createRadialGradient(cx, cy - cell * 0.3, cell * 0.2, cx, cy, cell * 2.6);
    gr.addColorStop(0, mix(base, '#ffffff', 0.45)); gr.addColorStop(1, mix(base, '#000000', 0.04));
    g.fillStyle = gr; g.fillRect(ox + c * cell - 0.5, oy + r * cell - 0.5, cell + 1, cell + 1);
  }
  // 위쪽이 살짝 밝은 판 전체 빛
  let gr = g.createLinearGradient(0, oy, 0, oy + S); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(20,40,80,.06)');
  g.fillStyle = gr; g.fillRect(ox, oy, S, S);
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
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  buildBg();
  if (puz) layout();
}
function layout() {
  const N = puz.N; const top = 84; const bottom = 52;
  const size = Math.min(W - 24, H - top - bottom);
  const cell = Math.floor(size / N);
  geo = { cell, x0: Math.round((W - cell * N) / 2), y0: Math.round(top + (H - top - bottom - cell * N) / 2) };
  // 자동 시험용: 정답 칸의 화면 좌표(캔버스 왼쪽 위 기준)
  if (/^(localhost|127.0.0.1)$/.test(location.hostname) || new URLSearchParams(location.search).has("notrack")) window.__mgSolution = { sol: puz.sol.slice(), taps: puz.sol.map((c, r) => [geo.x0 + (c + 0.5) * cell, geo.y0 + (r + 0.5) * cell]) };
  buildBoard();
}

function newPuzzle() {
  const today = kstDay();
  const doneToday = store.get('mg.logic.today', null);
  if (mode === null && !(doneToday && doneToday.day === today)) {
    mode = 'today';
    puz = generate(6, Number(today));
  } else {
    mode = 'extra'; extraN += 1;
    const N = Math.min(8, 6 + extraN);
    puz = generate(N, (Math.random() * 2 ** 31) | 0) || generate(N, extraN * 7919);
  }
  marks = new Uint8Array(puz.N * puz.N); bad = new Set(); markAt = new Float32Array(puz.N * puz.N).fill(-9);
  t0 = performance.now(); solvedAt = 0; winAt = -1; boardAt = clock;
  gone = []; presses = []; rings = []; parts = []; floats = []; nervous = 0;
  hints = 2; hintUsed = 0; hintFx = null; newRecord = false;
  layout();
}

function check() {
  const N = puz.N; const gems = [];
  for (let i = 0; i < N * N; i += 1) if (marks[i] === 2) gems.push(i);
  bad = new Set();
  for (let a = 0; a < gems.length; a += 1) {
    for (let b = a + 1; b < gems.length; b += 1) {
      const i = gems[a]; const j = gems[b];
      const ri = (i / N) | 0; const ci = i % N; const rj = (j / N) | 0; const cj = j % N;
      if (ri === rj || ci === cj || puz.reg[i] === puz.reg[j] || (Math.abs(ri - rj) <= 1 && Math.abs(ci - cj) <= 1)) { bad.add(i); bad.add(j); }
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
  ui.event('conquer');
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
  if (big || newRecord) ui.feel('big'); else ui.feel('clear', { sound: false });
  // 색종이
  const cols = ['#ffd166', '#9fd8dc', '#f7a6b8', '#cbb6e2', '#b3e3c3', '#7f9bff', '#ffffff'];
  for (let i = 0; i < (REDUCED ? 30 : mode === 'today' ? 220 : 140) && parts.length < MAXP; i += 1) {
    parts.push({ x: Math.random() * W, y: -10 - Math.random() * 120, vx: (Math.random() - 0.5) * 80, vy: 60 + Math.random() * 160, t: 0, life: 2.2 + Math.random(),
      r: 4 + Math.random() * 4, col: cols[i % cols.length], g: 180, kind: 'conf', drag: 0.6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
  }
  setTimeout(() => {
    const over = document.querySelector('.over');
    let p = over.querySelector('.lg-time');
    if (!p) { p = document.createElement('p'); p.className = 'lg-time'; p.style.margin = '0'; over.querySelector('.final').after(p); }
    p.textContent = ui.t('took', { time });
    let q = over.querySelector('.lg-rec');
    if (!q) { q = document.createElement('p'); q.className = 'lg-rec'; q.style.cssText = 'margin:0;font-weight:800;font-size:14px;opacity:.85'; p.after(q); }
    const bits = [];
    if (newRecord) bits.push(ui.t('newRec', { time })); else if (prevBest) bits.push(ui.t('rec', { time: fmt(prevBest) }));
    if (mode === 'today' && streakAfter > 1) bits.push(ui.t('streakDays', { n: streakAfter }));
    bits.push(hintUsed ? ui.t('hintUsed', { n: hintUsed }) : ui.t('noHint'));
    q.textContent = bits.join(' · ');
    ui.over(total);
  }, 1700);
}

function useHint() {
  if (!puz || solvedAt || hints <= 0) return;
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
    sound.beep(880, 0.08, 'triangle', 0.1);
  }
  hints -= 1; hintUsed += 1;
  ui.feel('good', { sound: false }); buzz(12);
  check();
}

function tapCell(r, c) {
  if (!puz || solvedAt) return;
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
}

// ---------- 머리줄 아이콘 ----------
function calendarIcon(x, y, day) {
  const w = 34; const h = 36;
  ctx.save(); ctx.translate(x, y - h / 2);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(ctx, 0, 3, w, h, 8); ctx.fill();
  ctx.fillStyle = '#f8fbff'; rr(ctx, 0, 0, w, h, 8); ctx.fill();
  ctx.save(); rr(ctx, 0, 0, w, h, 8); ctx.clip();
  const gr = ctx.createLinearGradient(0, 0, 0, 11); gr.addColorStop(0, '#ff8f9e'); gr.addColorStop(1, '#f06a7e');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, w, 11); ctx.restore();
  ctx.fillStyle = '#c94f63'; rr(ctx, 8, -3, 4, 8, 2); ctx.fill(); rr(ctx, w - 12, -3, 4, 8, 2); ctx.fill();
  ctx.fillStyle = NAVY; ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(day), w / 2, 24);
  ctx.restore();
}
function streakChip(x, y, n) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, 0, -14, 46, 28, 14); ctx.fill();
  ctx.translate(14, 1); const g = ctx.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#ffd166'); g.addColorStop(1, '#ff7a45');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -10); ctx.bezierCurveTo(7, -4, 8, 1, 6, 5); ctx.bezierCurveTo(5, 9, -5, 9, -6, 5); ctx.bezierCurveTo(-8, 1, -3, -2, 0, -10); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(0, 4.5, 2.6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eaf6f6'; ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 14, 1);
  ctx.restore();
}
function hintButton(x, y, w, h) {
  const on = hints > 0 && !solvedAt;
  ctx.save(); ctx.globalAlpha = on ? 1 : 0.4;
  ctx.fillStyle = on ? 'rgba(255,209,102,.2)' : 'rgba(255,255,255,.08)'; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  if (on) { ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 1.2; rr(ctx, x + 0.6, y + 0.6, w - 1.2, h - 1.2, h / 2); ctx.stroke(); }
  const bx = x + 18; const by = y + h / 2;
  ctx.fillStyle = on ? '#ffd166' : '#cfe3e6'; ctx.beginPath(); ctx.arc(bx, by - 2, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(bx - 3.5, by + 4, 7, 3); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(bx - 2.5, by - 4.5, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eaf6f6'; ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(ui.t('hint', { n: hints }), x + 32, by + 0.5);
  ctx.restore();
}
function bonusIcon(x, y, n) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(ctx, 0, -17, 62, 34, 17); ctx.fill();
  // 작은 3×3 판
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) {
    ctx.fillStyle = REGION[(r * 2 + c) % 5]; rr(ctx, 9 + c * 7, -10 + r * 7, 6, 6, 1.5); ctx.fill();
  }
  ctx.fillStyle = '#fff'; ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`+${n}`, 36, 1);
  ctx.restore();
}
function clockIcon(x, y, r) {
  ctx.strokeStyle = '#a8dadc'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const a = (clock % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.65); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.45); ctx.stroke();
}

// 탭 순서 안내: [빈칸] → [✕] → [◆] ↺
function legend(cx, y) {
  const s = 22; const gapW = 18; const total = s * 3 + gapW * 2 + 22; let x = cx - total / 2;
  ctx.save();
  // 손가락 탭 점
  ctx.fillStyle = 'rgba(241,250,238,.18)'; ctx.beginPath(); ctx.arc(x - 16, y, 8 + Math.sin(clock * 4) * 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(241,250,238,.7)'; ctx.beginPath(); ctx.arc(x - 16, y, 3.5, 0, Math.PI * 2); ctx.fill();
  const box = (bx, kind, hi) => {
    ctx.fillStyle = hi ? 'rgba(241,250,238,.32)' : 'rgba(241,250,238,.16)'; rr(ctx, bx, y - s / 2, s, s, 6); ctx.fill();
    if (kind === 1) { ctx.strokeStyle = 'rgba(241,250,238,.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; const d = 4.5; ctx.beginPath(); ctx.moveTo(bx + s / 2 - d, y - d); ctx.lineTo(bx + s / 2 + d, y + d); ctx.moveTo(bx + s / 2 + d, y - d); ctx.lineTo(bx + s / 2 - d, y + d); ctx.stroke(); }
    if (kind === 2) ctx.drawImage(cache.legendGem, bx + 2, y - s / 2 + 2, s - 4, s - 4);
  };
  const step = Math.floor(clock / 0.9) % 3;
  for (let k = 0; k < 3; k += 1) {
    box(x, k, step === k);
    x += s;
    if (k < 2) {
      ctx.strokeStyle = 'rgba(241,250,238,.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x + 6, y - 4); ctx.lineTo(x + 11, y); ctx.lineTo(x + 6, y + 4); ctx.stroke();
      x += gapW;
    }
  }
  // 돌아가는 화살표
  ctx.strokeStyle = 'rgba(241,250,238,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 12, y, 6, -Math.PI * 0.8, Math.PI * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12 + Math.cos(-Math.PI * 0.8) * 6 - 3, y + Math.sin(-Math.PI * 0.8) * 6 - 1); ctx.lineTo(x + 12 + Math.cos(-Math.PI * 0.8) * 6, y + Math.sin(-Math.PI * 0.8) * 6); ctx.lineTo(x + 12 + Math.cos(-Math.PI * 0.8) * 6 + 1, y + Math.sin(-Math.PI * 0.8) * 6 - 4); ctx.stroke();
  ctx.restore();
}

// ---------- 그리기 ----------
let last = 0;
function frame(ts) {
  const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts;
  clock += dt;
  if (ctx) draw(dt);
  requestAnimationFrame(frame);
}

function draw(dt) {
  if (!cache.bg) return;
  ctx.drawImage(cache.bg.c, 0, 0, W, H);
  if (cache.p1 && cache.p1.setTransform && typeof DOMMatrix === 'function') {
    cache.p1.setTransform(new DOMMatrix().translate((clock * 3) % 64, (clock * 2) % 64).scale(1 / dpr));
    cache.p2.setTransform(new DOMMatrix().translate((-clock * 5) % 120, (-clock * 7) % 120).scale(1 / dpr));
  }
  if (cache.p1) { ctx.fillStyle = cache.p1; ctx.fillRect(0, 0, W, H); ctx.fillStyle = cache.p2; ctx.fillRect(0, 0, W, H); }
  if (!puz || !geo || !cache.board) return;
  const { N } = puz; const { cell, x0, y0 } = geo; const S = cell * N;

  [gone, presses, rings, parts, floats].forEach((a) => a.forEach((q) => { q.t += dt; }));
  gone = gone.filter((q) => q.t < 0.25); presses = presses.filter((q) => q.t < 0.2);
  rings = rings.filter((q) => q.t < q.life); parts = parts.filter((p) => p.t < p.life); floats = floats.filter((q) => q.t < q.life);
  nervous = follow(nervous, bad.size ? 1 : 0, 6, dt);

  // ---- 머리줄: 오늘 달력(또는 추가 퍼즐), 시계 + 마스코트, 오늘 푼 기록
  const hy = Math.max(30, y0 - 46);
  if (mode === 'today') calendarIcon(x0, hy, Number(kstDay().slice(6)));
  else bonusIcon(x0, hy, extraN);
  const sec = solvedAt ? solveSec : (performance.now() - t0) / 1000;
  const tt = fmt(sec);
  ctx.font = '800 24px system-ui, sans-serif'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(tt).width; const pw = tw + 46; const px = W / 2 - pw / 2 + 24;
  ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, px, hy - 18, pw, 36, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1; rr(ctx, px + 0.5, hy - 17.5, pw - 1, 35, 17.5); ctx.stroke();
  clockIcon(px + 19, hy, 8);
  ctx.fillStyle = solvedAt ? '#ffd166' : '#eaf6f6'; ctx.textAlign = 'left'; ctx.fillText(tt, px + 33, hy + 1);
  const mood = winAt >= 0 ? 'happy' : nervous > 0.5 ? 'nervous' : 'idle';
  ctx.save(); ctx.translate(px - 29, hy + 1); drawGemFace(ctx, 46, mood, clock, nervous); ctx.restore();
  if (mode === 'today') { const sk = solvedAt ? streakAfter : streakNow(); if (sk > 0) streakChip(x0 + 40, hy, sk); }
  const done = store.get('mg.logic.today', null);
  const showDone = mode === 'extra' && done && done.day === kstDay();
  if (!showDone) {
    // 판 크기: 작은 격자 아이콘 + N
    const label = String(N); ctx.font = '900 17px system-ui, sans-serif'; const lw = ctx.measureText(label).width;
    const cw = lw + 44; const rx = x0 + S - cw;
    ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, rx, hy - 17, cw, 34, 17); ctx.fill();
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) { ctx.fillStyle = (r + c) % 2 ? 'rgba(168,218,220,.55)' : 'rgba(168,218,220,.9)'; rr(ctx, rx + 10 + c * 6.5, hy - 9.5 + r * 6.5, 5.5, 5.5, 1.5); ctx.fill(); }
    ctx.fillStyle = '#eaf6f6'; ctx.textAlign = 'left'; ctx.fillText(label, rx + 34, hy + 1);
  }
  if (showDone) {
    const label = fmt(done.sec);
    ctx.font = '800 14px system-ui, sans-serif'; const lw = ctx.measureText(label).width;
    const rx = x0 + S - lw - 40;
    ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, rx, hy - 14, lw + 40, 28, 14); ctx.fill();
    ctx.fillStyle = '#f8fbff'; rr(ctx, rx + 7, hy - 9, 18, 18, 4); ctx.fill();
    ctx.fillStyle = '#f06a7e'; rr(ctx, rx + 7, hy - 9, 18, 5, 2); ctx.fill();
    ctx.strokeStyle = '#2fa36b'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(rx + 11, hy + 2); ctx.lineTo(rx + 15, hy + 6); ctx.lineTo(rx + 21, hy - 2); ctx.stroke();
    ctx.fillStyle = 'rgba(241,250,238,.85)'; ctx.textAlign = 'left'; ctx.fillText(label, rx + 31, hy + 1);
  }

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

  // ---- 표시
  let gemIdx = 0;
  for (let r = 0; r < N; r += 1) for (let c = 0; c < N; c += 1) {
    const i = r * N + c; const cx = x0 + (c + 0.5) * cell; let cy = y0 + (r + 0.5) * cell;
    const pr = presses.find((q) => q.i === i);
    const press = pr ? 1 - 0.08 * Math.sin((pr.t / 0.2) * Math.PI) : 1;
    const age = clock - markAt[i];
    if (pr) { ctx.fillStyle = `rgba(255,255,255,${0.25 * (1 - pr.t / 0.2)})`; rr(ctx, x0 + c * cell + 3, y0 + r * cell + 3, cell - 6, cell - 6, cell * 0.18); ctx.fill(); }
    if (marks[i] === 1) {
      const k = easeOutBack(clamp01(age / 0.22)) * press; const d = cell * 0.13 * k;
      ctx.strokeStyle = 'rgba(29,53,87,.38)'; ctx.lineWidth = cell * 0.075; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d); ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx - d, cy + d); ctx.stroke();
    } else if (marks[i] === 2) {
      const isBad = bad.has(i);
      if (isBad) {
        const pulse = 0.5 + 0.5 * Math.sin(clock * 6);
        ctx.fillStyle = `rgba(255,120,135,${0.12 + 0.1 * pulse})`; rr(ctx, x0 + c * cell + 3, y0 + r * cell + 3, cell - 6, cell - 6, cell * 0.2); ctx.fill();
        ctx.strokeStyle = `rgba(232,86,104,${0.45 + 0.35 * pulse})`; ctx.lineWidth = 2.5 + pulse;
        rr(ctx, x0 + c * cell + 4, y0 + r * cell + 4, cell - 8, cell - 8, cell * 0.2); ctx.stroke();
      }
      let k = easeOutBack(clamp01(age / 0.32)) * press;
      let sy = 1;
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
  // 안내(아래)
  const ly = Math.min(H - 20, y0 + S + 30);
  legend(W / 2, ly);
  { const bw = 88; const bh = 34; hintRect = { x: x0 + S - bw, y: ly - bh / 2, w: bw, h: bh }; hintButton(hintRect.x, hintRect.y, bw, bh); }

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
  id: 'logic', name: 'Plotwise', color: '#1d3557', accent: '#a8dadc', strings: STR,
  demo: 'tap-cell', events: ['conquer'],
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
{ const lg = document.createElement('canvas'); dpr = Math.min(window.devicePixelRatio || 1, 3); lg.width = lg.height = Math.ceil(30 * dpr); const g = lg.getContext('2d'); g.scale(dpr, dpr); g.translate(15, 15.5); paintGem(g, 22); cache.legendGem = lg; }
resize();
window.addEventListener('resize', resize);
onTap(ui.canvas, (e) => {
  if (!geo || !puz) return;
  const rect = ui.canvas.getBoundingClientRect();
  const c = Math.floor((e.clientX - rect.left - geo.x0) / geo.cell);
  const r = Math.floor((e.clientY - rect.top - geo.y0) / geo.cell);
  if (hintRect) { const px = e.clientX - rect.left; const py = e.clientY - rect.top; if (px >= hintRect.x && px <= hintRect.x + hintRect.w && py >= hintRect.y && py <= hintRect.y + hintRect.h) { useHint(); return; } }
  if (r >= 0 && r < puz.N && c >= 0 && c < puz.N) tapCell(r, c);
});
requestAnimationFrame(frame);
