// 코드로 만든 배경 음악과 효과음. 바깥 파일 없음. 어떤 경우에도 오류를 던지지 않는다(소리 못 내도 게임은 돈다).
// 음악 약속: cfg.music = { bpm, key, scale: 'major'|'minor'|'pentatonic', mood: 'calm'|'bright'|'drive'|'dreamy' }
// 8마디 반복곡: 베이스 + 화음(패드·건반) + 가벼운 멜로디(+ 박자 가벼운 타악기). 부드러운 음색, 낮은 소리, 저역 필터와 압축기.
// 효과음: sfx(kind, n) 5음계, 음높이 ±3%, 동시 8개까지. 근거: docs/정한 것.md 2026-11-30·12-01.

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } },
};

let ctx = null; let master = null; let musicBus = null; let musicLP = null; let echo = null; let sfxBus = null; let noiseBuf = null;
let adMuted = false; let adPrevGain = 0.9;

// 소리판은 사용자가 처음 누를 때 만든다(자동 재생 규칙). 그 전에는 null.
export function audioCtx(create = true) {
  if (ctx || !create) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 4; comp.attack.value = 0.006; comp.release.value = 0.25;
    master = ctx.createGain(); master.gain.value = adMuted ? 0 : adPrevGain;
    master.connect(comp); comp.connect(ctx.destination);
    musicLP = ctx.createBiquadFilter(); musicLP.type = 'lowpass'; musicLP.frequency.value = 1700; musicLP.Q.value = 0.4;
    musicBus = ctx.createGain(); musicBus.gain.value = 0;
    musicLP.connect(musicBus); musicBus.connect(master);
    // 멜로디에만 거는 가벼운 메아리
    const d = ctx.createDelay(1); d.delayTime.value = 0.33; const fb = ctx.createGain(); fb.gain.value = 0.22; const wet = ctx.createGain(); wet.gain.value = 0.3;
    const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 1400;
    d.connect(dlp); dlp.connect(fb); fb.connect(d); dlp.connect(wet); wet.connect(musicLP);
    echo = d;
    sfxBus = ctx.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.25), ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i += 1) ch[i] = Math.random() * 2 - 1;
  } catch { ctx = null; }
  return ctx;
}

// 아이폰: 첫 터치에서 소리판을 깨운다(빈 소리 한 번).
export function unlock() {
  try {
    const c = audioCtx(); if (!c) return;
    if (c.state !== 'running') { const p = c.resume(); if (p && p.catch) p.catch(() => {}); }
    if (!unlock.done) {
      const b = c.createBuffer(1, 1, 22050); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
      unlock.done = true;
    }
  } catch { /* */ }
}
unlock.done = false;

// 광고가 도는 동안만 전체 소리를 0으로 내리고 끝나면 광고 전 값으로 되돌린다(사용자 설정은 그대로).
export function setAdMute(on) {
  try {
    if (on) {
      if (!adMuted && master) adPrevGain = master.gain.value;
      adMuted = true;
      if (master) master.gain.value = 0;
    } else if (adMuted) {
      adMuted = false;
      if (master) master.gain.value = adPrevGain;
    }
  } catch { /* */ }
}

const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];

