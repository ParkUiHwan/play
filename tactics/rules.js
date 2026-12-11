// 「5×5 예고 전술」 규칙 계산 (DOM 없음, node 에서 import 가능)
// 방향: 0 위, 1 오른쪽, 2 아래, 3 왼쪽
export const N = 5;
export const FLOORS = 20; // 2026-12-08 10층 → 20층(전면 업그레이드). 오늘의 탑은 10층
export const DAILY_FLOORS = 10;
export const MAX_WALLS = 3;
export const DX = [0, 1, 0, -1];
export const DY = [-1, 0, 1, 0];
export const cx = (c) => c % N;
export const cy = (c) => (c / N) | 0;
export const cell = (x, y) => y * N + x;
export const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

// 적 종류(2026-12-08 2종 → 4종): g 졸개(따라옴, 체력 1) · b 거구(따라옴, 체력 2) · p 뿌리(제자리, 체력 2, 다른 적이 부딪혀 오면 깨짐) · r 돌진이(한 방향으로만 곧장, 막히면 돌아섬, 체력 1)
export const KINDS = ['g', 'b', 'p', 'r'];
// 층별 적: [마리 수, 거구, 뿌리, 돌진이] (나머지는 졸개)
export const SPEC = [null,
  [1, 0, 0, 0], [2, 0, 0, 0], [2, 1, 0, 0], [3, 0, 0, 0], [2, 0, 1, 0], [3, 1, 0, 0], [3, 0, 0, 1], [3, 1, 1, 0], [4, 1, 0, 0], [4, 2, 0, 0],
  [3, 0, 1, 1], [4, 1, 0, 1], [4, 2, 1, 0], [4, 1, 1, 1], [4, 0, 0, 2], [4, 2, 0, 1], [4, 1, 1, 1], [4, 2, 1, 1], [4, 1, 1, 2], [5, 2, 1, 1]];
// 오늘의 탑(10층): 20층 표에서 고루 골라 처음부터 네 종류가 다 나온다
export const DAILY_SPEC = [null, 2, 4, 5, 7, 8, 11, 12, 14, 16, 18];
export const specOf = (f, daily) => SPEC[daily ? DAILY_SPEC[f] : f];
const MINTURNS = (f) => (f <= 2 ? 2 : f <= 6 ? 3 : 4); // f 는 SPEC 의 층 번호
const MAXTURNS = 9;

export function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const basePerks = () => ({ range: 2, dmg: 1, shield: 0, maxHp: 3, mend: 0 });
export const MAX_HP = 6;

// 상태: { hero, hp, en:[{c,hp,b,d}], walls:[cell], perks, shieldUsed, scars:[cell] }
export function clone(s) {
  return { hero: s.hero, hp: s.hp, en: s.en.map((e) => ({ ...e })), walls: s.walls, perks: s.perks, shieldUsed: s.shieldUsed, scars: s.scars.slice() };
}
const isWall = (s, c) => s.walls.includes(c);

// 적 방향 정하기: 사용자 쪽으로, 긴 축 먼저(같으면 세로 먼저), 막히면 다른 축
export function intentDir(s, e) {
  if (e.k === 'p') return -1; // 뿌리: 움직이지 않는다
  if (e.k === 'r') { // 돌진이: 가던 방향, 막히면(판 끝·벽) 뒤로 돌아섬
    for (const d of [e.h, (e.h + 2) % 4]) { const x = cx(e.c) + DX[d]; const y = cy(e.c) + DY[d]; if (inb(x, y) && !isWall(s, cell(x, y))) return d; }
    return -1;
  }
  const dx = cx(s.hero) - cx(e.c); const dy = cy(s.hero) - cy(e.c);
  const v = dy === 0 ? -1 : dy < 0 ? 0 : 2; const h = dx === 0 ? -1 : dx > 0 ? 1 : 3;
  const order = Math.abs(dy) >= Math.abs(dx) ? [v, h] : [h, v];
  for (const d of order) {
    if (d < 0) continue;
    const x = cx(e.c) + DX[d]; const y = cy(e.c) + DY[d];
    if (inb(x, y) && !isWall(s, cell(x, y))) return d;
  }
  return -1;
}
export function planIntents(s) {
  s.en.sort((a, b) => a.c - b.c);
  s.en.forEach((e) => { e.d = intentDir(s, e); if (e.k === 'r' && e.d >= 0) e.h = e.d; });
}
export const target = (e) => (e.d < 0 ? -1 : cell(cx(e.c) + DX[e.d], cy(e.c) + DY[e.d]));

