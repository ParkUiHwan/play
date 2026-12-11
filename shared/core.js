// 아홉 게임이 같이 쓰는 틀: 말 바꾸기, 최고 점수, 소리, 점수 카드 공유, 가벼운 집계, 공용 화면(껍데기).
// 개인정보는 모으지 않는다: 쿠키·기기 번호·IP 저장 없음. 날짜별 숫자 세기만 한다.
// 디자인 약속: docs/디자인 방향.md 2장 (cfg.drawMascot, cfg.demo, cfg.hudIcons).
// 음악·효과음: shared/audio.js (cfg.music, api.sfx, api.setIntensity). 시스템: shared/meta.js (매일 미션, 별, 꾸미기, 친구 도전, 피버).

import { COMMON } from './strings.js';
import { audioCtx, unlock, music, sfx, setSfxMuted, setSfxKey, setAdMute } from './audio.js';
import * as meta from './meta.js';
import { ads } from './ads.js';

export { music, sfx };

const LANGS = ['ko', 'en', 'zh'];
const COUNTER = 'https://abacus.jasoncameron.dev/hit/mg-hub/';

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } },
};

export function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && LANGS.includes(q)) { store.set('mg.lang', q); return q; }
  const saved = store.get('mg.lang', null);
  if (saved && LANGS.includes(saved)) return saved;
  const nav = (navigator.language || 'en').toLowerCase();
  if (nav.startsWith('ko')) return 'ko';
  if (nav.startsWith('zh')) return 'zh';
  return 'en';
}

// 한국 날짜(UTC+9)로 묶는다. 매일 기록과 같은 기준.
function kstDay() {
  const d = new Date(Date.now() + 9 * 3600 * 1000);
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

const tracking = (() => {
  const h = location.hostname;
  const local = h === 'localhost' || h === '127.0.0.1' || h === '' || h.endsWith('.local');
  const q = new URLSearchParams(location.search);
  if (!ads.flags.trackOurCounter) return false; // 포털 묶음은 우리 집계·서비스 워커를 쓰지 않는다
  if (q.has('notrack') || q.has('snap')) return false; // 자동 시험·마스코트 사진 찍기는 숫자에 넣지 않는다
  return !local || q.has('track');
})();

export function count(game, metric) {
  if (!tracking) return;
  const url = COUNTER + encodeURIComponent(`${game}-${kstDay()}-${metric}`);
  try { fetch(url, { mode: 'cors', keepalive: true }).catch(() => {}); } catch { /* 집계 실패는 무시 */ }
}

function durBucket(sec) {
  if (sec < 10) return 'd0';
  if (sec < 30) return 'd1';
  if (sec < 60) return 'd2';
  if (sec < 180) return 'd3';
  return 'd4';
}

// ---------- 움직임 도우미 (게임도 가져다 써도 됨) ----------
const reduceMq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const motion = {
  get reduced() { return !!(reduceMq && reduceMq.matches); },
  easeOutCubic: (x) => 1 - (1 - x) ** 3,
  easeOutBack: (x) => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; },
  // 시간 기준 따라가기: v += (target - v) * motion.damp(k, dt)
  damp: (k, dt) => 1 - Math.exp(-k * dt),
};

// ---------- 소리 ----------
export const sound = {
  muted: store.get('mg.muted', false),
  toggle() { this.muted = !this.muted; store.set('mg.muted', this.muted); setSfxMuted(this.muted); return this.muted; },
  beep(freq = 440, dur = 0.08, type = 'sine', vol = 0.15) {
    if (this.muted) return;
    try {
      const actx = audioCtx(); if (!actx) return;
      if (actx.state === 'suspended') { const p = actx.resume(); if (p && p.catch) p.catch(() => {}); }
      const o = actx.createOscillator(); const g = actx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
    } catch { /* 소리 못 내도 됨 */ }
  },
};

setSfxMuted(sound.muted);

export function buzz(ms = 15) { if (!sound.muted && navigator.vibrate) { try { navigator.vibrate(ms); } catch { /* */ } } }

// ---------- 손맛 꾸러미 공용 값 ----------
const QS = new URLSearchParams(location.search);
// 자동 시험 중에는 히트스톱을 끈다(시험 시간이 들쭉날쭉해지지 않게)
const TEST_RUN = QS.has('notrack') || QS.has('test');
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// 번쩍임 제한: 1초에 3번까지(WCAG 2.3.1). 모든 게임·모든 화면이 같이 쓴다.
const flashLog = [];
function flashAllowed(now) {
  while (flashLog.length && now - flashLog[0] > 1000) flashLog.shift();
  if (flashLog.length >= 3) return false;
  flashLog.push(now); return true;
}
// 종류별 기본 손맛: 소리 이름, 화면 톡(배율), 흔들림, 번쩍임, 히트스톱(ms), 진동(ms 또는 무늬)
const FEEL = {
  tap: { sfx: 'tap', vib: 5 },
  good: { sfx: 'good', punch: 1.01, vib: 8 },
  perfect: { sfx: 'perfect', punch: 1.02, stop: 40, vib: 12 },
  combo: { sfx: 'combo', punch: 1.015, vib: 10 },
  clear: { sfx: 'clear', punch: 1.02, flash: 'accent', stop: 60, vib: [12, 40, 12] },
  fail: { sfx: 'fail', shake: 6, flash: 'rgba(255,72,72,.32)', vib: 60 },
  big: { sfx: 'newbest', punch: 1.03, flash: 'accent', stop: 80, vib: [20, 50, 30] },
};