// 아주 작은 씨앗 난수(게임마다 같은 곡이 나오게)
function rng(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// 분위기별 화음 진행(음계 몇 번째 음 위의 화음, 8마디)
const PROG = {
  major: {
    calm: [[0, 5, 3, 4, 0, 5, 3, 4], [0, 3, 5, 4, 0, 3, 4, 0]],
    bright: [[0, 4, 5, 3, 0, 4, 3, 4], [0, 3, 4, 0, 5, 3, 4, 4]],
    drive: [[5, 3, 0, 4, 5, 3, 0, 4], [0, 4, 5, 3, 0, 4, 5, 3]],
    dreamy: [[0, 3, 0, 3, 5, 3, 1, 4], [0, 2, 3, 3, 0, 2, 1, 4]],
  },
  minor: {
    calm: [[0, 5, 2, 6, 0, 5, 3, 4], [0, 3, 5, 6, 0, 3, 6, 0]],
    bright: [[0, 6, 5, 6, 0, 6, 5, 4], [5, 6, 0, 0, 5, 6, 2, 4]],
    drive: [[0, 5, 2, 6, 0, 5, 2, 6], [0, 0, 5, 5, 3, 3, 6, 6]],
    dreamy: [[0, 5, 0, 5, 3, 5, 6, 6], [0, 2, 5, 6, 0, 2, 3, 6]],
  },
};
// 멜로디 리듬(8분음표 칸: [시작, 길이])
const RHY = {
  sparse: [[[0, 3], [4, 4]], [[0, 2], [2, 2], [4, 4]], [[0, 6]], [[2, 2], [4, 2], [6, 2]], [[0, 2], [3, 1], [4, 4]]],
  mid: [[[0, 2], [2, 1], [3, 1], [4, 4]], [[0, 1], [1, 1], [2, 2], [4, 2], [6, 2]], [[0, 3], [3, 1], [4, 2], [6, 2]], [[0, 2], [2, 2], [4, 3]], [[0, 1], [2, 1], [3, 1], [4, 2], [6, 1]]],
};

function buildSong(spec, seed) {
  const r = rng(seed);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const mode = spec.scale === 'minor' ? 'minor' : 'major';
  const mood = PROG.major[spec.mood] ? spec.mood : 'calm';
  const sc = mode === 'minor' ? MINOR : MAJOR;
  const root = 48 + (NOTE[spec.key] ?? 0); // C3 근처
  const prog = pick(PROG[mode][mood]);
  const deg = (d) => root + 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7];
  const seventh = mood === 'dreamy';
  const chords = prog.map((d) => {
    const tones = [deg(d), deg(d + 2), deg(d + 4)]; if (seventh) tones.push(deg(d + 6));
    // 화음은 55~70 사이로 모은다(부드럽게 이어지도록)
    return tones.map((m) => { let x = m; while (x < 55) x += 12; while (x > 70) x -= 12; return x; }).sort((a, b) => a - b);
  });
  const bass = prog.map((d) => { let m = deg(d); while (m > 47) m -= 12; while (m < 36) m += 12; return m; });
  const fifth = prog.map((d) => { let m = deg(d + 4); while (m > 52) m -= 12; while (m < 38) m += 12; return m; });
  // 멜로디: 5음계만 쓰고, 강박은 화음 음으로
  const pent = mode === 'minor' ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
  const pool = []; for (let m = 64; m <= 81; m += 1) if (pent.includes(((m - root) % 12 + 12) % 12)) pool.push(m);
  let idx = Math.floor(pool.length / 2) - 1; let prevM = -1;
  const rhy = (mood === 'calm' || mood === 'dreamy') ? RHY.sparse : RHY.mid;
  const bars = [];
  const genBar = (b, last) => {
    const pat = last ? [[0, 6]] : pick(rhy);
    const notes = [];
    for (const [s, len] of pat) {
      if (last) {
        const rootPc = ((root % 12) + 12) % 12;
        let best = 0; let bd = 99;
        pool.forEach((m, i) => { if (m % 12 === rootPc && Math.abs(i - idx) < bd) { bd = Math.abs(i - idx); best = i; } });
        idx = best;
      } else {
        const mid = (pool.length - 1) / 2;
        idx += pick([-2, -1, -1, 1, 1, 2, 3, -3]) + (idx < mid - 2 ? 1 : idx > mid + 2 ? -1 : 0); // 가운데로 살짝 끌림
        idx = Math.max(1, Math.min(pool.length - 2, idx));
        if (s === 0) {
          // 마디 첫 음은 화음 음으로(바로 앞 음과 같지 않게)
          const pcs = chords[b].map((m) => m % 12);
          let bi = idx; let bd = 99;
          pool.forEach((m, i) => { if (pcs.includes(m % 12) && m !== prevM && Math.abs(i - idx) < bd) { bd = Math.abs(i - idx); bi = i; } });
          idx = bi;
        }
        if (pool[idx] === prevM) idx = idx <= 1 ? idx + 1 : idx >= pool.length - 2 ? idx - 1 : idx + (r() < 0.5 ? -1 : 1);
      }
      prevM = pool[idx];
      notes.push({ s, len, m: pool[idx] });
    }
    return notes;
  };
  for (let b = 0; b < 4; b += 1) bars.push(genBar(b, false));
  // 뒤 네 마디: 앞 두 마디를 되풀이, 셋째는 새로, 끝은 으뜸음으로 쉼
  bars.push(bars[0].map((n) => ({ ...n })), bars[1].map((n) => ({ ...n })), genBar(6, false), genBar(7, true));
  return { mood, chords, bass, fifth, mel: bars, bpm: Math.max(60, Math.min(150, spec.bpm || 96)), rootM: root };
}

