// 게임 밖 재미(시스템): 매일 미션, 하루 첫 방문 선물과 연속 일수, 별(모음 돈), 마스코트 꾸미기, 친구 도전.
// 모두 이 기기 localStorage 에만 둔다. 개인정보 없음, 서버 없음. 어떤 경우에도 오류를 던지지 않는다.

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } },
};

// 한국 날짜(UTC+9) 기준 하루. 매일 기록과 같은 기준.
export function kstDay(offsetDays = 0) {
  const d = new Date(Date.now() + 9 * 3600 * 1000 + offsetDays * 86400000);
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

// ---------- 별 ----------
export function stars() { return Math.max(0, store.get('mg.stars', 0) | 0); }
export function addStars(n) { const v = stars() + n; store.set('mg.stars', Math.max(0, v)); return v; }

// ---------- 하루 첫 방문 선물 + 연속 일수(끊겨도 벌 없음: 1일째부터 다시 셀 뿐) ----------
export function streak() { const d = store.get('mg.day', null); return d && (d.last === kstDay() || d.last === kstDay(-1)) ? d.streak : 0; }
export function claimDaily() {
  const today = kstDay();
  const d = store.get('mg.day', { last: '', streak: 0, days: 0 });
  if (d.last === today) return null;
  const s = d.last === kstDay(-1) ? d.streak + 1 : 1;
  const gift = 2 + (s % 7 === 0 ? 3 : 0);
  store.set('mg.day', { last: today, streak: s, days: (d.days || 0) + 1 });
  addStars(gift);
  return { gift, streak: s };
}

// ---------- 매일 미션 ----------
// 게임 이벤트(api.event): 이름 → 세는 법과 목표 후보. 게임은 cfg.events 에 쓰는 이름을 적는다.
export const EVENTS = {
  perfect: { mode: 'sum', goals: [3, 5, 8] },
  combo: { mode: 'max', goals: [3, 4, 6] },
  merge: { mode: 'sum', goals: [10, 20, 30] },
  clear: { mode: 'sum', goals: [4, 8, 12] },
  chain: { mode: 'max', goals: [8, 12, 16] },
  build: { mode: 'sum', goals: [2, 3, 5] },
  conquer: { mode: 'sum', goals: [1, 2] },
  solve: { mode: 'sum', goals: [1, 2, 3] },
};

function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; h = (h + 0x9e3779b9) >>> 0; return h / 4294967296; };
}
function nice(x) {
  const v = Math.max(1, x);
  const step = v < 10 ? 1 : v < 50 ? 5 : v < 200 ? 10 : v < 1000 ? 50 : v < 5000 ? 100 : 500;
  return Math.max(1, Math.round(v / step) * step);
}

const LONG = new Set();
export function markLong(id) { LONG.add(id); }
function genMissions(id, best, events) {
  const r = seeded(`${id}|${kstDay()}`);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const evs = (events || []).filter((e) => EVENTS[e]);
  const long = LONG.has(id);
  const list = [{ k: 'plays', goal: long ? 1 : pick([2, 3, 3, 4]), r: 1 }];
  const evMission = () => { const e = pick(evs); return { k: 'ev', ev: e, goal: pick(EVENTS[e].goals), r: 2 }; };
  if (best > 0) list.push({ k: 'score', goal: nice(best * pick([0.5, 0.6, 0.7])), r: 2 });
  else if (evs.length) list.push(evMission());
  else list.push({ k: 'share', goal: 1, r: 1 });
  if (evs.length && !list.some((m) => m.k === 'ev')) list.push(evMission());
  else if (best > 0) list.push(r() < 0.5 ? { k: 'total', goal: nice(best * pick([1.4, 1.8])), r: 2 } : { k: 'share', goal: 1, r: 1 });
  else list.push(list.some((m) => m.k === 'share') ? { k: 'plays', goal: long ? 2 : 5, r: 2 } : { k: 'share', goal: 1, r: 1 });
  return list.map((m) => ({ ...m, p: 0, done: false }));
}

export function missions(id, best, events) {
  const key = `mg.m.${id}`;
  let m = store.get(key, null);
  if (!m || m.day !== kstDay() || !Array.isArray(m.list)) {
    m = { day: kstDay(), list: genMissions(id, best, events) };
    store.set(key, m);
  }
  return m;
}