export function reach(s) {
  const out = []; const seen = new Set([s.hero]); let fr = [s.hero];
  for (let k = 0; k < s.perks.range; k += 1) {
    const nx = [];
    for (const c of fr) for (let d = 0; d < 4; d += 1) {
      const x = cx(c) + DX[d]; const y = cy(c) + DY[d];
      if (!inb(x, y)) continue;
      const t = cell(x, y);
      if (seen.has(t) || isWall(s, t) || s.en.some((e) => e.c === t)) continue;
      seen.add(t); nx.push(t); out.push(t);
    }
    fr = nx;
  }
  return out;
}
export function adjacentEnemies(s) {
  const out = [];
  s.en.forEach((e, i) => { if (Math.abs(cx(e.c) - cx(s.hero)) + Math.abs(cy(e.c) - cy(s.hero)) === 1) out.push(i); });
  return out;
}
export function actions(s) {
  const a = [{ k: 'wait' }];
  adjacentEnemies(s).forEach((i) => a.push({ k: 'hit', i }));
  reach(s).forEach((c) => a.push({ k: 'move', c }));
  return a;
}

// 적 차례(모두 동시에). ev 에 움직임 기록(그림용)
function enemyPhase(s, ev) {
  const en = s.en; const n = en.length;
  const tgt = en.map(target);
  const still = en.map((_, i) => tgt[i] < 0);
  const bumps = []; // {cell, who:[i]}
  const e2hit = [];
  let hero = 0;
  let changed = true;
  const heroHit = new Set();
  while (changed) {
    changed = false;
    for (let i = 0; i < n; i += 1) {
      if (still[i]) continue;
      if (tgt[i] === s.hero) { still[i] = true; heroHit.add(i); changed = true; }
    }
    for (let i = 0; i < n; i += 1) {
      if (still[i]) continue;
      const same = [];
      for (let j = 0; j < n; j += 1) if (j !== i && !still[j] && tgt[j] === tgt[i]) same.push(j);
      if (same.length) { const who = [i, ...same]; who.forEach((w) => { still[w] = true; }); bumps.push({ cell: tgt[i], who }); changed = true; }
    }
    for (let i = 0; i < n; i += 1) {
      if (still[i]) continue;
      for (let j = 0; j < n; j += 1) {
        if (j === i || en[j].c !== tgt[i]) continue;
        if (still[j]) { still[i] = true; bumps.push({ cell: tgt[i], who: [i, j] }); changed = true; }
        else if (!still[j] && tgt[j] === en[i].c) { still[i] = true; still[j] = true; bumps.push({ cell: tgt[i], who: [i, j] }); changed = true; }
      }
    }
  }
  heroHit.forEach(() => { hero += 1; });
  const hit = new Set(); bumps.forEach((b) => b.who.forEach((w) => hit.add(w)));
  const from = en.map((e) => e.c);
  const moved = en.map((_, i) => !still[i]);
  en.forEach((e, i) => { if (!still[i]) e.c = tgt[i]; if (hit.has(i)) e.hp -= 1; });
  // 옮겨 간 적은 간 방향 한 칸 앞을 친다(그 칸의 사용자도, 다른 적도 1 깎임)
  const strikes = [];
  en.forEach((e, i) => {
    if (!moved[i]) return;
    const x = cx(e.c) + DX[e.d]; const y = cy(e.c) + DY[e.d];
    if (!inb(x, y)) return;
    const c = cell(x, y); strikes.push({ i, cell: c });
    if (c === s.hero) hero += 1;
    else { const j = en.findIndex((o, k) => k !== i && o.c === c); if (j >= 0) e2hit.push(j); }
  });
  e2hit.forEach((j) => { en[j].hp -= 1; });
  let hurt = hero;
  const block = Math.min(hurt, Math.max(0, (s.perks.shield || 0) - (s.shieldUsed || 0)));
  if (block > 0) { s.shieldUsed = (s.shieldUsed || 0) + block; hurt -= block; }
  s.hp -= hurt;
  ev.push({ t: 'enemy', ids: en.map((e) => e.id), kinds: en.map((e) => e.k), from, to: en.map((e) => e.c), tgt, hitHero: [...heroHit], bumps: bumps.map((b) => ({ cell: b.cell, who: b.who.slice() })), died: en.map((e) => e.hp <= 0), hurt, strikes });
  bumps.forEach((b) => { if (!s.scars.includes(b.cell)) s.scars.push(b.cell); });
  s.en = en.filter((e) => e.hp > 0);
  return hurt;
}

// 한 턴: 사용자 동작 → 적 차례. 새 상태와 사건을 돌려준다.
export function apply(s0, a) {
  const s = clone(s0); const ev = [];
  if (a.k === 'move') { ev.push({ t: 'move', from: s.hero, to: a.c }); s.hero = a.c; }
  else if (a.k === 'hit') {
    const e = s.en[a.i]; e.hp -= s.perks.dmg; ev.push({ t: 'hit', i: a.i, c: e.c, dead: e.hp <= 0 });
    if (e.hp <= 0) s.en.splice(a.i, 1);
  } else ev.push({ t: 'wait' });
  let hurt = 0;
  if (s.en.length) { hurt = enemyPhase(s, ev); }
  const cleared = s.en.length === 0; const dead = s.hp <= 0;
  if (!cleared && !dead) planIntents(s);
  return { s, ev, hurt, cleared, dead };
}