// ---------- 악기 ----------
function env(g, t, peak, a, hold, rel) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  if (hold > 0) g.gain.setValueAtTime(peak, t + a + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + Math.max(0, hold) + rel);
}
function osc(type, freq, t, end, dest, detune = 0) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); if (detune) o.detune.value = detune;
  o.connect(dest); o.start(t); o.stop(end + 0.05);
  return o;
}
function voice(t, m, dur, { type = 'sine', vol = 0.05, a = 0.01, rel = 0.25, dest = musicLP, layer = null, detune = 0 }) {
  const g = ctx.createGain(); env(g, t, vol, a, Math.max(0, dur - a), rel); g.connect(dest);
  osc(type, mtof(m), t, t + dur + rel, g, detune);
  if (layer) osc(layer, mtof(m), t, t + dur + rel, g, -detune || 5);
  return g;
}
function kick(t, vol) {
  const g = ctx.createGain(); env(g, t, vol, 0.004, 0, 0.16); g.connect(musicLP);
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  o.connect(g); o.start(t); o.stop(t + 0.2);
}
function hat(t, vol) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
  const g = ctx.createGain(); env(g, t, vol, 0.002, 0, 0.05);
  s.connect(hp); hp.connect(g); g.connect(musicBus); s.start(t); s.stop(t + 0.08);
}