// 진행 기록. 새로 끝낸 미션 목록을 돌려준다(별은 여기서 준다).
export function track(id, best, events, kind, value = 1) {
  try {
    const m = missions(id, best, events);
    const fresh = [];
    for (const x of m.list) {
      if (x.done) continue;
      let hit = false;
      if (x.k === 'plays' && kind === 'round') { x.p += 1; hit = true; }
      else if (x.k === 'score' && kind === 'round') { x.p = Math.max(x.p, value); hit = true; }
      else if (x.k === 'total' && kind === 'round') { x.p += value; hit = true; }
      else if (x.k === 'share' && kind === 'share') { x.p += 1; hit = true; }
      else if (x.k === 'ev' && kind === `ev:${x.ev}`) { x.p = EVENTS[x.ev].mode === 'max' ? Math.max(x.p, value) : x.p + value; hit = true; }
      if (hit && x.p >= x.goal) { x.p = x.goal; x.done = true; addStars(x.r); fresh.push(x); }
    }
    store.set(`mg.m.${id}`, m);
    return fresh;
  } catch { return []; }
}

export function missionText(x, t) {
  const n = x.goal;
  if (x.k === 'ev') return t(`m_${x.ev}`, { n });
  if (x.k === 'plays' && n === 1) return t('m_plays1', { n });
  return t(`m_${x.k}`, { n });
}

// ---------- 마스코트 꾸미기 ----------
export const COLORS = [
  { id: 'base', c: null, cost: 0 },
  { id: 'mint', c: '#53e3b6', cost: 3 },
  { id: 'berry', c: '#ff5d9e', cost: 5 },
  { id: 'sky', c: '#57a6ff', cost: 7 },
  { id: 'grape', c: '#9d7bff', cost: 9 },
  { id: 'gold', c: '#ffc53a', cost: 14 },
];
export const ACCS = [
  { id: 'none', cost: 0 },
  { id: 'hat', cost: 4 },
  { id: 'flower', cost: 6 },
  { id: 'bow', cost: 8 },
  { id: 'crown', cost: 15 },
];
export function owned(id) { const o = store.get(`mg.own.${id}`, null); return { c: (o && o.c) || ['base'], a: (o && o.a) || ['none'] }; }
export function equipped(id) { const e = store.get(`mg.eq.${id}`, null); return { c: (e && e.c) || 'base', a: (e && e.a) || 'none' }; }
export function variantOf(id) {
  const e = equipped(id);
  const col = COLORS.find((x) => x.id === e.c);
  return { color: col ? col.c : null, acc: e.a === 'none' ? null : e.a, c: e.c, a: e.a };
}
// 고르기: 가진 것이면 바로 입히고, 아니면 별로 산다. 결과: 'equip' | 'buy' | 'poor'
export function choose(id, kind, itemId) {
  const list = kind === 'c' ? COLORS : ACCS;
  const item = list.find((x) => x.id === itemId); if (!item) return 'poor';
  const o = owned(id);
  let res = 'equip';
  if (!o[kind].includes(itemId)) {
    if (stars() < item.cost) return 'poor';
    addStars(-item.cost); o[kind].push(itemId); store.set(`mg.own.${id}`, o); res = 'buy';
  }
  const e = equipped(id); e[kind] = itemId; store.set(`mg.eq.${id}`, e);
  return res;
}

// 마스코트 사진(모음집이 게임을 열지 않고 그리도록 게임 화면이 남겨 둔다)
export function saveSnap(id, canvas) {
  try { const img = canvas.toDataURL('image/webp', 0.9); store.set(`mg.snap.${id}`, { day: kstDay(), img }); } catch { /* */ }
}
export function snap(id) { const s = store.get(`mg.snap.${id}`, null); return s && s.img ? s : null; }

