// 「Glimjar」 규칙 계산(DOM 없음). 병마다 반딧불 무리가 아래→위로 쌓인다. 한 병에 한 색만 남기면 그 병이 닫힌다.
// 옮기기: 위쪽의 같은 색 무리를, 빈 병이나 맨 위가 같은 색인 병으로 들어가는 만큼 옮긴다.
// 우리 규칙: 레벨마다 '날갯짓'(옮길 수 있는 횟수)이 정해져 있고, 다 쓰면 판이 끝난다. 잠든 무리(어두운 칸)는 위가 비면 깨어나 색이 보인다.
export const CAP = 4;

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// 레벨 크기: 색 수, 빈 병 수, 잠든 무리를 둘지
export function levelShape(level) {
  const colors = level <= 1 ? 3 : level <= 3 ? 4 : level <= 6 ? 5 : level <= 10 ? 6 : level <= 15 ? 7 : level <= 22 ? 8 : 9;
  return { colors, empty: level <= 3 ? 2 : 1, sleepy: level >= 7 ? Math.min(0.5, 0.15 + (level - 7) * 0.03) : 0 };
}

const top = (j) => (j.length ? j[j.length - 1] : -1);
// 맨 위 같은 색 무리 길이
export function runLen(j) { if (!j.length) return 0; const c = top(j); let n = 0; for (let i = j.length - 1; i >= 0 && j[i] === c; i -= 1) n += 1; return n; }
export const isDone = (j) => j.length === CAP && runLen(j) === CAP;
export const solved = (jars) => jars.every((j) => !j.length || isDone(j));

// 옮길 수 있으면 옮길 개수, 아니면 0
export function canPour(jars, a, b) {
  if (a === b) return 0;
  const A = jars[a]; const B = jars[b];
  if (!A.length || B.length >= CAP || isDone(A)) return 0;
  if (B.length && top(B) !== top(A)) return 0;
  return Math.min(runLen(A), CAP - B.length);
}

// 옮기기(새 배열을 돌려준다). hidden 은 병마다 칸별 잠듦 표시(같은 길이 배열)
export function pour(state, a, b) {
  const n = canPour(state.jars, a, b);
  if (!n) return null;
  const jars = state.jars.map((j) => j.slice()); const hidden = state.hidden.map((h) => h.slice());
  for (let i = 0; i < n; i += 1) { jars[b].push(jars[a].pop()); hidden[a].pop(); hidden[b].push(false); }
  // 위가 드러난 무리는 깨어난다(맨 위 한 칸은 늘 깨어 있다)
  const woke = jars[a].length > 0 && hidden[a][jars[a].length - 1];
  if (jars[a].length) hidden[a][jars[a].length - 1] = false;
  return { jars, hidden, n, woke };
}

export function legalMoves(jars) {
  const out = [];
  for (let a = 0; a < jars.length; a += 1) for (let b = 0; b < jars.length; b += 1) {
    const n = canPour(jars, a, b);
    if (!n) continue;
    // 한 색뿐인 병을 빈 병으로 통째로 옮기는 것은 쓸모없다
    if (!jars[b].length && runLen(jars[a]) === jars[a].length) continue;
    out.push([a, b, n]);
  }
  return out;
}

const keyOf = (jars) => jars.map((j) => j.join(',')).sort().join('|');

// 깊이 우선 풀이(최단은 아님). 풀이 수순 또는 null
export function solve(jars, limit = 60000, jitter = null) {
  const seen = new Set(); let nodes = 0; const path = [];
  const go = (js) => {
    if (solved(js)) return true;
    if (++nodes > limit) return false;
    const k = keyOf(js); if (seen.has(k)) return false; seen.add(k);
    const ms = legalMoves(js);
    // 병을 닫는 수, 같은 색 위로 얹는 수를 먼저
    const keyed = ms.map((m) => [score(js, m) + (jitter ? jitter() * 2.5 : 0), m]); keyed.sort((x, y) => y[0] - x[0]); ms.splice(0, ms.length, ...keyed.map((x) => x[1]));
    for (const [a, b] of ms) {
      const nx = js.map((j) => j.slice()); const n = canPour(nx, a, b);
      for (let i = 0; i < n; i += 1) nx[b].push(nx[a].pop());
      path.push([a, b]);
      if (go(nx)) return true;
      path.pop();
    }
    return false;
  };
  const score = (js, [a, b, n]) => (js[b].length + n === CAP && runLen(js[b]) + n === CAP ? 10 : 0) + (js[b].length ? 3 : 0) + (n === js[a].length ? 2 : 0);
  return go(jars.map((j) => j.slice())) ? path.slice() : null;
}

// 여러 번 섞어 풀어 가장 짧은 풀이 길이(최단은 아니어도 가깝게)
export function shortest(jars, seed, tries = 24) {
  let best = solve(jars);
  if (!best) return null;
  const r = rng(seed ^ 0x9e3779b9);
  for (let k = 0; k < tries; k += 1) { const p = solve(jars, 20000, r); if (p && p.length < best.length) best = p; }
  return best;
}

// 레벨 만들기. 풀리는 것만 돌려준다. moves = 날갯짓 수(풀이 길이에 여유를 더함)
export function makeLevel(level, seed) {
  const sh = levelShape(level);
  for (let tryN = 0; tryN < 150; tryN += 1) {
    const r = rng(seed + tryN * 7919);
    const units = [];
    for (let c = 0; c < sh.colors; c += 1) for (let i = 0; i < CAP; i += 1) units.push(c);
    for (let i = units.length - 1; i > 0; i -= 1) { const k = Math.floor(r() * (i + 1)); [units[i], units[k]] = [units[k], units[i]]; }
    const jars = [];
    for (let c = 0; c < sh.colors; c += 1) jars.push(units.slice(c * CAP, c * CAP + CAP));
    if (jars.some((j) => runLen(j) >= 3)) continue; // 처음부터 거의 닫힌 병은 다시
    for (let e = 0; e < sh.empty; e += 1) jars.push([]);
    const sol = shortest(jars, seed + tryN);
    if (!sol) continue;
    const hidden = jars.map((j) => j.map((_, i) => i < j.length - 1 && r() < sh.sleepy));
    // 이동 한도: 찾은 짧은 풀이 + 여유(첫 레벨은 넉넉하게, 갈수록 빠듯하게)
    const slack = level <= 2 ? 5 : level <= 6 ? 4 : 3;
    const moves = sol.length + slack + Math.floor(sol.length * 0.1);
    return { jars, hidden, moves, par: sol.length, colors: sh.colors };
  }
  // 아주 드물게 실패하면 빈 병을 하나 더 둔 쉬운 판
  const easy = makeLevel(Math.max(1, level - 3), seed + 1);
  easy.jars.push([]); easy.hidden.push([]);
  return easy;
}

// 오늘의 씨앗(날짜마다 같은 판)
export function daySeed(d = new Date()) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