// ---------- 배경 음악 ----------
export const music = {
  on: store.get('mg.music', true),
  song: null, playing: false, step: 0, next: 0, loop: 0, timer: 0, intensity: 0, target: 0, vol: 0.32,
  setSpec(spec, seed = 'mg') { try { this.song = buildSong(spec || {}, `${seed}|${spec && spec.key}|${spec && spec.mood}`); } catch { this.song = null; } },
  toggle() { this.on = !this.on; store.set('mg.music', this.on); if (!this.on) this.stop(0.3); return this.on; },
  start() {
    try {
      if (!this.on || !this.song) return;
      const c = audioCtx(); if (!c) return;
      unlock(); clearTimeout(this.stopT);
      const now = c.currentTime;
      musicBus.gain.cancelScheduledValues(now); musicBus.gain.setValueAtTime(musicBus.gain.value, now); musicBus.gain.linearRampToValueAtTime(this.vol, now + 0.8);
      if (this.playing) return;
      this.playing = true; this.step = 0; this.loop = 0; this.next = now + 0.08;
      clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 30); this.tick();
    } catch { /* */ }
  },
  stop(fade = 0.8) {
    try {
      clearTimeout(this.stopT);
      if (!ctx || !this.playing) { this.playing = false; return; }
      const now = ctx.currentTime;
      musicBus.gain.cancelScheduledValues(now); musicBus.gain.setValueAtTime(musicBus.gain.value, now); musicBus.gain.linearRampToValueAtTime(0.0001, now + fade);
      this.stopT = setTimeout(() => { if (musicBus.gain.value < 0.01 || !this.on) { clearInterval(this.timer); this.playing = false; } }, fade * 1000 + 80);
    } catch { /* */ }
  },
  setIntensity(x) { this.target = Math.max(0, Math.min(1, Number(x) || 0)); },
  tick() {
    try {
      if (!ctx || !this.song) return;
      if (ctx.state !== 'running') { this.next = ctx.currentTime + 0.05; return; }
      this.intensity += (this.target - this.intensity) * 0.08;
      if (musicLP) musicLP.frequency.setTargetAtTime(1700 + 1500 * this.intensity, ctx.currentTime, 0.3);
      if (this.next < ctx.currentTime - 0.3) this.next = ctx.currentTime + 0.05; // 오래 멈췄다 돌아옴
      while (this.next < ctx.currentTime + 0.14) {
        this.play16(this.step, this.next);
        const bpm = this.song.bpm * (1 + 0.12 * this.intensity);
        this.next += 60 / bpm / 4;
        this.step += 1; if (this.step >= 128) { this.step = 0; this.loop += 1; }
      }
    } catch { /* */ }
  },
  play16(step, t) {
    const S = this.song; const bar = step >> 4; const s16 = step & 15; const beat16 = 60 / S.bpm / 4;
    const hi = this.intensity > 0.5;
    const ch = S.chords[bar];
    const mood = S.mood;
    // 화음
    if (s16 === 0) {
      const padVol = mood === 'bright' || mood === 'drive' ? 0.018 : 0.03;
      ch.forEach((m) => voice(t, m, beat16 * 15, { type: 'triangle', layer: 'sine', vol: padVol, a: mood === 'dreamy' ? 0.6 : 0.35, rel: 0.7, detune: 6 }));
    }
    if ((mood === 'bright' && (s16 === 4 || s16 === 12)) || (mood === 'drive' && (s16 === 6 || s16 === 14))) {
      ch.forEach((m) => voice(t, m + 12, beat16 * 1.5, { type: 'sine', vol: 0.022, a: 0.005, rel: 0.18 }));
    }
    // 베이스
    const bpat = { calm: [0, 8], bright: [0, 4, 8, 12], drive: [0, 2, 4, 6, 8, 10, 12, 14], dreamy: [0] }[mood];
    if (bpat.includes(s16)) {
      const m = (mood === 'bright' && (s16 === 4 || s16 === 12)) ? S.fifth[bar] : S.bass[bar];
      const len = { calm: 7, bright: 3, drive: 1.6, dreamy: 15 }[mood];
      voice(t, m, beat16 * len, { type: 'triangle', vol: mood === 'drive' ? 0.11 : 0.13, a: 0.012, rel: 0.12 });
    }
    // 타악기(밝음·질주만, 피버 때는 조용한 곡도 살짝)
    if (mood === 'drive' || mood === 'bright') {
      if (s16 % 4 === 0 && (mood === 'drive' || s16 % 8 === 0)) kick(t, 0.16);
      if (s16 % 4 === 2) hat(t, 0.018);
      if (hi && s16 % 2 === 1) hat(t, 0.01);
    } else if (hi && s16 % 4 === 2) hat(t, 0.012);
    // 피버 층: 화음 아르페지오
    if (hi && s16 % 2 === 0) {
      const m = ch[(s16 >> 1) % ch.length] + 12;
      voice(t, m, beat16 * 0.9, { type: 'sine', vol: 0.018 * Math.min(1, this.intensity * 1.4), a: 0.004, rel: 0.12 });
    }
    // 멜로디: 짝수 바퀴는 다, 홀수 바퀴는 뒤 네 마디만(숨 쉬기)
    if (s16 % 2 === 0 && (this.loop % 2 === 0 || bar >= 4)) {
      const e8 = s16 >> 1;
      for (const n of S.mel[bar]) if (n.s === e8) {
        const g = voice(t, n.m, beat16 * 2 * n.len * 0.92, { type: 'sine', layer: 'triangle', vol: 0.032, a: 0.015, rel: 0.3, detune: 3 });
        try { if (echo && (mood === 'calm' || mood === 'dreamy')) g.connect(echo); } catch { /* */ }
      }
    }
  },
};

// 화면이 가려지면 소리판을 쉬게 한다(배터리). 돌아오면 다시.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    try {
      if (!ctx) return;
      if (document.hidden) { if (ctx.state === 'running') ctx.suspend().catch(() => {}); } else if (unlock.done) ctx.resume().catch(() => {});
    } catch { /* */ }
  });
}

