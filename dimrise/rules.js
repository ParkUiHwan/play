// 고퀄리티 줄기 1호 Dimrise(카드 탑 오르기) — 규칙 계산(DOM 없음, node 에서 import 가능)
// 기준: docs/dimrise-bot-criteria.md. 그리기·글은 game.js 가 맡는다(여기엔 id 와 숫자만).
// 우리만의 규칙: ① 결 잇기(같은 결을 이어 내면 +2, +4) ② 등불 기름(층마다 1 줄고, 0이면 싸움 첫 차례 기운 -1).

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pickR = (rng, a) => a[Math.floor(rng() * a.length)];
function shuffle(rng, a) { for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export const MAX_ENERGY = 3; export const HAND = 5; export const START_HP = 60;
export const OIL_MAX = 5; export const FLOORS = 15;
export const CHAIN_STEP = 2; export const CHAIN_CAP = 4; // 두 번째 +2, 세 번째부터 +4

// ---------- 카드 ----------
// grain: sun 해 / moon 달 / wind 바람. type: atk 공격 / def 막기 / skill 기술 / power 오래가는 힘.
// 효과 키: dmg(한 대상) hits, dmgAll, dmgBlock(지금 막기만큼 때림), pierce(막기 무시), block, draw, energy, heal,
//          weak, vuln(한 대상), weakAll, poison, poisonAll, str(힘), perTurnBlock, perTurnDraw, thorns, exhaust(한 번 쓰면 이 싸움에서 빠짐)
// main: 결 잇기 보너스가 붙는 값(dmg·dmgAll·block·poison·poisonAll 중 하나).
const C = (id, grain, type, cost, rarity, fx, main) => ({ id, grain, type, cost, rarity, fx, main });
export const CARDS = {
  // 시작 카드
  sunCut: C('sunCut', 'sun', 'atk', 1, 'start', { dmg: 6 }, 'dmg'),
  ember: C('ember', 'sun', 'atk', 0, 'start', { dmg: 3 }, 'dmg'),
  windJab: C('windJab', 'wind', 'atk', 1, 'start', { dmg: 5 }, 'dmg'),
  moonGuard: C('moonGuard', 'moon', 'def', 1, 'start', { block: 5 }, 'block'),
  windStep: C('windStep', 'wind', 'def', 1, 'start', { block: 4, draw: 1 }, 'block'),
  // 해: 세게 때리기
  sweep: C('sweep', 'sun', 'atk', 1, 'common', { dmgAll: 6 }, 'dmgAll'),
  twinCut: C('twinCut', 'sun', 'atk', 1, 'common', { dmg: 4, hits: 2 }, 'dmg'),
  scorch: C('scorch', 'sun', 'atk', 1, 'common', { dmg: 5, vuln: 2 }, 'dmg'),
  blaze: C('blaze', 'sun', 'atk', 1, 'common', { dmg: 9 }, 'dmg'),
  hammer: C('hammer', 'sun', 'atk', 2, 'uncommon', { dmg: 15, vuln: 1 }, 'dmg'),
  kindle: C('kindle', 'sun', 'power', 1, 'uncommon', { str: 3 }, null),
  noon: C('noon', 'sun', 'atk', 2, 'rare', { dmgAll: 12, weakAll: 1 }, 'dmgAll'),
  // 달: 막고 버티기
  wall: C('wall', 'moon', 'def', 2, 'common', { block: 13 }, 'block'),
  hush: C('hush', 'moon', 'def', 1, 'common', { block: 5, weak: 2 }, 'block'),
  tide: C('tide', 'moon', 'def', 1, 'common', { block: 4, draw: 1 }, 'block'),
  shieldBash: C('shieldBash', 'moon', 'atk', 1, 'common', { dmgBlock: 1 }, null),
  mirror: C('mirror', 'moon', 'power', 1, 'uncommon', { thorns: 3 }, null),
  halo: C('halo', 'moon', 'power', 2, 'uncommon', { perTurnBlock: 5 }, null),
  mend: C('mend', 'moon', 'skill', 1, 'uncommon', { heal: 6, exhaust: 1 }, null),
  fullMoon: C('fullMoon', 'moon', 'def', 2, 'rare', { block: 20, draw: 1 }, 'block'),
  // 바람: 빠르게, 독, 손패
  flurry: C('flurry', 'wind', 'atk', 1, 'common', { dmg: 3, hits: 3 }, 'dmg'),
  readWind: C('readWind', 'wind', 'skill', 0, 'common', { draw: 2 }, null),
  thorn: C('thorn', 'wind', 'skill', 1, 'common', { poison: 4 }, 'poison'),
  pierce: C('pierce', 'wind', 'atk', 1, 'common', { dmg: 7, pierce: 1 }, 'dmg'),
  breath: C('breath', 'wind', 'skill', 0, 'uncommon', { energy: 2, exhaust: 1 }, null),
  spores: C('spores', 'wind', 'skill', 2, 'uncommon', { poisonAll: 5 }, 'poisonAll'),
  tailwind: C('tailwind', 'wind', 'power', 1, 'uncommon', { perTurnDraw: 1 }, null),
  gale: C('gale', 'wind', 'atk', 2, 'rare', { dmg: 5, hits: 4 }, 'dmg'),
  // 2판(2026-12-10): 결마다 넷씩 더. 해에 막기, 달에 공격, 바람에 0비용 막기를 넣어 결 하나로도 잇기 순서가 나오게
  brand: C('brand', 'sun', 'atk', 1, 'common', { dmg: 7, weak: 1 }, 'dmg'),
  warmth: C('warmth', 'sun', 'def', 1, 'common', { block: 7 }, 'block'),
  pyre: C('pyre', 'sun', 'atk', 2, 'uncommon', { dmg: 22, exhaust: 1 }, 'dmg'),
  dawn: C('dawn', 'sun', 'skill', 0, 'rare', { energy: 1, draw: 1 }, null),
  crescent: C('crescent', 'moon', 'atk', 1, 'common', { dmg: 6, block: 3 }, 'dmg'),
  eclipse: C('eclipse', 'moon', 'def', 1, 'uncommon', { block: 7, weakAll: 1 }, 'block'),
  reflect: C('reflect', 'moon', 'def', 2, 'uncommon', { block: 10, thorns: 2 }, 'block'),
  moonwell: C('moonwell', 'moon', 'skill', 1, 'rare', { heal: 4, block: 10, exhaust: 1 }, null),
  whirl: C('whirl', 'wind', 'atk', 1, 'common', { dmgAll: 4, draw: 1 }, 'dmgAll'),
  veil: C('veil', 'wind', 'def', 0, 'common', { block: 4 }, 'block'),
  blight: C('blight', 'wind', 'skill', 1, 'uncommon', { poison: 7, weak: 1 }, 'poison'),
  tempest: C('tempest', 'wind', 'power', 2, 'rare', { perTurnPoison: 2 }, null),
};
export const START_DECK = ['sunCut', 'sunCut', 'sunCut', 'ember', 'windJab', 'windJab', 'windStep', 'moonGuard', 'moonGuard', 'moonGuard'];
export const POOL = Object.values(CARDS).filter((c) => c.rarity !== 'start').map((c) => c.id);
export const PRICE = { common: 50, uncommon: 75, rare: 125 };

// 카드 한 장(덱 안): { id, up } — up 이면 main 값 +3 (main 없으면 비용 -1, 최소 0)
export function cardInfo(k) {
  const base = CARDS[k.id]; if (!k.up) return base;
  const fx = { ...base.fx }; let cost = base.cost;
  if (base.main) fx[base.main] += 3; else if (cost > 0) cost -= 1; else if (fx.draw) fx.draw += 1; else if (fx.energy) fx.energy += 1;
  return { ...base, fx, cost };
}

// ---------- 유물 ----------
export const RELICS = {
  anchor: { start: { block: 8 } }, // 싸움 시작 막기 8
  ember: { start: { str: 1 } }, // 싸움 시작 힘 1
  kettle: { after: { heal: 6 } }, // 싸움 뒤 체력 6
  feather: { start: { draw: 1 } }, // 첫 차례 1장 더
  bell: { chain3: { energy: 1 } }, // 차례마다 처음 결 3잇기 때 기운 1
  whetstone: { firstAtk: 4 }, // 싸움 첫 공격 +4
  lantern: { oil: 2 }, // 기름 최대 +2
  prism: { chainBase: 1 }, // 결 잇기 보너스 단계마다 +1 더
  // 2판
  goldTooth: { gold: 10 }, // 싸움마다 금화 +10
  moonstone: { firstEnergy: 1 }, // 첫 차례 기운 +1
  vial: { startPoison: 3 }, // 싸움 시작 때 모든 적 독 3
  hourglass: { start: { perTurnBlock: 2 } }, // 차례마다 막기 2
  charm: { maxHp: 8 }, // 얻을 때 최대 체력 +8
  spark: { chainZap: 5 }, // 결 3잇기를 할 때마다 무작위 적에게 5 피해
  torch: { noOilPenalty: 1 }, // 기름이 0이어도 기운이 줄지 않는다
  oilFlask: { restBoth: 1 }, // 쉼터에서 기름을 채우면 체력도 15% 회복
};
export const RELIC_IDS = Object.keys(RELICS);

// ---------- 적 ----------
// 행동(intent): { atk, hits } { block } { str } { weak } { vuln } { poison } 를 섞을 수 있다. pat(턴, 적)이 이번 행동을 고른다.
const E = (id, hp, pat) => ({ id, hp, pat });
export const ENEMIES = {
  moth: E('moth', [27, 31], (t) => (t % 3 === 2 ? { block: 5, atk: 3 } : { atk: 6 })),
  crawler: E('crawler', [52, 57], (t) => [{ atk: 9 }, { str: 2, block: 6 }, { atk: 6, hits: 2 }][t % 3]),
  blob: E('blob', [21, 24], (t) => (t % 2 ? { atk: 3, weak: 1 } : { atk: 5 })),
  sentinel: E('sentinel', [58, 62], (t) => (t % 2 ? { atk: 13 } : { block: 9, atk: 5 })),
  spitter: E('spitter', [40, 44], (t) => (t % 3 === 0 ? { weak: 2, atk: 4 } : { atk: 8 })),
  mite: E('mite', [14, 16], (t) => (t % 2 ? { atk: 4 } : { atk: 2, poison: 1 })),
  wisp: E('wisp', [18, 22], (t) => (t % 2 ? { block: 4, weak: 1 } : { atk: 4, hits: 2 })),
  gargoyle: E('gargoyle', [64, 70], (t) => [{ block: 12 }, { atk: 14 }, { atk: 6, vuln: 1 }][t % 3]),
  creeper: E('creeper', [34, 38], (t) => (t % 2 ? { atk: 9 } : { poison: 3, atk: 3 })),
  shade: E('shade', [44, 48], (t) => [{ atk: 5, hits: 2 }, { weak: 1, vuln: 1 }, { atk: 10 }][t % 3]),
  // 센 적
  golem: E('golem', [118, 126], (t) => [{ block: 14, str: 1 }, { atk: 15 }, { atk: 7, hits: 2 }][t % 3]),
  warden: E('warden', [104, 112], (t) => [{ atk: 11 }, { atk: 5, hits: 2 }, { str: 2, block: 10 }][t % 3]),
  twin: E('twin', [56, 60], (t) => (t % 2 ? { atk: 8 } : { block: 6, vuln: 1 })),
  // 우두머리
  keeper: E('keeper', [100, 100], (t) => [{ atk: 11 }, { block: 8, str: 2 }, { atk: 3, hits: 4 }, { weak: 2, vuln: 2, atk: 5 }][t % 4]),
  tidecaller: E('tidecaller', [108, 108], (t) => [{ atk: 7, hits: 2 }, { block: 12, poison: 3 }, { atk: 18 }, { weak: 2, str: 2 }][t % 4]),
  wyrm: E('wyrm', [94, 94], (t) => [{ atk: 5, hits: 3 }, { str: 3, block: 6 }, { atk: 15, vuln: 1 }, { block: 15 }][t % 4]),
};
export const NORMAL_GROUPS = [['moth'], ['crawler'], ['blob', 'blob'], ['sentinel'], ['spitter'], ['mite', 'mite', 'mite'], ['moth', 'blob'], ['spitter', 'mite'], ['wisp', 'wisp'], ['gargoyle'], ['creeper', 'mite'], ['shade'], ['creeper']];
export const EARLY_GROUPS = [['moth'], ['blob', 'blob'], ['mite', 'mite', 'mite'], ['spitter'], ['wisp', 'wisp']];
export const ELITE_GROUPS = [['warden'], ['twin', 'twin'], ['golem']];
export const BOSS_GROUP = ['keeper']; // 옛 저장 호환
export const BOSSES = ['keeper', 'tidecaller', 'wyrm'];
const hpScale = (f) => 1 + 0.035 * (f - 1); const atkScale = (f) => 1 + 0.022 * (f - 1);

// ---------- 탑(길) ----------
// 층마다 고를 수 있는 칸 2~3개. 종류: fight elite rest treasure shop boss
export function makeTower(rng) {
  const floors = [];
  for (let f = 1; f <= FLOORS; f += 1) {
    if (f === FLOORS) { floors.push(['boss']); continue; }
    if (f === 1 || f === 2) { floors.push(['fight']); continue; }
    if (f === 7) { floors.push(['rest', 'treasure']); continue; }
    if (f === 14) { floors.push(['rest']); continue; } // 우두머리 앞 쉼터
    const w = [['fight', 46], ['elite', f >= 4 ? 14 : 0], ['rest', 11], ['treasure', 7], ['shop', 12], ['event', 14]];
    const n = rng() < 0.5 ? 2 : 3; const opts = new Set(['fight']);
    while (opts.size < n) { let r = rng() * w.reduce((s, x) => s + x[1], 0); for (const [k, v] of w) { r -= v; if (r < 0) { opts.add(k); break; } } }
    floors.push(shuffle(rng, [...opts]));
  }
  return floors;
}

// ---------- 한 판 상태 ----------
// 등불 단계(이긴 뒤 하나씩 열리는 어려움, 앞 단계 효과는 쌓인다)
// 1 적 체력 +10% · 2 시작 체력 52 · 3 센 적·우두머리 공격 +15% · 4 금화 -25% · 5 우두머리 체력 +15%
export const ASC_MAX = 5;
export function newRun(seed, asc = 0) {
  const rng = mulberry32(seed);
  const hp = asc >= 2 ? START_HP - 8 : START_HP;
  const tower = makeTower(rng);
  return { seed, rng, asc, floor: 0, hp, maxHp: hp, gold: 40, oil: OIL_MAX, deck: START_DECK.map((id) => ({ id, up: false })), relics: [], tower, boss: pickR(rng, BOSSES), turns: 0, log: [] };
}
export const oilMax = (run) => OIL_MAX + (run.relics.includes('lantern') ? 2 : 0);

// ---------- 싸움 ----------
export function newCombat(run, groupIds, floor) {
  const rng = run.rng; const asc = run.asc || 0; const big = groupIds.some((id) => BOSSES.includes(id) || ELITE_GROUPS.some((gp) => gp.includes(id)));
  const isBoss = groupIds.some((id) => BOSSES.includes(id));
  const hpMul = (asc >= 1 ? 1.1 : 1) * (asc >= 5 && isBoss ? 1.15 : 1);
  const enemies = groupIds.map((id, i) => {
    const d = ENEMIES[id]; const hp = Math.round((d.hp[0] + Math.floor(rng() * (d.hp[1] - d.hp[0] + 1))) * hpScale(floor) * hpMul);
    return { id, i, hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0, t: i % 2, intent: null };
  });
  const cb = { rng, floor, enemies, hp: run.hp, maxHp: run.maxHp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0, thorns: 0, perTurnBlock: 0, perTurnDraw: 0,
    energy: 0, draw: shuffle(rng, run.deck.map((k, n) => ({ ...k, n }))), hand: [], discard: [], exhaust: [], turn: 0, chainG: null, chainN: 0, bellUsed: false, firstAtk: run.relics.includes('whetstone'),
    relics: run.relics, oilOut: run.oil <= 0 && !run.relics.includes('torch'), over: false, won: false, atkScale: atkScale(floor) * (asc >= 3 && big ? 1.15 : 1), perTurnPoison: 0 };
  cb.enemies.forEach((e) => { e.intent = ENEMIES[e.id].pat(e.t, e); });
  for (const r of run.relics) { const s = RELICS[r].start; if (s) { cb.block += s.block || 0; cb.str += s.str || 0; cb.perTurnBlock += s.perTurnBlock || 0; } }
  if (run.relics.includes('vial')) cb.enemies.forEach((e) => { e.poison += RELICS.vial.startPoison; });
  startTurn(cb);
  return cb;
}
function drawN(cb, n) {
  for (let k = 0; k < n; k += 1) {
    if (!cb.draw.length) { if (!cb.discard.length) return; cb.draw = shuffle(cb.rng, cb.discard); cb.discard = []; }
    if (cb.hand.length >= 10) return;
    cb.hand.push(cb.draw.pop());
  }
}
export function startTurn(cb) {
  cb.turn += 1; cb.block = cb.turn === 1 ? cb.block : 0; cb.chainG = null; cb.chainN = 0; cb.bellUsed = false;
  if (cb.poison > 0) { cb.hp -= cb.poison; cb.poison -= 1; if (cb.hp <= 0) { cb.over = true; cb.won = false; return; } }
  cb.block += cb.perTurnBlock;
  if (cb.perTurnPoison) cb.enemies.forEach((e) => { if (e.hp > 0) e.poison += cb.perTurnPoison; });
  cb.energy = MAX_ENERGY - (cb.turn === 1 && cb.oilOut ? 1 : 0) + (cb.turn === 1 && cb.relics.includes('moonstone') ? 1 : 0);
  drawN(cb, HAND + cb.perTurnDraw + (cb.turn === 1 && cb.relics.includes('feather') ? 1 : 0));
}
export function intentDamage(cb, e) {
  const it = e.intent; if (!it || !it.atk) return 0;
  let d = (it.atk * cb.atkScale) + e.str; if (e.weak > 0) d *= 0.75; if (cb.vuln > 0) d *= 1.5;
  return Math.max(0, Math.floor(d)) * (it.hits || 1);
}
export const incoming = (cb) => cb.enemies.filter((e) => e.hp > 0).reduce((s, e) => s + intentDamage(cb, e), 0);
export const canPlay = (cb, hi) => { const c = cardInfo(cb.hand[hi]); return !cb.over && c.cost <= cb.energy; };
export const needsTarget = (k) => { const fx = cardInfo(k).fx; return fx.dmg !== undefined || fx.dmgBlock !== undefined || fx.vuln !== undefined || (fx.weak !== undefined) || fx.poison !== undefined; };
function hitEnemy(cb, e, raw, pierce) {
  if (e.hp <= 0) return 0;
  let d = raw + cb.str; if (cb.weak > 0) d *= 0.75; if (e.vuln > 0) d *= 1.5; d = Math.max(0, Math.floor(d));
  if (!pierce) { const b = Math.min(e.block, d); e.block -= b; d -= b; }
  e.hp -= d; return d;
}
// 카드 내기. target = 적 번호(살아 있는 적). 돌려줌: 잇기 단계(1이면 잇기 아님)
export function playCard(cb, hi, target) {
  const k = cb.hand[hi]; const c = cardInfo(k); if (c.cost > cb.energy || cb.over) return -1;
  cb.energy -= c.cost; cb.hand.splice(hi, 1);
  cb.chainN = c.grain === cb.chainG ? cb.chainN + 1 : 1; cb.chainG = c.grain;
  const per = CHAIN_STEP + (cb.relics.includes('prism') ? 1 : 0);
  const bonus = Math.min((cb.chainN - 1) * per, CHAIN_CAP + (cb.relics.includes('prism') ? 2 : 0));
  if (cb.chainN === 3 && !cb.bellUsed && cb.relics.includes('bell')) { cb.energy += 1; cb.bellUsed = true; }
  const fx = { ...c.fx }; if (c.main) fx[c.main] += c.main.startsWith('poison') ? Math.floor(bonus / 2) : bonus;
  const alive = cb.enemies.filter((e) => e.hp > 0);
  let tgt = cb.enemies[target]; if (!tgt || tgt.hp <= 0) tgt = alive[0];
  if (c.type === 'atk' && cb.firstAtk) { if (fx.dmg !== undefined) fx.dmg += 4; else if (fx.dmgAll !== undefined) fx.dmgAll += 4; cb.firstAtk = false; }
  if (fx.dmg !== undefined) for (let h = 0; h < (fx.hits || 1); h += 1) hitEnemy(cb, tgt, h === 0 ? fx.dmg : c.fx.dmg, !!fx.pierce);
  if (fx.dmgBlock) hitEnemy(cb, tgt, cb.block, false);
  if (fx.dmgAll !== undefined) alive.forEach((e) => hitEnemy(cb, e, fx.dmgAll, false));
  if (fx.block) cb.block += fx.block;
  if (fx.vuln) tgt.vuln += fx.vuln;
  if (fx.weak) tgt.weak += fx.weak;
  if (fx.weakAll) alive.forEach((e) => { e.weak += fx.weakAll; });
  if (fx.poison) tgt.poison += fx.poison;
  if (fx.poisonAll) alive.forEach((e) => { e.poison += fx.poisonAll; });
  if (fx.str) cb.str += fx.str;
  if (fx.thorns) cb.thorns += fx.thorns;
  if (fx.perTurnBlock) cb.perTurnBlock += fx.perTurnBlock;
  if (fx.perTurnDraw) cb.perTurnDraw += fx.perTurnDraw;
  if (fx.perTurnPoison) cb.perTurnPoison += fx.perTurnPoison;
  if (cb.chainN === 3 && cb.relics.includes('spark')) { const al = cb.enemies.filter((e) => e.hp > 0); if (al.length) { const e = pickR(cb.rng, al); e.hp -= RELICS.spark.chainZap; cb.zap = e.i; } }
  if (fx.energy) cb.energy += fx.energy;
  if (fx.heal) cb.hp = Math.min(cb.maxHp, cb.hp + fx.heal);
  if (fx.draw) drawN(cb, fx.draw);
  if (c.type === 'power' || fx.exhaust) cb.exhaust.push(k); else cb.discard.push(k);
  if (cb.enemies.every((e) => e.hp <= 0)) { cb.over = true; cb.won = true; }
  return cb.chainN;
}
// 차례 끝: 손패 버리기 → 적 행동 → 다음 차례
export function endTurn(cb) {
  if (cb.over) return;
  cb.discard.push(...cb.hand); cb.hand = [];
  if (cb.weak > 0) cb.weak -= 1; if (cb.vuln > 0 && cb.turn > 0) { /* 내 약점은 적 행동 뒤 줄인다 */ }
  for (const e of cb.enemies) {
    if (e.hp <= 0) continue;
    e.block = 0;
    if (e.poison > 0) { e.hp -= e.poison; e.poison -= 1; if (e.hp <= 0) continue; }
    const it = e.intent;
    if (it.block) e.block += Math.round(it.block * cb.atkScale);
    if (it.str) e.str += it.str;
    if (it.weak) cb.weak += it.weak;
    if (it.vuln) cb.vuln += it.vuln;
    if (it.poison) cb.poison += it.poison;
    if (it.atk) {
      const per = intentDamage(cb, e) / (it.hits || 1);
      for (let h = 0; h < (it.hits || 1); h += 1) {
        let d = per; const b = Math.min(cb.block, d); cb.block -= b; d -= b; cb.hp -= d;
        if (cb.thorns) { e.hp -= cb.thorns; }
      }
    }
    if (e.weak > 0) e.weak -= 1; if (e.vuln > 0) e.vuln -= 1;
    e.t += 1; e.intent = ENEMIES[e.id].pat(e.t, e);
    if (cb.hp <= 0) { cb.over = true; cb.won = false; return; }
  }
  if (cb.vuln > 0) cb.vuln -= 1;
  if (cb.enemies.every((e) => e.hp <= 0)) { cb.over = true; cb.won = true; return; }
  startTurn(cb);
}

// ---------- 층 보상·쉼터·상점 ----------
export function rewardCards(run, n = 3) {
  const r = run.rng; const out = new Set();
  while (out.size < n) {
    const x = r(); const rar = x < 0.6 ? 'common' : x < 0.92 ? 'uncommon' : 'rare';
    const pool = POOL.filter((id) => CARDS[id].rarity === rar); out.add(pickR(r, pool));
  }
  return [...out];
}
export function pickGroup(run, kind, floor) {
  if (kind === 'boss') return [run.boss || 'keeper'];
  if (kind === 'elite') return pickR(run.rng, ELITE_GROUPS);
  return pickR(run.rng, floor <= 3 ? EARLY_GROUPS : NORMAL_GROUPS);
}
export function finishCombat(run, cb, kind) {
  run.hp = Math.max(0, cb.hp); run.turns += cb.turn;
  if (!cb.won) return false;
  for (const rl of run.relics) { const a = RELICS[rl].after; if (a) run.hp = Math.min(run.maxHp, run.hp + a.heal); }
  let gold = kind === 'elite' ? 30 + Math.floor(run.rng() * 8) : 12 + Math.floor(run.rng() * 7);
  if (run.relics.includes('goldTooth')) gold += RELICS.goldTooth.gold;
  if ((run.asc || 0) >= 4) gold = Math.round(gold * 0.75);
  run.gold += gold;
  return true;
}
export function climb(run) { run.floor += 1; run.oil = Math.max(0, run.oil - 1); }
export function restHeal(run) { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); }
export function restOil(run) { run.oil = oilMax(run); if (run.relics.includes('oilFlask')) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.15)); }
export function upgrade(run, i) { if (run.deck[i]) run.deck[i].up = true; }
export function randomRelic(run) { const left = RELIC_IDS.filter((r) => !run.relics.includes(r)); return left.length ? pickR(run.rng, left) : null; }
export function gainRelic(run, id) { if (!id) return; run.relics.push(id); if (id === 'lantern') run.oil += 2; if (id === 'charm') { run.maxHp += RELICS.charm.maxHp; run.hp += RELICS.charm.maxHp; } }

