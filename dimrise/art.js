// 고퀄리티 1호 Dimrise(카드 탑 오르기) — 그림(전부 캔버스로 직접 그린 원본, 바깥 그림·글꼴 없음).
// 비싼 것(그라데이션 많은 카드 틀·적 몸·배경)은 한 번 그려 두고 다시 쓴다. 게임 중 shadowBlur 는 쓰지 않는다.

export const GRAIN = {
  sun: { l: '#ffe7ae', m: '#ffab4f', d: '#c4521f', x: '#4d1b10', rgb: '255,171,79' },
  moon: { l: '#e3ebff', m: '#8ea8ff', d: '#4459cc', x: '#151d52', rgb: '142,168,255' },
  wind: { l: '#ccfbe6', m: '#52d6a8', d: '#218f6e', x: '#0b3c31', rgb: '82,214,168' },
};
export const GRAINS = ['sun', 'moon', 'wind'];

export function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const lin = (g, x0, y0, x1, y1, st) => { const k = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => k.addColorStop(o, c)); return k; };
const rad = (g, x, y, r0, r1, st) => { const k = g.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, c]) => k.addColorStop(o, c)); return k; };
const mk = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const g = c.getContext('2d'); g.scale(s, s); return { c, g }; };
const cache = new Map();
const memo = (key, fn) => { let v = cache.get(key); if (!v) { v = fn(); cache.set(key, v); } return v; };

// ---------- 결 문양(해·달·바람) ----------
export function grainGlyph(g, grain, x, y, r, a = 1) {
  const c = GRAIN[grain]; g.save(); g.translate(x, y); g.globalAlpha = a;
  if (grain === 'sun') {
    g.fillStyle = c.m; for (let i = 0; i < 8; i += 1) { const an = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(an - 0.2) * r * 0.62, Math.sin(an - 0.2) * r * 0.62); g.lineTo(Math.cos(an) * r * 1.02, Math.sin(an) * r * 1.02); g.lineTo(Math.cos(an + 0.2) * r * 0.62, Math.sin(an + 0.2) * r * 0.62); g.closePath(); g.fill(); }
    g.fillStyle = rad(g, -r * 0.15, -r * 0.2, 0, r * 0.7, [[0, c.l], [1, c.m]]); g.beginPath(); g.arc(0, 0, r * 0.6, 0, 7); g.fill();
  } else if (grain === 'moon') {
    g.beginPath(); g.rect(-r * 2, -r * 2, r * 4, r * 4); g.arc(r * 0.45, -r * 0.2, r * 0.74, 0, 7); g.clip('evenodd');
    g.fillStyle = lin(g, -r, -r, r, r, [[0, c.l], [1, c.m]]); g.beginPath(); g.arc(0, 0, r * 0.85, 0, 7); g.fill();
  } else {
    g.strokeStyle = c.l; g.lineCap = 'round'; g.lineWidth = Math.max(1.6, r * 0.2);
    [[-0.5, 0.95], [0, 1.1], [0.5, 0.8]].forEach(([dy, len]) => { g.beginPath(); g.moveTo(-r * len * 0.9, r * dy); g.bezierCurveTo(-r * 0.2, r * dy - r * 0.4, r * 0.4, r * dy + r * 0.35, r * len * 0.8, r * dy - r * 0.1); g.stroke(); g.beginPath(); g.arc(r * len * 0.8, r * dy - r * 0.1 + r * 0.17, r * 0.17, -1.4, 3.6); g.stroke(); });
  }
  g.restore();
}

// ---------- 카드 ----------
export const CARD_W = 120; export const CARD_H = 168;
const MOTIF = { sunCut: 'slash1', ember: 'flame', windJab: 'jab', moonGuard: 'shield', windStep: 'swirl', sweep: 'burst', twinCut: 'slash2', scorch: 'flame', blaze: 'blaze', hammer: 'hammer', kindle: 'kindle', noon: 'burst', wall: 'wall', hush: 'hush', tide: 'wave', shieldBash: 'bash', mirror: 'thorns', halo: 'ring', mend: 'leaf', fullMoon: 'full', flurry: 'slash3', readWind: 'swirl', thorn: 'drop', pierce: 'jab', breath: 'swirl', spores: 'cloud', tailwind: 'swirl', gale: 'slash4', brand: 'flame', warmth: 'shield', pyre: 'blaze', dawn: 'burst', crescent: 'bash', eclipse: 'hush', reflect: 'thorns', moonwell: 'full', whirl: 'swirl', veil: 'cloud', blight: 'drop', tempest: 'cloud' };
function motif(g, name, c, k) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const slash = (n) => { for (let i = 0; i < n; i += 1) { const o = (i - (n - 1) / 2) * 15; g.save(); g.translate(o, o * 0.3); g.strokeStyle = `rgba(${c.rgb},.35)`; g.lineWidth = 12; g.beginPath(); g.moveTo(-26, 26); g.quadraticCurveTo(0, -4, 28, -28); g.stroke(); g.strokeStyle = c.l; g.lineWidth = 4.5; g.stroke(); g.restore(); } };
  const flameP = (s) => { g.save(); g.scale(s, s); g.fillStyle = lin(g, 0, -34, 0, 30, [[0, c.l], [0.5, c.m], [1, c.d]]); g.beginPath(); g.moveTo(0, -34); g.bezierCurveTo(20, -10, 28, 6, 18, 22); g.bezierCurveTo(10, 34, -10, 34, -18, 22); g.bezierCurveTo(-28, 6, -16, -8, -6, -18); g.bezierCurveTo(-4, -8, 2, -10, 0, -34); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(9, 6, 10, 14, 5, 20); g.bezierCurveTo(0, 26, -8, 22, -6, 12); g.bezierCurveTo(-4, 4, 0, 2, 0, -6); g.fill(); g.restore(); };
  const shieldP = (s, em) => { g.save(); g.scale(s, s); g.fillStyle = lin(g, 0, -30, 0, 32, [[0, c.l], [0.5, c.m], [1, c.d]]); g.beginPath(); g.moveTo(0, -32); g.lineTo(26, -22); g.quadraticCurveTo(28, 8, 0, 34); g.quadraticCurveTo(-28, 8, -26, -22); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.stroke(); if (em === 'moon') grainGlyph(g, 'moon', 0, 0, 13, 0.95); else if (em === 'wind') grainGlyph(g, 'wind', 0, 0, 12, 0.95); else { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(0, -22); g.lineTo(18, -15); g.quadraticCurveTo(19, 5, 0, 24); g.closePath(); g.fill(); } g.restore(); };
  switch (name) {
    case 'slash1': slash(1); break; case 'slash2': slash(2); break; case 'slash3': slash(3); break; case 'slash4': slash(4); break;
    case 'jab': g.strokeStyle = `rgba(${c.rgb},.4)`; g.lineWidth = 12; g.beginPath(); g.moveTo(-30, 18); g.lineTo(24, -16); g.stroke(); g.fillStyle = c.l; g.beginPath(); g.moveTo(32, -22); g.lineTo(12, -22); g.lineTo(18, -4); g.closePath(); g.fill(); g.strokeStyle = c.l; g.lineWidth = 4; g.beginPath(); g.moveTo(-30, 18); g.lineTo(18, -12); g.stroke(); break;
    case 'flame': flameP(0.8); break; case 'blaze': flameP(1); g.save(); g.translate(-26, 8); flameP(0.4); g.restore(); g.save(); g.translate(26, 10); flameP(0.45); g.restore(); break;
    case 'kindle': flameP(0.7); g.fillStyle = c.l; for (let i = 0; i < 5; i += 1) { g.beginPath(); g.arc(-26 + i * 13, 32 - (i % 2) * 5, 2.2, 0, 7); g.fill(); } break;
    case 'burst': for (let i = 0; i < 12; i += 1) { const a = (i / 12) * Math.PI * 2; g.strokeStyle = i % 2 ? c.m : c.l; g.lineWidth = i % 2 ? 3 : 5; g.beginPath(); g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); g.lineTo(Math.cos(a) * (i % 2 ? 30 : 38), Math.sin(a) * (i % 2 ? 30 : 38)); g.stroke(); } g.fillStyle = rad(g, 0, 0, 0, 16, [[0, '#fff'], [1, c.m]]); g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); break;
    case 'hammer': g.save(); g.rotate(-0.6); g.fillStyle = c.d; g.fillRect(-3, -6, 6, 40); g.fillStyle = lin(g, -22, -26, 22, -2, [[0, c.l], [1, c.m]]); rr(g, -22, -28, 44, 24, 5); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.stroke(); g.restore(); break;
    case 'shield': shieldP(1, 'moon'); break; case 'wall': shieldP(1.1, null); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, -4); g.lineTo(18, -4); g.moveTo(-14, 10); g.lineTo(14, 10); g.stroke(); break;
    case 'hush': shieldP(0.85, 'moon'); g.strokeStyle = c.l; g.lineWidth = 2; [30, 38].forEach((r, i) => { g.globalAlpha = 0.6 - i * 0.25; g.beginPath(); g.arc(0, 0, r, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(0, 0, r, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); }); break;
    case 'wave': g.strokeStyle = c.l; g.lineWidth = 5; for (let i = 0; i < 3; i += 1) { g.globalAlpha = 1 - i * 0.25; g.beginPath(); g.moveTo(-34, -14 + i * 15); g.bezierCurveTo(-18, -26 + i * 15, -8, 0 + i * 15, 6, -12 + i * 15); g.bezierCurveTo(20, -24 + i * 15, 26, -2 + i * 15, 34, -10 + i * 15); g.stroke(); } break;
    case 'bash': shieldP(0.9, null); g.strokeStyle = c.l; g.lineWidth = 4; for (let i = 0; i < 3; i += 1) { g.beginPath(); g.moveTo(26 + i * 4, -20 + i * 14); g.lineTo(38 + i * 4, -26 + i * 18); g.stroke(); } break;
    case 'thorns': g.fillStyle = lin(g, 0, -24, 0, 24, [[0, c.l], [1, c.m]]); g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); for (let i = 0; i < 10; i += 1) { const a = (i / 10) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a - 0.14) * 17, Math.sin(a - 0.14) * 17); g.lineTo(Math.cos(a) * 33, Math.sin(a) * 33); g.lineTo(Math.cos(a + 0.14) * 17, Math.sin(a + 0.14) * 17); g.closePath(); g.fill(); } g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-6, -8, 7, 4, -0.5, 0, 7); g.fill(); break;
    case 'ring': g.strokeStyle = `rgba(${c.rgb},.4)`; g.lineWidth = 14; g.beginPath(); g.ellipse(0, 4, 28, 12, 0, 0, 7); g.stroke(); g.strokeStyle = c.l; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 4, 28, 12, 0, 0, 7); g.stroke(); grainGlyph(g, 'moon', 0, -18, 10, 0.9); break;
    case 'leaf': g.fillStyle = lin(g, -20, 20, 20, -20, [[0, c.d], [1, c.l]]); g.beginPath(); g.moveTo(-22, 22); g.bezierCurveTo(-26, -14, 8, -30, 28, -26); g.bezierCurveTo(30, 0, 8, 28, -22, 22); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, 18); g.quadraticCurveTo(0, 0, 20, -20); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-2, -34, 4, 12); g.fillRect(-6, -30, 12, 4); break;
    case 'full': g.fillStyle = rad(g, -8, -8, 2, 36, [[0, '#fff'], [0.55, c.l], [1, c.m]]); g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.fillStyle = 'rgba(70,90,200,.22)'; [[-10, 8, 7], [10, -10, 5], [12, 12, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); break;
    case 'drop': for (let i = 0; i < 3; i += 1) { const x = (i - 1) * 24; const s = i === 1 ? 1 : 0.7; g.save(); g.translate(x, i === 1 ? 2 : 10); g.scale(s, s); g.fillStyle = lin(g, 0, -30, 0, 24, [[0, c.l], [1, c.d]]); g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(22, -2, 20, 22, 0, 24); g.bezierCurveTo(-20, 22, -22, -2, 0, -30); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-6, 4, 3.5, 8, 0.3, 0, 7); g.fill(); g.restore(); } break;
    case 'cloud': [[-18, 6, 16], [2, -6, 20], [20, 8, 15], [0, 12, 17]].forEach(([x, y, r]) => { g.fillStyle = rad(g, x - r * 0.3, y - r * 0.3, 1, r, [[0, c.l], [1, c.d]]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.fillStyle = '#fff'; [[-10, -22], [14, -24], [26, -6]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }); break;
    case 'swirl': g.strokeStyle = c.l; g.lineWidth = 5; [[-14, 0.9], [2, 1.15], [18, 0.8]].forEach(([y, s]) => { g.beginPath(); g.moveTo(-34 * s, y); g.bezierCurveTo(-8, y - 16, 14, y + 14, 30 * s, y - 4); g.stroke(); g.beginPath(); g.arc(30 * s, y + 6, 7, -1.6, 3); g.stroke(); }); break;
    default: grainGlyph(g, 'sun', 0, 0, 24);
  }
  g.restore();
  void k;
}
// 카드 틀+그림(고정 부분)을 한 번 그려 둔다. 이름·비용·설명은 game.js 가 얹는다.
export function cardBase(info, up) {
  const key = `card|${info.id}|${up ? 1 : 0}`;
  return memo(key, () => {
    const { c, g } = mk(CARD_W, CARD_H, 2); const co = GRAIN[info.grain];
    g.fillStyle = lin(g, 0, 0, 0, CARD_H, [[0, '#2a2e52'], [0.45, '#171a34'], [1, '#0d0f22']]); rr(g, 1, 1, CARD_W - 2, CARD_H - 2, 13); g.fill();
    g.strokeStyle = up ? lin(g, 0, 0, CARD_W, CARD_H, [[0, '#fff3b0'], [0.5, '#ffc94d'], [1, '#c98a1a']]) : lin(g, 0, 0, CARD_W, CARD_H, [[0, co.l], [0.5, co.m], [1, co.d]]); g.lineWidth = 3; rr(g, 1.5, 1.5, CARD_W - 3, CARD_H - 3, 13); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; rr(g, 4.5, 4.5, CARD_W - 9, CARD_H - 9, 10); g.stroke();
    // 그림 창
    g.save(); rr(g, 8, 28, 104, 70, 9); g.clip();
    g.fillStyle = rad(g, 60, 62, 4, 72, [[0, `rgba(${co.rgb},.75)`], [0.55, co.d], [1, co.x]]); g.fillRect(8, 28, 104, 70);
    g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1; for (let i = -4; i < 8; i += 1) { g.beginPath(); g.moveTo(8 + i * 20, 98); g.lineTo(48 + i * 20, 28); g.stroke(); }
    g.save(); g.translate(60, 63); g.scale(0.92, 0.92); motif(g, MOTIF[info.id] || 'flame', co, info); g.restore();
    g.fillStyle = rad(g, 60, 63, 30, 80, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); g.fillRect(8, 28, 104, 70);
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; rr(g, 8, 28, 104, 70, 9); g.stroke();
    if (info.type === 'power') { g.strokeStyle = 'rgba(255,230,160,.8)'; g.lineWidth = 1.4; rr(g, 6, 26, 108, 74, 11); g.stroke(); }
    grainGlyph(g, info.grain, 103, 15, 8.5);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(1, 1); g.lineTo(CARD_W - 1, 1); g.lineTo(CARD_W - 1, 20); g.lineTo(1, 44); g.closePath(); g.fill();
    return c;
  });
}

