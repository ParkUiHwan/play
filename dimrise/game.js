// 고퀄리티 1호 Dimrise(카드 탑 오르기) — 그리기·입력·흐름. 규칙 계산은 rules.js(숫자·규칙은 여기서 바꾸지 않는다).
// 우리만의 규칙 둘: 결 잇기(같은 결을 이어 내면 +2, +4), 등불 기름(층마다 1 줄고 0이면 첫 차례 기운 -1).
// 그림은 모두 캔버스로 직접 그린다(art.js). 게임 중 shadowBlur 없음, 파티클 200 이하, dt 기준, 줄어든 움직임 존중.
import { mountShell, fitCanvas, motion } from '../shared/core.js';
import * as R from './rules.js';
import { STR, describe } from './text.js';
import { drawLampkin } from './lampkin.js';
import { GRAIN, GRAINS, rr, grainGlyph, cardBase, CARD_W, CARD_H, enemyArt, enemyShadow, glyph, background, eventArt } from './art.js';

const SAVE_KEY = 'mg.climb.run';
const ASC_KEY = 'mg.climb.asc'; // 열린 가장 높은 등불 단계
const ascOpen = () => { try { return Math.min(R.ASC_MAX, Number(localStorage.getItem(ASC_KEY)) || 0); } catch { return 0; } };
const ascSave = (n) => { try { localStorage.setItem(ASC_KEY, String(n)); } catch { /* 저장 못 해도 판은 돈다 */ } };
let ascPick = -1;
// 첫 싸움 안내(한 번만): 0 카드 고르기 → 1 결 잇기 → 2 적 의도·턴 종료 → 3 끝
const TUT_KEY = 'mg.climb.tut';
let tut = (() => { try { return Number(localStorage.getItem(TUT_KEY)) || 0; } catch { return 3; } })();
{ const q0 = new URLSearchParams(location.search); if (q0.has('notrack') && !q0.has('tut')) tut = 3; }
function tutNext(to) { if (tut >= to) return; tut = to; try { localStorage.setItem(TUT_KEY, String(tut)); } catch { /* 저장 못 해도 됨 */ } }
const qs = new URLSearchParams(location.search);
const SPEED = qs.has('notrack') && qs.has('fast') ? 6 : 1; // 자동 시험 전용: 연출을 빨리 감기
const FONT = 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Noto Sans KR", sans-serif';
const store = {
  get() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; } },
  set(v) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } },
  clear() { try { localStorage.removeItem(SAVE_KEY); } catch { /* */ } },
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
const KIND_COL = { event: '#c7a8ff', fight: '#ff9a8a', elite: '#ff6a4d', rest: '#ffc36a', treasure: '#ffe27a', shop: '#7fe3d4', boss: '#ffb347' };

// ---------- 저장된 판이 있으면 시작 화면에 이어 하기를 알린다 ----------
function validSave(o) { return !!(o && o.S && o.S.run && Array.isArray(o.S.run.deck) && Array.isArray(o.S.run.tower) && o.S.mode && o.S.mode !== 'end'); }
const saved0 = (() => { const o = store.get(); return validSave(o) ? o : null; })();
if (saved0) Object.keys(STR).forEach((lg) => { STR[lg].how = `${STR[lg].how} · ${STR[lg].resume.replace('{n}', saved0.S.run.floor)}`; });

// ---------- 상태 ----------
let ui; let g; let W = 360; let H = 640; let u = 1; let L = {};
let S = null; // 한 판 상태(글자 묶음으로 저장 가능한 값만)
let T = 0; let last = 0; let firstStart = true;
let X = null; // 화면에만 쓰는 값(저장 안 함)
const hits = []; const sched = []; let parts = []; let pops = []; let fly = []; let toastObj = null;
const later = (d, fn) => sched.push({ at: T + d, fn });
const reduced = () => motion.reduced;
const dur = (s) => (reduced() ? s * 0.5 : s);
const motes = Array.from({ length: 26 }, (_, i) => ({ x: (i * 97) % 100 / 100, y: (i * 53) % 100 / 100, s: 0.5 + (i % 5) * 0.35, v: 0.012 + (i % 7) * 0.004 }));

const t = (k, v) => ui.t(k, v);
const descMemo = new Map();
function descOf(info, bonus) {
  const key = `${info.id}|${info.fx.dmg}|${info.fx.block}|${info.cost}|${bonus}|${ui.lang}|${info.fx.poison || info.fx.poisonAll || 0}`;
  let v = descMemo.get(key); if (!v) { v = describe(info, t, bonus); descMemo.set(key, v); } return v;
}

function persist() { if (S && S.mode !== 'end') store.set({ v: 1, S }); }
function newX() { return { ev: [], V: { hp: 0, hpT: 0, hold: false, block: 0 }, sel: null, cardPos: {}, bornAt: {}, busyUntil: 0, scroll: 0, shake: 0, hurt: 0, intro: T, banner: null, enemyPhase: false, over: null, pick: null, flameT: 0, openT: -1, hold: null }; }

function startRun() {
  const seed = Number(qs.get('seed')) || Math.floor(Math.random() * 1e9);
  if (ascPick < 0) ascPick = ascOpen();
  S = { run: R.newRun(seed, Math.min(ascPick, ascOpen())), cb: null, mode: 'map', kind: null, rewards: null, goldGain: 0, relicGain: null, shop: null, tre: null };
  X = newX(); parts = []; pops = []; fly = []; sched.length = 0;
  ui.setScore(0); persist();
}
function resumeRun(o) {
  S = o.S; const run = S.run; run.rng = R.mulberry32((run.seed + 7919 * (run.floor + 3) + run.turns * 31 + (S.cb ? S.cb.turn * 17 : 0)) >>> 0);
  X = newX(); parts = []; pops = []; fly = []; sched.length = 0;
  if (S.cb) { S.cb.rng = run.rng; S.cb.relics = run.relics; prepCombatView(true); }
  ui.setScore(run.floor * 10);
}
function startGame() {
  resize();
  if (firstStart && saved0) { firstStart = false; resumeRun(saved0); return; }
  firstStart = false; store.clear(); startRun();
}

// ---------- 크기 ----------
function resize() {
  const f = fitCanvas(ui.canvas); g = f.ctx; W = f.w; H = f.h;
  u = clamp(Math.min(W / 390, H / 760), 0.66, 1.15);
  const cw = Math.min(112 * u, (W - 12) / 4.4);
  L = { bar: 38 * u, cw, ch: cw * CARD_H / CARD_W, feet: H * 0.485, handY: H - 58 * u - (cw * CARD_H / CARD_W) / 2, bottom: H - 29 * u };
  L.playerY = L.feet + 70 * u; L.chainY = L.playerY + 50 * u;
}