// ---------- 꾸민 마스코트 그리기 ----------
// ctx 는 가운데가 (0,0)으로 옮겨진 판. draw(ctx, s, mood, t, variant) 는 게임의 cfg.drawMascot.
// box: 마스코트가 그려지는 네모 한 변(css px), dpr: 화면 배율.
const offs = {};
function off(name, px) {
  let o = offs[name];
  if (!o) { const c = document.createElement('canvas'); o = { c, g: c.getContext('2d', { willReadFrequently: name === 'a' }) }; offs[name] = o; }
  if (o.c.width !== px) { o.c.width = px; o.c.height = px; }
  return o;
}
export function paintMascot(ctx, draw, { s, mood, t, box, dpr = 1, variant = null }) {
  if (!variant || (!variant.color && !variant.acc)) { draw(ctx, s, mood, t, variant); return; }
  const px = Math.max(8, Math.round(box * dpr));
  const A = off('a', px); const a = A.g;
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(0, 0, px, px);
  a.setTransform(dpr, 0, 0, dpr, 0, 0); a.save(); a.translate(box / 2, box / 2);
  try { draw(a, s, mood, t, variant); } catch (e) { console.warn(e); }
  a.restore(); a.setTransform(1, 0, 0, 1, 0, 0);
  if (variant.color) {
    const B = off('b', px); B.g.clearRect(0, 0, px, px); B.g.drawImage(A.c, 0, 0);
    a.save(); a.globalCompositeOperation = 'color'; a.globalAlpha = 0.88; a.fillStyle = variant.color; a.fillRect(0, 0, px, px);
    a.globalCompositeOperation = 'destination-in'; a.globalAlpha = 1; a.drawImage(B.c, 0, 0); a.restore();
  }
  let top = -s * 0.46;
  if (variant.acc) {
    try {
      const x0 = Math.round(px * 0.36); const w = Math.max(1, Math.round(px * 0.28));
      const d = a.getImageData(x0, 0, w, px).data;
      let row = -1;
      for (let y = 0; y < px && row < 0; y += 1) for (let x = 0; x < w; x += 1) if (d[(y * w + x) * 4 + 3] > 90) { row = y; break; }
      if (row >= 0) top = row / dpr - box / 2;
    } catch { /* */ }
  }
  ctx.drawImage(A.c, -box / 2, -box / 2, box, box);
  if (variant.acc) drawAcc(ctx, variant.acc, s, top);
}

export function drawAcc(g, kind, s, top) {
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  const lw = Math.max(1.2, s * 0.022);
  if (kind === 'hat') {
    g.translate(s * 0.06, top + s * 0.06); g.rotate(0.22);
    const w = s * 0.3; const h = s * 0.34;
    g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(0, -h); g.lineTo(w / 2, 0); g.quadraticCurveTo(0, w * 0.18, -w / 2, 0); g.closePath();
    const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, '#ff8fc7'); gr.addColorStop(1, '#ff4f9a');
    g.fillStyle = gr; g.fill(); g.strokeStyle = '#3a1830'; g.lineWidth = lw; g.stroke();
    g.save(); g.clip(); g.fillStyle = '#ffe36e';
    for (let i = 0; i < 3; i += 1) { g.beginPath(); g.ellipse(0, -h * (0.22 + i * 0.27), w, s * 0.028, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, -h, s * 0.05, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (kind === 'flower') {
    g.translate(s * 0.2, top + s * 0.08);
    const r = s * 0.075;
    g.fillStyle = '#ffffff'; g.strokeStyle = '#3a2a40'; g.lineWidth = lw;
    for (let i = 0; i < 5; i += 1) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, r * 0.75, r * 0.55, a, 0, Math.PI * 2); g.fill(); g.stroke(); }
    g.fillStyle = '#ffcf3d'; g.beginPath(); g.arc(0, 0, r * 0.62, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (kind === 'bow') {
    g.translate(s * 0.17, top + s * 0.07); g.rotate(-0.2);
    const w = s * 0.15; const h = s * 0.1;
    g.fillStyle = '#ff5a7a'; g.strokeStyle = '#3a1520'; g.lineWidth = lw;
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sx * w * 0.6, -h * 1.1, sx * w, -h * 0.5); g.quadraticCurveTo(sx * w * 1.1, h * 0.5, sx * w, h * 0.6); g.quadraticCurveTo(sx * w * 0.6, h * 0.9, 0, 0); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#ff8aa2'; g.beginPath(); g.arc(0, 0, s * 0.035, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (kind === 'crown') {
    g.translate(0, top + s * 0.05);
    const w = s * 0.36; const h = s * 0.2;
    g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -h * 0.7); g.lineTo(-w / 4, -h * 0.35); g.lineTo(0, -h); g.lineTo(w / 4, -h * 0.35); g.lineTo(w / 2, -h * 0.7); g.lineTo(w / 2, 0); g.closePath();
    const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, '#fff1a6'); gr.addColorStop(1, '#ffbf2e');
    g.fillStyle = gr; g.fill(); g.strokeStyle = '#4a3200'; g.lineWidth = lw; g.stroke();
    g.fillStyle = '#ff5d7a'; g.beginPath(); g.arc(0, -h * 0.32, s * 0.03, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5ad1ff'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * w * 0.3, -h * 0.22, s * 0.022, 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
}

// ---------- 친구 도전(?vs=점수) ----------
export function vsTarget() {
  try {
    const v = new URLSearchParams(location.search).get('vs');
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 && n < 1e9 ? n : 0;
  } catch { return 0; }
}