// ---------- 풀이 탐색(전수, 한 단계씩 넓혀 가며, 같은 상태는 합침) ----------
const key = (s, dmg) => `${s.hero}|${dmg}|${s.en.map((e) => `${e.c}.${e.hp}.${e.d}.${e.k}`).join(',')}`;
// 돌려주는 것: { ok, turns(체력 maxDmg 이하로 깨는 최소 턴), dmg, turns0(안 다치고 깨는 최소 턴 또는 0), path, nodes, capped }
export function solve(s0, opt = {}) {
  const maxDmg = opt.maxDmg ?? 1; const maxDepth = opt.maxDepth ?? 12; const cap = opt.cap ?? 150000;
  const nodes = [{ s: s0, dmg: 0, par: -1, a: null }];
  const seen = new Map([[key(s0, 0), 0]]);
  let layer = [0]; let best = null; let best0 = null; let count = 1; let capped = false;
  for (let depth = 1; depth <= maxDepth && layer.length; depth += 1) {
    const next = [];
    for (const ni of layer) {
      const nd = nodes[ni];
      for (const a of actions(nd.s)) {
        const r = apply(nd.s, a);
        const dmg = nd.dmg + r.hurt;
        if (r.dead || dmg > maxDmg) continue;
        if (r.cleared) {
          const cand = { depth, parent: ni, a, dmg };
          if (!best || dmg < best.dmg) best = best && best.depth === depth ? cand : (best || cand);
          if (dmg === 0 && !best0) best0 = cand;
          continue;
        }
        const k = key(r.s, dmg);
        if (seen.has(k)) continue;
        seen.set(k, depth); count += 1;
        if (count > cap) { capped = true; break; }
        nodes.push({ s: r.s, dmg, par: ni, a });
        next.push(nodes.length - 1);
      }
      if (capped) break;
    }
    if (capped) break;
    // 가장 짧은 풀이를 찾았고 안 다치는 풀이도 한 단계 안에 확인했으면 멈춘다
    if (best && (best0 || depth >= best.depth + 1)) break;
    layer = next;
  }
  if (!best) return { ok: false, turns: 0, dmg: 0, turns0: 0, path: [], nodes: count, capped };
  const pick = best0 && best0.depth <= best.depth + 1 ? best0 : best;
  const path = [pick.a]; for (let i = pick.parent; i > 0; i = nodes[i].par) path.unshift(nodes[i].a);
  return { ok: true, turns: best.depth, dmg: pick.dmg, turns0: best0 ? best0.depth : 0, path, nodes: count, capped };
}

// ---------- 판 만들기 ----------
export function layout(f, walls, rnd, daily = false) {
  const [ne, nb, np, nr] = specOf(f, daily);
  const free = []; for (let c = 0; c < N * N; c += 1) if (!walls.includes(c)) free.push(c);
  const pick = (arr) => arr.splice(Math.floor(rnd() * arr.length), 1)[0];
  const hero = pick(free);
  const far = free.filter((c) => Math.abs(cx(c) - cx(hero)) + Math.abs(cy(c) - cy(hero)) >= 2);
  const en = [];
  for (let i = 0; i < ne; i += 1) {
    if (!far.length) break;
    const k = i < nb ? 'b' : i < nb + np ? 'p' : i < nb + np + nr ? 'r' : 'g';
    en.push({ id: i, c: pick(far), hp: k === 'b' || k === 'p' ? 2 : 1, b: k === 'b' ? 1 : 0, k, d: -1, h: Math.floor(rnd() * 4) });
  }
  const s = { hero, hp: 3, en, walls, perks: basePerks(), shieldUsed: 0, scars: [] };
  planIntents(s); return s;
}

// 판 하나: 풀리는 것만 돌려준다. walls 가 판을 막으면 벽을 치우고 다시 짠다(dropped: true).
export function makeFloor(seed, f, walls, daily = false) {
  const sf = daily ? DAILY_SPEC[f] : f;
  let tries = 0; let total = 0;
  for (const w of walls.length ? [walls, []] : [[]]) {
    for (let k = 0; k < 40; k += 1) {
      tries += 1;
      const s = layout(f, w, mulberry(seed * 7919 + f * 104729 + k * 31 + (w.length ? 1 : 0) * 977), daily);
      if (s.en.length !== specOf(f, daily)[0]) continue;
      const sol = solve(s, { maxDmg: 1, maxDepth: MAXTURNS, cap: 40000 });
      total += sol.nodes;
      if (!sol.ok || sol.capped) continue;
      if (sol.turns < MINTURNS(sf) && k < 30) continue;
      return { s, par: sol.turns, par0: sol.turns0, nodes: total, tries, dropped: w !== walls };
    }
  }
  throw new Error(`판을 못 만듦 seed ${seed} floor ${f}`);
}