// ---------- 그리기 도구 ----------
function txt(s, x, y, size, col = '#fff3dc', align = 'center', weight = 800, maxW) {
  g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col;
  if (maxW) g.fillText(s, x, y, maxW); else g.fillText(s, x, y);
}
function otxt(s, x, y, size, col = '#fff3dc', align = 'center', weight = 900, maxW) {
  g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(10,8,24,.78)'; g.lineWidth = Math.max(3, size * 0.28); if (maxW) g.strokeText(s, x, y, maxW); else g.strokeText(s, x, y);
  g.fillStyle = col; if (maxW) g.fillText(s, x, y, maxW); else g.fillText(s, x, y);
}
function fitSize(s, maxW, size, weight = 800, min = 8) { let z = size; g.font = `${weight} ${z}px ${FONT}`; while (z > min && g.measureText(s).width > maxW) { z -= 0.5; g.font = `${weight} ${z}px ${FONT}`; } return z; }
function panel(x, y, w, h, r, fill = 'rgba(14,16,40,.78)', stroke = 'rgba(255,255,255,.16)') { rr(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } }
function button(label, x, y, w, h, key, primary = true, on = true, extra = {}) {
  g.save();
  if (primary) { rr(g, x, y, w, h, h / 2); g.fillStyle = on ? (() => { const k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, '#ffd98a'); k.addColorStop(1, '#ff9a3c'); return k; })() : 'rgba(255,255,255,.14)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.stroke(); }
  else { panel(x, y, w, h, h / 2, on ? 'rgba(30,34,76,.82)' : 'rgba(30,34,76,.4)', 'rgba(255,255,255,.3)'); }
  const sz = fitSize(label, w - 22 * u, 16 * u, 900, 9); txt(label, x + w / 2, y + h / 2 + 1, sz, primary ? (on ? '#3a1a08' : 'rgba(255,255,255,.4)') : (on ? '#fff3dc' : 'rgba(255,255,255,.4)'), 'center', 900);
  g.restore();
  if (on) hits.push({ k: key, x, y, w, h, ...extra });
}
function orbGlow(x, y, r, rgb, a) { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(${rgb},${a})`); k.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function popup(x, y, text, col = '#fff', size = 20, d = 0.9) { pops.push({ x, y, text, col, size: size * u, t0: T, d: dur(d) }); }
function burst(x, y, n, rgb, sp = 120) {
  const k = reduced() ? Math.ceil(n * 0.4) : n;
  for (let i = 0; i < k && parts.length < 200; i += 1) { const a = Math.random() * 6.283; const v = sp * (0.4 + Math.random() * 0.8); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t0: T, d: 0.5 + Math.random() * 0.4, r: (1.6 + Math.random() * 2.4) * u, rgb }); }
}
function toast(text, d = 2.2, col = '#fff3dc') { toastObj = { text, until: T + d, t0: T, col }; }

// ---------- 카드 ----------
function nextBonus(grain) {
  const cb = S.cb; const n = grain === cb.chainG ? cb.chainN + 1 : 1; const pr = cb.relics.includes('prism');
  return Math.min((n - 1) * (R.CHAIN_STEP + (pr ? 1 : 0)), R.CHAIN_CAP + (pr ? 2 : 0));
}
function keyLine(info, bonus, strong) {
  const fx = info.fx; const hot = bonus > 0 && !!info.main;
  if (fx.dmg !== undefined) { const h = fx.hits || 1; const n = fx.dmg + (h > 1 ? 0 : bonus) + strong; return { gl: 'atk', col: '#ff9a7a', text: h > 1 ? `${fx.dmg + strong}×${h}` : `${n}`, hot: hot && h === 1 }; }
  if (fx.dmgAll !== undefined) return { gl: 'fight', col: '#ff9a7a', text: `${fx.dmgAll + bonus + strong}`, hot };
  if (fx.dmgBlock) return { gl: 'atk', col: '#ff9a7a', text: '= ', hot: false, shield: true };
  if (fx.block) return { gl: 'block', col: '#8fb8ff', text: `${fx.block + bonus}`, hot };
  if (fx.poisonAll) return { gl: 'poison', col: '#7be3a6', text: `${fx.poisonAll + Math.floor(bonus / 2)}`, hot: hot && bonus >= 2 };
  if (fx.poison) return { gl: 'poison', col: '#7be3a6', text: `${fx.poison + Math.floor(bonus / 2)}`, hot: hot && bonus >= 2 };
  if (fx.str) return { gl: 'str', col: '#ffb347', text: `+${fx.str}`, hot: false };
  return null;
}
// 카드 한 장. full 이면 설명 전체(고를 때·덱 보기), 아니면 숫자 한 줄.
function drawCard(k, cx, cy, w, o = {}) {
  const info = R.cardInfo(k); const s = w / CARD_W; const co = GRAIN[info.grain]; const bonus = o.bonus || 0;
  g.save(); g.globalAlpha = o.alpha ?? 1; g.translate(cx, cy + (o.lift || 0)); g.rotate(o.rot || 0); g.scale(s, s);
  if (o.glow) { orbGlow(0, 0, 118, co.rgb, 0.35 + 0.15 * Math.sin(T * 6)); }
  g.drawImage(cardBase({ ...info, id: k.id }, k.up), -CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H);
  g.translate(-CARD_W / 2, -CARD_H / 2);
  const playable = o.playable !== false;
  // 비용 구슬
  const kk = g.createRadialGradient(13, 12, 1, 16, 16, 15); kk.addColorStop(0, playable ? '#fff3b0' : '#aab'); kk.addColorStop(1, playable ? '#e8861f' : '#556');
  g.fillStyle = kk; g.beginPath(); g.arc(16, 16, 13.5, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.6; g.stroke();
  txt(String(info.cost), 16, 17, 17, playable ? '#4a2205' : '#223', 'center', 900);
  // 이름
  const nm = t(`c_${k.id}`) + (k.up ? '+' : ''); const z = fitSize(nm, 60, 14, 900, 9); txt(nm, 62, 16, z, k.up ? '#ffe9a3' : '#fff', 'center', 900, 64);
  // 이음 보너스 표시
  if (bonus > 0 && info.main) { rr(g, 76, 100, 38, 15, 7); g.fillStyle = co.m; g.fill(); txt(`+${bonus}`, 95, 108, 11, '#1a1230', 'center', 900); }
  const lines = descOf(info, bonus);
  if (o.full) {
    let y = 114; lines.forEach((ln) => { const z2 = fitSize(ln.text, 102, 14.5, 800, 8); txt(ln.text, 60, y, z2, ln.hot ? co.l : '#f3efe6', 'center', ln.hot ? 900 : 700, 104); y += 18; });
  } else {
    const kl = keyLine(info, bonus, S && S.cb && info.type === 'atk' ? S.cb.str : 0);
    if (kl) {
      const rest = lines.slice(1).map((l) => l.text).join(' · '); const ky = rest ? 122 : 134; // 아래 줄이 없으면 큰 숫자를 가운데로
      g.font = `900 30px ${FONT}`; const tw = g.measureText(kl.text).width; const gx = 60 - tw / 2 - 12;
      glyph(g, kl.gl, gx, ky, 12, kl.col); if (kl.shield) glyph(g, 'block', 60 + 8, ky, 11, '#8fb8ff'); else otxt(kl.text, gx + 17, ky + 1, 30, kl.hot ? co.l : '#fff', 'left', 900);
      if (rest) { const z3 = fitSize(rest, 108, 14, 800, 9); txt(rest, 60, 149, z3, 'rgba(255,255,255,.9)', 'center', 800, 104); }
    } else {
      lines.slice(0, 3).forEach((ln, i) => { const z4 = fitSize(ln.text, 102, 13, 800, 8); txt(ln.text, 60, 114 + i * 16, z4, '#fff', 'center', 800, 104); });
    }
  }
  if (!playable) { rr(g, 1, 1, CARD_W - 2, CARD_H - 2, 13); g.fillStyle = 'rgba(8,8,22,.5)'; g.fill(); }
  if (o.chainHint && playable) { rr(g, 1.5, 1.5, CARD_W - 3, CARD_H - 3, 13); g.strokeStyle = `rgba(${co.rgb},${0.7 + 0.3 * Math.sin(T * 7)})`; g.lineWidth = 4; g.stroke(); }
  if (o.sel) { rr(g, 0, 0, CARD_W, CARD_H, 14); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); }
  g.restore();
}

// ---------- 상태 띠 / 유물 ----------
function statusBar() {
  const run = S.run; const y = L.bar / 2 + 3;
  g.save(); g.fillStyle = 'rgba(8,10,28,.55)'; g.fillRect(0, 0, W, L.bar + 4);
  const hpv = X.V && S.mode === 'combat' ? Math.round(X.V.hp) : run.hp;
  glyph(g, 'heart', 18 * u, y, 8.5 * u, '#ff5d73'); txt(`${hpv}/${run.maxHp}`, 30 * u, y + 1, 13 * u, '#fff3dc', 'left', 900);
  glyph(g, 'coin', W * 0.34, y, 8 * u, '#ffd35e'); txt(`${run.gold}`, W * 0.34 + 13 * u, y + 1, 13 * u, '#ffe9a3', 'left', 900);
  const om = R.oilMax(run); const pw = 7 * u; const ox = W * 0.5;
  glyph(g, 'oil', ox, y, 7.5 * u, run.oil > 0 ? '#ffb347' : '#6b6b88');
  for (let i = 0; i < om; i += 1) { rr(g, ox + 11 * u + i * (pw + 2 * u), y - 6 * u, pw, 12 * u, 3 * u); g.fillStyle = i < run.oil ? '#ffb347' : 'rgba(255,255,255,.16)'; g.fill(); }
  txt(t('floor', { n: S.mode === 'map' ? run.floor + 1 : run.floor }), W - 78 * u, y + 1, 12 * u, 'rgba(255,243,220,.85)', 'right', 800);
  const dx = W - 68 * u; const dw = 60 * u; panel(dx, y - 12 * u, dw, 24 * u, 12 * u, 'rgba(255,255,255,.1)', 'rgba(255,255,255,.22)');
  txt(t('deck', { n: run.deck.length }), dx + dw / 2, y + 1, 11 * u, '#fff3dc', 'center', 800, dw - 6);
  hits.push({ k: 'deck', x: dx, y: y - 14 * u, w: dw, h: 28 * u });
  g.restore();
  // 유물 줄
  run.relics.forEach((rid, i) => {
    const x = 16 * u + i * 27 * u; const yy = L.bar + 20 * u; g.save();
    g.beginPath(); g.arc(x, yy, 11 * u, 0, 7); g.fillStyle = 'rgba(16,18,46,.85)'; g.fill(); g.strokeStyle = 'rgba(255,214,120,.8)'; g.lineWidth = 1.5; g.stroke();
    glyph(g, `r_${rid}`, x, yy, 7 * u, '#ffe0a0'); g.restore();
    hits.push({ k: 'relic', id: rid, x: x - 13 * u, y: yy - 13 * u, w: 26 * u, h: 26 * u });
  });
}

// ---------- 지도(길 고르기) ----------
function drawMap() {
  const run = S.run; const opts = run.tower[run.floor]; if (!opts) return;
  const y0 = H * 0.585; const top = L.bar + 78 * u; const rows = Math.min(4, run.tower.length - run.floor);
  const gap = rows > 1 ? (y0 - top) / (rows - 1) : 0;
  otxt(t('pickRoad'), W / 2, L.bar + 52 * u, 16 * u, '#fff3dc', 'center', 900, W - 40);
  if (run.boss) txt(t('bossAhead', { b: t(`e_${run.boss}`) }), W / 2, H * 0.585 + 74 * u, 12 * u, 'rgba(255,200,140,.85)', 'center', 800, W - 30);
  if (run.floor === 0 && ascOpen() > 0) drawAscPick();
  const pos = [];
  for (let r = 0; r < rows; r += 1) {
    const arr = run.tower[run.floor + r]; const y = y0 - r * gap; const rad = (r === 0 ? 34 : 21) * u * (arr[0] === 'boss' ? 1.25 : 1);
    pos.push(arr.map((kind, j) => ({ kind, x: W * (j + 1) / (arr.length + 1), y, rad })));
  }
  g.save(); g.strokeStyle = 'rgba(255,230,170,.18)'; g.lineWidth = 2; g.setLineDash([4 * u, 6 * u]);
  for (let r = 0; r + 1 < pos.length; r += 1) pos[r].forEach((a) => pos[r + 1].forEach((b) => { g.beginPath(); g.moveTo(a.x, a.y - a.rad); g.lineTo(b.x, b.y + b.rad); g.stroke(); }));
  g.restore();
  for (let r = pos.length - 1; r >= 0; r -= 1) pos[r].forEach((n, j) => {
    const live = r === 0; const bob = live && !reduced() ? Math.sin(T * 2.2 + j) * 2.5 * u : 0; const col = KIND_COL[n.kind];
    g.save(); g.globalAlpha = live ? 1 : 0.55 - r * 0.07;
    if (live) orbGlow(n.x, n.y + bob, n.rad * 2.1, '255,190,100', 0.3);
    const k = g.createRadialGradient(n.x - n.rad * 0.3, n.y + bob - n.rad * 0.4, 2, n.x, n.y + bob, n.rad);
    k.addColorStop(0, '#3b3f80'); k.addColorStop(1, '#141638'); g.fillStyle = k; g.beginPath(); g.arc(n.x, n.y + bob, n.rad, 0, 7); g.fill();
    g.strokeStyle = col; g.lineWidth = live ? 3.5 : 2.2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.arc(n.x, n.y + bob, n.rad - 5 * u, 0, 7); g.stroke();
    glyph(g, n.kind, n.x, n.y + bob + (n.kind === 'boss' ? 3 * u : 0), n.rad * 0.55, col);
    if (live) { txt(t(`k_${n.kind}`), n.x, n.y + n.rad + 17 * u, 14 * u, '#fff3dc', 'center', 900, W / (opts.length + 1) - 6); hits.push({ k: 'node', i: j, x: n.x - n.rad - 6, y: n.y - n.rad - 6, w: n.rad * 2 + 12, h: n.rad * 2 + 12 }); }
    g.restore();
    if (r > 0 && j === 0) txt(`${run.floor + r + 1}`, 14 * u, n.y, 11 * u, 'rgba(255,255,255,.45)', 'left', 800);
  });
  // 등불: 기름만큼 불꽃이 자란다
  const lx = W / 2; const ly = H * 0.86; const fuel = run.oil / R.oilMax(run);
  drawLantern(lx, ly, 46 * u, fuel);
  // 마스코트(임시 이름 lampkin): 왼쪽 아래 구석. 불빛은 남은 기름, 표정은 체력·우두머리 가까움으로
  const bossNear = run.tower.slice(run.floor, run.floor + 2).some((a) => a && a[0] === 'boss');
  const mMood = run.hp <= run.maxHp * 0.35 || run.oil <= 0 ? 'worried' : bossNear ? 'focus' : 'idle';
  g.save(); g.translate(W * 0.17, ly + 4 * u); drawLampkin(g, 74 * u, mMood, T, { glow: mMood === 'worried' ? undefined : 0.35 + 0.8 * fuel }); g.restore();
  txt(`${t('oil')} ${run.oil}/${R.oilMax(run)}`, lx, ly + 50 * u, 12 * u, run.oil > 0 ? '#ffe0a0' : '#ff8a7a', 'center', 800);
  if (run.oil <= 0) txt(t('oilOut'), W / 2, ly + 66 * u, 11 * u, '#ff9a7a', 'center', 800, W - 24);
}
function drawLantern(x, y, s, fuel) {
  g.save(); g.translate(x, y);
  const fl = 0.35 + 0.65 * fuel; orbGlow(0, 0, s * (0.9 + fl), '255,180,80', 0.12 + 0.3 * fl);
  g.strokeStyle = '#a88950'; g.lineWidth = 3; g.beginPath(); g.arc(0, -s * 0.5, s * 0.22, Math.PI, 0); g.stroke();
  const kk = g.createLinearGradient(0, -s * 0.5, 0, s * 0.5); kk.addColorStop(0, `rgba(255,224,160,${0.22 + 0.3 * fl})`); kk.addColorStop(1, `rgba(255,150,60,${0.2 + 0.3 * fl})`);
  rr(g, -s * 0.3, -s * 0.42, s * 0.6, s * 0.84, s * 0.1); g.fillStyle = kk; g.fill(); g.strokeStyle = '#c9a85e'; g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.moveTo(-s * 0.1, -s * 0.42); g.lineTo(-s * 0.1, s * 0.42); g.moveTo(s * 0.1, -s * 0.42); g.lineTo(s * 0.1, s * 0.42); g.lineWidth = 1.4; g.stroke();
  g.fillStyle = '#6a5428'; rr(g, -s * 0.36, -s * 0.5, s * 0.72, s * 0.1, 3); g.fill(); rr(g, -s * 0.36, s * 0.4, s * 0.72, s * 0.1, 3); g.fill();
  if (fuel > 0) {
    const w = (reduced() ? 0 : Math.sin(T * 9) * 0.05); const fh = s * (0.2 + 0.4 * fuel);
    const f = g.createLinearGradient(0, s * 0.3, 0, s * 0.3 - fh); f.addColorStop(0, '#ff7a2e'); f.addColorStop(0.6, '#ffc35e'); f.addColorStop(1, '#fff6c8');
    g.fillStyle = f; g.beginPath(); g.moveTo(0, s * 0.3 - fh); g.quadraticCurveTo(s * (0.16 + w), s * 0.3 - fh * 0.4, 0, s * 0.3); g.quadraticCurveTo(-s * (0.16 - w), s * 0.3 - fh * 0.4, 0, s * 0.3 - fh); g.fill();
  }
  g.restore();
}

// ---------- 싸움 ----------
// 첫 층에서만: 등불 단계 고르기(이긴 만큼 열림)
function drawAscPick() {
  const run = S.run; const n = ascOpen() + 1; const bw = Math.min(50 * u, (W - 20) / (n + 1) - 4); const y = H * 0.585 + 86 * u; const x0 = W / 2 - ((n + 1) * (bw + 4) - 4) / 2 + bw + 4;
  txt(t('ascPick'), x0 - 6 * u, y + 13 * u, 11.5 * u, 'rgba(255,243,220,.75)', 'right', 800);
  for (let a = 0; a < n; a += 1) {
    const x = x0 + a * (bw + 4); const on = (run.asc || 0) === a;
    panel(x, y, bw, 26 * u, 9 * u, on ? 'rgba(255,190,90,.9)' : 'rgba(20,22,50,.8)', on ? '#ffe3a8' : 'rgba(255,255,255,.18)');
    txt(a === 0 ? t('ascNone') : `${a}`, x + bw / 2, y + 13 * u, 12.5 * u, on ? '#2a1a08' : '#fff3dc', 'center', 900, bw - 6);
    hits.push({ k: 'asc', i: a, x, y: y - 6, w: bw, h: 38 * u });
  }
}
function setAsc(a) {
  const run = S.run; if (run.floor !== 0 || a === (run.asc || 0)) return; ascPick = a;
  S.run = R.newRun(run.seed, a); ui.feel('tap'); persist();
  toast(a ? Array.from({ length: a }, (_, i) => t(`asc_${i + 1}`)).join(' · ') : t('ascNone'), 3.2, '#ffd9a8');
}

function enemyGeo(i, n, id) {
  const big = id === 'keeper' ? 1.2 : id === 'warden' ? 1.08 : 1;
  const size = Math.min(160 * u, (W - 20) / n) * big; return { x: W * (i + 0.5) / n, feet: L.feet, size };
}
function prepCombatView(resumeStart) {
  const cb = S.cb; X.ev = cb.enemies.map((e) => ({ hp: e.hp, hpT: e.hp, hitT: -9, lunge: 0, dieT: e.hp <= 0 ? -2 : -1, holdUntil: 0, old: null, blk: e.block }));
  X.V = { hp: cb.hp, hpT: cb.hp, hold: false, block: cb.block }; X.cardPos = {}; X.bornAt = {}; X.sel = null; X.busyUntil = T + 0.7; X.intro = T; X.enemyPhase = false; X.over = null;
  cb.hand.forEach((k, i) => { X.bornAt[k.n] = T + 0.45 + i * 0.08; });
  const kindTxt = S.kind === 'boss' ? t(`e_${cb.enemies[0].id}`) : S.kind === 'elite' ? t('k_elite') : null;
  X.banner = { text: kindTxt || t('turn', { n: 1 }), t0: T }; void resumeStart;
  if (cb.oilOut && cb.turn === 1 && !resumeStart) toast(t('oilOut'), 3, '#ffb08a');
  ui.setIntensity(S.kind === 'boss' ? 0.9 : S.kind === 'elite' ? 0.6 : 0.35);
}
function startCombat(kind) {
  const run = S.run; const group = R.pickGroup(run, kind, run.floor);
  S.cb = R.newCombat(run, group, run.floor); S.kind = kind; S.mode = 'combat';
  prepCombatView(false); persist();
}
const alive = () => S.cb.enemies.filter((e) => e.hp > 0);
const busy = () => !X || T < X.busyUntil || X.enemyPhase || !!X.over;
function enemyAnchor(i) { const e = S.cb.enemies[i]; const gm = enemyGeo(i, S.cb.enemies.length, e.id); return { x: gm.x, y: gm.feet - gm.size * 0.45 }; }

function syncHand() {
  const hand = S.cb.hand; const n = hand.length; const cw = L.cw; const gap = Math.min(cw + 4 * u, (W - 16 - cw) / Math.max(1, n - 1)); const total = gap * (n - 1) + cw; const x0 = (W - total) / 2 + cw / 2;
  const keep = {};
  hand.forEach((k, i) => {
    const off = i - (n - 1) / 2; const tx = x0 + gap * i; const ty = L.handY + Math.abs(off) ** 1.6 * 2.4 * u; const tr = clamp(off * 0.03, -0.14, 0.14);
    let p = X.cardPos[k.n];
    if (!p) { if (X.bornAt[k.n] === undefined) X.bornAt[k.n] = T + 0.25; p = X.cardPos[k.n] = { x: 30 * u, y: H - 29 * u, r: -0.4 }; }
    p.tx = tx; p.ty = ty; p.tr = tr; keep[k.n] = p;
  });
  X.cardPos = keep;
}
function pileXY() { return { x: 30 * u, y: H - 29 * u }; }
function discardXY() { return { x: W - 30 * u, y: H - 29 * u }; }

function drawEnemies() {
  const cb = S.cb; const n = cb.enemies.length; const needT = X.sel !== null && S.cb.hand.find((k) => k.n === X.sel) && R.needsTarget(S.cb.hand.find((k) => k.n === X.sel)) && alive().length > 1;
  cb.enemies.forEach((e, i) => {
    const ev = X.ev[i]; if (!ev) return; const gm = enemyGeo(i, n, e.id);
    let a = 1; let sc = 1;
    if (e.hp <= 0 && ev.dieT !== -1) { if (ev.dieT === -2) return; const k = (T - ev.dieT) / dur(0.55); if (k >= 1) return; a = 1 - k; sc = 1 + k * 0.12; }
    const intro = ease((T - X.intro - i * 0.12) / dur(0.5)); a *= intro;
    const bob = reduced() ? 0 : Math.sin(T * 1.8 + i * 1.7) * 3 * u;
    const lun = ev.lunge; const x = gm.x; const feet = gm.feet + (1 - intro) * -20 * u;
    enemyShadow(g, x, feet + 2 * u, gm.size * 0.42);
    g.save(); g.globalAlpha = a; g.translate(x, feet + bob + lun); g.scale(sc, sc);
    const spr = enemyArt(e.id); g.drawImage(spr, -gm.size / 2, -gm.size * 0.92, gm.size, gm.size);
    if (T - ev.hitT < 0.14 && e.hp > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.7; g.drawImage(spr, -gm.size / 2, -gm.size * 0.92, gm.size, gm.size); }
    g.restore();
    if (e.hp <= 0) return;
    // 맞출 적 표시
    if (needT) { g.save(); g.strokeStyle = `rgba(255,220,140,${0.6 + 0.4 * Math.sin(T * 8)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, feet + 4 * u, gm.size * 0.5, gm.size * 0.13, 0, 0, 7); g.stroke(); g.restore(); }
    // 다음 행동
    const it = T < ev.holdUntil && ev.old ? ev.old : { it: e.intent, dmg: R.intentDamage(cb, e) };
    drawIntent(x, feet - gm.size * (e.id === 'warden' || e.id === 'keeper' ? 0.93 : 0.74) - 6 * u + bob, it.it, it.dmg);
    // 체력줄
    const bw = Math.max(56 * u, gm.size * 0.74); const by = feet + 14 * u; const bh = 13 * u; const bx = x - bw / 2;
    panel(bx - 1, by - 1, bw + 2, bh + 2, bh / 2 + 1, 'rgba(8,8,24,.85)', null);
    const frac = clamp(ev.hp / e.maxHp, 0, 1); if (frac > 0) { rr(g, bx, by, Math.max(bh, bw * frac), bh, bh / 2); const k = g.createLinearGradient(0, by, 0, by + bh); k.addColorStop(0, '#ff8a8a'); k.addColorStop(1, '#d83c5a'); g.fillStyle = k; g.fill(); }
    blockOver(bx, by, bw, bh, frac, ev.blk, ev.hp, e.maxHp, 11 * u);
    otxt(`${Math.max(0, Math.ceil(ev.hp))}`, x, by + bh / 2 + 0.5, 11 * u, '#fff', 'center', 900);
    const nm = t(`e_${e.id}`); txt(nm, x, by + bh + 12 * u, fitSize(nm, bw + 30, 11 * u, 800, 8), 'rgba(255,243,220,.8)', 'center', 800, bw + 30);
    // 상태 칩: 적 오른쪽 옆에 세로 줄로
    const st = [['str', e.str, '#ffb347'], ['weak', e.weak, '#a6a6ff'], ['vuln', e.vuln, '#ff8a7a'], ['poison', e.poison, '#7be3a6']].filter((q) => q[1] > 0);
    const sx = Math.min(x + gm.size * 0.5 - 25 * u, W - 31 * u); const sy = feet - gm.size * 0.56;
    st.forEach((q, j) => statChip(q, sx, sy + j * 19 * u, true));
    hits.push({ k: 'enemy', i, x: x - gm.size / 2, y: feet - gm.size, w: gm.size, h: gm.size + 40 * u });
  });
}
function drawIntent(x, y, it, dmg) {
  const parts2 = [];
  if (it.atk) parts2.push({ gl: 'atk', col: '#ff8a7a', text: (it.hits || 1) > 1 ? `${dmg / it.hits}×${it.hits}` : `${dmg}`, big: true });
  if (it.block) parts2.push({ gl: 'block', col: '#8fb8ff', text: `${Math.round(it.block * S.cb.atkScale)}` });
  if (it.str) parts2.push({ gl: 'str', col: '#ffb347', text: `+${it.str}` });
  if (it.weak) parts2.push({ gl: 'weak', col: '#a6a6ff', text: `${it.weak}` });
  if (it.vuln) parts2.push({ gl: 'vuln', col: '#ff8a7a', text: `${it.vuln}` });
  if (it.poison) parts2.push({ gl: 'poison', col: '#7be3a6', text: `${it.poison}` });
  const cw = 40 * u; const total = parts2.length * cw + 6 * u; const bx = x - total / 2; const bh = 30 * u;
  g.save(); panel(bx, y - bh, total, bh, bh / 2, 'rgba(10,10,30,.8)', parts2[0] && parts2[0].big ? 'rgba(255,138,122,.8)' : 'rgba(255,255,255,.3)');
  parts2.forEach((p, i) => { const cx = bx + 3 * u + cw * i + cw / 2; glyph(g, p.gl, cx - 9 * u, y - bh / 2, 8 * u, p.col); otxt(p.text, cx + 3 * u, y - bh / 2 + 1, (p.big ? 15 : 13) * u, '#fff', 'left', 900); });
  g.restore();
}
// 방어도: 체력 줄에서 막아 줄 만큼을 파란 덧줄로 덮고, 줄 오른쪽 끝에 작은 방패 숫자를 붙인다.
function blockOver(bx, by, bw, bh, frac, blk, hp, maxHp, size) {
  if (!(blk > 0)) return;
  const fw = frac > 0 ? Math.max(bh, bw * frac) : 0;
  const cw = Math.min(fw, Math.max(bh * 0.9, bw * clamp(Math.min(blk, Math.max(0, hp)) / maxHp, 0, 1)));
  g.save();
  if (fw > 0) {
    rr(g, bx, by, fw, bh, bh / 2); g.clip();
    const k = g.createLinearGradient(0, by, 0, by + bh); k.addColorStop(0, 'rgba(170,210,255,.78)'); k.addColorStop(1, 'rgba(58,118,236,.74)');
    g.fillStyle = k; g.fillRect(bx + fw - cw, by, cw, bh);
    g.fillStyle = 'rgba(235,245,255,.9)'; g.fillRect(bx + fw - cw, by, 1.5, bh);
  }
  g.restore();
  rr(g, bx - 1, by - 1, bw + 2, bh + 2, bh / 2 + 1); g.strokeStyle = 'rgba(143,184,255,.95)'; g.lineWidth = 1.6; g.stroke();
  g.font = `900 ${size}px ${FONT}`; const tw = g.measureText(`${blk}`).width; const gr = size * 0.52;
  const tx = Math.min(bx + bw + 4 * u, W - 3 - gr * 2 - 2 * u - tw);
  if (tx < bx + bw + 3 * u) panel(tx - 3 * u, by + bh / 2 - size * 0.7, gr * 2 + tw + 8 * u, size * 1.4, size * 0.7, 'rgba(10,10,30,.8)', null);
  glyph(g, 'block', tx + gr, by + bh / 2, gr, '#8fb8ff'); otxt(`${blk}`, tx + gr * 2 + 2 * u, by + bh / 2 + 0.5, size, '#dbe8ff', 'left', 900);
}
function statChip(q, x, y, backed) {
  if (backed) panel(x - 10 * u, y - 8.5 * u, 36 * u, 17 * u, 8.5 * u, 'rgba(10,10,30,.66)', 'rgba(255,255,255,.14)');
  glyph(g, q[0], x, y, 6.5 * u, q[2]); txt(`${q[1]}`, x + 9 * u, y + 1, 11 * u, '#fff', 'left', 900);
}
// 기운: 작은 유리 등불. 남은 만큼 불이 켜지고 쓴 칸은 꺼진 회색.
function energyGeo() {
  const n = Math.max(R.MAX_ENERGY, S.cb.energy); const pitch = Math.min(21 * u, (W * 0.5) / n); const s = Math.min(26 * u, pitch * 1.24);
  const label = `${S.cb.energy}/${R.MAX_ENERGY}`; g.font = `900 ${12 * u}px ${FONT}`; const pw = n * pitch + g.measureText(label).width + 16 * u;
  let x0 = 10 * u;
  // 고른 카드가 커지며 등불 칸을 덮으면, 등불 칸을 그 카드 오른쪽으로 비킨다
  const sp = X.sel !== null ? X.cardPos[X.sel] : null;
  if (sp) { const w = L.cw * 1.34; const cx = clamp(sp.x, w / 2 + 6, W - w / 2 - 6); if (cx - w / 2 < x0 + pw && cx + w / 2 + 10 * u + pw <= W - 4) x0 = cx + w / 2 + 10 * u; }
  return { n, pitch, s, x0, pw, label, y: L.handY - L.ch / 2 - 21 * u };
}
function miniLantern(x, y, s, on, i) {
  g.save(); g.translate(x, y);
  const brass = on ? '#d9b96a' : '#6d6f86';
  if (on) orbGlow(0, s * 0.04, s * 0.85, '255,176,70', 0.42);
  g.strokeStyle = brass; g.lineWidth = Math.max(1.2, s * 0.06); g.beginPath(); g.arc(0, -s * 0.4, s * 0.11, Math.PI, 0); g.stroke();
  g.beginPath(); g.moveTo(-s * 0.19, -s * 0.3); g.quadraticCurveTo(-s * 0.36, 0, -s * 0.21, s * 0.3); g.lineTo(s * 0.21, s * 0.3); g.quadraticCurveTo(s * 0.36, 0, s * 0.19, -s * 0.3); g.closePath();
  if (on) { const k = g.createLinearGradient(0, -s * 0.3, 0, s * 0.3); k.addColorStop(0, 'rgba(255,238,180,.6)'); k.addColorStop(1, 'rgba(255,146,56,.62)'); g.fillStyle = k; } else g.fillStyle = 'rgba(128,132,160,.24)';
  g.fill(); g.strokeStyle = on ? '#f0d48c' : '#7a7c94'; g.lineWidth = Math.max(1.1, s * 0.055); g.stroke();
  g.fillStyle = brass; rr(g, -s * 0.24, -s * 0.4, s * 0.48, s * 0.1, s * 0.04); g.fill(); rr(g, -s * 0.27, s * 0.3, s * 0.54, s * 0.1, s * 0.04); g.fill();
  if (on) {
    const w = reduced() ? 0 : Math.sin(T * 4 + i * 1.9) * 0.035; const top = -s * 0.2; const bot = s * 0.26;
    const f = g.createLinearGradient(0, bot, 0, top); f.addColorStop(0, '#ff7a2e'); f.addColorStop(0.55, '#ffc35e'); f.addColorStop(1, '#fff6c8');
    g.fillStyle = f; g.beginPath(); g.moveTo(s * w, top); g.quadraticCurveTo(s * (0.2 + w), bot - (bot - top) * 0.35, 0, bot); g.quadraticCurveTo(-s * (0.2 - w), bot - (bot - top) * 0.35, s * w, top); g.fill();
  } else { g.strokeStyle = '#55576c'; g.lineWidth = Math.max(1.2, s * 0.06); g.beginPath(); g.moveTo(0, s * 0.27); g.lineTo(0, s * 0.12); g.stroke(); }
  g.strokeStyle = on ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.22)'; g.lineWidth = 1; g.beginPath(); g.arc(-s * 0.02, 0, s * 0.2, Math.PI * 0.95, Math.PI * 1.3); g.stroke();
  g.restore();
}
function drawEnergy() {
  const cb = S.cb; const e = energyGeo(); const lit = cb.energy > 0;
  const label = e.label; const ph = e.s + 8 * u;
  panel(e.x0 - 4 * u, e.y - ph / 2, e.pw, ph, ph / 2, 'rgba(10,10,30,.72)', lit ? 'rgba(255,200,110,.38)' : 'rgba(255,255,255,.16)');
  for (let i = 0; i < e.n; i += 1) miniLantern(e.x0 + e.pitch * (i + 0.5) + 2 * u, e.y, e.s, i < cb.energy, i);
  txt(label, e.x0 + e.n * e.pitch + 5 * u, e.y + 1, 12 * u, lit ? '#ffe0a0' : '#9a9cb4', 'left', 900);
}
function drawPlayerStrip() {
  const cb = S.cb; const y = L.playerY; const x0 = 14 * u; const bw = W * 0.4; const bh = 14 * u;
  const bx0 = x0 + 30 * u; const lowHp = X.V.hp / cb.maxHp < 0.3;
  g.save(); g.translate(x0 + 10 * u, y + 3 * u); drawLampkin(g, 40 * u, lowHp ? 'worried' : 'idle', T); g.restore(); // 내 캐릭터(등불이)
  panel(bx0, y - bh / 2, bw, bh, bh / 2, 'rgba(8,8,24,.85)', 'rgba(255,255,255,.18)');
  const f = clamp(X.V.hp / cb.maxHp, 0, 1); if (f > 0) { rr(g, bx0, y - bh / 2, Math.max(bh, bw * f), bh, bh / 2); const k = g.createLinearGradient(0, y - bh / 2, 0, y + bh / 2); k.addColorStop(0, '#ff9aa6'); k.addColorStop(1, '#d83c5a'); g.fillStyle = k; g.fill(); }
  const blk = X.V.hold ? X.V.block : cb.block;
  blockOver(bx0, y - bh / 2, bw, bh, f, blk, X.V.hp, cb.maxHp, 11.5 * u);
  otxt(`${Math.max(0, Math.round(X.V.hp))}/${cb.maxHp}`, bx0 + bw / 2, y + 1, 11 * u, '#fff', 'center', 900);
  // 상태 칩: 체력 줄 오른쪽 옆에 세로 줄로(3개가 넘으면 옆 줄로 넘긴다)
  const st = [['str', cb.str, '#ffb347'], ['weak', cb.weak, '#a6a6ff'], ['vuln', cb.vuln, '#ff8a7a'], ['poison', cb.poison, '#7be3a6'], ['thorns', cb.thorns, '#e9b0ff']].filter((q) => q[1] > 0);
  const sx = bx0 + bw + 74 * u;
  st.forEach((q, j) => { const col = Math.floor(j / 3); const rows = Math.min(3, st.length - col * 3); statChip(q, sx + col * 36 * u, y + ((j % 3) - (rows - 1) / 2) * 16 * u, false); });
  const inc = Math.max(0, R.incoming(cb) - cb.block);
  if (R.incoming(cb) > 0 && !X.enemyPhase) { glyph(g, 'atk', bx0 + bw + 16 * u, y, 9 * u, inc > 0 ? '#ff8a7a' : '#8fb8ff'); otxt(inc > 0 ? `-${inc}` : '0', bx0 + bw + 28 * u, y + 1, 13 * u, inc > 0 ? '#ffb0a0' : '#bcd4ff', 'left', 900); }
}
function drawChain() {
  const cb = S.cb; const w = Math.min(W - 28 * u, 340 * u); const h = 40 * u; const x = (W - w) / 2; const y = L.chainY - h / 2;
  panel(x, y, w, h, h / 2, 'rgba(12,14,40,.72)', 'rgba(255,255,255,.2)');
  txt(t('chain'), x + 14 * u, y + h / 2 + 1, 12 * u, 'rgba(255,243,220,.8)', 'left', 900);
  GRAINS.forEach((gr, i) => {
    const gx = x + w * 0.36 + i * 40 * u; const on = cb.chainG === gr; const rad = (on ? 15 : 11) * u;
    if (on) orbGlow(gx, y + h / 2, 30 * u, GRAIN[gr].rgb, 0.6);
    g.beginPath(); g.arc(gx, y + h / 2, rad, 0, 7); g.fillStyle = on ? 'rgba(20,22,52,.9)' : 'rgba(20,22,52,.55)'; g.fill(); g.strokeStyle = on ? GRAIN[gr].m : 'rgba(255,255,255,.2)'; g.lineWidth = on ? 2.5 : 1.2; g.stroke();
    grainGlyph(g, gr, gx, y + h / 2, rad * 0.62, on ? 1 : 0.5);
  });
  const nb = cb.chainG ? nextBonus(cb.chainG) : 0; const px = x + w * 0.36 + 3 * 40 * u + 4 * u;
  if (cb.chainN === 0) { if (cb.turn === 1) txt(t('chainHint'), x + w - 10 * u, y + h / 2 + 1, 12 * u, 'rgba(255,243,220,.85)', 'right', 800, w * 0.3); } // 안내는 첫 차례만
  else {
    for (let i = 0; i < 4; i += 1) { g.beginPath(); g.arc(px + 4 * u + i * 10 * u, y + h / 2, 3.4 * u, 0, 7); g.fillStyle = i < cb.chainN ? GRAIN[cb.chainG].m : 'rgba(255,255,255,.18)'; g.fill(); }
    txt(nb >= R.CHAIN_CAP ? t('chainCap') : t('chainNext', { n: nb }), x + w - 10 * u, y + h / 2 + 1, 12 * u, GRAIN[cb.chainG].l, 'right', 900, w * 0.24);
  }
}
function drawHand() {
  const cb = S.cb; syncHand();
  const ordered = cb.hand.map((k, i) => ({ k, i })); const sel = ordered.find((q) => q.k.n === X.sel);
  const draw1 = (q, top) => {
    const p = X.cardPos[q.k.n]; const born = X.bornAt[q.k.n] ?? 0; if (T < born) return;
    const info = R.cardInfo(q.k); const playable = info.cost <= cb.energy && !cb.over;
    const bonus = info.main ? nextBonus(info.grain) : 0; const chainHint = cb.chainG === info.grain && playable;
    let cx = p.x; let cy = p.y; let w = L.cw; let rot = p.r;
    if (top) { w = L.cw * 1.34; cy = L.handY - 62 * u; rot = 0; cx = clamp(p.x, w / 2 + 6, W - w / 2 - 6); }
    const h = w * CARD_H / CARD_W;
    drawCard(q.k, cx, cy, w, { bonus, rot, full: top, playable, chainHint, sel: top, glow: top && playable });
    hits.push({ k: 'card', n: q.k.n, i: q.i, x: cx - w / 2, y: cy - h / 2, w, h });
  };
  ordered.filter((q) => q.k.n !== X.sel).forEach((q) => draw1(q, false));
  if (sel) draw1(sel, true);
}
function drawBottom() {
  const cb = S.cb; const y = L.bottom; const p = pileXY(); const d = discardXY();
  [[p, cb.draw.length], [d, cb.discard.length]].forEach(([q, n]) => {
    [6, 3].forEach((o) => { rr(g, q.x - 16 * u + o * u * 0.5, q.y - 19 * u - o * u, 32 * u, 38 * u, 6 * u); g.fillStyle = 'rgba(58,63,134,.55)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.stroke(); }); // 카드 더미처럼 겹친 뒷장
    rr(g, q.x - 16 * u, q.y - 19 * u, 32 * u, 38 * u, 6 * u); const kk = g.createLinearGradient(0, q.y - 19 * u, 0, q.y + 19 * u); kk.addColorStop(0, '#3a3f86'); kk.addColorStop(1, '#1c1f4a'); g.fillStyle = kk; g.fill(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.5; g.stroke();
    otxt(`${n}`, q.x, q.y, 15 * u, '#fff3dc', 'center', 900);
  });
  const bw = 132 * u; button(t('endTurn'), W - 56 * u - bw, y - 20 * u, bw, 40 * u, 'end', true, !busy() && !cb.over);
  txt(t('turn', { n: cb.turn }), (p.x + 16 * u + (W - 56 * u - bw)) / 2, y + 1, 13 * u, 'rgba(255,243,220,.8)', 'center', 800);
}
function drawCombat() {
  drawEnemies(); drawPlayerStrip(); drawChain(); drawHand(); drawEnergy(); drawBottom();
  const cb = S.cb;
  // 날아가는 카드
  fly.forEach((f) => { if (f.fx) return; const k = (T - f.t0) / f.d; if (k < 0 || k > 1) return; const e = ease(k); drawCard(f.k, lerp(f.x0, f.x1, e), lerp(f.y0, f.y1, e) - Math.sin(k * Math.PI) * 24 * u, f.w * lerp(1, f.end, e), { rot: lerp(f.r0, 0, e), alpha: 1 - k * k, full: false, bonus: 0 }); });
  if (X.sel !== null) { const k = cb.hand.find((q) => q.n === X.sel); if (k) { const need = R.needsTarget(k) && alive().length > 1; const info = R.cardInfo(k); const msg = info.cost > cb.energy ? t('cant') : need ? t('pickTarget') : t('tapAgain'); txt(msg, W / 2, L.chainY + 30 * u, 12 * u, info.cost > cb.energy ? '#ff9a7a' : '#ffe0a0', 'center', 900, W - 20); } }
  if (tut < 3 && X.sel === null && !busy() && !(X.banner && T - X.banner.t0 < 1.3)) {
    const msg = t(`tut${tut + 1}`); const w = Math.min(W - 24, 330 * u); const y = L.bar + 50 * u; const a = 0.85 + 0.15 * Math.sin(T * 4);
    g.save(); g.globalAlpha = a; panel((W - w) / 2, y, w, 34 * u, 14 * u, 'rgba(46,30,90,.94)', 'rgba(255,214,140,.85)'); g.restore();
    txt(msg, W / 2, y + 17 * u + 1, 12.5 * u, '#fff3dc', 'center', 900, w - 16);
  }
  if (X.banner && T - X.banner.t0 < 1.3) { const k = (T - X.banner.t0) / 1.3; const a = k < 0.15 ? k / 0.15 : k > 0.7 ? (1 - k) / 0.3 : 1; g.save(); g.globalAlpha = clamp(a, 0, 1); otxt(X.banner.text, W / 2, L.feet - 150 * u, 30 * u, S.kind === 'boss' ? '#ffb347' : '#fff3dc', 'center', 900, W - 30); g.restore(); }
}

// ---------- 카드 내기·차례 끝 ----------
function snapshot() { const cb = S.cb; return { hp: cb.hp, block: cb.block, energy: cb.energy, en: cb.enemies.map((e) => ({ hp: e.hp, block: e.block, str: e.str, weak: e.weak, vuln: e.vuln, poison: e.poison })), hand: cb.hand.length }; }
function doPlay(hi, target) {
  const cb = S.cb; if (busy() || hi < 0 || hi >= cb.hand.length) return false;
  const k = cb.hand[hi]; const info = R.cardInfo(k);
  if (info.cost > cb.energy) { toast(t('cant'), 1.2, '#ff9a7a'); ui.feel('fail', { sound: false, flash: false }); return false; }
  const p = X.cardPos[k.n] || pileXY(); const before = snapshot(); const hasT = R.needsTarget(k);
  if (tut === 1 && cb.chainN >= 1 && cb.chainG === info.grain) tutNext(2); else if (tut === 0) tutNext(1);
  if (tut === 1 && !cb.hand.some((q, i) => i !== hi && R.CARDS[q.id].grain === info.grain)) later(1.2, () => { if (tut === 1) tutNext(2); });
  const tg = hasT ? cb.enemies[target] || alive()[0] : null; const tIdx = tg ? tg.i : -1;
  const aim = tg ? enemyAnchor(tIdx) : { x: W / 2, y: L.feet - 60 * u };
  const chain = R.playCard(cb, hi, target);
  if (chain < 0) return false;
  X.sel = null;
  const d = dur(0.26); fly.push({ k, x0: p.x, y0: p.y, x1: aim.x, y1: aim.y, r0: p.r || 0, w: L.cw, end: 0.7, t0: T, d });
  const after = snapshot(); const gr = info.grain; const co = GRAIN[gr].rgb;
  const allT = R.cardInfo(k).fx.dmgAll !== undefined || info.fx.weakAll || info.fx.poisonAll;
  later(d, () => {
    cb.enemies.forEach((e, i) => {
      const b = before.en[i]; const a = after.en[i]; const ev = X.ev[i]; const pt = enemyAnchor(i); ev.hpT = a.hp; ev.blk = a.block;
      const loss = b.hp - a.hp;
      if (loss > 0) { ev.hitT = T; popup(pt.x, pt.y - 20 * u, `-${loss}`, '#ffd0c8', 24, 0.9); burst(pt.x, pt.y, 10, co, 150); }
      else if (b.block > a.block) { ev.hitT = T; popup(pt.x, pt.y - 20 * u, '0', '#bcd4ff', 18, 0.7); }
      ['vuln', 'weak', 'poison', 'str'].forEach((s) => { if (a[s] > b[s]) popup(pt.x, pt.y + 14 * u, `${t(`s_${s}`)} +${a[s] - b[s]}`, '#fff3dc', 13, 1.0); });
      if (b.hp > 0 && a.hp <= 0) { burst(pt.x, pt.y, 22, co, 190); ev.dieT = T; ui.feel('good'); }
      if (tIdx === i || allT) slashFx(pt.x, pt.y, gr, hasT || allT);
    });
    const ex = W * 0.3; const ey = L.playerY - 14 * u;
    if (after.block > before.block) { popup(ex, ey, `+${after.block - before.block}`, '#bcd4ff', 18, 0.8); burst(ex, ey, 6, '143,184,255', 80); }
    if (after.hp > before.hp) { popup(ex, ey, `+${after.hp - before.hp}`, '#a6f3c4', 18, 0.8); burst(ex, ey, 8, '120,230,170', 70); }
    if (after.energy > before.energy - info.cost) { const eg = energyGeo(); popup(eg.x0 + 2 * u + eg.pitch * (after.energy - 0.5), eg.y - eg.s * 0.5 - 14 * u, `+${after.energy - (before.energy - info.cost)}`, '#ffe0a0', 16, 0.8); }
  });
  X.V.hpT = after.hp; X.V.block = after.block;
  if (chain >= 2) { later(d, () => { popup(W / 2, L.chainY - 30 * u, `${t('chain')} ×${chain}`, GRAIN[gr].l, 22, 1.0); ringFx(W / 2, L.chainY, GRAIN[gr].rgb); }); ui.feel('combo', { n: chain }); } else ui.feel(hasT || info.type === 'atk' ? 'good' : 'tap');
  X.busyUntil = T + dur(0.2);
  if (cb.over && cb.won) { X.over = { t0: T + dur(0.7), won: true }; later(dur(0.75), resolveCombat); } else persist();
  return true;
}
function slashFx(x, y, grain, big) {
  fly.push({ fx: 'slash', x, y, grain, t0: T, d: dur(0.32), k: null, big });
}
function ringFx(x, y, rgb) { fly.push({ fx: 'ring', x, y, rgb, t0: T, d: dur(0.5), k: null }); }
function drawFx() {
  for (let i = fly.length - 1; i >= 0; i -= 1) {
    const f = fly[i]; if (T - f.t0 > f.d + 0.05) { fly.splice(i, 1); continue; }
    if (!f.fx) continue; const k = clamp((T - f.t0) / f.d, 0, 1); if (T < f.t0) continue;
    g.save(); g.translate(f.x, f.y);
    if (f.fx === 'ring') { g.strokeStyle = `rgba(${f.rgb},${1 - k})`; g.lineWidth = 4 * (1 - k) + 1; g.beginPath(); g.ellipse(0, 0, 30 * u + k * 90 * u, 12 * u + k * 30 * u, 0, 0, 7); g.stroke(); }
    else {
      const co = GRAIN[f.grain]; const e = ease(k); g.globalAlpha = 1 - k * k; g.lineCap = 'round';
      if (f.grain === 'sun') { g.strokeStyle = co.l; g.lineWidth = 7 * u * (1 - k) + 2; g.beginPath(); g.moveTo(-34 * u, 30 * u); g.quadraticCurveTo(0, -2 * u, -34 * u + 78 * u * e, 30 * u - 70 * u * e); g.stroke(); }
      else if (f.grain === 'moon') { g.strokeStyle = co.l; g.lineWidth = 5 * u * (1 - k) + 1.5; g.beginPath(); g.arc(0, 0, 14 * u + e * 36 * u, -2.2, 0.6); g.stroke(); g.beginPath(); g.arc(0, 0, 8 * u + e * 24 * u, 1.6, 4); g.stroke(); }
      else { g.strokeStyle = co.l; g.lineWidth = 3 * u * (1 - k) + 1; for (let j = 0; j < 3; j += 1) { g.beginPath(); g.moveTo(-34 * u + j * 6 * u, -20 * u + j * 18 * u); g.lineTo(-34 * u + j * 6 * u + 70 * u * e, -20 * u + j * 18 * u + 4 * u); g.stroke(); } }
    }
    g.restore();
  }
}
function endTurnFlow() {
  const cb = S.cb; if (busy() || cb.over) return;
  if (tut < 3) tutNext(3);
  X.sel = null; const nOld = cb.hand.length;
  // 손패 버리기
  const dpos = discardXY();
  cb.hand.forEach((k, i) => { const p = X.cardPos[k.n]; if (p) fly.push({ k, x0: p.x, y0: p.y, x1: dpos.x, y1: dpos.y, r0: p.r, w: L.cw, end: 0.4, t0: T + i * 0.025, d: dur(0.3) }); delete X.cardPos[k.n]; });
  const oldHp = cb.hp; const oldBlock = cb.block;
  const plan = cb.enemies.map((e) => ({ e, i: e.i, alive: e.hp > 0, it: e.intent, dmg: R.intentDamage(cb, e), skip: e.poison > 0 && e.hp - e.poison <= 0, pz: e.poison }));
  R.endTurn(cb);
  cb.hand.forEach((k) => { X.bornAt[k.n] = Infinity; });
  X.enemyPhase = true; X.V.hold = true; X.V.block = oldBlock;
  let tt = dur(0.35) + (nOld ? nOld * 0.025 : 0); let php = oldHp; let pb = oldBlock; const stepD = dur(0.62);
  plan.filter((q) => q.alive).forEach((q) => {
    const ev = X.ev[q.i]; ev.old = { it: q.it, dmg: q.dmg }; ev.holdUntil = T + tt + stepD * 0.5;
    const st = tt; const pt = enemyAnchor(q.i); const it = q.it;
    // 앞으로 튀어나오는 움직임
    later(st, () => { ev.lungeAt = T; });
    if (q.skip) { later(st, () => { ev.hpT = cb.enemies[q.i].hp; popup(pt.x, pt.y, `-${q.pz}`, '#9af0bc', 18, 0.8); }); tt += stepD * 0.6; return; }
    if (it.atk) {
      const hitsN = it.hits || 1; const per = q.dmg / hitsN;
      for (let h = 0; h < hitsN; h += 1) {
        const ab = Math.min(pb, per); pb -= ab; const lost = per - ab; php -= lost; const hpNow = php; const blNow = pb;
        later(st + dur(0.2) + h * dur(0.14), () => {
          X.V.hpT = Math.max(0, hpNow); X.V.block = blNow; const px = W * 0.3; const py = L.playerY - 14 * u;
          if (lost > 0) { popup(px, py, `-${lost}`, '#ffb0a8', 24, 0.9); if (T - X.hurt > 1) X.hurt = T; X.shake = T; burst(px, py + 10 * u, 8, '255,110,110', 140); ui.feel('fail', { sound: lost >= 6 }); }
          else { popup(px, py, '0', '#bcd4ff', 18, 0.7); burst(px, py, 6, '143,184,255', 90); ui.sfx('tap'); }
          fly.push({ fx: 'slash', x: px, y: py - 8 * u, grain: 'sun', t0: T, d: dur(0.25), k: null });
        });
      }
    }
    later(st + dur(0.2), () => {
      if (it.block) popup(pt.x, pt.y - 40 * u, `${t('guard')} +${Math.round(it.block * cb.atkScale)}`, '#bcd4ff', 14, 0.9);
      if (it.str) popup(pt.x, pt.y - 40 * u, `${t('s_str')} +${it.str}`, '#ffd08a', 14, 0.9);
      ['weak', 'vuln', 'poison'].forEach((s2) => { if (it[s2]) popup(W * 0.3, L.playerY - 40 * u, `${t(`s_${s2}`)} +${it[s2]}`, '#fff3dc', 14, 1); });
      ev.blk = cb.enemies[q.i].block;
    });
    tt += stepD;
  });
  later(tt, () => {
    X.enemyPhase = false; X.V.hold = false; X.V.hpT = Math.max(0, cb.hp);
    cb.enemies.forEach((e, i) => { X.ev[i].hpT = e.hp; X.ev[i].blk = e.block; X.ev[i].old = null; if (e.hp <= 0 && X.ev[i].dieT < 0 && X.ev[i].dieT !== -2) { X.ev[i].dieT = T; const pt = enemyAnchor(i); burst(pt.x, pt.y, 18, '255,200,120', 160); } });
    if (cb.over) { X.over = { won: cb.won }; later(dur(0.6), resolveCombat); return; }
    cb.hand.forEach((k, i) => { X.bornAt[k.n] = T + 0.05 + i * 0.07; delete X.cardPos[k.n]; });
    X.banner = { text: t('turn', { n: cb.turn }), t0: T }; X.busyUntil = T + 0.25; persist();
  });
}
function resolveCombat() {
  const cb = S.cb; const run = S.run; X.over = null;
  if (!cb.won) { run.hp = 0; ui.feel('fail'); toast(t('dead'), 2, '#ff9a7a'); later(dur(0.9), () => { endRun(false); }); X.over = { dead: true }; return; }
  const g0 = run.gold; R.finishCombat(run, cb, S.kind); S.goldGain = run.gold - g0; S.relicGain = null;
  if (S.kind === 'boss') { later(dur(0.2), () => endRun(true)); X.over = { dead: false }; ui.feel('big'); return; }
  if (S.kind === 'elite') { const rid = R.randomRelic(run); R.gainRelic(run, rid); S.relicGain = rid; }
  S.rewards = R.rewardCards(run, 3); S.mode = 'reward'; S.cb = null; X.sel = null; X.pick = null; X.openT = T; ui.feel('clear'); persist();
}
function endRun(won) {
  const run = S.run; const score = run.floor * 10 + (won ? 100 + run.hp : 0);
  store.clear(); S.mode = 'end'; ui.setScore(score);
  if (won && (run.asc || 0) >= ascOpen() && ascOpen() < R.ASC_MAX) { ascSave(ascOpen() + 1); ascPick = ascOpen(); later(0.3, () => toast(t('ascNew', { n: ascOpen() }), 3.2, '#ffe0a0')); }
  if (won) ui.over(score, { titleKey: 'win', won: true }); else ui.over(score);
}

// ---------- 보상 ----------
function drawReward() {
  const run = S.run; const cwr = Math.min(132, (W - 24 - 16 * u) / 3); const chr = cwr * CARD_H / CARD_W;
  const rowY = Math.max(L.bar + (S.relicGain ? 170 : 116) * u, H * 0.47 - chr / 2);
  const ty = rowY - (S.relicGain ? 128 : 74) * u;
  otxt(t('reward'), W / 2, ty, 21 * u, '#fff3dc', 'center', 900, W - 24);
  txt(t('gotGold', { n: S.goldGain }), W / 2, ty + 26 * u, 13.5 * u, '#ffe27a', 'center', 800);
  if (S.relicGain) { const y0 = ty + 44 * u; panel(W / 2 - 128 * u, y0, 256 * u, 42 * u, 14 * u, 'rgba(40,30,70,.85)', 'rgba(255,214,120,.7)'); glyph(g, `r_${S.relicGain}`, W / 2 - 104 * u, y0 + 21 * u, 11 * u, '#ffe0a0'); txt(`${t('gotRelic')}: ${t(`r_${S.relicGain}`)}`, W / 2 - 86 * u, y0 + 13 * u, fitSize(t(`r_${S.relicGain}`), 190 * u, 12 * u, 900), '#fff3dc', 'left', 900, 200 * u); txt(t(`r_${S.relicGain}_d`), W / 2 - 86 * u, y0 + 30 * u, 10.5 * u, 'rgba(255,243,220,.75)', 'left', 700, 200 * u); }
  cardRow(S.rewards, rowY, 'rcard');
  if (X.pick !== null && X.pick !== undefined) txt(t('tapPick'), W / 2, rowY + chr + 34 * u, 13 * u, '#ffe0a0', 'center', 900, W - 20);
  button(t('skip'), W / 2 - 70 * u, H - 62 * u, 140 * u, 42 * u, 'skip', false);
}
function cardRow(ids, y, key, extra = () => ({})) {
  const n = ids.length; const cw = Math.min(132, (W - 24 - (n - 1) * 8 * u) / n); const ch = cw * CARD_H / CARD_W;
  ids.forEach((id, i) => {
    const cx = W / 2 + (i - (n - 1) / 2) * (cw + 8 * u); const sel = X.pick === i; const ex = extra(id, i) || {};
    const e = ease((T - X.openT - i * 0.1) / dur(0.4)); const cy = y + ch / 2 - (1 - e) * 30 * u - (sel ? 12 * u : 0);
    drawCard({ id, up: false }, cx, cy, cw * (sel ? 1.06 : 1), { full: true, bonus: 0, sel, playable: ex.playable !== false, alpha: e * (ex.afford === false && !ex.sold ? 0.5 : 1) });
    hits.push({ k: key, i, x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch });
    if (ex.price !== undefined) { glyph(g, 'coin', cx - 16 * u, cy + ch / 2 + 16 * u, 8 * u, ex.sold ? '#666' : '#ffd35e'); txt(ex.sold ? t('soldOut') : `${ex.price}`, cx - 4 * u, cy + ch / 2 + 17 * u, 14 * u, ex.sold ? '#888' : (ex.afford ? '#ffe9a3' : '#ff9a7a'), 'left', 900, cw); }
  });
}

// ---------- 쉼터 ----------
function drawFire(x, y, s) {
  g.save(); g.translate(x, y); orbGlow(0, -s * 0.3, s * 2.2, '255,150,60', 0.5);
  g.strokeStyle = '#5a3a22'; g.lineWidth = s * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 0.7, s * 0.12); g.lineTo(s * 0.7, -s * 0.05); g.moveTo(s * 0.7, s * 0.12); g.lineTo(-s * 0.7, -s * 0.05); g.stroke();
  const layers = [['#e0541e', 1, 0], ['#ff9a3c', 0.76, 1.3], ['#fff0b0', 0.46, 2.4]];
  layers.forEach(([c, sc, ph]) => { const wob = reduced() ? 0 : Math.sin(T * 7 + ph) * s * 0.06; const hgt = s * 1.2 * sc * (1 + (reduced() ? 0 : Math.sin(T * 5 + ph) * 0.06)); g.fillStyle = c; g.beginPath(); g.moveTo(0, -hgt); g.bezierCurveTo(s * 0.5 * sc + wob, -hgt * 0.5, s * 0.5 * sc, 0, 0, s * 0.05); g.bezierCurveTo(-s * 0.5 * sc, 0, -s * 0.5 * sc + wob, -hgt * 0.5, 0, -hgt); g.fill(); });
  g.restore();
  if (!reduced() && parts.length < 150 && Math.random() < 0.25) parts.push({ x: x + (Math.random() - 0.5) * s * 0.5, y: y - s * 0.5, vx: (Math.random() - 0.5) * 12, vy: -40 - Math.random() * 40, t0: T, d: 1.1, r: 1.8 * u, rgb: '255,200,110' });
}
function drawRest() {
  const run = S.run; const y0 = L.bar + 30 * u;
  otxt(t('restTitle'), W / 2, y0 + 10 * u, 22 * u, '#fff3dc', 'center', 900);
  drawFire(W / 2, H * 0.3, 54 * u);
  g.save(); g.translate(W * 0.2, H * 0.3 + 10 * u); drawLampkin(g, 92 * u, 'sleepy', T); g.restore(); // 모닥불 곁에서 꾸벅꾸벅
  const opts = [['restHeal', 'rest', t('restHeal'), t('restHealD', { n: Math.min(run.maxHp - run.hp, Math.round(run.maxHp * 0.3)) }), run.hp < run.maxHp], ['restOil', 'oil', t('restOil'), t('restOilD', { n: R.oilMax(run) }), run.oil < R.oilMax(run)], ['restUp', 'plus', t('restUp'), t('restUpD'), run.deck.some((k) => !k.up)]];
  opts.forEach(([key, gl, title, desc, on], i) => {
    const h = 62 * u; const w = Math.min(W - 32 * u, 340 * u); const x = (W - w) / 2; const y = H * 0.46 + i * (h + 12 * u);
    panel(x, y, w, h, 18 * u, on ? 'rgba(34,30,70,.88)' : 'rgba(24,22,48,.6)', on ? 'rgba(255,200,120,.6)' : 'rgba(255,255,255,.12)');
    g.beginPath(); g.arc(x + 34 * u, y + h / 2, 21 * u, 0, 7); g.fillStyle = 'rgba(255,190,100,.16)'; g.fill();
    glyph(g, gl, x + 34 * u, y + h / 2, 12 * u, on ? '#ffc36a' : '#777');
    txt(title, x + 66 * u, y + h / 2 - 10 * u, 17 * u, on ? '#fff3dc' : '#888', 'left', 900, w - 80 * u); txt(desc, x + 66 * u, y + h / 2 + 12 * u, 12.5 * u, on ? 'rgba(255,243,220,.78)' : '#777', 'left', 700, w - 80 * u);
    if (on) hits.push({ k: key, x, y, w, h });
  });
  button(t('leave'), W / 2 - 70 * u, H - 58 * u, 140 * u, 40 * u, 'leave', false);
}
// ---------- 상점 ----------
function drawShop() {
  const run = S.run; const sh = S.shop; const y0 = L.bar + 36 * u;
  otxt(t('shopTitle'), W / 2, y0 + 6 * u, 22 * u, '#fff3dc', 'center', 900);
  const cwr = Math.min(132, (W - 24 - 16 * u) / 3); const ch = cwr * CARD_H / CARD_W; const ry = y0 + 30 * u;
  cardRow(sh.cards, ry, 'scard', (id, i) => ({ price: sh.price[i], sold: sh.sold[i], afford: run.gold >= sh.price[i] }));
  const py = ry + ch + 46 * u; const w = Math.min(W - 32 * u, 340 * u); const x = (W - w) / 2; const h = 54 * u;
  const row = (y, gl, title, desc, price, key, on) => {
    panel(x, y, w, h, 16 * u, on ? 'rgba(34,30,70,.88)' : 'rgba(24,22,48,.55)', on ? 'rgba(127,227,212,.55)' : 'rgba(255,255,255,.12)');
    glyph(g, gl, x + 28 * u, y + h / 2, 12 * u, on ? '#7fe3d4' : '#777');
    txt(title, x + 54 * u, y + h / 2 - 9 * u, 14.5 * u, on ? '#fff3dc' : '#888', 'left', 900, w - 130 * u); if (desc) txt(desc, x + 54 * u, y + h / 2 + 11 * u, 11 * u, on ? 'rgba(255,243,220,.75)' : '#777', 'left', 700, w - 130 * u);
    glyph(g, 'coin', x + w - 52 * u, y + h / 2, 8 * u, on ? '#ffd35e' : '#666'); txt(`${price}`, x + w - 40 * u, y + h / 2 + 1, 15 * u, on ? (run.gold >= price ? '#ffe9a3' : '#ff9a7a') : '#777', 'left', 900);
    hits.push({ k: key, x, y, w, h });
  };
  row(py, 'minus', t('removeCard'), t('deck', { n: run.deck.length }), 75, 'sremove', !sh.removed && run.deck.length > 5);
  row(py + h + 10 * u, sh.relic ? `r_${sh.relic}` : 'r_prism', sh.relic ? `${t('buyRelic')}: ${t(`r_${sh.relic}`)}` : t('soldOut'), sh.relic ? t(`r_${sh.relic}_d`) : '', 150, 'srelic', !!sh.relic && !sh.relicSold);
  button(t('leave'), W / 2 - 70 * u, H - 58 * u, 140 * u, 40 * u, 'leave', false);
}
// ---------- 보물 ----------
function drawChest(x, y, s, open) {
  g.save(); g.translate(x, y);
  if (open > 0) { orbGlow(0, -s * 0.2, s * 1.8, '255,220,120', 0.6 * open); }
  const wood = g.createLinearGradient(0, -s * 0.2, 0, s * 0.6); wood.addColorStop(0, '#a8682e'); wood.addColorStop(1, '#5e3416');
  rr(g, -s * 0.8, -s * 0.15, s * 1.6, s * 0.75, s * 0.1); g.fillStyle = wood; g.fill(); g.strokeStyle = '#2a1608'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#d9b04a'; g.fillRect(-s * 0.8, s * 0.05, s * 1.6, s * 0.1); g.fillRect(-s * 0.55, -s * 0.15, s * 0.1, s * 0.75); g.fillRect(s * 0.45, -s * 0.15, s * 0.1, s * 0.75);
  g.save(); g.translate(-s * 0.8, -s * 0.15); g.rotate(-open * 1.1); const lid = g.createLinearGradient(0, -s * 0.5, 0, 0); lid.addColorStop(0, '#c98a42'); lid.addColorStop(1, '#7a4720');
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0, -s * 0.62, s * 0.8, -s * 0.62); g.quadraticCurveTo(s * 1.6, -s * 0.62, s * 1.6, 0); g.closePath(); g.fillStyle = lid; g.fill(); g.strokeStyle = '#2a1608'; g.stroke(); g.fillStyle = '#d9b04a'; g.fillRect(s * 0.7, -s * 0.5, s * 0.1, s * 0.5); g.restore();
  g.fillStyle = '#ffe9a3'; g.beginPath(); g.arc(0, s * 0.18, s * 0.1, 0, 7); g.fill();
  g.restore();
}
function drawTreasure() {
  const tr = S.tre; const y0 = L.bar + 40 * u; otxt(t('treasureTitle'), W / 2, y0 + 6 * u, 22 * u, '#fff3dc', 'center', 900);
  const open = tr.opened ? ease((T - X.openT) / dur(0.6)) : 0;
  drawChest(W / 2, H * 0.4, 74 * u, open);
  if (!tr.opened) { button(t('take'), W / 2 - 70 * u, H * 0.6, 140 * u, 44 * u, 'chest', true); hits.push({ k: 'chest', x: W / 2 - 80 * u, y: H * 0.4 - 70 * u, w: 160 * u, h: 150 * u }); return; }
  if (tr.relic) { panel(W / 2 - 140 * u, H * 0.57, 280 * u, 64 * u, 18 * u, 'rgba(40,30,70,.88)', 'rgba(255,214,120,.8)'); glyph(g, `r_${tr.relic}`, W / 2 - 108 * u, H * 0.57 + 32 * u, 17 * u, '#ffe0a0'); txt(t(`r_${tr.relic}`), W / 2 - 80 * u, H * 0.57 + 22 * u, 16 * u, '#fff3dc', 'left', 900, 200 * u); txt(t(`r_${tr.relic}_d`), W / 2 - 80 * u, H * 0.57 + 44 * u, 11.5 * u, 'rgba(255,243,220,.8)', 'left', 700, 205 * u); }
  else txt(t('gotGold', { n: tr.gold }), W / 2, H * 0.6, 18 * u, '#ffe27a', 'center', 900);
  button(t('leave'), W / 2 - 70 * u, H - 62 * u, 140 * u, 44 * u, 'leave', true);
}
// ---------- 덱 보기·고르기 ----------
function drawDeck() {
  const run = S.run; const pk = X.pick; const purpose = pk.purpose; const y0 = L.bar + 6;
  g.fillStyle = 'rgba(6,6,20,.95)'; g.fillRect(0, 0, W, H);
  const title = purpose === 'up' ? t('pickUp') : purpose === 'remove' ? t('pickRemove') : t('deck', { n: run.deck.length });
  g.save(); g.beginPath(); g.rect(0, L.bar + 36 * u, W, H - L.bar - 36 * u - 56 * u); g.clip();
  const cols = 3; const cw = Math.min(112 * u, (W - 20 - (cols - 1) * 6 * u) / cols); const ch = cw * CARD_H / CARD_W; const gapX = 6 * u; const gapY = 8 * u;
  const rowsN = Math.ceil(run.deck.length / cols); const total = rowsN * (ch + gapY);
  const view = H - L.bar - 36 * u - 56 * u; X.scroll = clamp(X.scroll, 0, Math.max(0, total - view + 10));
  run.deck.forEach((k, i) => {
    const c = i % cols; const r = Math.floor(i / cols); const cx = W / 2 + (c - (cols - 1) / 2) * (cw + gapX); const cy = L.bar + 44 * u + r * (ch + gapY) + ch / 2 - X.scroll;
    if (cy < -ch || cy > H + ch) return;
    const ok = purpose === 'up' ? !k.up : true;
    drawCard(k, cx, cy, cw, { full: true, bonus: 0, playable: ok });
    if (purpose !== 'view' && ok) hits.push({ k: 'dcard', i, x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch });
  });
  g.restore();
  g.fillStyle = 'rgba(8,10,28,.9)'; g.fillRect(0, L.bar + 4, W, 32 * u); otxt(title, W / 2, L.bar + 20 * u, 15 * u, '#fff3dc', 'center', 900, W - 20);
  if (purpose === 'view') button(t('back'), W / 2 - 70 * u, H - 52 * u, 140 * u, 40 * u, 'dback', false);
  else button(t('back'), W / 2 - 70 * u, H - 52 * u, 140 * u, 40 * u, 'dback', false);
}

// ---------- 그리기(전체) ----------
function drawMotes() {
  if (reduced()) return;
  g.save(); motes.forEach((m) => { const y = ((m.y - T * m.v) % 1 + 1) % 1; const x = m.x + Math.sin(T * 0.5 + m.s * 5) * 0.015; g.globalAlpha = 0.18 + 0.22 * Math.sin(T * 1.3 + m.s * 9) ** 2; g.fillStyle = '#ffe3a8'; g.beginPath(); g.arc(x * W, y * H, m.s * 1.3 * u, 0, 7); g.fill(); }); g.restore();
}
function draw() {
  if (!g) return;
  g.clearRect(0, 0, W, H); hits.length = 0;
  const mood = S && (S.mode === 'rest' || S.mode === 'shop' || S.mode === 'treasure' || S.mode === 'event') ? 'warm' : 'night';
  g.save();
  const shaking = X && !reduced() && T - X.shake < 0.28; if (shaking) { const k = 1 - (T - X.shake) / 0.28; g.translate(Math.sin(T * 90) * 6 * k * u, Math.cos(T * 70) * 3 * k * u); }
  const tier = S && S.run ? (S.run.floor >= 11 ? 2 : S.run.floor >= 6 ? 1 : 0) : 0; // 층 구간마다 배경(돌벽 · 덩굴 · 꼭대기 노을)
  g.drawImage(background(mood, W, H, tier), 0, 0, W, H); drawMotes();
  if (S && X) {
    const inDeck = X.pick && X.pick.purpose && (S.mode === 'rest' || S.mode === 'shop' || S.mode === 'map' || S.mode === 'combat' || S.mode === 'event');
    if (S.mode === 'map') drawMap(); else if (S.mode === 'combat') drawCombat(); else if (S.mode === 'reward') drawReward(); else if (S.mode === 'rest') drawRest(); else if (S.mode === 'shop') drawShop(); else if (S.mode === 'treasure') drawTreasure(); else if (S.mode === 'event') drawEvent();
    if (S.mode !== 'end') statusBar();
    drawFx();
    if (inDeck) { hits.length = 0; drawDeck(); statusBar(); }
  }
  parts.forEach((p) => { const k = (T - p.t0) / p.d; if (k < 0 || k > 1) return; g.globalAlpha = 1 - k; g.fillStyle = `rgba(${p.rgb},1)`; g.beginPath(); g.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 7); g.fill(); }); g.globalAlpha = 1;
  pops.forEach((p) => { const k = (T - p.t0) / p.d; if (k < 0 || k > 1) return; g.save(); g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; const s = 1 + (k < 0.15 ? (1 - k / 0.15) * 0.5 : 0); otxt(p.text, p.x, p.y - ease(k) * 36 * u, p.size * s, p.col, 'center', 900); g.restore(); });
  if (toastObj && T < toastObj.until) { const a = clamp(Math.min((T - toastObj.t0) / 0.2, (toastObj.until - T) / 0.3), 0, 1); g.save(); g.globalAlpha = a; const w = Math.min(W - 24, 320 * u); panel((W - w) / 2, L.bar + 44 * u, w, 30 * u, 15 * u, 'rgba(12,12,34,.9)', 'rgba(255,255,255,.3)'); txt(toastObj.text, W / 2, L.bar + 59 * u, fitSize(toastObj.text, w - 18, 12.5 * u, 800), toastObj.col, 'center', 800, w - 16); g.restore(); }
  if (X && T - X.hurt < 0.4 && !reduced()) { const k = 1 - (T - X.hurt) / 0.4; const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); gr.addColorStop(0, 'rgba(255,40,60,0)'); gr.addColorStop(1, `rgba(255,40,60,${0.25 * k})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  g.restore();
}

// ---------- 갱신 ----------
function update(dt) {
  for (let i = 0; i < sched.length; i += 1) if (sched[i].at <= T) { const s = sched.splice(i, 1)[0]; i -= 1; s.fn(); }
  parts = parts.filter((p) => T - p.t0 < p.d); parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; });
  pops = pops.filter((p) => T - p.t0 < p.d);
  if (!X) return;
  const k = motion.damp(9, dt);
  X.V.hp += (X.V.hpT - X.V.hp) * k; if (Math.abs(X.V.hpT - X.V.hp) < 0.2) X.V.hp = X.V.hpT;
  if (!X.V.hold && S && S.cb) X.V.block = S.cb.block;
  X.ev.forEach((ev) => {
    ev.hp += (ev.hpT - ev.hp) * k; if (Math.abs(ev.hpT - ev.hp) < 0.2) ev.hp = ev.hpT;
    if (ev.lungeAt !== undefined) { const q = (T - ev.lungeAt) / dur(0.4); ev.lunge = q >= 0 && q < 1 ? Math.sin(q * Math.PI) * 34 * u * (reduced() ? 0.4 : 1) : 0; if (q >= 1) ev.lungeAt = undefined; }
  });
  Object.entries(X.cardPos).forEach(([n, p]) => { if (T < (X.bornAt[n] ?? 0)) return; p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; p.r += (p.tr - p.r) * k; });
}
function frame(ts) {
  const dt = Math.min(0.05, (ts - (last || ts)) / 1000) * SPEED; last = ts; T += dt;
  update(dt); draw(); requestAnimationFrame(frame);
}

// ---------- 입력 ----------
function findHit(px, py) { for (let i = hits.length - 1; i >= 0; i -= 1) { const h = hits[i]; if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h; } return null; }
function pickDeckStart(purpose, then) { X.pick = { purpose, then }; X.scroll = 0; }
function toMap() { S.mode = 'map'; S.cb = null; S.shop = null; S.tre = null; S.ev = null; S.rewards = null; X.pick = null; X.sel = null; ui.setScore(S.run.floor * 10); persist(); }
function chooseNode(j) {
  const run = S.run; const opts = run.tower[run.floor]; if (!opts || !opts[j]) return false; const kind = opts[j];
  R.climb(run); ui.setScore(run.floor * 10); ui.feel('tap'); X.openT = T; X.pick = null;
  if (kind === 'rest') { S.mode = 'rest'; persist(); } else if (kind === 'treasure') { S.mode = 'treasure'; S.tre = { opened: false, relic: null, gold: 0 }; persist(); }
  else if (kind === 'event') { S.ev = { id: R.pickEvent(run), res: null }; S.mode = 'event'; persist(); }
  else if (kind === 'shop') { const cards = R.rewardCards(run, 3); S.shop = { cards, price: cards.map((id) => R.PRICE[R.CARDS[id].rarity]), sold: [false, false, false], relic: R.randomRelic(run), relicSold: false, removed: false }; S.mode = 'shop'; persist(); }
  else startCombat(kind);
  return true;
}
function takeReward(i) { const run = S.run; if (i >= 0 && S.rewards[i]) { run.deck.push({ id: S.rewards[i], up: false }); ui.feel('good'); } toMap(); }
function chooseRest(key) {
  const run = S.run;
  if (key === 'restHeal') { R.restHeal(run); ui.feel('clear'); toMap(); } else if (key === 'restOil') { R.restOil(run); ui.feel('good'); toMap(); }
  else if (key === 'restUp') pickDeckStart('up', (i) => { R.upgrade(run, i); ui.feel('good'); toMap(); });
}
function chooseEv(i) {
  const run = S.run; const ev = S.ev; if (!ev || ev.res) return;
  if (!R.canChoose(run, ev.id, i)) { toast(t('evNo'), 1.4, '#ff9a7a'); ui.feel('fail', { sound: false, flash: false }); return; }
  const res = R.chooseEvent(run, ev.id, i); ev.res = res; X.openT = T;
  ui.feel(res.key === 'evLeft' || res.key === 'evNothing' ? 'tap' : 'good'); persist();
}
function evResText(res) { return t(res.key, { n: res.n, c: res.card ? t(`c_${res.card}`) : '', r: res.relic ? t(`r_${res.relic}`) : '' }); }
function drawEvent() {
  const run = S.run; const ev = S.ev; const y0 = L.bar + 50 * u; const w = Math.min(W - 32 * u, 340 * u); const x = (W - w) / 2;
  otxt(t(`evTitle_${ev.id}`), W / 2, y0, 22 * u, '#e6d6ff', 'center', 900, W - 30);
  const k = reduced() ? 1 : clamp((T - X.openT) / 0.6, 0, 1);
  orbGlow(W / 2, H * 0.33, 90 * u, '190,150,255', 0.35 + 0.1 * Math.sin(T * 2));
  { const sz = 170 * u; const bob = reduced() ? 0 : Math.sin(T * 1.6) * 3 * u; g.drawImage(eventArt(ev.id), W / 2 - sz / 2, H * 0.33 - sz / 2 + bob, sz, sz); }
  txt(t(`evText_${ev.id}`), W / 2, H * 0.47, 13.5 * u, 'rgba(255,243,220,.9)', 'center', 700, W - 36);
  if (!ev.res) {
    [0, 1].forEach((i) => {
      const on = R.canChoose(run, ev.id, i); const y = H * 0.55 + i * 62 * u; const h = 52 * u;
      panel(x, y, w, h, 16 * u, on ? 'rgba(46,34,86,.92)' : 'rgba(24,22,48,.55)', on ? 'rgba(199,168,255,.7)' : 'rgba(255,255,255,.12)');
      txt(t(`ev_${ev.id}_${i}`), W / 2, y + h / 2 + 1, 14.5 * u, on ? '#fff3dc' : '#888', 'center', 900, w - 20);
      hits.push({ k: 'evopt', i, x, y, w, h });
    });
  } else {
    g.save(); g.globalAlpha = k; otxt(evResText(ev.res), W / 2, H * 0.6, 20 * u, '#ffe27a', 'center', 900, W - 30); g.restore();
    button(t('leave'), W / 2 - 70 * u, H - 62 * u, 140 * u, 44 * u, 'leave', true);
  }
}
function openChest() {
  const tr = S.tre; if (tr.opened) return; tr.opened = true; X.openT = T; const run = S.run; const rid = R.randomRelic(run);
  if (rid) { R.gainRelic(run, rid); tr.relic = rid; } else { tr.gold = 60; run.gold += 60; }
  ui.feel('big', { flash: false }); persist();
}
function shopBuy(i) {
  const run = S.run; const sh = S.shop; if (sh.sold[i]) return; const p = sh.price[i];
  if (run.gold < p) { toast(t('needGold'), 1.4, '#ff9a7a'); ui.feel('fail', { sound: false, flash: false }); return; }
  run.gold -= p; run.deck.push({ id: sh.cards[i], up: false }); sh.sold[i] = true; ui.sfx('coin'); persist();
}
function tap(e) {
  if (!S || !X) return;
  const r = ui.canvas.getBoundingClientRect(); const px = e.clientX - r.left; const py = e.clientY - r.top; const h = findHit(px, py); const cb = S.cb;
  if (X.pick && X.pick.purpose) {
    if (!h) return;
    if (h.k === 'dback') { X.pick = null; return; }
    if (h.k === 'dcard') { const then = X.pick.then; X.pick = null; if (then) then(h.i); }
    return;
  }
  if (h && h.k === 'deck') { pickDeckStart('view', null); return; }
  if (h && h.k === 'relic') { toast(`${t(`r_${h.id}`)} · ${t(`r_${h.id}_d`)}`, 3, '#ffe0a0'); return; }
  if (S.mode === 'map') { if (h && h.k === 'node') chooseNode(h.i); else if (h && h.k === 'asc') setAsc(h.i); return; }
  if (S.mode === 'reward') {
    if (!h) { X.pick = null; return; }
    if (h.k === 'skip') takeReward(-1); else if (h.k === 'rcard') { if (X.pick === h.i) takeReward(h.i); else { X.pick = h.i; ui.feel('tap'); } }
    return;
  }
  if (S.mode === 'rest') { if (h && h.k === 'leave') toMap(); else if (h) chooseRest(h.k); return; }
  if (S.mode === 'treasure') { if (!h) return; if (h.k === 'chest') openChest(); else if (h.k === 'leave') toMap(); return; }
  if (S.mode === 'event') { if (!h) return; if (h.k === 'evopt') chooseEv(h.i); else if (h.k === 'leave') toMap(); return; }
  if (S.mode === 'shop') {
    if (!h) return;
    if (h.k === 'leave') toMap();
    else if (h.k === 'scard') shopBuy(h.i);
    else if (h.k === 'sremove') { const run = S.run; if (run.gold < 75) { toast(t('needGold'), 1.4, '#ff9a7a'); return; } pickDeckStart('remove', (i) => { run.deck.splice(i, 1); run.gold -= 75; S.shop.removed = true; ui.sfx('coin'); persist(); }); }
    else if (h.k === 'srelic') { const run = S.run; const sh = S.shop; if (run.gold < 150) { toast(t('needGold'), 1.4, '#ff9a7a'); return; } run.gold -= 150; R.gainRelic(run, sh.relic); sh.relicSold = true; ui.sfx('coin'); persist(); }
    return;
  }
  if (S.mode === 'combat') {
    if (busy()) return;
    if (!h) { X.sel = null; return; }
    if (h.k === 'end') { endTurnFlow(); return; }
    if (h.k === 'card') {
      if (X.sel === h.n) {
        const k = cb.hand[h.i]; const need = R.needsTarget(k); const al = alive();
        if (need && al.length > 1) { toast(t('pickTarget'), 1.2, '#ffe0a0'); return; }
        doPlay(h.i, al[0] ? al[0].i : 0);
      } else { X.sel = h.n; ui.feel('tap'); }
      return;
    }
    if (h.k === 'enemy' && X.sel !== null) {
      const hi = cb.hand.findIndex((q) => q.n === X.sel); if (hi < 0) return; const e = cb.enemies[h.i]; if (!e || e.hp <= 0) return;
      if (R.needsTarget(cb.hand[hi])) doPlay(hi, h.i); else { X.sel = null; }
    }
  }
}
let drag = null;
function pdown(e) {
  e.preventDefault(); const r = ui.canvas.getBoundingClientRect(); const px = e.clientX - r.left; const py = e.clientY - r.top;
  if (X && X.pick && X.pick.purpose) { drag = { x: px, y: py, s: X.scroll, moved: false, e }; return; }
  drag = null; tap(e);
}
function pmove(e) {
  if (!drag || !X) return; const r = ui.canvas.getBoundingClientRect(); const dy = (e.clientY - r.top) - drag.y;
  if (Math.abs(dy) > 8) drag.moved = true; if (drag.moved) X.scroll = drag.s - dy;
}
function pup(e) { if (drag && !drag.moved) tap(e); drag = null; }

// ---------- 시작 ----------
ui = mountShell({
  id: 'dimrise', name: 'Dimrise', color: '#141a33', accent: '#ffb347', strings: STR, demo: 'none', hideScore: true, longRound: true,
  music: { bpm: 84, key: 'A', scale: 'minor', mood: 'dreamy' }, noIdleDemo: () => true,
  drawMascot(c, sz, mood, tt) { drawLampkin(c, sz, mood, tt); }, // 시작·끝 화면의 마스코트(껍데기가 부른다)
  onStart() { startGame(); },
});
resize();
window.addEventListener('resize', () => { resize(); if (S && S.cb) syncHand(); });
ui.canvas.addEventListener('pointerdown', pdown, { passive: false });
ui.canvas.addEventListener('pointermove', pmove);
ui.canvas.addEventListener('pointerup', pup);
ui.canvas.addEventListener('wheel', (e) => { if (X && X.pick && X.pick.purpose) X.scroll += e.deltaY; }, { passive: true });
requestAnimationFrame(frame);

// 자동 시험 훅(상태 읽기, 카드 내기, 차례 끝, 길 고르기)
function jump0(kind, floor = 7) { const run = S.run; run.floor = floor - 1; run.tower[floor - 1] = [kind]; S.mode = 'map'; S.cb = null; X.pick = null; chooseNode(0); return true; }
function cheat0(o = {}) { const run = S.run; if (o.gold !== undefined) run.gold = o.gold; if (o.hp !== undefined) { run.hp = o.hp; if (S.cb) { S.cb.hp = o.hp; X.V.hpT = o.hp; X.V.hp = o.hp; } } if (o.oil !== undefined) run.oil = o.oil; (o.relics || []).forEach((r) => R.gainRelic(run, r)); if (o.enemyHp !== undefined && S.cb) S.cb.enemies.forEach((e, i) => { e.hp = Math.min(e.hp, o.enemyHp); X.ev[i].hp = X.ev[i].hpT = e.hp; }); if (o.deck) o.deck.forEach((id) => run.deck.push({ id, up: false })); return true; }

window.__mgClimb = window.__mgDimrise = {
  state() {
    if (!S) return { mode: 'none' };
    const run = S.run; const cb = S.cb; const o = { mode: S.mode, floor: run.floor, hp: run.hp, maxHp: run.maxHp, gold: run.gold, oil: run.oil, deck: run.deck.length, relics: run.relics.slice(), busy: busy(), pick: X.pick ? (X.pick.purpose || X.pick) : null, options: run.tower[run.floor] || null, rewards: S.rewards, goldGain: S.goldGain, relicGain: S.relicGain, kind: S.kind };
    if (cb) Object.assign(o, { energy: cb.energy, turn: cb.turn, over: cb.over, won: cb.won, chainG: cb.chainG, chainN: cb.chainN, block: cb.block, hand: cb.hand.map((k, i) => ({ i, id: k.id, n: k.n, cost: R.cardInfo(k).cost, playable: R.canPlay(cb, i), target: R.needsTarget(k) })), enemies: cb.enemies.map((e) => ({ i: e.i, id: e.id, hp: e.hp, intent: e.intent, dmg: R.intentDamage(cb, e) })) });
    return o;
  },
  rects: () => hits.map((q) => ({ ...q })),
  play: (hi, target = 0) => doPlay(hi, target),
  endTurn: () => { endTurnFlow(); return true; },
  choose: (j) => chooseNode(j),
  reward: (i) => { if (S.mode === 'reward') { takeReward(i); return true; } return false; },
  rest: (key) => { if (S.mode === 'rest') { if (key === 'leave') toMap(); else chooseRest(key); return true; } return false; },
  leave: () => { if (['rest', 'shop', 'treasure', 'event'].includes(S.mode)) { toMap(); return true; } return false; },
  evpick: (i = 0) => { if (S.mode === 'event') { chooseEv(R.canChoose(S.run, S.ev.id, i) ? i : 1 - i); return true; } return false; },
  chest: () => { if (S.mode === 'treasure') { openChest(); return true; } return false; },
  pickCard: (i) => { if (X.pick && X.pick.then) { const th = X.pick.then; X.pick = null; th(i); return true; } return false; },
  // 자동 시험용 한 걸음: 지금 화면에서 그럴듯한 한 수를 둔다(smoke·자동 플레이)
  step() {
    if (!S || !X || S.mode === 'end' || busy()) return false;
    const run = S.run;
    if (X.pick && X.pick.then) { const th = X.pick.then; X.pick = null; th(Math.max(0, run.deck.findIndex((k) => !k.up))); return true; }
    if (S.mode === 'map') { const o = run.tower[run.floor] || []; let j = o.indexOf('rest'); if (!(j >= 0 && run.hp < run.maxHp * 0.6)) { j = o.indexOf('treasure'); if (j < 0) j = o.indexOf('fight'); if (j < 0) j = 0; } return chooseNode(j); }
    if (S.mode === 'combat') { const cb = S.cb; if (cb.over) return false; const al = alive(); const hi = cb.hand.findIndex((k) => R.cardInfo(k).cost <= cb.energy); if (hi >= 0 && al.length) return doPlay(hi, al[0].i); endTurnFlow(); return true; }
    if (S.mode === 'reward') { takeReward(run.deck.length < 18 ? 0 : -1); return true; }
    if (S.mode === 'rest') { chooseRest(run.hp < run.maxHp ? 'restHeal' : 'restOil'); return true; }
    if (S.mode === 'treasure') { if (!S.tre.opened) openChest(); else toMap(); return true; }
    if (S.mode === 'event') { if (!S.ev.res) chooseEv(R.canChoose(run, S.ev.id, 0) ? 0 : 1); else toMap(); return true; }
    if (S.mode === 'shop') { toMap(); return true; }
    return false;
  },
  resume: () => !!saved0,
  // 시험용: 어느 화면이든 바로 가 보기, 값 바꾸기(자동 시험·사진 찍기 전용, ?notrack 일 때만)
  jump(kind, floor = 7) { if (!qs.has('notrack')) return false; return jump0(kind, floor); },
  cheat(o = {}) { if (!qs.has('notrack')) return false; return cheat0(o); },
};