// ---------- 적 ----------
export const ENEMY_SIZE = 160;
function eyes(g, x, y, d, r, col = '#fff', pup = '#1b1426') { [-1, 1].forEach((s) => { g.fillStyle = col; g.beginPath(); g.arc(x + s * d, y, r, 0, 7); g.fill(); g.fillStyle = pup; g.beginPath(); g.arc(x + s * d, y + r * 0.1, r * 0.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * d - r * 0.2, y - r * 0.25, r * 0.2, 0, 7); g.fill(); }); }
const ENEMY_ART = {
  moth(g) {
    [-1, 1].forEach((s) => { g.save(); g.scale(s, 1); g.fillStyle = lin(g, 0, -50, 62, 30, [[0, '#ffe9b8'], [0.6, '#f0b968'], [1, '#a45d2b']]); g.beginPath(); g.moveTo(6, -6); g.bezierCurveTo(30, -62, 74, -52, 70, -12); g.bezierCurveTo(66, 18, 34, 22, 8, 8); g.closePath(); g.fill(); g.fillStyle = lin(g, 0, 0, 50, 56, [[0, '#f6cf90'], [1, '#8f4a26']]); g.beginPath(); g.moveTo(6, 4); g.bezierCurveTo(40, 6, 56, 30, 40, 52); g.bezierCurveTo(22, 56, 8, 30, 6, 4); g.fill(); g.strokeStyle = 'rgba(120,60,30,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(10, -4); g.lineTo(56, -30); g.moveTo(10, 0); g.lineTo(62, -8); g.moveTo(10, 4); g.lineTo(46, 22); g.stroke(); g.fillStyle = '#5a2f66'; g.beginPath(); g.ellipse(46, -22, 8, 10, 0.5, 0, 7); g.fill(); g.fillStyle = '#ffe3a0'; g.beginPath(); g.arc(48, -24, 3.4, 0, 7); g.fill(); g.restore(); });
    g.fillStyle = lin(g, 0, -20, 0, 44, [[0, '#7a4a3a'], [1, '#3b2220']]); g.beginPath(); g.ellipse(0, 12, 13, 32, 0, 0, 7); g.fill();
    g.fillStyle = rad(g, 0, 26, 1, 15, [[0, '#fff6c8'], [1, 'rgba(255,200,90,0)']]); g.beginPath(); g.arc(0, 26, 15, 0, 7); g.fill();
    g.fillStyle = '#5b3a30'; g.beginPath(); g.arc(0, -16, 12, 0, 7); g.fill(); eyes(g, 0, -17, 5, 4.2, '#ffe9a0', '#2a1210');
    g.strokeStyle = '#4b2c24'; g.lineWidth = 2.4; g.lineCap = 'round'; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 5, -26); g.quadraticCurveTo(s * 14, -44, s * 26, -42); g.stroke(); });
  },
  crawler(g) {
    const segs = [[-48, 22, 26], [-22, 12, 30], [6, 6, 34], [34, -4, 32], [56, -18, 26]];
    segs.forEach(([x, y, r], i) => { g.fillStyle = rad(g, x - r * 0.3, y - r * 0.4, 2, r * 1.1, [[0, '#a6d669'], [0.6, '#5a9a3c'], [1, '#2c5a2a']]); g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,50,20,.5)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#7ab04a'; for (let k = 0; k < 3; k += 1) { g.beginPath(); g.arc(x - r * 0.4 + k * r * 0.4, y - r * 0.85, 3.6, 0, 7); g.fill(); } g.strokeStyle = '#3d2b1b'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4, y + r * 0.85); g.lineTo(x - 8, y + r * 1.25); g.moveTo(x + 8, y + r * 0.85); g.lineTo(x + 12, y + r * 1.2); g.stroke(); void i; });
    eyes(g, 60, -22, 9, 6.5, '#fff7c6', '#2a1a10'); g.strokeStyle = '#d9d2a0'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, -4); g.quadraticCurveTo(80, 0, 78, 12); g.moveTo(52, -2); g.quadraticCurveTo(44, 8, 50, 16); g.stroke();
  },
  blob(g) {
    g.fillStyle = lin(g, 0, -50, 0, 52, [[0, '#9ff0e8'], [0.55, '#33b9b0'], [1, '#146f78']]); g.beginPath(); g.moveTo(-58, 46); g.bezierCurveTo(-64, 0, -40, -50, 0, -52); g.bezierCurveTo(40, -50, 64, 0, 58, 46); g.bezierCurveTo(30, 56, -30, 56, -58, 46); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-24, -28, 16, 8, -0.6, 0, 7); g.fill(); g.fillStyle = 'rgba(10,60,70,.3)'; [[-14, 30, 7], [20, 22, 5], [34, 36, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    eyes(g, 0, -2, 18, 11, '#fff', '#12333b'); g.strokeStyle = '#12333b'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(0, 18, 9, 0.2, Math.PI - 0.2); g.stroke();
  },
  sentinel(g) {
    g.fillStyle = lin(g, -50, 0, 50, 0, [[0, '#7c8294'], [0.5, '#a9afc0'], [1, '#585e72']]); rr(g, -46, -8, 92, 66, 10); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-46, 38, 92, 20);
    g.fillStyle = lin(g, -34, -64, 34, -8, [[0, '#c0c6d6'], [1, '#6a7086']]); rr(g, -32, -62, 64, 58, 12); g.fill(); g.strokeStyle = 'rgba(30,34,50,.6)'; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = '#1a1d2c'; rr(g, -24, -40, 48, 12, 5); g.fill(); g.fillStyle = rad(g, 0, -34, 1, 16, [[0, '#fff3c0'], [0.4, '#ffb347'], [1, 'rgba(255,150,40,0)']]); g.beginPath(); g.ellipse(0, -34, 20, 8, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(30,34,50,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, 8); g.lineTo(-18, 22); g.lineTo(-26, 40); g.moveTo(24, 14); g.lineTo(34, 30); g.stroke(); g.strokeStyle = '#ffb347'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-8, 22); g.lineTo(0, 14); g.lineTo(8, 22); g.lineTo(0, 40); g.closePath(); g.stroke();
    g.fillStyle = '#6d7388'; rr(g, -62, 0, 22, 44, 8); g.fill(); rr(g, 40, 0, 22, 44, 8); g.fill();
  },
  spitter(g) {
    g.fillStyle = lin(g, 0, -50, 0, 54, [[0, '#c3a2ff'], [0.55, '#7b55c9'], [1, '#3b2575']]); g.beginPath(); g.ellipse(0, 6, 56, 48, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(180,255,120,.5)'; [[-30, -10, 7], [34, -4, 5], [24, 28, 6], [-22, 30, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    eyes(g, 0, -26, 24, 12, '#f4ffc7', '#233a10');
    g.fillStyle = '#2a0f3a'; g.beginPath(); g.ellipse(0, 22, 30, 16, 0, 0, 7); g.fill(); g.fillStyle = '#e8d6ff'; for (let i = -2; i <= 2; i += 1) { g.beginPath(); g.moveTo(i * 10 - 4, 10); g.lineTo(i * 10 + 4, 10); g.lineTo(i * 10, 19); g.fill(); }
    g.fillStyle = rad(g, 0, 44, 1, 14, [[0, '#e6ff9a'], [1, '#6cc22e']]); g.beginPath(); g.moveTo(0, 28); g.bezierCurveTo(12, 40, 10, 54, 0, 54); g.bezierCurveTo(-10, 54, -12, 40, 0, 28); g.fill();
  },
  mite(g) {
    g.strokeStyle = '#3c1a1f'; g.lineWidth = 5; g.lineCap = 'round'; [-1, 1].forEach((s) => { for (let i = 0; i < 3; i += 1) { g.beginPath(); g.moveTo(s * 20, -6 + i * 16); g.quadraticCurveTo(s * 50, -22 + i * 18, s * 56, 6 + i * 20); g.stroke(); } });
    g.fillStyle = rad(g, -10, -14, 2, 52, [[0, '#ff9a7a'], [0.5, '#c24a4a'], [1, '#5a1f2c']]); g.beginPath(); g.ellipse(0, 6, 40, 38, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-14, -14, 14, 7, -0.5, 0, 7); g.fill();
    eyes(g, 0, -6, 12, 8, '#fff2d6', '#2b0d14'); g.strokeStyle = '#2b0d14'; g.lineWidth = 3; g.beginPath(); g.moveTo(-8, 18); g.lineTo(-3, 26); g.lineTo(2, 18); g.lineTo(7, 26); g.lineTo(12, 18); g.stroke();
  },
  warden(g) {
    g.fillStyle = lin(g, -56, 0, 56, 0, [[0, '#51597a'], [0.5, '#8e98c0'], [1, '#434a69']]); g.beginPath(); g.moveTo(-40, 62); g.lineTo(-52, -6); g.lineTo(-20, -34); g.lineTo(20, -34); g.lineTo(52, -6); g.lineTo(40, 62); g.closePath(); g.fill(); g.strokeStyle = 'rgba(15,18,36,.6)'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = lin(g, 0, -80, 0, -32, [[0, '#c9d0ee'], [1, '#6a74a0']]); g.beginPath(); g.moveTo(-26, -34); g.lineTo(-22, -68); g.lineTo(0, -78); g.lineTo(22, -68); g.lineTo(26, -34); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#d9b14f'; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 20, -66); g.quadraticCurveTo(s * 44, -80, s * 42, -98); g.quadraticCurveTo(s * 32, -82, s * 14, -74); g.fill(); });
    g.fillStyle = '#10142a'; g.fillRect(-18, -56, 36, 9); g.fillStyle = '#ffd36b'; [-9, 9].forEach((x) => { g.beginPath(); g.ellipse(x, -52, 5, 3, 0, 0, 7); g.fill(); });
    g.fillStyle = '#9aa4cf'; rr(g, -66, 4, 24, 52, 8); g.fill(); g.strokeStyle = 'rgba(15,18,36,.6)'; g.stroke(); rr(g, 42, 4, 24, 52, 8); g.fill(); g.stroke();
    g.strokeStyle = '#ffd36b'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 44); g.moveTo(-14, 4); g.lineTo(14, 4); g.stroke(); g.fillStyle = rad(g, 0, 4, 1, 14, [[0, 'rgba(255,230,140,.9)'], [1, 'rgba(255,200,80,0)']]); g.beginPath(); g.arc(0, 4, 14, 0, 7); g.fill();
  },
  twin(g) {
    g.fillStyle = lin(g, -50, 0, 50, 0, [[0, '#8a8aa0'], [0.5, '#c5c3d4'], [1, '#6c6c84']]); g.beginPath(); g.moveTo(-50, 60); g.quadraticCurveTo(-56, 4, -30, -14); g.lineTo(30, -14); g.quadraticCurveTo(56, 4, 50, 60); g.closePath(); g.fill();
    g.fillStyle = lin(g, 0, -64, 0, -8, [[0, '#d9d7e6'], [1, '#8d8ba4']]); rr(g, -30, -64, 60, 56, 20); g.fill(); g.strokeStyle = 'rgba(30,28,50,.55)'; g.lineWidth = 2.4; g.stroke();
    g.strokeStyle = '#2b2a40'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, -40); g.lineTo(-6, -38); g.moveTo(20, -40); g.lineTo(6, -38); g.stroke();
    g.fillStyle = '#7de3ff'; [-12, 12].forEach((x) => { g.beginPath(); g.ellipse(x, -33, 4.5, 3, 0, 0, 7); g.fill(); }); g.fillStyle = rad(g, 0, -33, 1, 26, [[0, 'rgba(125,227,255,.35)'], [1, 'rgba(125,227,255,0)']]); g.beginPath(); g.arc(0, -33, 26, 0, 7); g.fill();
    g.strokeStyle = '#2b2a40'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -16); g.lineTo(10, -16); g.stroke(); g.strokeStyle = 'rgba(30,28,50,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(10, -64); g.lineTo(2, -50); g.lineTo(8, -42); g.stroke();
    g.strokeStyle = 'rgba(125,227,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, 20); g.lineTo(-10, 30); g.lineTo(-22, 46); g.stroke();
  },
  keeper(g) {
    g.fillStyle = rad(g, 0, 0, 10, 80, [[0, 'rgba(255,160,60,.55)'], [1, 'rgba(255,120,40,0)']]); g.beginPath(); g.arc(0, 0, 80, 0, 7); g.fill();
    g.fillStyle = lin(g, 0, -30, 0, 74, [[0, '#4a2a5e'], [0.6, '#2a1740'], [1, '#150b24']]); g.beginPath(); g.moveTo(-14, -40); g.quadraticCurveTo(-60, 20, -64, 76); g.lineTo(64, 76); g.quadraticCurveTo(60, 20, 14, -40); g.closePath(); g.fill();
    g.fillStyle = '#120a20'; g.beginPath(); g.ellipse(0, -30, 26, 32, 0, 0, 7); g.fill();
    g.fillStyle = lin(g, 0, -110, 0, -50, [[0, '#fff1b0'], [0.4, '#ffb347'], [1, '#e0541e']]); [[-26, 0.7], [-10, 1], [10, 1.15], [26, 0.75]].forEach(([x, s]) => { g.beginPath(); g.moveTo(x - 12, -52); g.bezierCurveTo(x - 14, -72 * s, x + 2, -78 * s, x, -104 * s); g.bezierCurveTo(x + 14, -76 * s, x + 18, -66 * s, x + 12, -52); g.closePath(); g.fill(); });
    g.fillStyle = '#ffe9a0'; [[-10, -34, 5], [10, -34, 5], [0, -22, 3.6]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, r * 1.2, 0, 0, 7); g.fill(); });
    g.strokeStyle = '#d9b14f'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, -40); g.lineTo(66, 76); g.stroke(); g.fillStyle = lin(g, 0, -62, 0, -30, [[0, '#fff1b0'], [1, '#ff8a3d']]); g.beginPath(); g.moveTo(66, -62); g.bezierCurveTo(78, -48, 78, -36, 66, -32); g.bezierCurveTo(54, -36, 54, -48, 66, -62); g.fill();
    g.strokeStyle = 'rgba(255,200,100,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40, 56); g.quadraticCurveTo(0, 40, 40, 56); g.stroke();
  },
  wisp(g) {
    // 작은 푸른 도깨비불
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, 0, 8, 6, 62, [[0, 'rgba(130,230,255,.45)'], [0.6, 'rgba(60,160,255,.16)'], [1, 'rgba(30,100,220,0)']]); g.beginPath(); g.arc(0, 8, 62, 0, 7); g.fill();
    [[-46, -8, 5], [46, 4, 4.2], [-38, 34, 3.6]].forEach(([x, y, r]) => { g.fillStyle = rad(g, x, y, 0.5, r * 2, [[0, '#fff'], [0.5, '#8ce6ff'], [1, 'rgba(70,170,255,0)']]); g.beginPath(); g.arc(x, y, r * 2, 0, 7); g.fill(); g.fillStyle = '#dffaff'; g.beginPath(); g.moveTo(x, y - r * 1.6); g.quadraticCurveTo(x + r, y, x, y + r); g.quadraticCurveTo(x - r, y, x, y - r * 1.6); g.fill(); });
    [-1, 1].forEach((s) => { g.fillStyle = lin(g, 0, -34, 0, 24, [[0, '#e6fbff'], [0.5, '#63c8ff'], [1, '#1e6ec4']]); g.beginPath(); g.moveTo(s * 24, 14); g.bezierCurveTo(s * 42, -2, s * 38, -20, s * 30, -34); g.bezierCurveTo(s * 22, -22, s * 18, -14, s * 10, -8); g.closePath(); g.fill(); g.strokeStyle = '#164a8a'; g.lineWidth = 2.2; g.stroke(); });
    g.fillStyle = lin(g, 0, -66, 0, 52, [[0, '#ffffff'], [0.32, '#c8f5ff'], [0.72, '#5ac2ff'], [1, '#2274cf']]);
    g.beginPath(); g.moveTo(8, -66); g.bezierCurveTo(2, -54, 4, -44, 12, -32); g.bezierCurveTo(20, -20, 36, -8, 36, 16); g.bezierCurveTo(36, 38, 20, 52, 0, 52); g.bezierCurveTo(-20, 52, -36, 38, -36, 16); g.bezierCurveTo(-36, -8, -18, -20, -14, -38); g.bezierCurveTo(-11, -52, -2, -60, 8, -66); g.closePath(); g.fill();
    g.strokeStyle = '#164a8a'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = rad(g, 0, 18, 2, 24, [[0, 'rgba(255,255,255,.88)'], [0.6, 'rgba(195,246,255,.4)'], [1, 'rgba(100,205,255,0)']]); g.beginPath(); g.arc(0, 18, 24, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.78)'; g.beginPath(); g.ellipse(-18, -2, 7, 3.4, -0.75, 0, 7); g.fill(); g.beginPath(); g.arc(-23, 8, 2.3, 0, 7); g.fill();
    eyes(g, 0, 17, 12, 7.2, '#f5fdff', '#0f2a52');
    g.strokeStyle = '#0f2a52'; g.lineWidth = 2.4; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 18, 6); g.lineTo(s * 7, 10); g.stroke(); });
    g.beginPath(); g.arc(0, 29, 4.5, 0.2, Math.PI - 0.2); g.stroke();
    g.restore();
  },
  gargoyle(g) {
    // 날개 달린 웅크린 돌 석상
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    [-1, 1].forEach((s) => {
      g.save(); g.scale(s, 1);
      g.fillStyle = lin(g, 14, -60, 64, 22, [[0, '#a4aab8'], [0.55, '#6a7182'], [1, '#3f4452']]);
      g.beginPath(); g.moveTo(14, -22); g.quadraticCurveTo(26, -48, 44, -58); g.quadraticCurveTo(64, -48, 76, -28); g.quadraticCurveTo(63, -8, 66, 12); g.quadraticCurveTo(50, 0, 44, 20); g.quadraticCurveTo(30, 8, 16, 16); g.closePath(); g.fill();
      g.strokeStyle = '#2a2e38'; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = '#8b92a3'; g.beginPath(); g.moveTo(41, -56); g.lineTo(47, -67); g.lineTo(50, -55); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(235,240,250,.38)'; g.lineWidth = 2; g.beginPath(); g.moveTo(16, -23); g.quadraticCurveTo(28, -45, 44, -55); g.stroke();
      g.strokeStyle = 'rgba(35,38,48,.6)'; g.beginPath(); g.moveTo(44, -55); g.quadraticCurveTo(54, -24, 65, 10); g.moveTo(44, -55); g.quadraticCurveTo(44, -20, 44, 18); g.stroke();
      g.fillStyle = lin(g, 0, 12, 0, 64, [[0, '#9ba2b2'], [1, '#4f5566']]);
      g.beginPath(); g.ellipse(30, 36, 15, 22, -0.2, 0, 7); g.fill(); g.strokeStyle = '#2a2e38'; g.lineWidth = 2.4; g.stroke();
      [19, 27, 35].forEach((tx) => { g.fillStyle = '#7e8596'; g.beginPath(); g.ellipse(tx, 62, 4.5, 6, 0, 0, 7); g.fill(); g.stroke(); });
      g.restore();
    });
    g.fillStyle = lin(g, 0, -24, 0, 56, [[0, '#bcc2d1'], [0.55, '#7c8396'], [1, '#4b5060']]);
    g.beginPath(); g.moveTo(-30, -18); g.lineTo(30, -18); g.quadraticCurveTo(40, 14, 24, 52); g.lineTo(-24, 52); g.quadraticCurveTo(-40, 14, -30, -18); g.closePath(); g.fill();
    g.strokeStyle = '#2a2e38'; g.lineWidth = 2.5; g.stroke();
    g.strokeStyle = 'rgba(35,38,48,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, 6); g.lineTo(-6, 16); g.lineTo(-12, 30); g.moveTo(16, 12); g.lineTo(8, 24); g.stroke();
    [-1, 1].forEach((s) => {
      g.fillStyle = lin(g, 0, -2, 0, 62, [[0, '#aeb5c4'], [1, '#585e70']]);
      g.beginPath(); g.moveTo(s * 26, -2); g.quadraticCurveTo(s * 34, 26, s * 18, 60); g.lineTo(s * 8, 60); g.quadraticCurveTo(s * 14, 26, s * 14, 2); g.closePath(); g.fill();
      g.strokeStyle = '#2a2e38'; g.lineWidth = 2.4; g.stroke();
      g.fillStyle = lin(g, 0, -70, 0, -36, [[0, '#d8dde8'], [0.6, '#878e9f'], [1, '#4f5566']]);
      g.beginPath(); g.moveTo(s * 13, -42); g.quadraticCurveTo(s * 24, -68, s * 34, -68); g.quadraticCurveTo(s * 30, -50, s * 22, -35); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#8b92a3'; g.beginPath(); g.moveTo(s * 23, -33); g.lineTo(s * 38, -39); g.lineTo(s * 25, -21); g.closePath(); g.fill(); g.stroke();
    });
    g.fillStyle = lin(g, 0, -48, 0, -4, [[0, '#cfd5e3'], [0.55, '#8990a3'], [1, '#545a6b']]);
    rr(g, -25, -46, 50, 40, 14); g.fill(); g.strokeStyle = '#2a2e38'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.42)'; g.beginPath(); g.ellipse(-10, -39, 8, 3.2, -0.25, 0, 7); g.fill(); g.beginPath(); g.ellipse(-18, 2, 6, 2.8, -0.4, 0, 7); g.fill();
    [-1, 1].forEach((s) => { g.fillStyle = rad(g, s * 10, -25, 2, 15, [[0, 'rgba(255,170,50,.75)'], [1, 'rgba(255,115,15,0)']]); g.beginPath(); g.arc(s * 10, -25, 15, 0, 7); g.fill(); });
    eyes(g, 0, -25, 10, 6.4, '#ffb03a', '#3b1104');
    [-1, 1].forEach((s) => { g.fillStyle = '#ffe999'; g.beginPath(); g.arc(s * 10 + 1.5, -23.2, 1.3, 0, 7); g.fill(); });
    g.strokeStyle = '#2a2e38'; g.lineWidth = 3; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 19, -34); g.lineTo(s * 4, -30); g.stroke(); });
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(-11, -13); g.lineTo(11, -13); g.stroke();
    g.fillStyle = '#e3e7f0'; [-7, 7].forEach((x) => { g.beginPath(); g.moveTo(x - 2.5, -13); g.lineTo(x + 2.5, -13); g.lineTo(x, -8); g.closePath(); g.fill(); });
    g.restore();
  },
  creeper(g) {
    // 초록 덩굴 뭉치 괴물과 보라 꽃
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    const vine = (fn, w = 9.5) => { g.strokeStyle = '#14361a'; g.lineWidth = w + 4.6; fn(); g.stroke(); g.strokeStyle = lin(g, 0, -44, 0, 64, [[0, '#9be870'], [0.55, '#48a346'], [1, '#23632b']]); g.lineWidth = w; fn(); g.stroke(); };
    [-1, 1].forEach((s) => {
      vine(() => { g.beginPath(); g.moveTo(s * 16, 44); g.bezierCurveTo(s * 28, 64, s * 52, 66, s * 54, 52); }, 8.5);
      vine(() => { g.beginPath(); g.moveTo(s * 34, 14); g.bezierCurveTo(s * 60, 12, s * 68, -10, s * 56, -22); g.bezierCurveTo(s * 46, -30, s * 40, -16, s * 50, -12); }, 8);
    });
    g.fillStyle = rad(g, -10, -10, 4, 56, [[0, '#6ec758'], [0.55, '#337d35'], [1, '#18451e']]);
    g.beginPath(); g.ellipse(0, 10, 44, 41, 0, 0, 7); g.fill(); g.strokeStyle = '#14361a'; g.lineWidth = 2.6; g.stroke();
    vine(() => { g.beginPath(); g.moveTo(-38, 34); g.quadraticCurveTo(4, 48, 40, 30); }, 9.5);
    vine(() => { g.beginPath(); g.moveTo(-42, 18); g.bezierCurveTo(-16, 36, 18, 16, 42, 22); }, 9.5);
    vine(() => { g.beginPath(); g.moveTo(-26, -28); g.quadraticCurveTo(-2, -44, 28, -22); }, 9);
    g.fillStyle = '#102914'; g.beginPath(); g.ellipse(0, 3, 25, 15, 0, 0, 7); g.fill();
    vine(() => { g.beginPath(); g.moveTo(-34, 16); g.quadraticCurveTo(0, 26, 34, 16); }, 8.5);
    vine(() => { g.beginPath(); g.moveTo(-40, -6); g.quadraticCurveTo(0, -24, 40, -6); }, 9.5);
    [[-62, -6, -1.5], [62, -4, 1.5], [-43, 22, -2.1], [43, 22, 2.1], [-32, -28, -0.7], [-38, 57, -0.5], [40, 57, 0.5]].forEach(([tx, ty, an]) => {
      g.save(); g.translate(tx, ty); g.rotate(an); g.fillStyle = lin(g, 0, -12, 0, 2, [[0, '#f5e6ad'], [1, '#9e6b34']]);
      g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.lineTo(0, -12); g.closePath(); g.fill(); g.strokeStyle = '#2b2110'; g.lineWidth = 2; g.stroke(); g.restore();
    });
    eyes(g, 0, 3, 12, 7.6, '#fff7b2', '#183012');
    [[-2, -40, -0.6], [28, -38, 0.5]].forEach(([lx, ly, la]) => { g.save(); g.translate(lx, ly); g.rotate(la); g.fillStyle = '#75db5e'; g.beginPath(); g.ellipse(0, 0, 10, 5, 0, 0, 7); g.fill(); g.strokeStyle = '#14361a'; g.lineWidth = 2; g.stroke(); g.restore(); });
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 - 0.3;
      g.save(); g.translate(14 + Math.cos(a) * 10.5, -46 + Math.sin(a) * 10.5); g.rotate(a);
      g.fillStyle = lin(g, -9, -7, 9, 7, [[0, '#f3ccff'], [0.55, '#b65cf2'], [1, '#6b23a3']]);
      g.beginPath(); g.ellipse(0, 0, 9.5, 7.2, 0, 0, 7); g.fill(); g.strokeStyle = '#3b115e'; g.lineWidth = 2.2; g.stroke(); g.restore();
    }
    g.fillStyle = rad(g, 12, -48, 1, 7, [[0, '#fff9c4'], [1, '#eb9626']]); g.beginPath(); g.arc(14, -46, 6.2, 0, 7); g.fill(); g.strokeStyle = '#4f2c08'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.48)'; g.beginPath(); g.ellipse(-12, -15, 9, 2.8, -0.15, 0, 7); g.fill(); g.beginPath(); g.ellipse(10, -57, 4.5, 2.2, -0.4, 0, 7); g.fill();
    g.restore();
  },
  shade(g) {
    // 짙은 남보라 그림자 망토 유령
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, 0, 4, 10, 70, [[0, 'rgba(95,65,175,.36)'], [1, 'rgba(25,14,55,0)']]); g.beginPath(); g.arc(0, 4, 70, 0, 7); g.fill();
    [[-64, 28, 5], [64, 34, 4.2]].forEach(([x, y, r]) => { g.fillStyle = '#2d1f5e'; g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x + r * 1.3, y, x, y + r * 1.5); g.quadraticCurveTo(x - r * 1.3, y, x, y - r * 2); g.fill(); g.strokeStyle = '#0c071c'; g.lineWidth = 1.8; g.stroke(); });
    g.fillStyle = '#120b26'; g.beginPath(); g.moveTo(-46, 12); g.lineTo(-52, 58); g.lineTo(-26, 46); g.lineTo(0, 62); g.lineTo(26, 46); g.lineTo(50, 56); g.lineTo(46, 12); g.closePath(); g.fill(); g.strokeStyle = '#090514'; g.lineWidth = 2; g.stroke();
    g.fillStyle = lin(g, 0, -76, 0, 72, [[0, '#6852a8'], [0.38, '#3d2d73'], [0.78, '#23174a'], [1, '#120b2b']]);
    g.beginPath(); g.moveTo(-6, -76); g.bezierCurveTo(18, -70, 28, -50, 34, -26); g.bezierCurveTo(46, -4, 56, 24, 64, 52);
    g.quadraticCurveTo(46, 42, 38, 26); g.quadraticCurveTo(34, 52, 22, 72); g.quadraticCurveTo(10, 50, 2, 30); g.quadraticCurveTo(-8, 54, -22, 72); g.quadraticCurveTo(-34, 50, -38, 28); g.quadraticCurveTo(-48, 46, -64, 54);
    g.bezierCurveTo(-56, 22, -46, -6, -34, -28); g.bezierCurveTo(-28, -54, -18, -68, -6, -76); g.closePath(); g.fill();
    g.strokeStyle = '#0c071c'; g.lineWidth = 2.6; g.stroke();
    g.strokeStyle = 'rgba(10,5,26,.55)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-26, -6); g.quadraticCurveTo(-32, 14, -38, 28); g.moveTo(26, -6); g.quadraticCurveTo(32, 14, 38, 26); g.moveTo(0, -6); g.lineTo(2, 30); g.stroke();
    g.fillStyle = 'rgba(220,208,255,.36)'; g.beginPath(); g.ellipse(-14, -56, 11, 3.8, -0.65, 0, 7); g.fill(); g.beginPath(); g.arc(-22, -43, 2.2, 0, 7); g.fill();
    g.fillStyle = rad(g, 0, -28, 2, 26, [[0, '#05030d'], [1, '#130b29']]);
    g.beginPath(); g.moveTo(-22, -18); g.bezierCurveTo(-24, -42, -12, -54, 0, -54); g.bezierCurveTo(12, -54, 24, -42, 22, -18); g.quadraticCurveTo(0, -8, -22, -18); g.closePath(); g.fill();
    g.strokeStyle = '#24184a'; g.lineWidth = 2.4; g.stroke();
    [-1, 1].forEach((s) => {
      g.fillStyle = rad(g, s * 10, -29, 1, 12, [[0, 'rgba(255,228,80,.6)'], [1, 'rgba(255,190,30,0)']]); g.beginPath(); g.arc(s * 10, -29, 12, 0, 7); g.fill();
      g.save(); g.translate(s * 10, -29); g.scale(s, 1);
      g.fillStyle = rad(g, 0, 0, 1, 7.5, [[0, '#fffce0'], [0.5, '#ffe44d'], [1, '#e89612']]);
      g.beginPath(); g.moveTo(-6.5, 0.5); g.quadraticCurveTo(0, -5.5, 6.5, -3.5); g.quadraticCurveTo(6, 5.5, 0, 6); g.quadraticCurveTo(-6, 5.5, -6.5, 0.5); g.closePath(); g.fill();
      g.restore();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(s * 10 - 2, -30.5, 1.8, 0, 7); g.fill();
    });
    g.restore();
  },
  golem(g) {
    // 청록 빛이 새어 나오는 바위 거인
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    [-1, 1].forEach((s) => {
      g.fillStyle = lin(g, 0, 30, 0, 68, [[0, '#78808f'], [1, '#3e434f']]);
      g.beginPath(); g.moveTo(s * 12, 30); g.lineTo(s * 34, 28); g.lineTo(s * 38, 68); g.lineTo(s * 10, 68); g.closePath(); g.fill();
      g.strokeStyle = '#222630'; g.lineWidth = 2.6; g.stroke();
    });
    g.fillStyle = lin(g, -18, -46, 18, 42, [[0, '#b8c0cf'], [0.48, '#7e8796'], [1, '#484e5c']]);
    g.beginPath(); g.moveTo(-32, -44); g.lineTo(32, -44); g.lineTo(48, -14); g.lineTo(38, 30); g.lineTo(14, 40); g.lineTo(-14, 40); g.lineTo(-38, 30); g.lineTo(-48, -14); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(-32, -44); g.lineTo(32, -44); g.lineTo(40, -24); g.lineTo(-40, -24); g.closePath(); g.fill();
    g.fillStyle = 'rgba(15,18,26,.24)'; g.beginPath(); g.moveTo(-38, 30); g.lineTo(0, 20); g.lineTo(38, 30); g.lineTo(14, 40); g.lineTo(-14, 40); g.closePath(); g.fill();
    g.strokeStyle = '#222630'; g.lineWidth = 2.8; g.beginPath(); g.moveTo(-32, -44); g.lineTo(32, -44); g.lineTo(48, -14); g.lineTo(38, 30); g.lineTo(14, 40); g.lineTo(-14, 40); g.lineTo(-38, 30); g.lineTo(-48, -14); g.closePath(); g.stroke();
    g.fillStyle = rad(g, 0, -6, 2, 38, [[0, 'rgba(80,255,235,.46)'], [1, 'rgba(40,210,200,0)']]); g.beginPath(); g.arc(0, -6, 38, 0, 7); g.fill();
    const cracks = () => { g.beginPath(); g.moveTo(-26, -24); g.lineTo(-10, -14); g.lineTo(0, -6); g.lineTo(14, -18); g.lineTo(28, -14); g.moveTo(0, -6); g.lineTo(-6, 10); g.lineTo(-20, 22); g.moveTo(-6, 10); g.lineTo(12, 18); g.lineTo(20, 28); };
    g.strokeStyle = 'rgba(55,245,225,.48)'; g.lineWidth = 6.5; cracks(); g.stroke();
    g.strokeStyle = '#a8fff9'; g.lineWidth = 2.4; cracks(); g.stroke();
    g.fillStyle = '#d4fffc'; g.beginPath(); g.moveTo(-5, -6); g.lineTo(0, -13); g.lineTo(5, -6); g.lineTo(0, 1); g.closePath(); g.fill();
    [-1, 1].forEach((s) => {
      g.fillStyle = rad(g, s * 56, 8, 1, 14, [[0, 'rgba(90,255,235,.75)'], [1, 'rgba(50,210,200,0)']]); g.beginPath(); g.arc(s * 56, 8, 14, 0, 7); g.fill();
      g.fillStyle = lin(g, 0, -38, 0, 6, [[0, '#c4cbd9'], [0.6, '#7f8898'], [1, '#4e5463']]);
      g.beginPath(); g.moveTo(s * 38, -38); g.lineTo(s * 66, -28); g.lineTo(s * 72, 2); g.lineTo(s * 44, 6); g.closePath(); g.fill();
      g.strokeStyle = '#222630'; g.lineWidth = 2.6; g.stroke();
      g.fillStyle = lin(g, 0, 11, 0, 64, [[0, '#aab2c2'], [0.55, '#6e7686'], [1, '#3f4552']]);
      g.beginPath(); g.moveTo(s * 44, 11); g.lineTo(s * 73, 14); g.lineTo(s * 76, 52); g.lineTo(s * 58, 64); g.lineTo(s * 40, 56); g.closePath(); g.fill(); g.stroke();
      const armCrack = () => { g.beginPath(); g.moveTo(s * 58, 22); g.lineTo(s * 64, 36); g.lineTo(s * 55, 48); };
      g.strokeStyle = 'rgba(55,245,225,.45)'; g.lineWidth = 5; armCrack(); g.stroke();
      g.strokeStyle = '#a8fff9'; g.lineWidth = 2.2; armCrack(); g.stroke();
    });
    g.fillStyle = lin(g, 0, -67, 0, -42, [[0, '#d2d9e6'], [1, '#767f8f']]);
    g.beginPath(); g.moveTo(-12, -64); g.lineTo(0, -67); g.lineTo(12, -64); g.lineTo(15, -42); g.lineTo(-15, -42); g.closePath(); g.fill();
    g.strokeStyle = '#222630'; g.lineWidth = 2.5; g.stroke();
    eyes(g, 0, -53, 6.2, 4, '#b5fff9', '#0d3638');
    g.strokeStyle = '#222630'; g.lineWidth = 2.2; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 11, -58); g.lineTo(s * 3, -56); g.stroke(); });
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-54, -27, 7, 2.8, -0.35, 0, 7); g.fill(); g.beginPath(); g.ellipse(-18, -37, 9, 3, -0.1, 0, 7); g.fill();
    g.restore();
  },
  tidecaller(g) {
    // 물결 망토와 진주 관을 쓴 해파리 마녀 우두머리
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, 0, -10, 10, 78, [[0, 'rgba(70,235,225,.36)'], [1, 'rgba(20,100,145,0)']]); g.beginPath(); g.arc(0, -10, 78, 0, 7); g.fill();
    g.fillStyle = lin(g, 0, -16, 0, 52, [[0, '#3ad1e0'], [0.48, '#19719e'], [1, '#0d2e5c']]);
    g.beginPath(); g.moveTo(-22, -14); g.bezierCurveTo(-52, -8, -72, 10, -70, 34);
    g.quadraticCurveTo(-56, 26, -48, 46); g.quadraticCurveTo(-28, 36, -18, 48); g.quadraticCurveTo(0, 36, 18, 48); g.quadraticCurveTo(28, 36, 48, 46); g.quadraticCurveTo(56, 26, 70, 34);
    g.bezierCurveTo(72, 10, 52, -8, 22, -14); g.closePath(); g.fill();
    g.strokeStyle = '#082240'; g.lineWidth = 2.5; g.stroke();
    [-1, 1].forEach((s) => { g.save(); g.scale(s, 1); g.strokeStyle = 'rgba(185,255,250,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, 4); g.bezierCurveTo(40, 8, 54, 18, 56, 27); g.arc(51, 27, 5, 0, 3.5); g.stroke(); g.restore(); });
    [-45, -27, -9, 9, 27, 45].forEach((x, i) => {
      const dir = i % 2 ? 1 : -1; const ey = 70 + (i % 3) * 2;
      const path = () => { g.beginPath(); g.moveTo(x * 0.65, 6); g.bezierCurveTo(x + dir * 10, 26, x - dir * 10, 50, x + dir * 4, ey); };
      g.strokeStyle = '#0b344d'; g.lineWidth = 7.2; path(); g.stroke();
      g.strokeStyle = lin(g, 0, 6, 0, 75, [[0, '#a6fff8'], [0.5, '#3cc7d4'], [1, '#5865db']]); g.lineWidth = 3.8; path(); g.stroke();
      g.fillStyle = '#d9fffc'; g.beginPath(); g.arc(x + dir * 4, ey, 3.2, 0, 7); g.fill();
    });
    g.fillStyle = '#6be8e3'; g.beginPath(); g.moveTo(-26, 2); g.quadraticCurveTo(-14, 16, 0, 8); g.quadraticCurveTo(14, 16, 26, 2); g.lineTo(18, -6); g.lineTo(-18, -6); g.closePath(); g.fill(); g.strokeStyle = '#0b344d'; g.lineWidth = 2.2; g.stroke();
    g.fillStyle = lin(g, 0, -32, 0, 8, [[0, '#174f68'], [1, '#091d30']]); g.beginPath(); g.ellipse(0, -12, 22, 20, 0, 0, 7); g.fill(); g.strokeStyle = '#071626'; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = rad(g, 0, -42, 2, 24, [[0, 'rgba(255,235,245,.85)'], [0.6, 'rgba(130,255,245,.4)'], [1, 'rgba(50,200,210,0)']]); g.beginPath(); g.ellipse(0, -42, 22, 15, 0, 0, 7); g.fill();
    const bell = () => { g.beginPath(); g.moveTo(-64, -18); g.bezierCurveTo(-62, -54, -34, -72, 0, -72); g.bezierCurveTo(34, -72, 62, -54, 64, -18); g.quadraticCurveTo(48, -10, 32, -18); g.quadraticCurveTo(16, -10, 0, -18); g.quadraticCurveTo(-16, -10, -32, -18); g.quadraticCurveTo(-48, -10, -64, -18); g.closePath(); };
    g.save(); g.globalAlpha = 0.7;
    g.fillStyle = rad(g, -12, -52, 4, 76, [[0, '#ebfffd'], [0.42, '#62ebe0'], [0.82, '#1ba6b3'], [1, '#0e5b75']]); bell(); g.fill();
    g.strokeStyle = 'rgba(225,255,252,.55)'; g.lineWidth = 1.8; [-32, 0, 32].forEach((rx) => { g.beginPath(); g.moveTo(0, -71); g.quadraticCurveTo(rx * 0.6, -46, rx, -18); g.stroke(); });
    g.restore();
    g.strokeStyle = '#0c5266'; g.lineWidth = 2.5; bell(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); g.ellipse(-26, -52, 15, 6, -0.5, 0, 7); g.fill(); g.beginPath(); g.arc(-41, -38, 3.2, 0, 7); g.fill();
    eyes(g, 0, -6, 10.5, 6.2, '#dffefb', '#082638');
    g.strokeStyle = '#7ef7ee'; g.lineWidth = 2; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 5, -13); g.quadraticCurveTo(s * 12, -15, s * 18, -11); g.stroke(); });
    g.fillStyle = lin(g, 0, -88, 0, -70, [[0, '#fff7d6'], [1, '#c99b4e']]);
    g.beginPath(); g.moveTo(-17, -71); g.lineTo(-20, -83); g.lineTo(-9, -77); g.lineTo(0, -88); g.lineTo(9, -77); g.lineTo(20, -83); g.lineTo(17, -71); g.closePath(); g.fill();
    g.strokeStyle = '#4f3816'; g.lineWidth = 2; g.stroke();
    [[-20, -85, 3.6], [0, -90, 4.8], [20, -85, 3.6]].forEach(([px, py, pr]) => { g.fillStyle = rad(g, px - 1, py - 1, 0.4, pr, [[0, '#ffffff'], [0.65, '#ffe3f3'], [1, '#9fb2d4']]); g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.strokeStyle = '#475270'; g.lineWidth = 1.6; g.stroke(); });
    g.restore();
  },
  wyrm(g) {
    // 똬리를 튼 날개 없는 진홍 비늘 용 우두머리
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, 0, 0, 12, 78, [[0, 'rgba(255,115,40,.32)'], [1, 'rgba(200,35,20,0)']]); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill();
    g.fillStyle = lin(g, 70, -16, 70, 8, [[0, '#fff0a6'], [0.5, '#ff8e2b'], [1, '#cf2923']]);
    g.beginPath(); g.moveTo(68, 8); g.bezierCurveTo(79, 2, 79, -10, 71, -16); g.bezierCurveTo(64, -8, 63, 0, 68, 8); g.closePath(); g.fill(); g.strokeStyle = '#3d0910'; g.lineWidth = 2.2; g.stroke();
    [[-39, -39, -0.9], [-45, -26, -1.5], [-40, -13, -2.0]].forEach(([sx, sy, sa]) => { g.save(); g.translate(sx, sy); g.rotate(sa); g.fillStyle = '#ffb649'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.lineTo(0, -11); g.closePath(); g.fill(); g.strokeStyle = '#3d0910'; g.lineWidth = 2.2; g.stroke(); g.restore(); });
    g.fillStyle = lin(g, 0, 18, 0, 44, [[0, '#c42d25'], [1, '#5c1018']]);
    g.beginPath(); g.moveTo(-44, 38); g.bezierCurveTo(-28, 18, 28, 18, 48, 36); g.bezierCurveTo(28, 33, -24, 33, -44, 38); g.closePath(); g.fill();
    g.strokeStyle = '#3d0910'; g.lineWidth = 2.6; g.stroke();
    g.fillStyle = lin(g, -24, -54, 24, 72, [[0, '#ffa23a'], [0.38, '#e84825'], [0.78, '#b81e24'], [1, '#6e101b']]);
    g.beginPath(); g.moveTo(-6, -54); g.bezierCurveTo(-52, -48, -56, -10, -14, 0); g.bezierCurveTo(24, 6, 26, 18, -8, 24); g.bezierCurveTo(-48, 32, -68, 42, -56, 60); g.bezierCurveTo(-36, 74, 34, 74, 54, 58);
    g.bezierCurveTo(68, 46, 76, 22, 72, 0); g.bezierCurveTo(64, 18, 56, 36, 40, 44); g.bezierCurveTo(18, 52, -16, 52, -32, 46); g.bezierCurveTo(-6, 44, 46, 32, 44, 4); g.bezierCurveTo(42, -16, -22, -14, -20, -26); g.bezierCurveTo(-18, -36, 4, -40, 18, -46); g.closePath(); g.fill();
    g.strokeStyle = '#3d0910'; g.lineWidth = 2.8; g.stroke();
    g.beginPath(); g.moveTo(-32, 46); g.quadraticCurveTo(-40, 48, -46, 53); g.stroke();
    g.strokeStyle = 'rgba(255,215,120,.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-44, 58); g.quadraticCurveTo(0, 68, 44, 56); g.stroke();
    [[-33, -28, 0.3], [-24, -13, 0.8], [4, -6, 0.4], [26, 3, 1.1], [22, 18, 2.2], [-2, 30, 2.4], [-42, 49, 0.9], [-20, 58, 1.5], [4, 60, 1.6], [28, 56, 1.8], [52, 42, 2.4]].forEach(([x, y, a]) => {
      g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = 'rgba(75,10,16,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 5.5, -0.9, 0.9); g.stroke();
      g.strokeStyle = 'rgba(255,210,125,.45)'; g.lineWidth = 1.4; g.beginPath(); g.arc(-1, 0, 4.5, -0.8, 0.8); g.stroke(); g.restore();
    });
    g.fillStyle = 'rgba(255,245,210,.45)'; g.beginPath(); g.ellipse(-28, -36, 9, 3.2, -0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(22, -6, 10, 3.2, 0.35, 0, 7); g.fill(); g.beginPath(); g.ellipse(-6, 54, 11, 3, 0, 0, 7); g.fill();
    g.save(); g.translate(4, -56);
    [-1, 1].forEach((s) => {
      g.fillStyle = lin(g, 0, -36, 0, -10, [[0, '#fff4c2'], [0.55, '#eb9f3d'], [1, '#8f3918']]);
      g.beginPath(); g.moveTo(s * 11, -14); g.quadraticCurveTo(s * 24, -26, s * 28, -36); g.quadraticCurveTo(s * 28, -20, s * 19, -8); g.closePath(); g.fill();
      g.strokeStyle = '#3d0910'; g.lineWidth = 2.4; g.stroke();
      g.fillStyle = '#ff9838'; g.beginPath(); g.moveTo(s * 21, -2); g.lineTo(s * 31, -6); g.lineTo(s * 22, 6); g.closePath(); g.fill(); g.stroke();
    });
    g.fillStyle = lin(g, 0, -18, 0, 22, [[0, '#ffad42'], [0.5, '#e84525'], [1, '#9e1922']]);
    g.beginPath(); g.moveTo(-18, -14); g.quadraticCurveTo(0, -22, 18, -14); g.quadraticCurveTo(25, 2, 18, 18); g.quadraticCurveTo(0, 24, -18, 18); g.quadraticCurveTo(-25, 2, -18, -14); g.closePath(); g.fill();
    g.strokeStyle = '#3d0910'; g.lineWidth = 2.6; g.stroke();
    g.fillStyle = 'rgba(255,248,220,.45)'; g.beginPath(); g.ellipse(-7, -13, 7, 2.8, -0.3, 0, 7); g.fill();
    eyes(g, 0, -2, 10.5, 6.4, '#fff5b8', '#38090d');
    g.strokeStyle = '#3d0910'; g.lineWidth = 3; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 18, -10); g.lineTo(s * 4, -6); g.stroke(); });
    g.fillStyle = '#520c14'; [-4, 4].forEach((x) => { g.beginPath(); g.arc(x, 8, 1.8, 0, 7); g.fill(); });
    g.strokeStyle = '#3d0910'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-13, 14); g.quadraticCurveTo(0, 18, 13, 14); g.stroke();
    g.fillStyle = '#fff8e6'; [-9, 9].forEach((x) => { g.beginPath(); g.moveTo(x - 2.4, 15); g.lineTo(x + 2.4, 15); g.lineTo(x, 20); g.closePath(); g.fill(); });
    [-1, 1].forEach((s) => {
      g.fillStyle = rad(g, s * 22, 12, 1, 14, [[0, 'rgba(255,190,60,.65)'], [1, 'rgba(255,90,20,0)']]); g.beginPath(); g.arc(s * 22, 12, 14, 0, 7); g.fill();
      g.fillStyle = lin(g, 0, 2, 0, 18, [[0, '#fff9c4'], [0.5, '#ff9a2e'], [1, '#e03a1e']]);
      g.beginPath(); g.moveTo(s * 14, 14); g.bezierCurveTo(s * 24, 14, s * 28, 6, s * 24, 0); g.bezierCurveTo(s * 21, 7, s * 18, 10, s * 13, 11); g.closePath(); g.fill();
      [[28, -4, 2.4], [33, 5, 1.8], [26, 15, 1.6]].forEach(([ex, ey, er]) => { g.fillStyle = '#ffe97d'; g.beginPath(); g.arc(s * ex, ey, er, 0, 7); g.fill(); });
    });
    g.restore();
    g.restore();
  },
};
const EVENT_ART = {
  shrine(g) {
    // 이끼 낀 2단 돌 받침대와 빛나는 보라 수정
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, 0, 64, 4, 68, [[0, 'rgba(10,8,24,.45)'], [1, 'rgba(10,8,24,0)']]);
    g.beginPath(); g.ellipse(0, 64, 66, 11, 0, 0, 7); g.fill();
    g.fillStyle = rad(g, 0, -30, 6, 56, [[0, 'rgba(220,155,255,.52)'], [0.55, 'rgba(145,75,235,.2)'], [1, 'rgba(80,30,160,0)']]);
    g.beginPath(); g.arc(0, -30, 56, 0, 7); g.fill();
    // 1단 사각 돌
    g.fillStyle = lin(g, 0, 34, 0, 64, [[0, '#b5bdd0'], [0.45, '#7e869b'], [1, '#4c5266']]);
    rr(g, -58, 34, 116, 30, 8); g.fill();
    g.fillStyle = 'rgba(255,255,255,.24)'; rr(g, -55, 36, 110, 6, 3); g.fill();
    g.fillStyle = 'rgba(18,20,34,.26)'; rr(g, -56, 55, 112, 8, 4); g.fill();
    g.strokeStyle = '#2a2f40'; g.lineWidth = 2.6; rr(g, -58, 34, 116, 30, 8); g.stroke();
    g.strokeStyle = 'rgba(35,40,56,.55)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-12, 35); g.lineTo(-15, 48); g.lineTo(-9, 63); g.moveTo(28, 44); g.lineTo(20, 54); g.stroke();
    // 2단 사각 돌
    g.fillStyle = lin(g, 0, 4, 0, 36, [[0, '#cac9df'], [0.42, '#8b90a6'], [1, '#555b70']]);
    rr(g, -42, 4, 84, 32, 8); g.fill();
    g.fillStyle = rad(g, 0, 6, 2, 38, [[0, 'rgba(215,155,255,.34)'], [1, 'rgba(160,90,230,0)']]);
    rr(g, -42, 4, 84, 18, 8); g.fill();
    g.fillStyle = 'rgba(18,20,34,.22)'; rr(g, -40, 27, 80, 8, 4); g.fill();
    g.strokeStyle = '#2a2f40'; g.lineWidth = 2.6; rr(g, -42, 4, 84, 32, 8); g.stroke();
    g.strokeStyle = 'rgba(35,40,56,.55)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(15, 12); g.lineTo(9, 22); g.lineTo(14, 31); g.stroke();
    g.fillStyle = lin(g, 0, -2, 0, 8, [[0, '#d6d2ea'], [1, '#6c7188']]);
    rr(g, -26, -2, 52, 9, 4.5); g.fill(); g.strokeStyle = '#2a2f40'; g.lineWidth = 2.3; g.stroke();
    // 돌 모서리 이끼
    const moss = (fn, y0, y1) => {
      g.fillStyle = lin(g, 0, y0, 0, y1, [[0, '#a6ee74'], [0.55, '#4ea644'], [1, '#25612b']]);
      fn(); g.fill(); g.strokeStyle = '#163b1c'; g.lineWidth = 2.3; g.stroke();
    };
    moss(() => {
      g.beginPath(); g.moveTo(-43, 10); g.quadraticCurveTo(-43, 2, -32, 3); g.quadraticCurveTo(-20, 2, -13, 7);
      g.quadraticCurveTo(-15, 16, -22, 14); g.quadraticCurveTo(-27, 22, -34, 17); g.quadraticCurveTo(-41, 21, -43, 10); g.closePath();
    }, 2, 22);
    moss(() => {
      g.beginPath(); g.moveTo(16, 34); g.quadraticCurveTo(32, 30, 50, 34); g.quadraticCurveTo(56, 40, 51, 47);
      g.quadraticCurveTo(43, 49, 39, 43); g.quadraticCurveTo(31, 51, 24, 44); g.quadraticCurveTo(16, 45, 16, 34); g.closePath();
    }, 30, 50);
    moss(() => {
      g.beginPath(); g.moveTo(-59, 57); g.quadraticCurveTo(-52, 48, -38, 52); g.quadraticCurveTo(-29, 56, -32, 64);
      g.lineTo(-55, 64); g.quadraticCurveTo(-60, 63, -59, 57); g.closePath();
    }, 48, 64);
    g.fillStyle = 'rgba(255,255,255,.38)';
    g.beginPath(); g.ellipse(-33, 8, 5, 2.2, -0.2, 0, 7); g.fill();
    g.beginPath(); g.ellipse(34, 37, 6, 2.2, 0.15, 0, 7); g.fill();
    // 보라색 둥근 수정
    g.fillStyle = rad(g, 0, -30, 4, 34, [[0, 'rgba(250,215,255,.7)'], [0.6, 'rgba(180,95,255,.25)'], [1, 'rgba(120,40,210,0)']]);
    g.beginPath(); g.arc(0, -30, 34, 0, 7); g.fill();
    g.fillStyle = rad(g, -7, -40, 2, 36, [[0, '#fff2ff'], [0.28, '#e3a6ff'], [0.66, '#9c4be0'], [1, '#4b1982']]);
    g.beginPath(); g.ellipse(0, -30, 22, 25, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,235,255,.22)';
    g.beginPath(); g.moveTo(-14, -44); g.quadraticCurveTo(0, -52, 11, -43); g.quadraticCurveTo(2, -30, -16, -26); g.closePath(); g.fill();
    g.fillStyle = 'rgba(45,10,90,.24)';
    g.beginPath(); g.moveTo(16, -38); g.quadraticCurveTo(22, -20, 6, -7); g.quadraticCurveTo(-8, -6, -15, -14); g.quadraticCurveTo(4, -14, 16, -38); g.closePath(); g.fill();
    g.fillStyle = rad(g, 0, -26, 1, 14, [[0, 'rgba(255,245,255,.72)'], [1, 'rgba(210,130,255,0)']]);
    g.beginPath(); g.arc(0, -26, 14, 0, 7); g.fill();
    g.strokeStyle = '#2d0d57'; g.lineWidth = 2.6;
    g.beginPath(); g.ellipse(0, -30, 22, 25, 0, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.beginPath(); g.ellipse(-9, -42, 7.2, 3.4, -0.58, 0, 7); g.fill();
    g.beginPath(); g.arc(-15, -33, 2.2, 0, 7); g.fill();
    // 작은 빛 알갱이
    [[-44, -44, 3.4], [43, -46, 3.1], [-36, -14, 2.6], [37, -15, 2.9], [-20, -66, 2.5], [21, -64, 2.7], [0, -72, 2.2]].forEach(([mx, my, mr]) => {
      g.fillStyle = rad(g, mx, my, 0.3, mr * 2.6, [[0, '#ffffff'], [0.45, '#e8baff'], [1, 'rgba(175,95,255,0)']]);
      g.beginPath(); g.arc(mx, my, mr * 2.6, 0, 7); g.fill();
      g.fillStyle = '#fff7ff'; g.beginPath(); g.arc(mx, my, mr * 0.85, 0, 7); g.fill();
    });
    g.restore();
  },
  oilSeller(g) {
    // 기름 항아리 셋을 실은 작은 나무 손수레와 매달린 등불
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, -10, 64, 4, 72, [[0, 'rgba(10,8,24,.45)'], [1, 'rgba(10,8,24,0)']]);
    g.beginPath(); g.ellipse(-10, 64, 70, 10, 0, 0, 7); g.fill();
    g.fillStyle = rad(g, 56, -3, 2, 28, [[0, 'rgba(255,215,120,.68)'], [0.5, 'rgba(255,145,45,.28)'], [1, 'rgba(255,100,20,0)']]);
    g.beginPath(); g.arc(56, -3, 28, 0, 7); g.fill();
    // 뒤쪽 보조 바퀴와 받침 다리
    g.strokeStyle = '#241409'; g.lineWidth = 7.5; g.beginPath(); g.arc(-8, 41, 17, 0, 7); g.stroke();
    g.strokeStyle = '#634326'; g.lineWidth = 3.5; g.beginPath(); g.arc(-8, 41, 17, 0, 7); g.stroke();
    g.fillStyle = lin(g, 16, 32, 24, 60, [[0, '#9c6332'], [1, '#593416']]);
    g.beginPath(); g.moveTo(15, 32); g.lineTo(23, 32); g.lineTo(27, 59); g.lineTo(19, 59); g.closePath(); g.fill();
    g.strokeStyle = '#2e1809'; g.lineWidth = 2.4; g.stroke();
    // 수레 손잡이
    g.strokeStyle = '#2e1809'; g.lineWidth = 9.5;
    g.beginPath(); g.moveTo(22, 20); g.quadraticCurveTo(42, -2, 58, -26); g.stroke();
    g.strokeStyle = lin(g, 22, 20, 58, -26, [[0, '#9e6533'], [1, '#d49a5e']]); g.lineWidth = 5;
    g.beginPath(); g.moveTo(22, 20); g.quadraticCurveTo(42, -2, 58, -26); g.stroke();
    g.fillStyle = '#dfb074'; g.beginPath(); g.arc(59, -27, 4.2, 0, 7); g.fill();
    g.strokeStyle = '#2e1809'; g.lineWidth = 2.2; g.stroke();
    // 손잡이에 매달린 작은 등불
    g.strokeStyle = '#4a3520'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(56, -24); g.lineTo(56, -16); g.stroke();
    g.fillStyle = lin(g, 48, -13, 64, 6, [[0, '#fff6c4'], [0.48, '#ffa238'], [1, '#d94e14']]);
    rr(g, 48, -13, 16, 19, 4); g.fill(); g.strokeStyle = '#29190a'; g.lineWidth = 2.2; g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(56, -9); g.quadraticCurveTo(60, -3, 56, 2); g.quadraticCurveTo(52, -3, 56, -9); g.fill();
    g.strokeStyle = 'rgba(45,25,10,.55)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(56, -13); g.lineTo(56, 6); g.stroke();
    g.fillStyle = '#6b4c2a';
    g.beginPath(); g.moveTo(45, -12); g.quadraticCurveTo(56, -20, 67, -12); g.closePath(); g.fill();
    g.strokeStyle = '#29190a'; g.lineWidth = 2.2; g.stroke();
    rr(g, 46, 5, 20, 4.8, 2.4); g.fill(); g.stroke();
    // 수레 뒤쪽 나무 난간
    g.fillStyle = '#754720'; rr(g, -68, 2, 96, 12, 4); g.fill();
    g.strokeStyle = '#2e1809'; g.lineWidth = 2.3; g.stroke();
    // 둥근 기름 항아리 셋(구리색·갈색)
    // 1) 가운데 뒤 큰 구리 항아리
    g.fillStyle = rad(g, -26, -20, 2, 34, [[0, '#ffe0b2'], [0.38, '#db7b3e'], [0.78, '#964219'], [1, '#59230b']]);
    g.beginPath(); g.ellipse(-19, -10, 21, 23, 0, 0, 7); g.fill();
    g.strokeStyle = '#2e1306'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = lin(g, -30, -37, -8, -30, [[0, '#f09c5e'], [1, '#8f3e17']]);
    rr(g, -30, -37, 22, 7, 3.5); g.fill(); g.stroke();
    g.fillStyle = lin(g, 0, -43, 0, -36, [[0, '#e3bc86'], [1, '#9c713e']]);
    rr(g, -26, -43, 14, 7, 3); g.fill(); g.strokeStyle = '#38220d'; g.lineWidth = 2.1; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-27, -20, 6.5, 3, -0.55, 0, 7); g.fill();
    // 2) 왼쪽 앞 갈색 도자기 항아리
    g.fillStyle = rad(g, -52, -7, 2, 28, [[0, '#d9ad82'], [0.45, '#8f5630'], [0.85, '#542e16'], [1, '#361b0b']]);
    g.beginPath(); g.ellipse(-46, 0, 18, 18, 0, 0, 7); g.fill();
    g.strokeStyle = '#241106'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = lin(g, 0, -21, 0, -14, [[0, '#b57448'], [1, '#66381b']]);
    rr(g, -55, -20, 18, 6, 3); g.fill(); g.stroke();
    g.strokeStyle = '#dec089'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-53, -14); g.lineTo(-39, -14); g.stroke();
    g.fillStyle = lin(g, 0, -25, 0, -19, [[0, '#e3bc86'], [1, '#9c713e']]);
    rr(g, -52, -25, 12, 6, 2.5); g.fill(); g.strokeStyle = '#38220d'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-53, -7, 5.4, 2.5, -0.5, 0, 7); g.fill();
    // 3) 오른쪽 앞 적갈색·구리 항아리
    [-1, 1].forEach((s) => {
      g.strokeStyle = '#2b1105'; g.lineWidth = 5; g.beginPath(); g.arc(7 + s * 14, -7, 4.5, 0, 7); g.stroke();
      g.strokeStyle = '#b85e25'; g.lineWidth = 2.2; g.beginPath(); g.arc(7 + s * 14, -7, 4.5, 0, 7); g.stroke();
    });
    g.fillStyle = rad(g, 1, -6, 2, 27, [[0, '#ffe6b8'], [0.42, '#c96b2c'], [0.82, '#783612'], [1, '#471d08']]);
    g.beginPath(); g.ellipse(7, 1, 17, 17.5, 0, 0, 7); g.fill();
    g.fillStyle = rad(g, 20, -2, 1, 16, [[0, 'rgba(255,200,110,.45)'], [1, 'rgba(255,150,50,0)']]);
    g.beginPath(); g.ellipse(7, 1, 17, 17.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#2b1105'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(7, 1, 17, 17.5, 0, 0, 7); g.stroke();
    g.fillStyle = lin(g, 0, -19, 0, -13, [[0, '#e38746'], [1, '#823914']]);
    rr(g, -2, -19, 18, 6, 3); g.fill(); g.stroke();
    g.fillStyle = lin(g, 0, -24, 0, -18, [[0, '#e3bc86'], [1, '#9c713e']]);
    rr(g, 1, -24, 12, 6, 2.5); g.fill(); g.strokeStyle = '#38220d'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(1, -6, 5.2, 2.4, -0.5, 0, 7); g.fill();
    // 수레 몸통 나무판
    g.fillStyle = lin(g, 0, 11, 0, 36, [[0, '#cc9054'], [0.55, '#965e2e'], [1, '#5e3718']]);
    rr(g, -70, 11, 100, 25, 6); g.fill();
    g.strokeStyle = 'rgba(45,24,8,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-68, 24); g.lineTo(28, 24); g.stroke();
    g.strokeStyle = '#2e1809'; g.lineWidth = 2.6; rr(g, -70, 11, 100, 25, 6); g.stroke();
    g.fillStyle = lin(g, 0, 7, 0, 14, [[0, '#e3b882'], [1, '#a66d38']]);
    rr(g, -73, 7, 106, 7, 3.5); g.fill(); g.strokeStyle = '#2e1809'; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = '#6f768a';
    [[-67, 14], [20, 14]].forEach(([bx, by]) => { rr(g, bx, by, 7, 19, 2); g.fill(); g.strokeStyle = '#282b36'; g.lineWidth = 2; g.stroke(); });
    // 앞쪽 나무 수레바퀴
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI;
      g.strokeStyle = '#2e1809'; g.lineWidth = 6.2;
      g.beginPath(); g.moveTo(-24 - Math.cos(a) * 18, 44 - Math.sin(a) * 18); g.lineTo(-24 + Math.cos(a) * 18, 44 + Math.sin(a) * 18); g.stroke();
      g.strokeStyle = '#b87d44'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-24 - Math.cos(a) * 18, 44 - Math.sin(a) * 18); g.lineTo(-24 + Math.cos(a) * 18, 44 + Math.sin(a) * 18); g.stroke();
    }
    g.strokeStyle = '#241c24'; g.lineWidth = 9.5; g.beginPath(); g.arc(-24, 44, 19, 0, 7); g.stroke();
    g.strokeStyle = '#737a8e'; g.lineWidth = 5.4; g.beginPath(); g.arc(-24, 44, 20, 0, 7); g.stroke();
    g.strokeStyle = '#c4874b'; g.lineWidth = 3.6; g.beginPath(); g.arc(-24, 44, 17, 0, 7); g.stroke();
    g.fillStyle = rad(g, -26, 42, 1, 7, [[0, '#e8bc82'], [1, '#7d4c22']]);
    g.beginPath(); g.arc(-24, 44, 6.5, 0, 7); g.fill(); g.strokeStyle = '#2e1809'; g.lineWidth = 2.3; g.stroke();
    g.restore();
  },
  fallen(g) {
    // 덮개 열린 낡은 배낭과 별빛 반짝임, 둘둘 감긴 밧줄
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, 2, 55, 6, 76, [[0, 'rgba(10,8,24,.45)'], [1, 'rgba(10,8,24,0)']]);
    g.beginPath(); g.ellipse(2, 55, 74, 12, 0, 0, 7); g.fill();
    // 옆에 둘둘 감긴 밧줄
    g.strokeStyle = '#362310'; g.lineWidth = 8.8;
    g.beginPath(); g.moveTo(54, 46); g.quadraticCurveTo(64, 51, 72, 48); g.stroke();
    g.strokeStyle = '#cfa463'; g.lineWidth = 4.6;
    g.beginPath(); g.moveTo(54, 46); g.quadraticCurveTo(64, 51, 72, 48); g.stroke();
    [[46, 43, 25, 10.5], [46, 35.5, 22, 9.2], [46, 28.5, 18.5, 7.8]].forEach(([cx, cy, rx, ry], idx) => {
      if (idx === 2) { g.fillStyle = 'rgba(28,16,8,.6)'; g.beginPath(); g.ellipse(cx, cy + 1, rx - 5, ry - 3, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#362310'; g.lineWidth = 8.8; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
      g.strokeStyle = lin(g, cx, cy - ry, cx, cy + ry, [[0, '#f2d9a2'], [0.55, '#c79b58'], [1, '#8c642e']]);
      g.lineWidth = 4.8; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(54,35,16,.45)'; g.lineWidth = 1.8;
      for (let k = -2; k <= 2; k += 1) {
        const x0 = cx + k * (rx * 0.32);
        g.beginPath(); g.moveTo(x0 - 2, cy + ry - 2.2); g.lineTo(x0 + 2, cy + ry + 1.8); g.stroke();
      }
    });
    // 젖혀 열린 배낭 덮개(뒤쪽)
    g.fillStyle = lin(g, -20, -52, -20, -10, [[0, '#c98e5b'], [0.5, '#8c5730'], [1, '#543118']]);
    g.beginPath(); g.moveTo(-48, -10); g.bezierCurveTo(-56, -26, -54, -46, -26, -51);
    g.bezierCurveTo(0, -54, 16, -38, 14, -10); g.closePath(); g.fill();
    g.strokeStyle = '#291509'; g.lineWidth = 2.6; g.stroke();
    g.fillStyle = '#5e361b';
    g.beginPath(); g.moveTo(-43, -10); g.bezierCurveTo(-46, -32, 6, -34, 10, -10); g.closePath(); g.fill();
    g.fillStyle = rad(g, -12, -12, 2, 28, [[0, 'rgba(255,230,120,.48)'], [1, 'rgba(255,180,55,0)']]);
    g.beginPath(); g.moveTo(-43, -10); g.bezierCurveTo(-46, -32, 6, -34, 10, -10); g.closePath(); g.fill();
    // 덮개에 달린 짧은 끈 고리
    g.fillStyle = '#4f2a12'; rr(g, -21, -46, 7, 14, 3); g.fill();
    g.strokeStyle = '#241105'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#ffd97d'; g.lineWidth = 2.2; rr(g, -22.5, -36, 10, 6, 2); g.stroke();
    // 옆 주머니
    g.fillStyle = lin(g, -55, 10, -55, 46, [[0, '#a36b41'], [1, '#59341b']]);
    rr(g, -65, 11, 22, 35, 9); g.fill(); g.strokeStyle = '#291509'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#ffd97d'; g.beginPath(); g.arc(-57, 25, 2.4, 0, 7); g.fill();
    // 배낭 몸통(갈색 천)
    g.fillStyle = lin(g, -16, -12, -16, 55, [[0, '#ba7f4e'], [0.52, '#82502c'], [1, '#4c2b16']]);
    g.beginPath(); g.moveTo(-48, -10); g.bezierCurveTo(-58, 12, -58, 44, -42, 52);
    g.quadraticCurveTo(-14, 58, 16, 51); g.bezierCurveTo(30, 44, 28, 10, 16, -10); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.16)';
    g.beginPath(); g.ellipse(-36, 8, 7, 15, 0.18, 0, 7); g.fill();
    g.strokeStyle = '#291509'; g.lineWidth = 2.7;
    g.beginPath(); g.moveTo(-48, -10); g.bezierCurveTo(-58, 12, -58, 44, -42, 52);
    g.quadraticCurveTo(-14, 58, 16, 51); g.bezierCurveTo(30, 44, 28, 10, 16, -10); g.closePath(); g.stroke();
    // 낡은 기움 천 조각
    g.save(); g.translate(-32, 30); g.rotate(-0.14);
    g.fillStyle = '#9e6c45'; rr(g, -9, -8, 18, 16, 3.5); g.fill();
    g.strokeStyle = '#381e0e'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#e6c594'; g.lineWidth = 1.6;
    [[-6, -9, -6, -5], [6, -9, 6, -5], [-6, 5, -6, 9], [6, 5, 6, 9]].forEach(([x0, y0, x1, y1]) => {
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    });
    g.restore();
    // 배낭 열린 입구와 조임 끈
    g.fillStyle = '#211007'; g.beginPath(); g.ellipse(-16, -8, 28, 9.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#3b2010'; g.lineWidth = 2.4; g.stroke();
    g.strokeStyle = '#cfa463'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(12, -7); g.quadraticCurveTo(21, -1, 18, 10); g.stroke();
    // 덮개 사이로 새어 나오는 노란 별 모양 반짝임
    g.fillStyle = rad(g, -12, -12, 2, 34, [[0, 'rgba(255,250,185,.88)'], [0.45, 'rgba(255,205,65,.38)'], [1, 'rgba(255,155,25,0)']]);
    g.beginPath(); g.arc(-12, -12, 34, 0, 7); g.fill();
    const star = (sx, sy, rx, ry, lw) => {
      g.fillStyle = rad(g, sx, sy, 1, Math.max(rx, ry), [[0, '#ffffff'], [0.55, '#fff08a'], [1, '#f5a623']]);
      g.beginPath(); g.moveTo(sx, sy - ry);
      g.quadraticCurveTo(sx + rx * 0.22, sy - ry * 0.22, sx + rx, sy);
      g.quadraticCurveTo(sx + rx * 0.22, sy + ry * 0.22, sx, sy + ry);
      g.quadraticCurveTo(sx - rx * 0.22, sy + ry * 0.22, sx - rx, sy);
      g.quadraticCurveTo(sx - rx * 0.22, sy - ry * 0.22, sx, sy - ry);
      g.closePath(); g.fill();
      g.strokeStyle = '#9e5a08'; g.lineWidth = lw; g.stroke();
    };
    star(-12, -12, 16, 19, 2);
    star(6, -22, 7.5, 9, 1.6);
    star(-30, -19, 5.5, 6.5, 1.5);
    // 앞쪽 가죽 끈과 버클
    [-28, 0].forEach((sx, i) => {
      g.fillStyle = lin(g, sx, 0, sx, 52, [[0, '#693b1c'], [1, '#3b1e0b']]);
      rr(g, sx - 4, 1, 8, 49 + i * 2, 3.5); g.fill();
      g.strokeStyle = '#211005'; g.lineWidth = 2.1; g.stroke();
      g.fillStyle = lin(g, sx, 19, sx, 29, [[0, '#ffe494'], [1, '#b87d24']]);
      rr(g, sx - 6, 19, 12, 9, 2.5); g.fill();
      g.strokeStyle = '#422706'; g.lineWidth = 1.9; g.stroke();
      g.fillStyle = '#4a2610'; rr(g, sx - 2.5, 21.5, 5, 4, 1); g.fill();
    });
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.beginPath(); g.ellipse(-28, -45, 9, 2.8, -0.15, 0, 7); g.fill();
    g.restore();
  },
  mirrorPool(g) {
    // 돌 테두리 거울 웅덩이와 물에 비친 초승달·별·물결
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, 0, 2, 8, 76, [[0, 'rgba(90,225,235,.28)'], [0.6, 'rgba(45,115,210,.1)'], [1, 'rgba(20,50,120,0)']]);
    g.beginPath(); g.arc(0, 2, 76, 0, 7); g.fill();
    g.fillStyle = rad(g, 0, 16, 8, 78, [[0, 'rgba(8,8,24,.48)'], [1, 'rgba(8,8,24,0)']]);
    g.beginPath(); g.ellipse(0, 16, 78, 42, 0, 0, 7); g.fill();
    const stone = (sx, sy, rx, ry, rot) => {
      g.save(); g.translate(sx, sy); g.rotate(rot);
      g.fillStyle = lin(g, 0, -ry, 0, ry, [[0, '#c7d0e3'], [0.5, '#7e88a1'], [1, '#484f66']]);
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = '#222636'; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.36)'; g.beginPath(); g.ellipse(-rx * 0.25, -ry * 0.38, rx * 0.36, ry * 0.2, -0.2, 0, 7); g.fill();
      g.restore();
    };
    // 뒤쪽 돌 테두리
    [[-56, -3, 15, 11, -0.35], [-38, -17, 17, 11.5, -0.18], [-13, -24, 18, 11, -0.05], [14, -24, 17, 11, 0.08], [39, -17, 16.5, 11.5, 0.2], [56, -3, 15, 11, 0.35]].forEach((q) => stone(...q));
    // 안쪽 돌 턱
    g.fillStyle = lin(g, 0, -24, 0, 40, [[0, '#3b435e'], [1, '#1d2236']]);
    g.beginPath(); g.ellipse(0, 6, 56, 32, 0, 0, 7); g.fill();
    g.strokeStyle = '#222636'; g.lineWidth = 2.4; g.stroke();
    // 수면(짙은 남색~청록)
    g.save();
    g.beginPath(); g.ellipse(0, 9, 54, 29, 0, 0, 7); g.clip();
    g.fillStyle = lin(g, -32, -20, 32, 38, [[0, '#0b163b'], [0.42, '#13376e'], [0.78, '#1a7a8c'], [1, '#2bb8b3']]);
    g.fillRect(-60, -24, 120, 68);
    g.fillStyle = rad(g, 10, 14, 2, 44, [[0, 'rgba(95,242,232,.34)'], [1, 'rgba(15,65,120,0)']]);
    g.fillRect(-60, -24, 120, 68);
    // 물에 비친 작은 초승달
    g.fillStyle = rad(g, -18, 6, 1, 18, [[0, 'rgba(255,240,170,.42)'], [1, 'rgba(255,210,110,0)']]);
    g.beginPath(); g.arc(-18, 6, 18, 0, 7); g.fill();
    g.save(); g.translate(-18, 6); g.scale(1, 0.82); g.rotate(-0.42);
    g.fillStyle = lin(g, -11, -10, 8, 10, [[0, '#fffef2'], [0.55, '#ffe596'], [1, '#ebb04e']]);
    g.beginPath(); g.arc(0, 0, 11, 1.0393, -1.0393, false); g.arc(5, 0, 9.5, -1.5102, 1.5102, true); g.closePath(); g.fill();
    g.restore();
    // 물에 비친 별 몇 개
    [[21, 1, 4.6], [8, 20, 3.8]].forEach(([sx, sy, sr]) => {
      g.fillStyle = rad(g, sx, sy, 0.5, sr * 2.2, [[0, 'rgba(255,250,210,.55)'], [1, 'rgba(160,240,255,0)']]);
      g.beginPath(); g.arc(sx, sy, sr * 2.2, 0, 7); g.fill();
      g.fillStyle = '#fffbe6';
      g.beginPath(); g.moveTo(sx, sy - sr * 0.85);
      g.quadraticCurveTo(sx + sr * 0.2, sy - sr * 0.18, sx + sr, sy);
      g.quadraticCurveTo(sx + sr * 0.2, sy + sr * 0.18, sx, sy + sr * 0.85);
      g.quadraticCurveTo(sx - sr * 0.2, sy + sr * 0.18, sx - sr, sy);
      g.quadraticCurveTo(sx - sr * 0.2, sy - sr * 0.18, sx, sy - sr * 0.85);
      g.closePath(); g.fill();
    });
    [[33, 11, 2], [4, -7, 1.8], [-34, 15, 1.7]].forEach(([sx, sy, sr]) => {
      g.fillStyle = '#dffcff'; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
    });
    // 물결 동그라미 두 줄
    g.strokeStyle = 'rgba(190,252,255,.55)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(-2, 9, 24, 12.5, 0, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(150,238,248,.38)'; g.lineWidth = 1.8;
    g.beginPath(); g.ellipse(-2, 9, 41, 21, 0, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.24)';
    g.beginPath(); g.ellipse(-26, -5, 13, 3.8, -0.32, 0, 7); g.fill();
    g.restore();
    g.strokeStyle = '#10244a'; g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(0, 9, 54, 29, 0, 0, 7); g.stroke();
    // 앞쪽 돌 테두리
    [[-58, 14, 15.5, 11.5, 0.28], [-42, 29, 17, 12, 0.18], [-16, 38, 18.5, 12, 0.04], [15, 38, 18, 12, -0.05], [42, 29, 17, 12, -0.18], [58, 14, 15.5, 11.5, -0.28]].forEach((q) => stone(...q));
    g.restore();
  },
  mossBed(g) {
    // 두툼한 이끼 돌 침상과 작은 버섯 셋, 동그란 잠 거품
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = rad(g, 0, 4, 8, 72, [[0, 'rgba(170,245,145,.26)'], [0.6, 'rgba(90,185,115,.09)'], [1, 'rgba(40,100,60,0)']]);
    g.beginPath(); g.arc(0, 4, 72, 0, 7); g.fill();
    g.fillStyle = rad(g, 0, 55, 6, 78, [[0, 'rgba(10,8,24,.45)'], [1, 'rgba(10,8,24,0)']]);
    g.beginPath(); g.ellipse(0, 55, 76, 12, 0, 0, 7); g.fill();
    // 낮고 평평한 돌 침상 다리와 판
    [[-58, 41], [30, 41]].forEach(([lx, ly]) => {
      g.fillStyle = lin(g, 0, ly, 0, ly + 13, [[0, '#828a9e'], [1, '#484e61']]);
      rr(g, lx, ly, 28, 13, 5); g.fill(); g.strokeStyle = '#242836'; g.lineWidth = 2.5; g.stroke();
    });
    g.fillStyle = lin(g, 0, 19, 0, 45, [[0, '#b4bdd1'], [0.48, '#7c8499'], [1, '#4d5368']]);
    rr(g, -70, 19, 140, 26, 8); g.fill();
    g.fillStyle = 'rgba(18,20,34,.25)'; rr(g, -68, 37, 136, 7, 4); g.fill();
    g.strokeStyle = '#242836'; g.lineWidth = 2.6; rr(g, -70, 19, 140, 26, 8); g.stroke();
    g.strokeStyle = 'rgba(34,38,54,.55)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-16, 28); g.lineTo(-21, 37); g.lineTo(-15, 44); g.moveTo(24, 32); g.lineTo(33, 41); g.stroke();
    // 왼쪽 베개 모양 이끼 둔덕
    g.fillStyle = lin(g, -40, -14, -40, 18, [[0, '#c6fa87'], [0.5, '#63c750'], [1, '#2d7d36']]);
    g.beginPath(); g.moveTo(-66, 14); g.bezierCurveTo(-68, -10, -48, -16, -34, -13);
    g.bezierCurveTo(-20, -10, -12, 0, -14, 14); g.closePath(); g.fill();
    g.strokeStyle = '#153d1c'; g.lineWidth = 2.5; g.stroke();
    // 돌 침상을 덮은 두툼한 초록 이끼
    g.fillStyle = lin(g, 0, -6, 0, 30, [[0, '#baf57a'], [0.46, '#5bc24b'], [0.82, '#2e8237'], [1, '#1d5926']]);
    g.beginPath(); g.moveTo(-72, 16);
    g.bezierCurveTo(-72, 2, -56, -4, -36, -2);
    g.bezierCurveTo(-16, 0, 6, -5, 32, -4);
    g.bezierCurveTo(56, -3, 72, 3, 72, 16);
    g.quadraticCurveTo(72, 27, 58, 25);
    g.quadraticCurveTo(44, 31, 28, 24);
    g.quadraticCurveTo(8, 31, -12, 24);
    g.quadraticCurveTo(-30, 31, -48, 24);
    g.quadraticCurveTo(-64, 29, -72, 16);
    g.closePath(); g.fill();
    g.strokeStyle = '#153d1c'; g.lineWidth = 2.6; g.stroke();
    g.strokeStyle = 'rgba(21,61,28,.45)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-26, 8); g.quadraticCurveTo(-14, 13, -2, 8); g.moveTo(16, 11); g.quadraticCurveTo(28, 16, 38, 10); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.42)';
    g.beginPath(); g.ellipse(-42, -7, 9, 3, -0.15, 0, 7); g.fill();
    g.beginPath(); g.ellipse(34, 1, 11, 3.2, 0.08, 0, 7); g.fill();
    // 가장자리 작은 버섯 셋(크림·주황 갓)
    const shroom = (sx, sy, sc, rot, orange) => {
      g.save(); g.translate(sx, sy); g.rotate(rot); g.scale(sc, sc);
      g.fillStyle = lin(g, 0, 0, 0, 15, [[0, '#fff9eb'], [1, '#cfb78f']]);
      g.beginPath(); g.moveTo(-4.5, 0); g.quadraticCurveTo(-5.5, 9, -3.5, 14);
      g.quadraticCurveTo(0, 15.5, 3.5, 14); g.quadraticCurveTo(5.5, 9, 4.5, 0); g.closePath(); g.fill();
      g.strokeStyle = '#3d2612'; g.lineWidth = 2.2; g.stroke();
      g.fillStyle = orange
        ? rad(g, -4, -6, 1, 17, [[0, '#ffe294'], [0.48, '#f27929'], [1, '#a83610']])
        : rad(g, -4, -6, 1, 17, [[0, '#ffffff'], [0.55, '#f2ddb6'], [1, '#b8925c']]);
      g.beginPath(); g.moveTo(-13, 2); g.bezierCurveTo(-14, -11, 14, -11, 13, 2);
      g.quadraticCurveTo(0, 5.5, -13, 2); g.closePath(); g.fill();
      g.fillStyle = orange ? '#fff6dc' : 'rgba(255,255,255,.75)';
      g.beginPath(); g.arc(-5, -3.5, 2.2, 0, 7); g.fill();
      g.beginPath(); g.arc(4.8, -1.8, 1.7, 0, 7); g.fill();
      g.strokeStyle = '#3d200e'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(-13, 2); g.bezierCurveTo(-14, -11, 14, -11, 13, 2);
      g.quadraticCurveTo(0, 5.5, -13, 2); g.closePath(); g.stroke();
      g.restore();
    };
    shroom(-56, 12, 0.95, -0.18, true);
    shroom(45, 8, 1.08, -0.08, true);
    shroom(60, 15, 0.84, 0.22, false);
    // 동그란 잠 거품 셋
    [[-22, -26, 6.2], [-8, -45, 9.6], [9, -66, 13.5]].forEach(([bx, by, br]) => {
      g.fillStyle = rad(g, bx, by, br * 0.2, br * 1.6, [[0, 'rgba(210,252,255,.34)'], [1, 'rgba(150,220,255,0)']]);
      g.beginPath(); g.arc(bx, by, br * 1.6, 0, 7); g.fill();
      g.fillStyle = rad(g, bx - br * 0.32, by - br * 0.32, br * 0.08, br, [[0, 'rgba(255,255,255,.84)'], [0.5, 'rgba(195,245,255,.36)'], [0.85, 'rgba(165,235,215,.44)'], [1, 'rgba(130,205,245,.62)']]);
      g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
      g.strokeStyle = '#336b8c'; g.lineWidth = 2.1; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.92)';
      g.beginPath(); g.ellipse(bx - br * 0.35, by - br * 0.38, br * 0.32, br * 0.17, -0.6, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)';
      g.beginPath(); g.arc(bx + br * 0.34, by + br * 0.34, br * 0.11, 0, 7); g.fill();
    });
    g.restore();
  },
};
export function eventArt(id) {
  return memo(`ev|${id}`, () => { const { c, g } = mk(ENEMY_SIZE, ENEMY_SIZE, 2); g.translate(ENEMY_SIZE / 2, ENEMY_SIZE / 2 + 4); g.scale(ENEMY_SIZE / 190, ENEMY_SIZE / 190); (EVENT_ART[id] || EVENT_ART.shrine)(g); return c; });
}
export function enemyArt(id) {
  return memo(`en|${id}`, () => { const { c, g } = mk(ENEMY_SIZE, ENEMY_SIZE, 2); g.translate(ENEMY_SIZE / 2, ENEMY_SIZE / 2 + 4); g.scale(ENEMY_SIZE / 190, ENEMY_SIZE / 190); (ENEMY_ART[id] || ENEMY_ART.blob)(g); return c; });
}
export function enemyShadow(g, x, y, w) { g.fillStyle = rad(g, x, y, 1, w, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]); g.save(); g.translate(x, y); g.scale(1, 0.28); g.translate(-x, -y); g.beginPath(); g.arc(x, y, w, 0, 7); g.fill(); g.restore(); }