// ---------- 효과음 ----------
let voices = 0;
const sfxState = { muted: false, root: 72 };
export function setSfxMuted(m) { sfxState.muted = !!m; }
export function setSfxKey(key) { const n = NOTE[key]; if (n !== undefined) sfxState.root = 72 + n - (n > 6 ? 12 : 0); }
const PENT = [0, 2, 4, 7, 9];
const pent = (i) => sfxState.root + 12 * Math.floor(i / 5) + PENT[((i % 5) + 5) % 5];

function blip(t, m, { type = 'sine', vol = 0.12, dur = 0.09, a = 0.004, glide = 0, layer = null }) {
  if (voices >= 8) return;
  voices += 1;
  const f = mtof(m) * (1 + (Math.random() * 2 - 1) * 0.03);
  const g = ctx.createGain(); env(g, t, vol, a, 0, dur); g.connect(sfxBus);
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * glide), t + dur);
  o.connect(g); o.start(t); o.stop(t + a + dur + 0.03);
  o.onended = () => { voices = Math.max(0, voices - 1); };
  if (layer) { const o2 = ctx.createOscillator(); o2.type = layer; o2.frequency.setValueAtTime(f * 2, t); const g2 = ctx.createGain(); env(g2, t, vol * 0.25, a, 0, dur * 0.7); o2.connect(g2); g2.connect(sfxBus); o2.start(t); o2.stop(t + a + dur + 0.03); }
}

export function sfx(kind, n = 0) {
  try {
    if (sfxState.muted) return;
    const c = audioCtx(); if (!c) return;
    if (c.state !== 'running') { const p = c.resume(); if (p && p.catch) p.catch(() => {}); }
    const t = c.currentTime + 0.005;
    switch (kind) {
      case 'tap': blip(t, pent(5), { vol: 0.07, dur: 0.05 }); break;
      case 'good': blip(t, pent(5), { type: 'triangle', vol: 0.09 }); blip(t + 0.06, pent(7), { type: 'triangle', vol: 0.08 }); break;
      case 'perfect': [5, 7, 10].forEach((k, i) => blip(t + i * 0.055, pent(k), { type: 'triangle', vol: 0.09, dur: 0.12, layer: 'sine' })); break;
      case 'combo': { const k = 4 + Math.min(12, Math.max(0, n | 0)); blip(t, pent(k), { type: 'triangle', vol: 0.09, dur: 0.1 }); blip(t + 0.05, pent(k + 2), { vol: 0.06, dur: 0.12 }); break; }
      case 'merge': blip(t, pent(4 + Math.min(8, n | 0)), { vol: 0.11, dur: 0.14, glide: 1.5 }); break;
      case 'clear': [3, 5, 7, 10].forEach((k, i) => blip(t + i * 0.05, pent(k), { type: 'triangle', vol: 0.08, dur: 0.14 })); break;
      case 'fail': blip(t, pent(2), { type: 'triangle', vol: 0.11, dur: 0.22, glide: 0.6 }); break;
      case 'gameover': [4, 2, 0].forEach((k, i) => blip(t + i * 0.13, pent(k), { type: 'triangle', vol: 0.09, dur: 0.22 })); break;
      case 'newbest': [5, 7, 9, 10].forEach((k, i) => blip(t + i * 0.09, pent(k), { type: 'triangle', vol: 0.1, dur: i === 3 ? 0.36 : 0.13, layer: 'sine' })); break;
      case 'coin': blip(t, pent(9), { type: 'square', vol: 0.035, dur: 0.06 }); blip(t + 0.07, pent(12), { type: 'square', vol: 0.035, dur: 0.16 }); break;
      default: blip(t, pent(5), { vol: 0.06, dur: 0.06 });
    }
  } catch { /* */ }
}

// 시험 도구용: 소리 크기 재기
export function _nodes() { return { ctx, master, musicBus, sfxBus }; }