// ---------- 한 번의 도전(층 10개) ----------
// 강화(2026-12-08 4종 → 5종): 2층마다 하나. 다 오른 것은 빼고, 씨앗에 따라 셋을 보여 준다
export const BOOSTS = ['heal', 'step', 'power', 'shield', 'mend'];
export const BOOST_AFTER = [2, 4, 6, 8, 10, 12, 14, 16, 18];
const maxed = (p, id) => (id === 'heal' ? p.maxHp >= MAX_HP : id === 'step' ? p.range >= 4 : id === 'power' ? p.dmg >= 3 : id === 'shield' ? p.shield >= 2 : p.mend >= 1);
export function boostChoices(run, cleared) {
  const r = mulberry(run.seed * 31 + cleared * 977);
  const open = BOOSTS.filter((id) => !maxed(run.perks, id));
  const out = [];
  while (out.length < 3 && open.length) out.push(open.splice(Math.floor(r() * open.length), 1)[0]);
  return out.length ? out : ['heal'];
}

// daily: 오늘의 탑(10층, 날짜 씨앗). goal 은 다 깨는 층
export function newRun(seed, daily = false) {
  const run = { seed, daily, goal: daily ? DAILY_FLOORS : FLOORS, floor: 1, hp: 3, perks: basePerks(), walls: [], score: 0, turns: 0, hist: [], pend: null, over: false, won: false };
  return run;
}
const copyRun = (r) => ({ floor: r.floor, hp: r.hp, perks: { ...r.perks }, walls: r.walls.slice(), score: r.score });

// 층 시작: 기록해 두고 판을 만든다
export function startFloor(run) {
  run.hist[run.floor] = copyRun(run);
  const mk = makeFloor(run.seed, run.floor, run.walls, run.daily);
  const s = mk.s; s.hp = run.hp; s.perks = { ...run.perks }; s.walls = mk.s.walls;
  planIntents(s);
  run.cur = { s, start: clone(s), turns: 0, par: mk.par, par0: mk.par0, dropped: mk.dropped, undo: [] };
  return run.cur;
}
export function restartFloor(run) {
  const c = run.cur; c.s = clone(c.start); c.turns = 0; c.undo = [];
  return c;
}
export function previousFloor(run) {
  if (run.floor <= 1) return restartFloor(run);
  const h = run.hist[run.floor - 1]; Object.assign(run, { floor: h.floor, hp: h.hp, perks: { ...h.perks }, walls: h.walls.slice(), score: h.score, pend: null });
  return startFloor(run);
}
export function undo(run) {
  const c = run.cur; const p = c.undo.pop(); if (!p) return false;
  c.s = p; c.turns -= 1; return true;
}
// 한 턴 진행. 결과: { ev, hurt, cleared, dead, pend } — 층을 깨면 점수·벽·강화 고르기까지 처리
export function play(run, a) {
  const c = run.cur; const r = apply(c.s, a);
  c.undo.push(c.s); c.s = r.s; c.turns += 1; run.turns += 1;
  const out = { ev: r.ev, hurt: r.hurt, cleared: r.cleared, dead: r.dead, boost: null, won: false };
  if (r.dead) { run.over = true; }
  else if (r.cleared) {
    run.score += 100 + Math.max(0, c.par + 3 - c.turns) * 10;
    const cleared = run.floor;
    run.walls = r.s.scars.slice(0, MAX_WALLS);
    run.hp = Math.min(r.s.perks.maxHp, r.s.hp + (cleared % 3 === 0 ? 1 : 0) + (r.s.perks.mend ? 1 : 0));
    if (cleared >= run.goal) { run.score += 300; run.over = true; run.won = true; out.won = true; }
    else {
      run.floor += 1;
      const bi = BOOST_AFTER.indexOf(cleared);
      if (bi >= 0 && (!run.daily || cleared % 4 === 0 || cleared === 2)) { run.pend = boostChoices(run, cleared); out.boost = run.pend; } else startFloor(run);
    }
  }
  return out;
}
export function chooseBoost(run, id) {
  const p = run.perks;
  if (id === 'heal') { p.maxHp = Math.min(MAX_HP, p.maxHp + 1); run.hp = p.maxHp; }
  else if (id === 'step') p.range = Math.min(4, p.range + 1);
  else if (id === 'power') p.dmg = Math.min(3, p.dmg + 1);
  else if (id === 'shield') p.shield = Math.min(2, p.shield + 1);
  else if (id === 'mend') p.mend = 1;
  run.pend = null; return startFloor(run);
}