// ---------- 작은 그림 문양(의도·상태·길·유물) ----------
export function glyph(g, kind, x, y, r, col = '#fff') {
  g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = col; g.strokeStyle = col; g.lineWidth = Math.max(1.6, r * 0.2);
  switch (kind) {
    case 'atk': g.save(); g.rotate(-0.78); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.22, r * 0.5); g.lineTo(-r * 0.22, r * 0.5); g.closePath(); g.fill(); g.fillRect(-r * 0.55, r * 0.5, r * 1.1, r * 0.2); g.fillRect(-r * 0.1, r * 0.7, r * 0.2, r * 0.3); g.restore(); break;
    case 'block': g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.85, -r * 0.6); g.quadraticCurveTo(r * 0.9, r * 0.4, 0, r); g.quadraticCurveTo(-r * 0.9, r * 0.4, -r * 0.85, -r * 0.6); g.closePath(); g.fill(); break;
    case 'str': g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.8, 0); g.lineTo(r * 0.28, 0); g.lineTo(r * 0.28, r * 0.9); g.lineTo(-r * 0.28, r * 0.9); g.lineTo(-r * 0.28, 0); g.lineTo(-r * 0.8, 0); g.closePath(); g.fill(); break;
    case 'weak': g.beginPath(); g.moveTo(0, r); g.lineTo(r * 0.8, 0); g.lineTo(r * 0.28, 0); g.lineTo(r * 0.28, -r * 0.9); g.lineTo(-r * 0.28, -r * 0.9); g.lineTo(-r * 0.28, 0); g.lineTo(-r * 0.8, 0); g.closePath(); g.fill(); break;
    case 'vuln': g.beginPath(); g.arc(0, 0, r * 0.75, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-r, 0); g.lineTo(-r * 0.4, 0); g.moveTo(r, 0); g.lineTo(r * 0.4, 0); g.moveTo(0, -r); g.lineTo(0, -r * 0.4); g.moveTo(0, r); g.lineTo(0, r * 0.4); g.stroke(); break;
    case 'poison': g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 0.9, -r * 0.1, r * 0.8, r * 0.9, 0, r * 0.95); g.bezierCurveTo(-r * 0.8, r * 0.9, -r * 0.9, -r * 0.1, 0, -r); g.fill(); break;
    case 'thorns': g.beginPath(); g.arc(0, 0, r * 0.5, 0, 7); g.fill(); for (let i = 0; i < 8; i += 1) { const a = (i / 8) * 6.283; g.beginPath(); g.moveTo(Math.cos(a - 0.2) * r * 0.5, Math.sin(a - 0.2) * r * 0.5); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + 0.2) * r * 0.5, Math.sin(a + 0.2) * r * 0.5); g.fill(); } break;
    case 'heart': g.beginPath(); g.moveTo(0, r * 0.8); g.bezierCurveTo(-r * 1.3, -r * 0.2, -r * 0.6, -r * 1.1, 0, -r * 0.35); g.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.3, -r * 0.2, 0, r * 0.8); g.fill(); break;
    case 'coin': g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,70,0,.55)'; g.lineWidth = r * 0.16; g.beginPath(); g.arc(0, 0, r * 0.62, 0, 7); g.stroke(); break;
    case 'oil': g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 0.95, -r * 0.05, r * 0.8, r * 0.95, 0, r * 0.95); g.bezierCurveTo(-r * 0.8, r * 0.95, -r * 0.95, -r * 0.05, 0, -r); g.fill(); break;
    case 'fight': for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(-0.6); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.2, r * 0.45); g.lineTo(-r * 0.2, r * 0.45); g.closePath(); g.fill(); g.fillRect(-r * 0.5, r * 0.45, r, r * 0.16); g.restore(); } break;
    case 'elite': g.beginPath(); g.arc(0, r * 0.1, r * 0.7, Math.PI, 0); g.lineTo(r * 0.7, r * 0.8); g.lineTo(-r * 0.7, r * 0.8); g.closePath(); g.fill(); [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * r * 0.6, -r * 0.2); g.quadraticCurveTo(s * r * 1.1, -r * 0.5, s * r * 0.95, -r * 1.05); g.quadraticCurveTo(s * r * 0.7, -r * 0.6, s * r * 0.4, -r * 0.45); g.fill(); }); g.fillStyle = 'rgba(20,10,30,.85)'; g.fillRect(-r * 0.5, r * 0.05, r, r * 0.22); break;
    case 'rest': g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 0.9, -r * 0.2, r * 0.7, r * 0.6, 0, r * 0.6); g.bezierCurveTo(-r * 0.7, r * 0.6, -r * 0.8, -r * 0.1, -r * 0.2, -r * 0.5); g.bezierCurveTo(-r * 0.1, -r * 0.3, r * 0.05, -r * 0.4, 0, -r); g.fill(); g.strokeStyle = col; g.lineWidth = r * 0.22; g.beginPath(); g.moveTo(-r * 0.9, r * 0.9); g.lineTo(r * 0.9, r * 0.5); g.moveTo(r * 0.9, r * 0.9); g.lineTo(-r * 0.9, r * 0.5); g.stroke(); break;
    case 'treasure': rr(g, -r * 0.9, -r * 0.1, r * 1.8, r * 0.95, r * 0.15); g.fill(); g.beginPath(); g.moveTo(-r * 0.9, -r * 0.1); g.quadraticCurveTo(0, -r * 1.2, r * 0.9, -r * 0.1); g.closePath(); g.fill(); g.fillStyle = 'rgba(20,10,30,.8)'; g.fillRect(-r * 0.12, -r * 0.2, r * 0.24, r * 0.4); break;
    case 'event': g.font = `900 ${r * 1.6}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, r * 0.08); break;
    case 'shop': g.beginPath(); g.moveTo(-r * 0.35, -r * 0.7); g.lineTo(r * 0.35, -r * 0.7); g.quadraticCurveTo(r * 1.1, r * 0.1, r * 0.8, r * 0.7); g.quadraticCurveTo(0, r * 1.05, -r * 0.8, r * 0.7); g.quadraticCurveTo(-r * 1.1, r * 0.1, -r * 0.35, -r * 0.7); g.fill(); g.fillStyle = 'rgba(20,10,30,.7)'; g.beginPath(); g.arc(0, r * 0.2, r * 0.3, 0, 7); g.fill(); break;
    case 'boss': g.beginPath(); g.moveTo(-r * 0.55, r); g.lineTo(-r * 0.4, -r * 0.35); g.lineTo(-r * 0.6, -r * 0.35); g.lineTo(-r * 0.6, -r * 0.7); g.lineTo(-r * 0.3, -r * 0.7); g.lineTo(-r * 0.3, -r * 0.5); g.lineTo(-r * 0.1, -r * 0.5); g.lineTo(-r * 0.1, -r * 0.7); g.lineTo(r * 0.1, -r * 0.7); g.lineTo(r * 0.1, -r * 0.5); g.lineTo(r * 0.3, -r * 0.5); g.lineTo(r * 0.3, -r * 0.7); g.lineTo(r * 0.6, -r * 0.7); g.lineTo(r * 0.6, -r * 0.35); g.lineTo(r * 0.4, -r * 0.35); g.lineTo(r * 0.55, r); g.closePath(); g.fill(); g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(0, -r * 1.1); g.bezierCurveTo(r * 0.3, -r * 0.9, r * 0.25, -r * 0.6, 0, -r * 0.6); g.bezierCurveTo(-r * 0.25, -r * 0.6, -r * 0.3, -r * 0.9, 0, -r * 1.1); g.fill(); break;
    case 'plus': g.fillRect(-r * 0.2, -r, r * 0.4, r * 2); g.fillRect(-r, -r * 0.2, r * 2, r * 0.4); break;
    case 'minus': g.fillRect(-r, -r * 0.2, r * 2, r * 0.4); break;
    // 유물
    case 'r_anchor': g.beginPath(); g.arc(0, -r * 0.7, r * 0.22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -r * 0.5); g.lineTo(0, r * 0.8); g.moveTo(-r * 0.4, -r * 0.15); g.lineTo(r * 0.4, -r * 0.15); g.moveTo(-r * 0.8, r * 0.2); g.quadraticCurveTo(-r * 0.6, r * 0.9, 0, r * 0.8); g.quadraticCurveTo(r * 0.6, r * 0.9, r * 0.8, r * 0.2); g.stroke(); break;
    case 'r_ember': g.beginPath(); g.arc(0, r * 0.2, r * 0.6, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -r * 0.9); g.quadraticCurveTo(r * 0.45, -r * 0.5, 0, -r * 0.2); g.quadraticCurveTo(-r * 0.45, -r * 0.5, 0, -r * 0.9); g.fill(); break;
    case 'r_kettle': g.beginPath(); g.ellipse(0, r * 0.2, r * 0.7, r * 0.55, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, -r * 0.3, r * 0.45, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(r * 0.6, 0); g.lineTo(r * 1, -r * 0.3); g.stroke(); break;
    case 'r_feather': g.beginPath(); g.moveTo(-r * 0.7, r * 0.9); g.quadraticCurveTo(-r * 0.8, -r * 0.7, r * 0.8, -r * 0.9); g.quadraticCurveTo(r * 0.9, r * 0.3, -r * 0.7, r * 0.9); g.fill(); g.strokeStyle = 'rgba(20,10,30,.6)'; g.beginPath(); g.moveTo(-r * 0.7, r * 0.9); g.lineTo(r * 0.4, -r * 0.5); g.stroke(); break;
    case 'r_bell': g.beginPath(); g.moveTo(-r * 0.8, r * 0.6); g.quadraticCurveTo(-r * 0.7, -r * 0.7, 0, -r * 0.8); g.quadraticCurveTo(r * 0.7, -r * 0.7, r * 0.8, r * 0.6); g.closePath(); g.fill(); g.beginPath(); g.arc(0, r * 0.8, r * 0.2, 0, 7); g.fill(); break;
    case 'r_whetstone': g.save(); g.rotate(-0.5); rr(g, -r * 0.9, -r * 0.35, r * 1.8, r * 0.7, r * 0.2); g.fill(); g.strokeStyle = 'rgba(20,10,30,.55)'; g.beginPath(); g.moveTo(-r * 0.4, -r * 0.2); g.lineTo(r * 0.2, -r * 0.2); g.moveTo(-r * 0.2, r * 0.1); g.lineTo(r * 0.5, r * 0.1); g.stroke(); g.restore(); break;
    case 'r_lantern': rr(g, -r * 0.5, -r * 0.6, r, r * 1.3, r * 0.25); g.fill(); g.fillRect(-r * 0.3, -r * 0.95, r * 0.6, r * 0.3); g.fillStyle = 'rgba(255,240,170,.9)'; g.beginPath(); g.ellipse(0, r * 0.05, r * 0.2, r * 0.38, 0, 0, 7); g.fill(); break;
    case 'r_prism': g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.9, r * 0.7); g.lineTo(-r * 0.9, r * 0.7); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(0, -r * 0.7); g.lineTo(r * 0.3, r * 0.2); g.lineTo(-r * 0.3, r * 0.2); g.closePath(); g.fill(); break;
    default: break;
  }
  g.restore();
}

// ---------- 배경 ----------
export function background(mood, W, H, tier = 0) {
  return memo(`bg|${mood}|${tier}|${Math.round(W)}x${Math.round(H)}`, () => {
    const { c, g } = mk(W, H, 1); const warm = mood === 'warm';
    if (!tier) {
      g.fillStyle = lin(g, 0, 0, 0, H, warm ? [[0, '#1c1230'], [0.5, '#2c1a3a'], [1, '#3a2030']] : [[0, '#0a0e2a'], [0.45, '#171e4a'], [1, '#26265a']]); g.fillRect(0, 0, W, H);
      // 돌벽: 어긋난 벽돌 줄
      const bh = 34; g.strokeStyle = 'rgba(255,255,255,.045)'; g.lineWidth = 1.2;
      for (let r = 0; r * bh < H * 0.62; r += 1) { const y = r * bh; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); const bw = 62; for (let x = (r % 2) * (bw / 2); x < W; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + bh); g.stroke(); } }
      // 높은 창과 달빛
      const wx = W / 2; const wy = H * 0.04; const ww = Math.min(W * 0.42, 170); const wh = H * 0.3;
      g.fillStyle = lin(g, 0, wy, 0, wy + wh, warm ? [[0, '#5a3550'], [1, '#2c1a3a']] : [[0, '#3f5aa8'], [0.6, '#1d2a66'], [1, '#141c4a']]);
      g.beginPath(); g.moveTo(wx - ww / 2, wy + wh); g.lineTo(wx - ww / 2, wy + ww / 2); g.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww / 2, wy + wh); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(180,200,255,.22)'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx, wy + wh); g.moveTo(wx - ww / 2, wy + wh * 0.5); g.lineTo(wx + ww / 2, wy + wh * 0.5); g.stroke();
      g.fillStyle = rad(g, wx + ww * 0.1, wy + ww * 0.45, 2, ww * 0.55, [[0, warm ? 'rgba(255,220,160,.9)' : 'rgba(235,242,255,.95)'], [0.25, warm ? 'rgba(255,190,120,.35)' : 'rgba(170,195,255,.35)'], [1, 'rgba(0,0,0,0)']]); g.beginPath(); g.arc(wx + ww * 0.1, wy + ww * 0.45, ww * 0.55, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 14; i += 1) { const sx = wx - ww * 0.42 + ((i * 37) % 100) / 100 * ww * 0.84; const sy = wy + ww * 0.1 + ((i * 53) % 100) / 100 * wh * 0.7; g.fillRect(sx, sy, 1.6, 1.6); }
      // 기둥
      [0, 1].forEach((s) => { const px = s ? W - 26 : 0; g.fillStyle = lin(g, px, 0, px + 26, 0, s ? [[0, '#0d1030'], [1, '#2b3270']] : [[0, '#2b3270'], [1, '#0d1030']]); g.fillRect(px, 0, 26, H * 0.62); });
      // 바닥
      const fy = H * 0.5; g.fillStyle = lin(g, 0, fy, 0, H, warm ? [[0, '#3a2438'], [1, '#150d1c']] : [[0, '#252a5e'], [0.5, '#161a40'], [1, '#0a0c22']]); g.fillRect(0, fy, W, H - fy);
      g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1.2; for (let i = -6; i <= 6; i += 1) { g.beginPath(); g.moveTo(W / 2 + i * 10, fy); g.lineTo(W / 2 + i * W * 0.24, H); g.stroke(); } for (let i = 1; i < 8; i += 1) { const y = fy + (H - fy) * (i / 8) ** 1.7; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = lin(g, 0, fy - 14, 0, fy + 10, [[0, 'rgba(255,255,255,0)'], [0.5, warm ? 'rgba(255,190,120,.18)' : 'rgba(150,170,255,.16)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, fy - 14, W, 24);
      // 등불빛과 어둑한 가장자리
      g.fillStyle = rad(g, W / 2, H * 0.46, 10, Math.max(W, H) * 0.55, [[0, warm ? 'rgba(255,150,60,.3)' : 'rgba(255,190,100,.14)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, 0, W, H);
      g.fillStyle = rad(g, W / 2, H * 0.5, Math.min(W, H) * 0.35, Math.max(W, H) * 0.75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,6,.6)']]); g.fillRect(0, 0, W, H);
      return c;
    }
    const top = tier >= 2;
    const wallSt = top
      ? (warm ? [[0, '#21102f'], [0.5, '#35183a'], [1, '#471e34']] : [[0, '#1a0e2a'], [0.45, '#2b1436'], [1, '#3a1a3a']])
      : (warm ? [[0, '#1c1230'], [0.5, '#2c1a3a'], [1, '#3a2030']] : [[0, '#0a0e2a'], [0.45, '#171e4a'], [1, '#26265a']]);
    g.fillStyle = lin(g, 0, 0, 0, H, wallSt); g.fillRect(0, 0, W, H);
    // 돌벽: 어긋난 벽돌 줄
    const bh = 34; g.strokeStyle = 'rgba(255,255,255,.045)'; g.lineWidth = 1.2;
    for (let r = 0; r * bh < H * 0.62; r += 1) { const y = r * bh; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); const bw = 62; for (let x = (r % 2) * (bw / 2); x < W; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + bh); g.stroke(); } }
    // 높은 창과 하늘
    const wx = W / 2; const wy = H * 0.04; const ww = top ? Math.min(W * 0.5, 200) : Math.min(W * 0.42, 170); const wh = H * 0.3;
    const winPath = () => {
      g.beginPath(); g.moveTo(wx - ww / 2, wy + wh); g.lineTo(wx - ww / 2, wy + ww / 2);
      g.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww / 2, wy + wh); g.closePath();
    };
    const skySt = top
      ? (warm ? [[0, '#442348'], [0.5, '#622745'], [0.82, '#873d38'], [1, '#a65c3b']] : [[0, '#2b113d'], [0.42, '#6d1d4b'], [0.76, '#bd4432'], [1, '#ee8c3d']])
      : (warm ? [[0, '#5a3550'], [1, '#2c1a3a']] : [[0, '#33758a'], [0.6, '#19435e'], [1, '#122944']]);
    g.fillStyle = lin(g, 0, wy, 0, wy + wh, skySt);
    winPath(); g.fill();
    if (top) {
      g.save(); winPath(); g.clip();
      g.fillStyle = rad(g, wx, wy + wh * 0.82, 2, ww * 0.62, [[0, warm ? 'rgba(255,215,150,.48)' : 'rgba(255,215,135,.85)'], [0.4, warm ? 'rgba(235,120,75,.18)' : 'rgba(245,115,65,.36)'], [1, 'rgba(0,0,0,0)']]);
      g.beginPath(); g.arc(wx, wy + wh * 0.82, ww * 0.62, 0, 7); g.fill();
      g.fillStyle = warm ? 'rgba(255,245,230,.45)' : 'rgba(255,245,230,.65)';
      for (let i = 0; i < 12; i += 1) {
        const sx = wx - ww * 0.42 + ((i * 37) % 100) / 100 * ww * 0.84;
        const sy = wy + ww * 0.1 + ((i * 53) % 100) / 100 * wh * 0.52;
        g.fillRect(sx, sy, 1.6, 1.6);
      }
      // 먼 산 능선 실루엣
      const yB = wy + wh;
      g.save(); g.globalAlpha = warm ? 0.55 : 0.95;
      g.fillStyle = lin(g, 0, yB - wh * 0.3, 0, yB, [[0, '#291133'], [1, '#14081e']]);
      g.beginPath(); g.moveTo(wx - ww * 0.52, yB + 2);
      g.lineTo(wx - ww * 0.52, yB - wh * 0.12);
      g.lineTo(wx - ww * 0.28, yB - wh * 0.2);
      g.lineTo(wx - ww * 0.16, yB - wh * 0.16);
      g.lineTo(wx + ww * 0.03, yB - wh * 0.29);
      g.lineTo(wx + ww * 0.18, yB - wh * 0.2);
      g.lineTo(wx + ww * 0.31, yB - wh * 0.23);
      g.lineTo(wx + ww * 0.52, yB - wh * 0.11);
      g.lineTo(wx + ww * 0.52, yB + 2);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,175,110,.24)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(wx - ww * 0.52, yB - wh * 0.12);
      g.lineTo(wx - ww * 0.28, yB - wh * 0.2);
      g.lineTo(wx - ww * 0.16, yB - wh * 0.16);
      g.lineTo(wx + ww * 0.03, yB - wh * 0.29);
      g.lineTo(wx + ww * 0.18, yB - wh * 0.2);
      g.lineTo(wx + ww * 0.31, yB - wh * 0.23);
      g.lineTo(wx + ww * 0.52, yB - wh * 0.11);
      g.stroke();
      g.restore();
      g.restore();
    }
    g.strokeStyle = top ? (warm ? 'rgba(225,195,210,.22)' : 'rgba(250,195,180,.24)') : (warm ? 'rgba(180,200,255,.22)' : 'rgba(170,225,215,.22)');
    g.lineWidth = 3; winPath(); g.stroke();
    g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx, wy + wh); g.moveTo(wx - ww / 2, wy + wh * 0.5); g.lineTo(wx + ww / 2, wy + wh * 0.5); g.stroke();
    if (!top) {
      g.fillStyle = rad(g, wx + ww * 0.1, wy + ww * 0.45, 2, ww * 0.55, [[0, warm ? 'rgba(255,220,160,.9)' : 'rgba(225,252,242,.95)'], [0.25, warm ? 'rgba(255,190,120,.35)' : 'rgba(135,220,195,.36)'], [1, 'rgba(0,0,0,0)']]);
      g.beginPath(); g.arc(wx + ww * 0.1, wy + ww * 0.45, ww * 0.55, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)';
      for (let i = 0; i < 14; i += 1) { const sx = wx - ww * 0.42 + ((i * 37) % 100) / 100 * ww * 0.84; const sy = wy + ww * 0.1 + ((i * 53) % 100) / 100 * wh * 0.7; g.fillRect(sx, sy, 1.6, 1.6); }
    }
    // 기둥
    const pilA = top ? (warm ? '#34285e' : '#3d204f') : '#2b3270';
    const pilB = top ? (warm ? '#110d2a' : '#140a22') : '#0d1030';
    [0, 1].forEach((s) => { const px = s ? W - 26 : 0; g.fillStyle = lin(g, px, 0, px + 26, 0, s ? [[0, pilB], [1, pilA]] : [[0, pilA], [1, pilB]]); g.fillRect(px, 0, 26, H * 0.62); });
    // 바닥
    const fy = H * 0.5;
    const flrSt = top
      ? (warm ? [[0, '#412138'], [1, '#170c1c']] : [[0, '#361d48'], [0.5, '#201132'], [1, '#0e081c']])
      : (warm ? [[0, '#3a2438'], [1, '#150d1c']] : [[0, '#252a5e'], [0.5, '#161a40'], [1, '#0a0c22']]);
    g.fillStyle = lin(g, 0, fy, 0, H, flrSt); g.fillRect(0, fy, W, H - fy);
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1.2;
    for (let i = -6; i <= 6; i += 1) { g.beginPath(); g.moveTo(W / 2 + i * 10, fy); g.lineTo(W / 2 + i * W * 0.24, H); g.stroke(); }
    for (let i = 1; i < 8; i += 1) { const y = fy + (H - fy) * (i / 8) ** 1.7; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const rimCol = top
      ? (warm ? 'rgba(255,175,120,.18)' : 'rgba(230,130,150,.18)')
      : (warm ? 'rgba(255,190,120,.18)' : 'rgba(135,210,190,.16)');
    g.fillStyle = lin(g, 0, fy - 14, 0, fy + 10, [[0, 'rgba(255,255,255,0)'], [0.5, rimCol], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, fy - 14, W, 24);
    // 등불빛과 어둑한 가장자리
    g.fillStyle = rad(g, W / 2, H * 0.46, 10, Math.max(W, H) * 0.55, [[0, warm ? 'rgba(255,150,60,.3)' : (top ? 'rgba(255,140,110,.16)' : 'rgba(255,190,100,.14)')], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, 0, W, H);
    g.fillStyle = rad(g, W / 2, H * 0.5, Math.min(W, H) * 0.35, Math.max(W, H) * 0.75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,6,.6)']]); g.fillRect(0, 0, W, H);
    // 덩굴 층(tier 1): 양쪽 기둥과 벽 위쪽에서 늘어진 덩굴 줄기 7개와 작은 타원 잎
    if (tier === 1) {
      g.save(); g.lineCap = 'round';
      const af = warm ? 0.5 : 1;
      const vines = [
        [10, -4, 4, H * 0.16, 26, H * 0.31, 18, H * 0.46, 4.6, '#1f4a2e', 0.74],
        [27, -4, 42, H * 0.1, 20, H * 0.22, 36, H * 0.32, 3.8, '#265936', 0.66],
        [W * 0.22, -4, W * 0.18, H * 0.08, W * 0.25, H * 0.15, W * 0.2, H * 0.22, 3.3, '#2f6b3f', 0.6],
        [W * 0.36, -4, W * 0.33, H * 0.06, W * 0.37, H * 0.12, W * 0.34, H * 0.17, 3.1, '#285e38', 0.56],
        [W * 0.66, -4, W * 0.69, H * 0.07, W * 0.64, H * 0.13, W * 0.68, H * 0.19, 3.2, '#2f6b3f', 0.58],
        [W - 28, -4, W - 44, H * 0.11, W - 20, H * 0.23, W - 38, H * 0.34, 3.9, '#265936', 0.68],
        [W - 10, -4, W - 4, H * 0.17, W - 26, H * 0.32, W - 17, H * 0.48, 4.8, '#1f4a2e', 0.75],
      ];
      const bz = (p0, p1, p2, p3, t) => {
        const m = 1 - t;
        return m * m * m * p0 + 3 * m * m * t * p1 + 3 * m * t * t * p2 + t * t * t * p3;
      };
      vines.forEach(([x0, y0, x1, y1, x2, y2, x3, y3, lw, col, al], vi) => {
        g.globalAlpha = al * af; g.strokeStyle = col; g.lineWidth = lw;
        g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x1, y1, x2, y2, x3, y3); g.stroke();
        [0.24, 0.46, 0.68, 0.9].forEach((t, li) => {
          const lx = bz(x0, x1, x2, x3, t); const ly = bz(y0, y1, y2, y3, t);
          const side = (vi + li) % 2 ? 1 : -1;
          g.fillStyle = li % 2 ? '#2f6b3f' : '#245734';
          g.beginPath(); g.ellipse(lx + side * (lw + 3.5), ly + 1.5, 6.2, 2.8, side * 0.55, 0, 7); g.fill();
        });
      });
      g.restore();
    }
    return c;
  });
}