// ---------- 그림 아이콘 (글 대신) ----------
const sv = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
const ST = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  back: sv(`<path d="M14.5 5.5L8 12l6.5 6.5" ${ST} stroke-width="2.6"/>`),
  soundOn: sv(`<path d="M4 9.2h3.6L12.5 5v14l-4.9-4.2H4z" fill="currentColor"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.3 6.6a7.6 7.6 0 0 1 0 10.8" ${ST} stroke-width="2"/>`),
  soundOff: sv(`<path d="M4 9.2h3.6L12.5 5v14l-4.9-4.2H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" ${ST} stroke-width="2"/>`),
  star: sv('<path d="M12 2.6l2.8 5.7 6.3.9-4.55 4.45 1.07 6.27L12 16.97l-5.62 2.95 1.07-6.27L2.9 9.2l6.3-.9z" fill="currentColor"/>'),
  trophy: sv('<path d="M7 3.5h10V5h3.2v2.6a4.2 4.2 0 0 1-4.1 4.2A5.2 5.2 0 0 1 13.2 15v2.3h3.3v3.2h-9v-3.2h3.3V15a5.2 5.2 0 0 1-2.9-3.2 4.2 4.2 0 0 1-4.1-4.2V5H7zM7 7H5.6v.6c0 .9.6 1.7 1.4 2zm10 0v2.6c.8-.3 1.4-1.1 1.4-2V7z" fill="currentColor"/>'),
  play: sv('<path d="M8 5.6v12.8a1.1 1.1 0 0 0 1.7.93l10-6.4a1.1 1.1 0 0 0 0-1.86l-10-6.4A1.1 1.1 0 0 0 8 5.6z" fill="currentColor"/>'),
  replay: sv(`<path d="M19.5 12.5A7.5 7.5 0 1 1 17 6.6" ${ST} stroke-width="2.7"/><path d="M19.6 3.6v4.6H15" ${ST} stroke-width="2.7"/>`),
  share: sv(`<path d="M12 3.5v11M7.6 7.7L12 3.4l4.4 4.3" ${ST} stroke-width="2.4"/><path d="M8 10.8H6.7a1.7 1.7 0 0 0-1.7 1.7v6.3a1.7 1.7 0 0 0 1.7 1.7h10.6a1.7 1.7 0 0 0 1.7-1.7v-6.3a1.7 1.7 0 0 0-1.7-1.7H16" ${ST} stroke-width="2.2"/>`),
  crown: sv('<path d="M3.5 8.2l4.6 3.6L12 5l3.9 6.8 4.6-3.6-1.7 10H5.2z" fill="currentColor"/>'),
  musicOn: sv('<path d="M9 17.2V6.4l10-2.2v10.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="6.6" cy="17.4" rx="2.9" ry="2.3" fill="currentColor"/><ellipse cx="16.6" cy="15" rx="2.9" ry="2.3" fill="currentColor"/>'),
  musicOff: sv('<path d="M9 17.2V6.4l10-2.2v10.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="6.6" cy="17.4" rx="2.9" ry="2.3" fill="currentColor"/><ellipse cx="16.6" cy="15" rx="2.9" ry="2.3" fill="currentColor"/><path d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
  gift: sv('<path d="M4 10h16v3H4zM5.5 13h13v7.5h-13z" fill="currentColor"/><path d="M12 10v10.5" stroke="rgba(0,0,0,.35)" stroke-width="2"/><path d="M12 9.6C10.5 6 7.2 5.4 7 7.6c-.2 1.9 3 2.2 5 2zM12 9.6c1.5-3.6 4.8-4.2 5-2 .2 1.9-3 2.2-5 2z" fill="none" stroke="currentColor" stroke-width="2"/>'),
  flame: sv('<path d="M12.6 2.8c.4 3-1.4 4.5-2.9 6.2-1.6 1.8-2.9 3.5-2.9 6a5.2 5.2 0 0 0 10.4 0c0-1.9-.8-3.3-1.7-4.4-.2 1.3-.9 2.3-2 2.6.9-3.3.1-7.4-.9-10.4z" fill="currentColor"/>'),
  target: sv('<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>'),
  check: sv(`<path d="M5.5 12.5l4.2 4.2 8.8-9.4" ${ST} stroke-width="3"/>`),
  pause: sv('<rect x="6.5" y="5" width="4" height="14" rx="1.6" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.6" fill="currentColor"/>'),
  grid: sv('<rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="2" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="2" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="2" fill="currentColor" opacity=".55"/>'),
  globe: sv(`<circle cx="12" cy="12" r="8.4" ${ST} stroke-width="2"/><path d="M3.8 12h16.4M12 3.6c2.4 2.4 3.4 5.2 3.4 8.4s-1 6-3.4 8.4c-2.4-2.4-3.4-5.2-3.4-8.4s1-6 3.4-8.4z" ${ST} stroke-width="1.8"/>`),
  close: sv(`<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" ${ST} stroke-width="2.6"/>`),
};
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 손가락 시범: 바깥선 → 흰 몸 순서로 그려 깔끔한 실루엣을 만든다. 손끝은 (20, 2).
const HAND_SHAPES = '<rect x="15" y="2" width="11" height="30" rx="5.5"/><rect x="25" y="20" width="9" height="16" rx="4.5"/><rect x="33" y="23" width="8.5" height="15" rx="4.25"/><path d="M8 33c-2-3-1-6.5 2-6.8 2-.2 3.2 1.3 5 3.6V26h20.5c3.5 0 6 2.2 6 5.6V40c0 9-6 14-14 14h-3c-5 0-8-2.4-10.5-6.3z"/>';
const HAND = `<svg class="hand-svg" viewBox="0 0 48 58" aria-hidden="true"><g fill="rgba(10,10,28,.55)" stroke="rgba(10,10,28,.55)" stroke-width="5" stroke-linejoin="round" transform="translate(1.2 2)">${HAND_SHAPES}</g><g fill="#1c1c34" stroke="#1c1c34" stroke-width="3.6" stroke-linejoin="round">${HAND_SHAPES}</g><g fill="#fff">${HAND_SHAPES}</g><path d="M17.5 7.5a3 3 0 0 1 6 0" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const hand = (cls = '') => `<div class="hand ${cls}">${HAND}</div>`;

function demoHtml(kind) {
  if (kind === 'drag-x') {
    return `<div class="demo d-dragx" aria-hidden="true"><i class="track"></i><i class="chev l"></i><i class="chev r"></i><i class="knob"></i>${hand()}</div>`;
  }
  if (kind === 'drag') {
    return `<div class="demo d-drag" aria-hidden="true"><i class="goal"></i><i class="path"></i><i class="piece"></i>${hand()}</div>`;
  }
  if (kind === 'tap-cell') {
    const cells = Array.from({ length: 9 }, (_, i) => `<i class="cell c${i}"></i>`).join('');
    return `<div class="demo d-cell" aria-hidden="true"><div class="grid">${cells}</div>${hand()}</div>`;
  }
  if (kind === 'none') return '';
  return `<div class="demo d-tap" aria-hidden="true"><i class="spot"></i><i class="ring"></i><i class="ring r2"></i>${hand()}</div>`;
}

// 마스코트가 없는 게임용: 강조색 둥근 방울 + 점 눈 두 개
function placeholderMascot(ctx, s, mood, t, accent) {
  const r = s / 2;
  const breathe = 1 + Math.sin(t * 2.4) * 0.035;
  const hop = mood === 'happy' ? -Math.abs(Math.sin(t * 5)) * r * 0.22 : 0;
  ctx.save(); ctx.translate(0, hop);
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.ellipse(0, r * 0.98 - hop, r * 0.72, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(1 / breathe, breathe);
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.05);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, accent); g.addColorStop(1, shade(accent, -0.35));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.92, r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
  const blink = (t % 3.4) < 0.12 ? 0.15 : 1;
  ctx.fillStyle = '#1a1a2e';
  const ey = mood === 'sad' ? r * 0.12 : 0;
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * r * 0.3, ey, r * 0.085, r * 0.12 * blink, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#1a1a2e'; ctx.lineWidth = Math.max(1.5, r * 0.06); ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'sad') ctx.arc(0, r * 0.42, r * 0.14, Math.PI * 1.15, Math.PI * 1.85);
  else ctx.arc(0, r * 0.2, r * 0.16, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,140,.45)';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * r * 0.52, r * 0.22, r * 0.12, r * 0.07, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function shade(hex, amt) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ---------- 판 색 고르기: 밝은 바탕 게임에서도 판 위 글이 4.5:1 넘게 ----------
// 판(--surface)·올라온 칸(--surface-2)·들어간 칸(--sunken)을 바탕색에서 섞되, 그 위에 올라가는
// 흰 글(설명 74%, 작은 숫자 50%, 단추 100%)이 4.5:1 에 못 미치면 검정 쪽으로 조금씩 내려 맞춘다.
const hexRgb = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const contrast = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// alpha: 그 판 위에 올라가는 가장 흐린 흰 글의 불투명도
function readableSurface(bg, white, alpha) {
  let c = mixRgb(bg, [255, 255, 255], white);
  for (let k = 0; k < 40 && contrast(mixRgb(c, [255, 255, 255], alpha), c) < 4.6; k += 1) c = mixRgb(c, [0, 0, 0], 0.06);
  return `rgb(${c.map((v) => Math.round(v)).join(',')})`;
}
// cfg.theme: { mode:'light'|'dark', surface, ink, onAccent } (2026-12-06 GPT 색 안). ink 는 판·바탕 위 4.5:1 을 넘는 값만 쓴다.
export function applyTheme(th) {
  if (!th || typeof document === 'undefined') return;
  const root = document.documentElement, set = (k, v) => v && root.style.setProperty(k, v);
  root.dataset.mode = th.mode === 'light' ? 'light' : 'dark';
  const ink = hexRgb(th.ink || ''); if (ink) set('--fg', ink.map((v) => Math.round(v)).join(','));
  if (th.surface) { set('--surface', th.surface); set('--surface-2', th.surface2 || `color-mix(in srgb, ${th.surface} 82%, ${th.mode === 'light' ? '#fff' : '#000'})`); set('--sunken', `color-mix(in srgb, ${th.surface} 80%, ${th.ink || '#000'})`); }
  set('--on-accent', th.onAccent);
}
export function surfaceColors(bgHex) {
  const bg = hexRgb(bgHex); if (!bg) return null;
  return {
    '--surface': readableSurface(bg, 0.14, 0.74),       // 설명 글(--ink-2)
    '--surface-2': readableSurface(bg, 0.24, 1),        // 보조 단추 흰 글
    '--sunken': readableSurface(mixRgb(bg, [0, 0, 0], 0.3), 0, 0.5), // 미션 작은 숫자(--ink-3)
  };
}

// ---------- 멈춤 시계 ----------
// 일시 정지 동안 게임 시간이 흐르지 않게 rAF 시각과 performance.now 를 멈춘 시간만큼 뒤로 민다.
// 멈추지 않으면 값이 그대로라(뺄 시간 0) 게임 동작이 바뀌지 않는다. 껍데기를 띄울 때 한 번만 건다.
const clock = { on: false, paused: false, since: 0, total: 0 };
function installClock() {
  if (clock.on || typeof performance === 'undefined' || typeof window.requestAnimationFrame !== 'function') return;
  clock.on = true;
  const rawNow = performance.now.bind(performance);
  const rawRAF = window.requestAnimationFrame.bind(window);
  const rawCAF = window.cancelAnimationFrame.bind(window);
  clock.raw = rawNow;
  try { performance.now = () => (clock.paused ? clock.since : rawNow()) - clock.total; } catch { /* 못 바꾸는 브라우저: 멈춤은 rAF 만 */ }
  let nid = 0; const live = new Map();
  window.requestAnimationFrame = (cb) => {
    const id = ++nid;
    const run = (ts) => {
      if (!live.has(id)) return;
      if (clock.paused) { live.set(id, rawRAF(run)); return; }
      live.delete(id); cb(ts - clock.total);
    };
    live.set(id, rawRAF(run)); return id;
  };
  window.cancelAnimationFrame = (id) => { const r = live.get(id); if (r !== undefined) { rawCAF(r); live.delete(id); } };
}
function clockPause(v) {
  if (!clock.on || v === clock.paused) return;
  if (v) { clock.since = clock.raw(); clock.paused = true; } else { clock.total += clock.raw() - clock.since; clock.paused = false; }
}
// 시간이 곧 진행인 게임(자리를 비워도 자라는 섬 도시)은 시계를 멈추지 않고 메뉴만 띄운다.
const REALTIME = new Set(['isles']);

// ---------- 껍데기 화면 ----------
// cfg: { id, name, color, accent, strings:{ko,en,zh}, onStart(api), shareLine?, drawCardArt?(g,W,H),
//        drawMascot?(ctx, s, mood, t, variant), demo?: 'tap'|'drag-x'|'drag'|'tap-cell'|'none', hideScore?: true, longRound?: true (한 판 10분 넘음 → 미션 '1판 하기'), noIdleDemo?: () => bool (게임 자체 시범 중엔 공용 3초 시범 끔), hudIcons?: { score?: svg, best?: svg },
//        music?: { bpm, key, scale: 'major'|'minor'|'pentatonic', mood: 'calm'|'bright'|'drive'|'dreamy' },
//        events?: ['perfect'|'combo'|'merge'|'clear'|'chain'] (api.event 로 보내는 이름 → 매일 미션 후보),
//        hitstop?: true (api.hitstop 을 켬. 퍼즐은 늘, 타이밍 게임은 끝·신기록 때만 부르기) }
// 손맛 꾸러미(api.feel/flash/hitstop/paused/timeScale)는 docs/디자인 방향.md 2장.
// variant(선택, 무시해도 됨): { color: '#hex'|null, acc: 'hat'|'flower'|'bow'|'crown'|null } — 색 입히기와 소품은 껍데기가 대신 그린다.
export function mountShell(cfg) {
  // 남의 화면 안 틀(Claude 보기 화면, 게임 포털)에서는 바깥 앱이 노치 자리를 이미 비워 두므로 노치 여백을 또 넣지 않는다
  // (2026-12-05 의환 님 휴대폰 화면: 맨 위에 빈 띠가 크게 남음)
  try { if (window.self !== window.top) document.documentElement.classList.add('framed'); } catch { document.documentElement.classList.add('framed'); }
  // 남의 틀(Claude 보기 화면 등) 안에서는 틀 높이가 휴대폰 화면보다 크게 잡혀 아래가 잘릴 수 있다.
  // 틀 높이가 화면 높이(위 막대 자리를 뺀 것)보다 크면 그 높이로 줄인다.
  if (document.documentElement.classList.contains('framed')) {
    const fitH = () => {
      const sh = (window.screen && screen.height) || 0;
      const cap = sh > 0 ? sh - 110 : 0;
      const h = window.innerHeight;
      document.documentElement.style.setProperty('--app-h', cap > 300 && h > cap ? `${cap}px` : '100dvh');
    };
    fitH(); addEventListener('resize', fitH);
  }
  if (new URLSearchParams(location.search).has('snap')) return snapMode(cfg);
  ads.init();
  ads.onMute((m) => setAdMute(!!m));
  const freezes = cfg.pause !== false && !REALTIME.has(cfg.id);
  if (freezes) installClock();
  let lang = pickLang();
  const dict = () => ({ ...COMMON[lang], ...cfg.strings[lang] });
  const t = (k, vars = {}) => String(dict()[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  document.documentElement.style.setProperty('--accent', cfg.accent);
  document.documentElement.style.setProperty('--bg', cfg.color);
  document.documentElement.style.setProperty('--accent-deep', shade(cfg.accent, -0.3));
  const sfc = surfaceColors(cfg.color); if (sfc) Object.entries(sfc).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  // 밝은 바탕 게임(theme.mode 'light'): 글·선 색(--fg)과 판 색을 게임이 준 값으로. 없으면 지금처럼 어두운 바탕 + 흰 글.
  applyTheme(cfg.theme);
  if (cfg.hideScore) document.documentElement.classList.add('no-score'); // 점수 대신 게임 안 숫자(층·금화)를 쓰는 게임
  if (cfg.longRound) meta.markLong(cfg.id); // 한 판이 긴 게임: 매일 미션을 한 판 기준으로
  const hud = { score: ICON.star, best: ICON.trophy, ...(cfg.hudIcons || {}) };
  const vs = meta.vsTarget();
  const variant = meta.variantOf(cfg.id);
  const drawM = mascotFn(cfg);
  const spec = { bpm: 96, key: 'C', scale: 'pentatonic', mood: 'calm', ...(cfg.music || {}) };
  music.setSpec(spec, cfg.id); setSfxKey(spec.key);

  const root = document.getElementById('app');
  const langOpts = '<option value="ko">한국어</option><option value="en">English</option><option value="zh">简体中文</option>';
  // 짜임(docs/디자인 체계.md 3장): 위쪽 띠 한 줄(나가기 · 점수 · 최고 · 메뉴) / 무대 / 덮개는 위로 장면이 보이고 아래 판에 조작
  root.innerHTML = `
    <div class="hud">
      <div class="hl"><a class="btn icon home" href="../" data-t-aria="home" aria-label="">${ICON.back}</a></div>
      <span class="chip chip-sc" role="status"><i class="ic">${hud.score}</i><small class="sr" data-t="score"></small><b class="sc">0</b></span>
      <div class="hr">
        <span class="chip chip-bs"><i class="ic">${hud.best}</i><small class="sr" data-t="best"></small><b class="bs">0</b></span>
        <button class="btn icon menu" type="button" data-t-aria="pause" aria-label="">${ICON.pause}</button>
      </div>
    </div>
    <main class="stage"><canvas></canvas>
      <div class="overlay start">
        <div class="sets"><select class="lang" data-t-aria="language" aria-label="language">${langOpts}</select></div>
        <div class="world">${demoHtml(cfg.demo || 'tap')}</div>
        <div class="dock">
          <div class="ident">
            <canvas class="mascot" aria-hidden="true"></canvas>
            <div class="idt"><h1 class="gt">${cfg.name}</h1><p class="how" data-t="how"></p></div>
          </div>
          <p class="vs${vs ? '' : ' hidden'}"><i class="ic">${ICON.target}</i><span data-t="vsBanner" data-n="${vs}"></span></p>
          <button class="btn big play" type="button"><i class="ic">${ICON.play}</i><span data-t="start"></span></button>
          <div class="missions" aria-live="polite"></div>
        </div>
      </div>
      <div class="overlay over hidden">
        <canvas class="confetti" aria-hidden="true"></canvas>
        <div class="hero">
          <canvas class="mascot" aria-hidden="true"></canvas>
          <p class="vsres hidden"></p>
          <h2 data-t="gameOver"></h2>
          <p class="final"><span class="fs">0</span></p>
          <p class="newbest hidden"><i class="ic">${ICON.crown}</i><span data-t="newBest"></span></p>
          <p class="fb"><i class="ic">${hud.best}</i><small data-t="best"></small><b class="fbs">0</b></p>
        </div>
        <div class="dock">
          <p class="a2hs hidden" data-t="a2hs"></p>
          <button class="btn big again" type="button"><i class="ic">${ICON.replay}</i><span data-t="again"></span></button>
          <button class="btn sec revive hidden" type="button"><span data-t="revive"></span></button>
          <div class="row">
            <a class="btn sec home2" href="../" data-t-aria="home" aria-label=""><i class="ic">${ICON.grid}</i></a>
            <button class="btn sec share" type="button"><i class="ic">${ICON.share}</i><span data-t="share"></span></button>
          </div>
          <div class="missions" aria-live="polite"></div>
        </div>
      </div>
      <div class="overlay pause hidden" role="dialog" aria-modal="true" aria-labelledby="pz-t">
        <div class="pz-top"><h2 id="pz-t"></h2></div>
        <div class="dock">
          <button class="btn big resume" type="button"><i class="ic">${ICON.play}</i><span data-t="resume"></span></button>
          <div class="pz-grid">
            <button class="btn sec retry" type="button"><i class="ic">${ICON.replay}</i><span data-t="retry"></span></button>
            <a class="btn sec home2" href="../"><i class="ic">${ICON.grid}</i><span data-t="home"></span></a>
          </div>
          <div class="pz-set">
            <button class="opt music" type="button"><i class="ic">${ICON.musicOn}</i><span data-t="music"></span><i class="sw"></i></button>
            <button class="opt mute" type="button"><i class="ic">${ICON.soundOn}</i><span data-t="sound"></span><i class="sw"></i></button>
            <label class="opt"><i class="ic">${ICON.globe}</i><span data-t="language"></span><select class="lang" data-t-aria="language" aria-label="language">${langOpts}</select></label>
          </div>
          <button class="btn sec close2" type="button"><i class="ic">${ICON.close}</i><span data-t="close"></span></button>
        </div>
      </div>
      <div class="toasts" aria-live="polite"></div>
    </main>`;

  const $ = (s) => root.querySelector(s);
  const canvas = $('.stage > canvas');
  const sels = [...root.querySelectorAll('.lang')]; sels.forEach((s) => { s.value = lang; });
  const muteBtn = $('.mute');
  const musicBtn = $('.music');
  const pauseOv = $('.pause');
  let paused = false;
  const inPlay = () => $('.start').classList.contains('hidden') && $('.over').classList.contains('hidden');
  const bestKey = `mg.best.${cfg.id}`;
  let best = store.get(bestKey, 0);
  const events = Array.isArray(cfg.events) ? cfg.events : [];
  let missionState = meta.missions(cfg.id, best, events);
  function renderMissions(justDone = []) {
    const st = meta.streak();
    const head = `<div class="mh"><span class="mtl">${esc(t('missions'))}</span>`
      + (st > 1 ? `<span class="pill streak" title="${esc(t('streakDay', { n: st }))}"><i class="ic">${ICON.flame}</i><b>${st}</b></span>` : '')
      + `<span class="pill wallet" title="${esc(t('stars'))}"><i class="ic">${ICON.star}</i><b>${meta.stars()}</b></span></div>`;
    const rows = missionState.list.map((x) => {
      const pct = Math.round(Math.min(1, x.p / x.goal) * 100);
      const just = justDone.some((d) => d.k === x.k && d.goal === x.goal && d.ev === x.ev) ? ' just' : '';
      return `<div class="mi${x.done ? ' done' : ''}${just}"><i class="ic mk">${x.done ? ICON.check : ''}</i>`
        + `<span class="mx"><span class="mtx">${esc(meta.missionText(x, t))}</span><span class="mbar"><i style="width:${pct}%"></i></span></span>`
        + `<span class="mc">${x.done ? '' : `${Math.min(x.p, x.goal)}/${x.goal}`}</span>`
        + `<span class="mrw"><i class="ic">${ICON.star}</i>${x.r}</span></div>`;
    }).join('');
    root.querySelectorAll('.missions').forEach((el) => { el.innerHTML = head + rows; });
  }
  function toast(html, cls = '') {
    const box = $('.toasts'); if (!box) return;
    const d = document.createElement('div'); d.className = `toast ${cls}`; d.innerHTML = html;
    box.appendChild(d);
    setTimeout(() => d.classList.add('out'), 2400);
    setTimeout(() => d.remove(), 2900);
  }
  function missionToasts(fresh) {
    fresh.forEach((x, i) => setTimeout(() => {
      toast(`<i class="ic">${ICON.check}</i><span>${esc(t('missionDone'))}</span><b><i class="ic">${ICON.star}</i>+${x.r}</b>`, 'win');
      sfx('coin');
    }, 300 + i * 650));
  }
  let feverOn = false; let baseIntensity = 0;
  const applyIntensity = () => music.setIntensity(Math.max(baseIntensity, feverOn ? 1 : 0));
  // 아이폰·크롬: 손을 뗄 때(사용자 동작) 소리판을 깨운다
  const wake = () => { const c = audioCtx(false); if (!c || c.state !== 'running' || !unlock.done) unlock(); };
  ['pointerup', 'touchend', 'keydown'].forEach((ev) => document.addEventListener(ev, wake, { capture: true, passive: true }));
  const paint = () => {
    root.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t, { n: el.dataset.n }); });
    root.querySelectorAll('[data-t-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.tAria)));
    // 메뉴 안 켜고 끄기 줄: 아이콘 + 이름 + 스위치(aria-pressed 가 켜짐)
    muteBtn.querySelector('.ic').innerHTML = sound.muted ? ICON.soundOff : ICON.soundOn;
    muteBtn.setAttribute('aria-pressed', String(!sound.muted));
    musicBtn.querySelector('.ic').innerHTML = music.on ? ICON.musicOn : ICON.musicOff;
    musicBtn.setAttribute('aria-pressed', String(!!music.on));
    $('#pz-t').textContent = t(pauseOv.classList.contains('settings') || pauseOv.classList.contains('nofreeze') ? 'settings' : 'paused');
    renderMissions();
    $('.chip-sc').setAttribute('aria-label', t('score'));
    $('.chip-bs').setAttribute('aria-label', t('best'));
    document.title = `${cfg.name} · ${t('subtitle')}`;
  };
  sels.forEach((s) => { s.onchange = () => { lang = s.value; store.set('mg.lang', lang); sels.forEach((o) => { o.value = lang; }); document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang; paint(); }; });
  muteBtn.onclick = () => { sound.toggle(); paint(); if (!sound.muted) sfx('tap'); };
  // 음악은 메뉴에서 켜도 게임으로 돌아갈 때 다시 튼다(멈춘 동안은 조용히)
  musicBtn.onclick = () => { const on = music.toggle(); paint(); if (on && inPlay() && !paused) music.start(); };
  paint();

  $('.bs').textContent = best;
  root.classList.add('out');

  // 집계: 화면 열기, 오늘 처음 온 사람, 언어
  count(cfg.id, 'view');
  const seenKey = `mg.seen.${cfg.id}`;
  if (store.get(seenKey, '') !== kstDay()) { store.set(seenKey, kstDay()); count(cfg.id, 'uv'); count(cfg.id, `lang-${lang}`); }

  // 하루 첫 방문 선물(조용히 알림만, 누를 것 없음)
  const gift = meta.claimDaily();
  if (gift) {
    setTimeout(() => {
      toast(`<i class="ic">${ICON.gift}</i><span>${esc(t('dailyGift'))}</span><b><i class="ic">${ICON.star}</i>+${gift.gift}</b>${gift.streak > 1 ? `<small><i class="ic">${ICON.flame}</i>${esc(t('streakDay', { n: gift.streak }))}</small>` : ''}`, 'gift');
      renderMissions();
    }, 700);
  }
  // 모음집용 마스코트 사진: 하루 한 번 새로 찍는다
  const sn = meta.snap(cfg.id);
  if (!sn || sn.day !== kstDay()) setTimeout(() => takeSnap(cfg.id, drawM), 1500);

  // ---- 마스코트 캔버스: 보이는 화면에서만 매 프레임 그린다 ----
  const mascots = [...root.querySelectorAll('canvas.mascot')].map((c) => ({ c, ov: c.closest('.overlay'), ctx: c.getContext('2d'), w: 0 }));
  let mood = 'hello'; let raf = 0; const t0 = performance.now();
  function sizeMascot(m) {
    const w = m.c.clientWidth; if (!w) return false;
    if (w !== m.w) { const dpr = Math.min(window.devicePixelRatio || 1, 2); m.c.width = Math.round(w * dpr); m.c.height = Math.round(w * dpr); m.w = w; m.dpr = dpr; }
    return true;
  }
  function mascotFrame(now) {
    raf = 0; let any = false;
    const tt = (now - t0) / 1000;
    for (const m of mascots) {
      if (m.ov.classList.contains('hidden') || !sizeMascot(m)) continue;
      any = true;
      const { ctx } = m; const w = m.w;
      ctx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0); ctx.clearRect(0, 0, w, w);
      ctx.save(); ctx.translate(w / 2, w / 2);
      const md = m.ov.classList.contains('start') ? 'hello' : mood;
      try { meta.paintMascot(ctx, drawM, { s: w * 0.54, mood: md, t: tt, box: w, dpr: m.dpr, variant }); } catch (e) { console.warn(e); }
      ctx.restore();
    }
    if (any || confettiOn) raf = requestAnimationFrame(mascotFrame);
    if (confettiOn) stepConfetti(now);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(mascotFrame); };
  kick();

  // ---- 색종이 (신기록) ----
  const cf = $('.confetti'); const cfx = cf.getContext('2d');
  let bits = []; let confettiOn = false; let lastCf = 0;
  function burstConfetti() {
    if (motion.reduced) return;
    const r = cf.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cf.width = Math.round(r.width * dpr); cf.height = Math.round(r.height * dpr); cf.dpr = dpr; cf.w = r.width; cf.h = r.height;
    const cols = [cfg.accent, '#ffffff', '#ffd166', '#ff8fab', '#8be9fd', '#b8f35a'];
    bits = Array.from({ length: 110 }, () => ({
      x: r.width * (0.1 + Math.random() * 0.8), y: -10 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 220, vy: 60 + Math.random() * 220,
      a: Math.random() * 6.28, va: (Math.random() - 0.5) * 12, w: 6 + Math.random() * 6, h: 3 + Math.random() * 4,
      c: cols[(Math.random() * cols.length) | 0], life: 2.2 + Math.random() * 1.2,
    }));
    confettiOn = true; lastCf = performance.now(); kick();
  }
  function stepConfetti(now) {
    const dt = Math.min(0.05, (now - lastCf) / 1000); lastCf = now;
    cfx.setTransform(cf.dpr, 0, 0, cf.dpr, 0, 0); cfx.clearRect(0, 0, cf.w, cf.h);
    for (const b of bits) {
      b.vy += 260 * dt; b.vx *= 1 - 1.2 * dt; b.vy *= 1 - 0.9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.life -= dt;
      cfx.save(); cfx.globalAlpha = Math.max(0, Math.min(1, b.life)); cfx.translate(b.x, b.y); cfx.rotate(b.a);
      cfx.scale(1, Math.cos(b.a * 1.7)); cfx.fillStyle = b.c; cfx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cfx.restore();
    }
    bits = bits.filter((b) => b.life > 0 && b.y < cf.h + 20);
    if (!bits.length || $('.over').classList.contains('hidden')) { confettiOn = false; cfx.clearRect(0, 0, cf.w, cf.h); }
  }

  // ---- 숫자 톡: 점수가 오를 때 ----
  const bump = (el, big = 1.28) => {
    if (motion.reduced || !el.animate) return;
    el.animate([{ transform: 'scale(1)' }, { transform: `scale(${big})`, offset: 0.35 }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
  };

  // ---- 끝 점수 세기: 0 → 점수, easeOutCubic 0.6초 ----
  let countRaf = 0;
  function countUp(el, to, delay) {
    cancelAnimationFrame(countRaf);
    if (motion.reduced || !(to > 0)) { el.textContent = to; return; }
    el.textContent = '0';
    const tStart = performance.now() + delay; const dur = 600;
    const step = (now) => {
      const k = Math.max(0, Math.min(1, (now - tStart) / dur));
      el.textContent = String(Math.round(to * motion.easeOutCubic(k)));
      if (k < 1) countRaf = requestAnimationFrame(step); else { countRaf = 0; el.textContent = to; bump(el, 1.12); }
    };
    countRaf = requestAnimationFrame(step);
  }
  // 세는 중인 점수(또는 끝 화면 빈 곳)를 누르면 바로 끝값
  $('.over').addEventListener('pointerdown', (e) => {
    if (!countRaf || e.target.closest('button, a, .missions')) return;
    cancelAnimationFrame(countRaf); countRaf = 0;
    const fs = $('.fs'); fs.textContent = fs.dataset.final ?? fs.textContent; bump(fs, 1.12);
  });

  // ---- 손맛 꾸러미: 화면 톡·흔들림·번쩍임·히트스톱·진동 ----
  const stage = $('.stage');
  let stageAnim = null; let stopUntil = 0;
  const hitstopOn = cfg.hitstop === true && !TEST_RUN;
  function punch(scale = 1.02) {
    if (motion.reduced || !stage.animate) return;
    if (stageAnim) stageAnim.cancel();
    stageAnim = stage.animate([{ transform: `scale(${scale})` }, { transform: 'scale(1)' }], { duration: 120, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }
  function shake(px = 6) {
    if (motion.reduced || !stage.animate) return;
    if (stageAnim) stageAnim.cancel();
    stageAnim = stage.animate([0, -px, px * 0.8, -px * 0.5, px * 0.25, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 180, easing: 'ease-out' });
  }
  function flash(color = 'rgba(255,255,255,.35)', ms = 160) {
    if (!flashAllowed(performance.now())) return false;
    const d = document.createElement('div'); d.className = 'flash';
    d.style.background = color === 'accent' ? `color-mix(in srgb, ${cfg.accent} 38%, transparent)` : color;
    stage.appendChild(d);
    const dur = Math.max(60, Math.min(400, Number(ms) || 160));
    const peak = motion.reduced ? 0.5 : 1;
    if (d.animate) d.animate([{ opacity: peak }, { opacity: 0 }], { duration: dur, easing: 'ease-out' }).onfinish = () => d.remove();
    else setTimeout(() => d.remove(), dur);
    return true;
  }
  function hitstop(ms = 50) {
    if (!hitstopOn) return false;
    stopUntil = Math.max(stopUntil, performance.now() + Math.max(0, Math.min(150, Number(ms) || 0)));
    return true;
  }
  function vibrate(p) {
    if (IOS || sound.muted || !navigator.vibrate) return;
    try { navigator.vibrate(p); } catch { /* */ }
  }
  function feel(kind, o = {}) {
    const k = FEEL[kind] || FEEL.tap;
    if (o.sound !== false) sfx(o.sfx || k.sfx, o.n || 0);
    const sh = o.shake === undefined ? k.shake : o.shake;
    const pu = o.punch === undefined ? k.punch : o.punch;
    if (sh) shake(sh === true ? 6 : sh); else if (pu) punch(pu === true ? 1.02 : pu);
    const fl = o.flash === undefined ? k.flash : o.flash;
    if (fl) flash(fl === true ? 'rgba(255,255,255,.35)' : fl, o.flashMs || 160);
    const st = o.hitstop === undefined ? k.stop : o.hitstop;
    if (st) hitstop(st);
    const vb = o.vibrate === undefined ? k.vib : o.vibrate;
    if (vb) vibrate(vb);
  }

  // ---- 메뉴: 게임 중이면 일시 정지(시계 멈춤·음악 멈춤), 게임 밖이면 설정만 ----
  function openMenu() {
    if (!pauseOv.classList.contains('hidden')) return;
    const playing = inPlay();
    pauseOv.classList.toggle('settings', !playing);
    pauseOv.classList.toggle('nofreeze', playing && !freezes);
    $('.retry').classList.toggle('hidden', REALTIME.has(cfg.id));
    $('.pz-grid').classList.toggle('one', REALTIME.has(cfg.id)); // 단추 하나만 남으면 전체 폭
    if (playing) { paused = true; if (freezes) clockPause(true); music.stop(0.2); }
    pauseOv.classList.remove('hidden'); paint();
    (playing ? $('.resume') : $('.close2')).focus({ preventScroll: true });
  }
  function closeMenu(resumeMusic = true) {
    if (pauseOv.classList.contains('hidden')) return;
    pauseOv.classList.add('hidden');
    if (paused) { paused = false; clockPause(false); lastInput = performance.now(); if (resumeMusic && inPlay()) music.start(); }
  }
  $('.menu').onclick = openMenu;
  $('.resume').onclick = () => closeMenu();
  $('.close2').onclick = () => closeMenu();
  $('.retry').onclick = () => { closeMenu(false); api.start(); };
  // 메뉴가 열린 동안: 키 입력은 대상과 상관없이 게임에 넘기지 않는다(전파만 끊고 기본 동작은 살려
  // 단추의 Enter·Space 누름은 그대로 된다). Tab 은 메뉴 안에서만 돈다. Esc 로 열고 닫는다.
  const menuOpen = () => !pauseOv.classList.contains('hidden');
  const focusables = () => [...pauseOv.querySelectorAll('button, a[href], select')].filter((el) => el.offsetParent !== null && !el.disabled);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (menuOpen()) closeMenu(); else openMenu(); return; }
    if (!menuOpen()) return;
    e.stopImmediatePropagation();
    if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      const next = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i < 0 || i === f.length - 1 ? 0 : i + 1);
      e.preventDefault(); f[next].focus({ preventScroll: true });
    } else if ((e.key === ' ' || e.key === 'Enter') && !pauseOv.contains(document.activeElement)) {
      // 포커스가 메뉴 밖에 있으면(예: 바탕) Space·Enter 는 '계속하기'로 받는다
      e.preventDefault(); (pauseOv.classList.contains('settings') ? $('.close2') : $('.resume')).click();
    }
  }, { capture: true });
  window.addEventListener('keyup', (e) => { if (menuOpen()) e.stopImmediatePropagation(); }, { capture: true });
  window.addEventListener('keypress', (e) => { if (menuOpen()) e.stopImmediatePropagation(); }, { capture: true });
  // 다른 앱으로 가면 게임 중일 때 저절로 멈춘다(돌아오면 '계속하기'를 눌러 이어 감)
  document.addEventListener('visibilitychange', () => { if (document.hidden && inPlay() && freezes) openMenu(); });

  // ---- 화면 전환: 누른 자리에서 원이 열리며 게임 판이 드러난다(250ms) ----
  let tapAt = null;
  stage.addEventListener('pointerdown', (e) => { const r = stage.getBoundingClientRect(); tapAt = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; }, { capture: true, passive: true });
  function reveal() {
    if (!canvas.animate) return;
    if (motion.reduced) { canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); return; }
    const r = stage.getBoundingClientRect();
    const p = tapAt && performance.now() - tapAt.t < 1500 ? tapAt : { x: r.width / 2, y: r.height * 0.6 };
    const R = Math.ceil(Math.hypot(Math.max(p.x, r.width - p.x), Math.max(p.y, r.height - p.y))) + 4;
    canvas.animate([{ clipPath: `circle(0px at ${p.x}px ${p.y}px)` }, { clipPath: `circle(${R}px at ${p.x}px ${p.y}px)` }], { duration: 250, easing: 'cubic-bezier(.3,.7,.2,1)' });
  }

  // ---- 3초 동안 안 누르면 손가락 시범 다시(시작 화면, 첫 판) ----
  const startDemo = $('.start .demo');
  const idleDemo = document.createElement('div');
  idleDemo.className = 'idle-demo'; idleDemo.setAttribute('aria-hidden', 'true');
  idleDemo.innerHTML = demoHtml(cfg.demo || 'tap');
  stage.appendChild(idleDemo);
  let lastInput = performance.now();
  const onInput = () => {
    lastInput = performance.now();
    if (startDemo) startDemo.classList.add('away');
    idleDemo.classList.remove('on');
  };
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, onInput, { capture: true, passive: true }));
  setInterval(() => {
    if (document.hidden) return;
    const idle = performance.now() - lastInput >= 3000;
    if (idle && startDemo) startDemo.classList.remove('away');
    idleDemo.classList.toggle('on', idle && plays === 1 && inPlay() && !(cfg.noIdleDemo && cfg.noIdleDemo()));
  }, 250);

  // ---- ?fps=1: 작은 초당 그림 수 표시 ----
  if (QS.get('fps') === '1') {
    const fe = document.createElement('div'); fe.className = 'fpsm'; fe.setAttribute('aria-hidden', 'true'); root.appendChild(fe);
    let n = 0; let tA = performance.now(); let worst = 0; let prev = tA;
    const loop = (now) => {
      n += 1; worst = Math.max(worst, now - prev); prev = now;
      if (now - tA >= 500) { fe.textContent = `${Math.round((n * 1000) / (now - tA))} fps · ${Math.round(worst)}ms`; n = 0; tA = now; worst = 0; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  let plays = 0; let startedAt = 0; let lastScore = 0;
  const scEl = $('.sc');
  const api = {
    canvas, t, get lang() { return lang; },
    // 시작 화면에서 게임 장면이 보이는 칸(무대 기준 px: x, y, w, h). 위쪽 알림 줄(48px)과 아래 판(.dock)을 뺀 자리.
    // 시작 화면이 숨어 있으면 null. 게임은 시작 장면을 이 칸 가운데에 그리면 판·알림에 가리지 않는다.
    get sceneRect() {
      const st = $('.start'); if (st.classList.contains('hidden')) return null;
      const sr = stage.getBoundingClientRect(); const dr = st.querySelector('.dock').getBoundingClientRect();
      const top = 48; const h = Math.max(0, dr.top - sr.top - top);
      return { x: 0, y: top, w: sr.width, h };
    },
    // 효과음 묶음: tap, good, perfect, combo(n), merge(n), clear, fail, gameover, newbest, coin
    sfx(kind, n) { sfx(kind, n); },
    // 손맛 꾸러미 한 번에: tap|good|perfect|combo|clear|fail|big (+ opts 로 하나씩 끄거나 바꿈)
    feel,
    // 번쩍임(1초에 3번까지만, 넘으면 false). color 'accent' 는 게임 강조색.
    flash,
    // 잠깐 멈춤: cfg.hitstop === true 일 때만, 자동 시험(?notrack, ?test) 중에는 꺼짐. 최대 150ms.
    hitstop,
    get paused() { return performance.now() < stopUntil; },
    get timeScale() { return performance.now() < stopUntil ? 0 : 1; },
    // 0..1: 배경 음악 박자·층 올리기(속도, 단계)
    setIntensity(x) { baseIntensity = Math.max(0, Math.min(1, Number(x) || 0)); applyIntensity(); },
    // 연속(콤보) 피버: 테두리 빛 + 음악 세게
    fever(on) {
      const v = !!on; if (v === feverOn) return;
      feverOn = v; root.classList.toggle('fever', v); applyIntensity();
    },
    // 게임 이벤트 → 매일 미션 진행(이름은 cfg.events 에 적은 것)
    event(name, value = 1) {
      try {
        const fresh = meta.track(cfg.id, best, events, `ev:${name}`, Number(value) || 0);
        if (fresh.length) { missionState = meta.missions(cfg.id, best, events); missionToasts(fresh); }
      } catch { /* */ }
    },
    setScore(n) {
      const up = n > lastScore;
      lastScore = n; scEl.textContent = n;
      if (up) bump(scEl);
    },
    start() {
      const fromOverlay = !inPlay();
      if (!pauseOv.classList.contains('hidden')) closeMenu(false);
      $('.start').classList.add('hidden'); $('.over').classList.add('hidden');
      root.classList.remove('out');
      store.set('mg.last', cfg.id); // 목록 화면 '최근 한 게임'
      cancelAnimationFrame(countRaf); countRaf = 0; stopUntil = 0;
      lastInput = performance.now(); idleDemo.classList.remove('on');
      if (fromOverlay) reveal();
      plays += 1; startedAt = performance.now();
      count(cfg.id, 'play'); if (plays > 1) count(cfg.id, 'replay');
      api.setScore(0);
      baseIntensity = 0; api.fever(false); applyIntensity();
      music.start();
      ads.playStart();
      { const tb = $('.toasts'); if (tb) tb.replaceChildren(); } // 시작 화면 알림(오늘의 선물 등)이 게임 위를 덮지 않게
      cfg.onStart(api);
    },
    over(score, opts = {}) {
      const sec = (performance.now() - startedAt) / 1000;
      // 끝 화면 제목: 다 깬 판이면 게임이 준 글(예: 「10층 클리어!」), 아니면 「게임 오버」. data-t 로 두어 언어를 바꿔도 맞게 다시 그린다
      const ovh = $('.over h2');
      if (ovh) {
        if (opts.titleKey) { ovh.dataset.t = opts.titleKey; ovh.dataset.n = opts.n ?? ''; } else { ovh.dataset.t = 'gameOver'; delete ovh.dataset.n; }
        ovh.textContent = t(ovh.dataset.t, { n: ovh.dataset.n });
        ovh.classList.toggle('won', !!opts.won);
      }
      count(cfg.id, durBucket(sec));
      const isBest = score > best;
      if (isBest) { best = score; store.set(bestKey, best); $('.bs').textContent = best; }
      const fresh = isBest && score > 0;
      mood = fresh || opts.won ? 'happy' : 'sad';
      $('.fbs').textContent = best;
      $('.newbest').classList.toggle('hidden', !fresh);
      const ov = $('.over');
      if (!pauseOv.classList.contains('hidden')) closeMenu(false);
      root.classList.add('out');
      idleDemo.classList.remove('on'); stopUntil = 0;
      ov.classList.toggle('isbest', fresh);
      ov.classList.remove('hidden');
      $('.fs').dataset.final = score; // 시험 도구용: 세는 중에도 최종 점수
      countUp($('.fs'), score, 260);
      kick();
      if (fresh) { burstConfetti(); sfx('newbest'); }
      api.fever(false); music.stop(1.4);
      // 친구 도전 도장
      if (vs) { const vr = $('.vsres'); const win = score > vs; vr.textContent = t(win ? 'vsWin' : 'vsLose'); vr.className = `vsres ${win ? 'win' : 'lose'}`; }
      // 매일 미션
      ads.playStop();
      const done = meta.track(cfg.id, best, events, 'round', score);
      missionState = meta.missions(cfg.id, best, events);
      renderMissions(done);
      missionToasts(done);
      if (plays === 2) maybeA2hs();
      // 게임이 이어 하기를 주고 보상형 광고를 볼 수 있을 때만 한 판에 한 번 보인다
      $('.revive').classList.toggle('hidden', !(cfg.reward && typeof cfg.reward.continue === 'function' && ads.canReward('continue')));
    },
  };
  $('.play').onclick = () => api.start();
  // 광고를 띄울 차례가 아니면(지금은 늘) 그 자리에서 바로 시작한다
  $('.again').onclick = () => { const w = ads.between('restart'); if (w) w.then(() => api.start()); else api.start(); };
  // 보상형 광고를 끝까지 본 뒤에만 같은 판을 이어 간다(판 수·집계는 늘리지 않는다)
  $('.revive').onclick = () => {
    $('.revive').classList.add('hidden');
    ads.reward('continue').then((ok) => {
      if (!ok) return;
      $('.over').classList.add('hidden');
      root.classList.remove('out');
      music.start();
      cfg.reward.continue(api);
    });
  };
  $('.share').onclick = () => {
    count(cfg.id, 'share');
    const fresh = meta.track(cfg.id, best, events, 'share', 1);
    if (fresh.length) { missionState = meta.missions(cfg.id, best, events); renderMissions(); missionToasts(fresh); }
    shareCard(cfg, t, lastScore, best);
  };

  function maybeA2hs() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    // 안내 글이 아이폰 사파리 순서라 아이폰에서만 보인다(안드로이드 크롬은 스스로 설치 안내를 띄운다).
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    if (ios && !standalone && !store.get('mg.a2hsShown', false)) { store.set('mg.a2hsShown', true); $('.a2hs').classList.remove('hidden'); setTimeout(() => $('.a2hs').classList.add('hidden'), 7000); }
  }

  if ('serviceWorker' in navigator && tracking) navigator.serviceWorker.register('sw.js').catch(() => {});
  // 포털 묶음에서만 켜지는 칸(우리 사이트·none 에서는 모두 꺼져 있다): 목록 링크·공유 단추 숨기기
  if (ads.flags.hideHubLink) root.querySelectorAll('a.home, a.home2').forEach((a) => a.remove());
  if (ads.flags.hideShare) root.querySelectorAll('.share').forEach((b) => b.remove());
  ads.loadingDone();
  if (QS.has('test')) window.__mgShell = api; // 시험 도구가 손맛 꾸러미를 불러 볼 수 있게(?test 일 때만)
  return api;
}

// ---------- 마스코트 사진(모음집용) ----------
function mascotFn(cfg) {
  return cfg.drawMascot ? cfg.drawMascot : (c, s, md, tt) => placeholderMascot(c, s * 0.93, md, tt, cfg.accent);
}
function takeSnap(id, drawM) {
  try {
    const B = 160; const c = document.createElement('canvas'); c.width = B; c.height = B;
    const g = c.getContext('2d'); g.translate(B / 2, B / 2);
    drawM(g, B * 0.54, 'hello', 0.35, null);
    meta.saveSnap(id, c);
  } catch (e) { console.warn(e); }
}
// ?snap: 목록 화면이 숨은 틀로 불러 마스코트 사진만 찍는다. 게임 화면은 띄우지 않는다.
function snapMode(cfg) {
  // 게임 코드가 그대로 돌아도 오류가 없게 보이지 않는 실제 크기 무대를 준다
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:700px;visibility:hidden';
  const canvas = document.createElement('canvas'); holder.appendChild(canvas);
  (document.body || document.documentElement).appendChild(holder);
  // 게임 모듈이 다 읽힌 뒤에 찍는다(그리기 함수가 아래쪽 변수를 쓸 수 있음)
  setTimeout(() => {
    takeSnap(cfg.id, mascotFn(cfg));
    try { if (window.parent && window.parent !== window) window.parent.postMessage({ mgSnap: cfg.id }, location.origin); } catch { /* */ }
  }, 250);
  const noop = () => {};
  return { canvas, t: (k) => k, lang: 'en', setScore: noop, start: noop, over: noop, sfx: noop, setIntensity: noop, fever: noop, event: noop, feel: noop, flash: () => false, hitstop: () => false, paused: false, timeScale: 1 };
}

// ---------- 캔버스 크기 맞추기 ----------
// 그리기 배율은 최대 2(3배 화면에서도 2로 그려 휴대폰 부담을 줄인다)
export function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  canvas.style.width = `${r.width}px`; canvas.style.height = `${r.height}px`;
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: r.width, h: r.height };
}

// ---------- 점수 카드 ----------
function rrect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function fitFont(g, text, weight, size, maxW) {
  let s = size; g.font = `${weight} ${s}px system-ui, -apple-system, sans-serif`;
  while (s > 20 && g.measureText(text).width > maxW) { s -= 4; g.font = `${weight} ${s}px system-ui, -apple-system, sans-serif`; }
  return s;
}

export function drawShareCard(cfg, t, score, best) {
  const variant = meta.variantOf(cfg.id);
  const W = 1080; const H = 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  // 바탕: 세로 그라데이션 + 강조색 빛 두 군데
  const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, shade(cfg.color, 0.08)); grd.addColorStop(0.55, cfg.color); grd.addColorStop(1, '#07070f');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const glow = (x, y, r, a) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, cfg.accent); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  glow(W / 2, 330, 420, 0.28); glow(W / 2, 860, 520, 0.22);
  // 반짝이 점
  g.fillStyle = '#fff';
  for (let i = 0; i < 46; i += 1) { const x = (i * 397) % W; const y = (i * 631) % H; g.globalAlpha = 0.08 + ((i * 7) % 10) / 60; g.beginPath(); g.arc(x, y, 1.5 + (i % 3), 0, 6.283); g.fill(); }
  g.globalAlpha = 1;
  if (cfg.drawCardArt) { g.save(); try { cfg.drawCardArt(g, W, H); } catch (e) { console.warn(e); } g.restore(); }
  // 마스코트
  g.save(); g.translate(W / 2, 300);
  try { meta.paintMascot(g, mascotFn(cfg), { s: 300, mood: 'happy', t: 0.6, box: 620, dpr: 1, variant }); } catch (e) { console.warn(e); }
  g.restore();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  // 게임 이름(강조색 그라데이션)
  fitFont(g, cfg.name, 900, 104, W - 160);
  const tg = g.createLinearGradient(0, 500, 0, 600); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, cfg.accent);
  g.fillStyle = tg; g.fillText(cfg.name, W / 2, 598);
  g.fillStyle = '#fff'; g.globalAlpha = 0.78; fitFont(g, t('subtitle'), 600, 42, W - 200); g.fillText(t('subtitle'), W / 2, 662); g.globalAlpha = 1;
  // 점수 판
  rrect(g, 120, 720, W - 240, 360, 56); g.fillStyle = 'rgba(8,8,24,.42)'; g.fill(); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill();
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.14)'; g.stroke();
  g.save(); g.shadowColor = cfg.accent; g.shadowBlur = 70;
  fitFont(g, String(score), 900, 260, W - 320); g.fillStyle = cfg.accent; g.fillText(String(score), W / 2, 970); g.restore();
  // 최고 알약
  const bestTxt = `${t('best')} ${best}`; g.font = '800 44px system-ui, sans-serif';
  const bw = g.measureText(bestTxt).width + 120; rrect(g, (W - bw) / 2, 1010, bw, 76, 38); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
  g.fillStyle = cfg.accent; g.beginPath(); g.arc((W - bw) / 2 + 48, 1048, 14, 0, 6.283); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(bestTxt, (W - bw) / 2 + 80, 1064); g.textAlign = 'center';
  // 도전 + 주소
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18; g.shadowOffsetY = 4; g.fillStyle = '#fff'; fitFont(g, t('challenge'), 800, 58, W - 160); g.fillText(t('challenge'), W / 2, 1180); g.restore();
  const shortUrl = location.host + location.pathname.replace(/index\.html$/, '');
  g.font = '600 34px system-ui, sans-serif'; const uw = Math.min(W - 120, g.measureText(shortUrl).width + 70);
  rrect(g, (W - uw) / 2, 1226, uw, 62, 31); g.fillStyle = cfg.accent; g.globalAlpha = 0.9; g.fill(); g.globalAlpha = 1;
  g.fillStyle = '#111'; g.fillText(shortUrl, W / 2, 1268, W - 160);
  // AI 그림이 들어간 게임(cfg.aiArt)은 중국 본토판(간체)에만 오른쪽 위에 AI生成 표시(글자 높이 60px 이상, 6-12 규칙).
  // 한국어·영어판에는 AI 문구를 넣지 않는다(2026-12-06 의환 님, 원칙 4-2).
  if (cfg.aiArt && document.documentElement.lang === 'zh-CN') {
    const lab = t('aiMade'); g.font = '900 64px system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle';
    const lw = g.measureText(lab).width + 56;
    rrect(g, W - 40 - lw, 40, lw, 96, 30); g.fillStyle = 'rgba(0,0,0,.62)'; g.fill();
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
    g.fillStyle = '#fff'; g.fillText(lab, W - 40 - 28, 90);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  }
  return c;
}

async function shareCard(cfg, t, score, best) {
  const c = drawShareCard(cfg, t, score, best);
  const text = t('shareText', { score, game: cfg.name });
  // 친구 도전: 주소에 내 점수를 달아 보낸다(받은 사람 시작 화면에 "N점 넘기기 도전!")
  const url = location.origin + location.pathname.replace(/index\.html$/, '') + (score > 0 ? `?vs=${score}` : '');
  const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
  const file = new File([blob], `${cfg.id}-${score}.png`, { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${text} ${url}` }); return; }
    if (navigator.share) { await navigator.share({ text, url }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  try { await navigator.clipboard.writeText(`${text} ${url}`); } catch { /* */ }
}

// 위아래 두 손 흔들림 없이 쓰는 입력: 화면 어디든 누르면 한 번
export function onTap(el, fn) {
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(e); }, { passive: false });
}