// ---------- 사건 칸(?) ----------
// 고를 것 둘. 결과는 run 을 바꾸고 결과 키를 돌려준다(글은 game.js/text.js). need(run) 이 false 인 고를 것은 못 누른다.
const upgradable = (run) => run.deck.map((k, i) => (k.up ? -1 : i)).filter((i) => i >= 0);
export const EVENTS = {
  shrine: [ // 낡은 제단: 체력을 바치고 카드 하나 다듬기
    { need: (run) => run.hp > 8 && upgradable(run).length > 0, go: (run) => { run.hp -= 8; const c = upgradable(run); const i = pickR(run.rng, c); run.deck[i].up = true; return { key: 'evUpgraded', card: run.deck[i].id }; } },
    { go: () => ({ key: 'evLeft' }) },
  ],
  oilSeller: [ // 기름 장수
    { need: (run) => run.gold >= 30, go: (run) => { run.gold -= 30; run.oil = oilMax(run); return { key: 'evOilFull' }; } },
    { go: (run) => { run.oil = Math.min(oilMax(run), run.oil + 1); return { key: 'evOilOne' }; } },
  ],
  fallen: [ // 쓰러진 등반가의 짐
    { need: (run) => run.hp > 10, go: (run) => { run.hp -= 10; const r = randomRelic(run); gainRelic(run, r); return { key: r ? 'evRelic' : 'evNothing', relic: r }; } },
    { go: (run) => { run.gold += 25; return { key: 'evGold', n: 25 }; } },
  ],
  mirrorPool: [ // 비추는 웅덩이: 카드 하나 복제 / 시작 카드 하나 버리기
    { go: (run) => { const pool = run.deck.filter((k) => CARDS[k.id].rarity !== 'start'); const src = pickR(run.rng, pool.length ? pool : run.deck); run.deck.push({ id: src.id, up: src.up }); return { key: 'evCopied', card: src.id }; } },
    { need: (run) => run.deck.some((k) => CARDS[k.id].rarity === 'start') && run.deck.length > 5, go: (run) => { const st = run.deck.map((k, i) => (CARDS[k.id].rarity === 'start' ? i : -1)).filter((i) => i >= 0); const i = pickR(run.rng, st); const id = run.deck[i].id; run.deck.splice(i, 1); return { key: 'evRemoved', card: id }; } },
  ],
  mossBed: [ // 이끼 침대
    { go: (run) => { const n = Math.min(15, run.maxHp - run.hp); run.hp += n; return { key: n > 0 ? 'evHealed' : 'evRested', n }; } },
    { go: (run) => { run.maxHp += 4; run.hp += 4; return { key: 'evMaxHp', n: 4 }; } },
  ],
};
export const EVENT_IDS = Object.keys(EVENTS);
export function pickEvent(run) { return pickR(run.rng, EVENT_IDS); }
export const canChoose = (run, ev, i) => { const o = EVENTS[ev][i]; return !!o && (!o.need || o.need(run)); };
export function chooseEvent(run, ev, i) { if (!canChoose(run, ev, i)) return null; return EVENTS[ev][i].go(run); }
