import { mountShell, fitCanvas, sound, buzz } from '../shared/core.js';

const STR = {
  ko: { subtitle: '스칠수록 점수가 커져요', how: '드래그해서 좌우로 움직여요. 벽에 아슬아슬 스치면 점수가 몇 배! 방패를 먹으면 한 번 막아 줘요. 닿으면 끝이에요.', skim: '아슬!', zone: '구간', shield: '방패!' },
  en: { subtitle: 'Dodge by a hair', how: 'Drag to slide. Skim the walls for big points. Grab a shield to survive one hit. Touch a wall and it’s over!', skim: 'Skim!', zone: 'Zone', shield: 'Shield!' },
  zh: { subtitle: '擦边躲，分更高', how: '拖动左右移动。贴着墙擦过去，分数翻倍！吃到护盾能挡一次。碰到就结束。', skim: '擦边！', zone: '区段', shield: '护盾！' },
};

const TAU = Math.PI * 2;
const R = 12; // 구슬 반지름
const GRAZE = 14; // 구슬 가장자리에서 이만큼 안으로 지나가면 '스침'
const PINK = '#ff4fd8'; const CYAN = '#4ff3ff'; const BG = '#1a1033'; const GOLD = '#fff6a8';
const DPR = Math.min(window.devicePixelRatio || 1, 3);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PMAX = RM ? 90 : 240;

let ui; let ctx; let W = 0; let H = 0;
let ox; let oy; let rows; let parts = []; let floats = []; let hist = []; let score; let mult; let calm; let alive;
let t; let speed; let nextGap; let rowCount; let flash = 0;
let drag = null; const keys = { l: false, r: false };
// 보기 전용 상태(규칙에는 영향 없음)
let bgImg = null; let vigImg = null; let hy = 0; let stars = []; let streaks = []; let shards = [];
let phase = 0; let kick = 0; let shake = 0; let slow = 0; let hpulse = 0; let tier = 0;
let dist = 0; let shield = false; let itemNext = 1100; let zoneShow = 0; let zoneNo = 1; let feverOn = false; let shieldPop = 0; let prevGx = 0;
let vx = 0; let prevOx = 0; let arc = null; let ringK = 0; let dflash = 0; let gflash = 0; let blinkT = 2;

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const ease = (k, dt) => 1 - Math.exp(-k * dt);
function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * DPR)); c.height = Math.max(1, Math.ceil(h * DPR));
  const g = c.getContext('2d'); g.scale(DPR, DPR);
  return { c, g };
}
function rr(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ---------- 미리 그려 두는 빛 조각 ----------
function radial(stops, size = 64) {
  const { c, g } = mk(size, size);
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return c;
}
const SPR = {
  glowC: radial([[0, rgba(CYAN, 0.75)], [0.25, rgba(CYAN, 0.35)], [1, rgba(CYAN, 0)]]),
  glowP: radial([[0, rgba(PINK, 0.8)], [0.3, rgba(PINK, 0.3)], [1, rgba(PINK, 0)]]),
  glowW: radial([[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]),
  glowR: radial([[0, 'rgba(255,60,90,.7)'], [1, 'rgba(255,60,90,0)']]),
  glowB: radial([[0, 'rgba(60,140,255,.7)'], [1, 'rgba(60,140,255,0)']]),
  glowG: radial([[0, rgba(GOLD, 0.9)], [0.3, rgba(GOLD, 0.35)], [1, rgba(GOLD, 0)]]),
};
const spr = (img, x, y, s) => ctx.drawImage(img, x - s / 2, y - s / 2, s, s);

// 배경: 하늘 그라데이션 + 지평선 해 + 먼 산 + 바닥 색. 크기가 바뀔 때만 새로 그린다.
function bakeBg() {
  hy = Math.round(H * 0.24);
  const { c, g } = mk(W, H);
  const sky = g.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, '#05021a'); sky.addColorStop(0.55, '#1d0a45'); sky.addColorStop(1, '#4a1262');
  g.fillStyle = sky; g.fillRect(0, 0, W, hy + 1);
  // 해 뒤 번짐
  const sr = Math.min(W, H) * 0.2; const sx = W / 2;
  const halo = g.createRadialGradient(sx, hy, sr * 0.3, sx, hy, sr * 2.6);
  halo.addColorStop(0, 'rgba(255,90,180,.45)'); halo.addColorStop(0.5, 'rgba(160,40,180,.15)'); halo.addColorStop(1, 'rgba(80,20,120,0)');
  g.fillStyle = halo; g.fillRect(0, 0, W, hy);
  // 줄무늬 해
  const sun = mk(sr * 2, sr * 2);
  const sg = sun.g.createLinearGradient(0, 0, 0, sr * 2);
  sg.addColorStop(0, '#fff3a8'); sg.addColorStop(0.45, '#ff9a6a'); sg.addColorStop(0.8, '#ff3fb4'); sg.addColorStop(1, '#c21ea8');
  sun.g.fillStyle = sg; sun.g.beginPath(); sun.g.arc(sr, sr, sr, 0, TAU); sun.g.fill();
  sun.g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 7; i += 1) { const y = sr * (0.42 + i * 0.12); sun.g.fillRect(0, y, sr * 2, 1 + i * 1.1); }
  g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
  g.drawImage(sun.c, sx - sr, hy - sr * 1.25, sr * 2, sr * 2);
  // 먼 산 두 겹
  const ridge = (base, amp, col, rim, seed) => {
    g.beginPath(); g.moveTo(0, hy);
    for (let x = 0; x <= W + 10; x += 10) {
      const y = base - amp * (0.5 + 0.5 * Math.sin(x * 0.021 + seed) * Math.cos(x * 0.007 + seed * 2)) - amp * 0.35 * Math.abs(Math.sin(x * 0.05 + seed));
      g.lineTo(x, y);
    }
    g.lineTo(W, hy); g.closePath(); g.fillStyle = col; g.fill();
    g.strokeStyle = rim; g.lineWidth = 1; g.stroke();
  };
  ridge(hy, hy * 0.22, '#2a0b4a', 'rgba(255,79,216,.35)', 1.3);
  ridge(hy, hy * 0.12, '#170631', 'rgba(79,243,255,.25)', 4.1);
  g.restore();
  // 바닥
  const fl = g.createLinearGradient(0, hy, 0, H);
  fl.addColorStop(0, '#2b0a4d'); fl.addColorStop(0.25, '#16062e'); fl.addColorStop(1, '#0c0420');
  g.fillStyle = fl; g.fillRect(0, hy, W, H - hy);
  // 지평선 빛줄
  g.save(); g.shadowColor = PINK; g.shadowBlur = 12 * DPR; g.fillStyle = '#ff9be9'; g.fillRect(0, hy - 1, W, 2); g.restore();
  const hz = g.createLinearGradient(0, hy - 30, 0, hy + 40);
  hz.addColorStop(0, 'rgba(255,79,216,0)'); hz.addColorStop(0.45, 'rgba(255,79,216,.28)'); hz.addColorStop(1, 'rgba(255,79,216,0)');
  g.fillStyle = hz; g.fillRect(0, hy - 30, W, 70);
  bgImg = c;
  // 가장자리 어둡게(맨 위에 덮는 판)
  const v = mk(W, H);
  const vg = v.g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(5,0,20,0)'); vg.addColorStop(1, 'rgba(5,0,20,.6)');
  v.g.fillStyle = vg; v.g.fillRect(0, 0, W, H);
  vigImg = v.c;
  stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({ x: Math.random() * W, y: Math.random() * hy, s: Math.random() < 0.15 ? 2 : 1, l: i % 2, tw: Math.random() * TAU });
  }
}

// 벽 한 줄을 통째로 미리 그린다: 유리 막대 + 안쪽 그라데이션 + 네온 테두리(그림자 흐림은 여기서 한 번만).
function bakeRow(r) {
  const pad = 18; const col = r.hue;
  const { c, g } = mk(W + pad * 2, r.h + pad * 2);
  g.translate(pad, pad);
  for (const [a, b] of r.segs) {
    const x0 = Math.max(a, -8); const x1 = Math.min(b, W + 8); const w = x1 - x0;
    if (w <= 0) continue;
    const rad = Math.min(7, r.h / 2);
    g.save(); g.shadowColor = col; g.shadowBlur = 16 * DPR; g.fillStyle = rgba(col, 0.85); rr(g, x0, 0, w, r.h, rad); g.fill(); g.restore();
    const gr = g.createLinearGradient(0, 0, 0, r.h);
    gr.addColorStop(0, rgba(col, 0.85)); gr.addColorStop(0.3, '#3a1470'); gr.addColorStop(0.75, '#1a0838'); gr.addColorStop(1, rgba(col, 0.6));
    g.fillStyle = gr; rr(g, x0 + 1.5, 1.5, w - 3, r.h - 3, rad - 1); g.fill();
    g.save(); rr(g, x0 + 1.5, 1.5, w - 3, r.h - 3, rad - 1); g.clip();
    g.fillStyle = 'rgba(255,255,255,.09)';
    for (let x = x0 + ((r.seed * 37) % 40); x < x1 + 20; x += 44) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 12, 0); g.lineTo(x - 2, r.h); g.lineTo(x - 14, r.h); g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x0 + 6, 3, Math.max(0, w - 12), 1.5);
    g.restore();
    g.strokeStyle = col; g.lineWidth = 1.6; rr(g, x0 + 0.8, 0.8, w - 1.6, r.h - 1.6, rad); g.stroke();
    // 스치는 끝면은 더 밝게
    g.fillStyle = 'rgba(255,255,255,.9)';
    if (a > -8) g.fillRect(x0 + 0.5, 3, 1.5, r.h - 6);
    if (b < W + 8) g.fillRect(x1 - 2, 3, 1.5, r.h - 6);
  }
  r.img = c; r.pad = pad;
}

function resize() {
  ({ ctx, w: W, h: H } = fitCanvas(ui.canvas));
  oy = H - Math.max(70, H * 0.13);
  if (ox !== undefined) ox = Math.max(R, Math.min(W - R, ox));
  if (W > 0 && H > 0) { bakeBg(); if (rows) rows.forEach(bakeRow); }
}

function reset() {
  ox = W / 2; rows = []; parts = []; floats = []; hist = []; score = 0; mult = 1; calm = 0; alive = true;
  t = 0; speed = 170; nextGap = 60; rowCount = 0; flash = 0; drag = null;
  streaks = []; shards = []; kick = 0; shake = 0; slow = 0; hpulse = 0; tier = 0; vx = 0; prevOx = ox; arc = null;
  ringK = 0; dflash = 0; gflash = 0;
  dist = 0; shield = false; itemNext = 1100; zoneShow = 0; zoneNo = 1; shieldPop = 0; prevGx = W / 2; feverOn = false; ui.fever(false);
}

// 줄 하나: 화면 폭을 막고 틈을 남긴다. 4줄마다 한 번은 구슬이 있는 곳을 막아서, 가만히 있으면 반드시 맞는다.
function spawnRow() {
  rowCount += 1;
  const h = 18 + Math.random() * 10;
  const gapW = Math.max(R * 2 + 26, 104 - t * 0.9) + Math.random() * 20;
  const forced = rowCount >= 6 && rowCount % 4 === 2; // 6, 10, 14번째 줄
  const zone = Math.floor((rowCount - 1) / 12) % 4; // 12줄마다 무늬가 바뀐다
  let segs; let gapGx = null; let pillar = false;
  if (rowCount > 3 && Math.random() < (zone === 1 ? 0.5 : 0.28) && !forced) {
    // 떠 있는 블록 한두 개: 옆을 스치기 좋다
    segs = []; const n = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i += 1) {
      const bw = 50 + Math.random() * 70; const x = Math.random() * (W - bw);
      if (!segs.some(([a, b]) => x < b + 40 && x + bw > a - 40)) segs.push([x, x + bw]);
    }
  } else {
    const pick = () => R + 4 + Math.random() * Math.max(1, W - gapW - 2 * R - 8);
    let gx = pick();
    // 구간 3: 틈이 좌우로 번갈아 옮겨 간다(옮기는 폭은 정해져 있음)
    if (zone === 3 && !forced && rowCount > 3) gx = Math.max(R + 4, Math.min(W - gapW - R - 4, prevGx + (rowCount % 2 ? 1 : -1) * W * 0.26));
    prevGx = gx; gapGx = gx;
    if (forced) for (let i = 0; i < 20 && ox > gx - R && ox < gx + gapW + R; i += 1) gx = pick();
    segs = [[-20, gx], [gx + gapW, W + 20]];
    if ((t > 25 || zone === 2) && !forced && Math.random() < (zone === 2 ? 0.55 : 0.35) && gapW > R * 4 + 40) {
      pillar = true;
      // 틈 가운데 기둥: 틈이 둘로 갈린다
      const pw = 16; const px = gx + gapW / 2 - pw / 2;
      segs.splice(1, 0, [px, px + pw]);
    }
  }
  const pal = [[PINK, CYAN], [CYAN, '#9b8bff'], ['#7dffb0', PINK], [GOLD, PINK]][zone];
  const r = { y: -h, h, segs, clear: Infinity, done: false, hue: rowCount % 3 === 0 ? pal[1] : pal[0], seed: rowCount, zap: 0, zs: rowCount > 1 && (rowCount - 1) % 12 === 0 ? Math.floor((rowCount - 1) / 12) + 1 : 0 };
  // 방패: 정해진 거리마다 틈 안에 하나(이미 있으면 건너뜀)
  if (dist >= itemNext && !shield && gapGx !== null) {
    r.item = { x: gapGx + gapW * (pillar ? 0.2 : 0.5), got: false }; itemNext = dist + 1500;
  } else if (dist >= itemNext && shield) itemNext = dist + 600;
  bakeRow(r);
  rows.push(r);
}

function clearance(r) {
  let m = Infinity;
  for (const [a, b] of r.segs) m = Math.min(m, Math.max(a - (ox + R), (ox - R) - b));
  return m;
}

function nearestEdge(r) {
  let best = r.segs[0][0];
  for (const [a, b] of r.segs) for (const e of [a, b]) if (Math.abs(e - ox) < Math.abs(best - ox)) best = e;
  return best;
}

function hit(r) {
  for (const [a, b] of r.segs) {
    const nx = Math.max(a, Math.min(ox, b)); const ny = Math.max(r.y, Math.min(oy, r.y + r.h));
    if ((nx - ox) ** 2 + (ny - oy) ** 2 < R * R) return true;
  }
  return false;
}

function burst(x, y, n, col, sp = 160, kind = 0) {
  if (RM) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * TAU; const v = sp * (0.3 + Math.random());
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + speed * 0.3, life: 0.4 + Math.random() * 0.4, col, kind });
  }
  if (parts.length > PMAX) parts.splice(0, parts.length - PMAX);
}

let last = 0;
function frame(ts) {
  const rdt = Math.min((ts - last) / 1000, 0.05) || 0; last = ts;
  if (ctx && W > 0) {
    if (rows && alive) step(rdt);
    else if (rows) {
      let d = rdt;
      if (slow > 0) { slow -= rdt; d = rdt * 0.22; } // 부딪힌 직후 0.3초 느린 화면
      for (const r of rows) r.y += speed * d * 0.25;
      stepFx(d, rdt);
    } else stepFx(rdt, rdt);
    draw(ts, rdt);
  }
  requestAnimationFrame(frame);
}

function step(dt) {
  t += dt;
  speed = Math.min(170 + t * 7, 560);
  if (keys.l) ox -= 420 * dt;
  if (keys.r) ox += 420 * dt;
  ox = Math.max(R, Math.min(W - R, ox));
  const dy = speed * dt;
  dist += dy;
  nextGap -= dy;
  if (nextGap <= 0) { spawnRow(); nextGap = Math.max(130, 250 - t * 1.6) + Math.random() * 70; }
  calm += dt;
  if (calm > 3.5 && mult > 1) { mult -= 1; calm = 2.2; } // 안전하게만 가면 배수가 줄어든다

  arc = null;
  for (const r of rows) {
    r.y += dy;
    if (r.done) continue;
    if (r.y < oy + R && r.y + r.h > oy - R) {
      if (r.item && !r.item.got && Math.abs(ox - r.item.x) < R + 16) {
        r.item.got = true; shield = true; shieldPop = 1;
        burst(r.item.x, oy, 12, GOLD, 200, 1); sound.beep(880, 0.08, 'triangle', 0.1); ui.feel('good', { sound: false, flash: 'accent' });
        floats.push({ x: ox, y: oy - 40, txt: ui.t('shield'), life: 0.9, big: false });
      }
      if (hit(r)) {
        if (shield) {
          shield = false; r.done = true; shieldPop = 1; gflash = 1; slow = 0.12;
          burst(ox, oy, 24, GOLD, 280); burst(ox, oy, 10, '#ffffff', 200, 1);
          sound.beep(300, 0.12, 'square', 0.1); ui.feel('big', { sound: false });
          continue;
        }
        die(); return;
      }
      const c = clearance(r);
      if (c < r.clear) r.clear = c;
      if (c < GRAZE) {
        const ex = nearestEdge(r);
        arc = { x: ex, y: Math.max(r.y + 2, Math.min(oy, r.y + r.h - 2)), col: r.hue };
        r.zap = 1;
        if (Math.random() < 0.7) burst(ex, oy, 1, GOLD, 120, 1);
      }
    }
    if (r.y > oy + R) {
      r.done = true;
      if (r.clear < GRAZE) {
        const pts = 3 * mult;
        score += pts; calm = 0;
        floats.push({ x: ox, y: oy - 40, txt: `+${pts}`, life: 0.9, big: true });
        burst(ox, oy, 14, r.hue, 200);
        burst(ox, oy, 6, GOLD, 260, 1);
        mult = Math.min(8, mult + 1); flash = 1; gflash = 1;
        ui.event('perfect', 1); ui.event('combo', mult);
        sound.beep(660 + mult * 90, 0.07, 'triangle', 0.12); buzz(10);
      } else {
        score += 1;
        floats.push({ x: ox, y: oy - 30, txt: '+1', life: 0.6, big: false });
        sound.beep(420, 0.03, 'sine', 0.05);
      }
      ui.setScore(score);
    }
  }
  for (const r of rows) if (r.zs && r.y > H * 0.22 && !r.zsDone) { r.zsDone = true; zoneNo = r.zs + 1; zoneShow = 1.6; hpulse = 1; ui.feel('combo', { n: 3, flash: false }); }
  const wantFever = mult >= 4;
  if (wantFever !== feverOn) { feverOn = wantFever; ui.fever(wantFever); }
  rows = rows.filter((r) => r.y < H + 40);
  // 속도 단계가 오르면 지평선이 번쩍이고 화면이 살짝 당겨진다
  const nt = Math.floor((speed - 170) / 70);
  if (nt > tier) { tier = nt; hpulse = 1; kick = 1; sound.beep(220 + tier * 40, 0.12, 'sine', 0.05); }
  // 꼬리: 지난 자리를 아래로 흘려보낸다
  // (밧줄처럼 앞 마디를 늦게 따라가서 부드럽게 휜다)
  const gap = 6 + speed * 0.012;
  if (!hist.length) for (let i = 0; i < 16; i += 1) hist.push({ x: ox, y: oy + i * gap });
  hist[0].x = ox; hist[0].y = oy;
  for (let i = 1; i < hist.length; i += 1) { const p = hist[i]; p.x += (hist[i - 1].x - p.x) * ease(32, dt); p.y = oy + i * gap; }
  const v = dt > 0 ? (ox - prevOx) / dt : 0; prevOx = ox;
  vx += (v - vx) * ease(14, dt);
  // 속도선
  const sk = (speed - 230) / 330;
  if (sk > 0 && !RM && Math.random() < sk * 1.4) {
    streaks.push({ x: Math.random() * W, y: -40, len: 30 + Math.random() * 70 * sk, a: 0.15 + Math.random() * 0.35 * sk });
    if (streaks.length > 40) streaks.shift();
  }
  for (const s of streaks) s.y += speed * 2.6 * dt;
  streaks = streaks.filter((s) => s.y - s.len < H);
  stepFx(dt, dt);
}

function stepFx(dt, rdt) {
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96 ** (dt * 60); p.life -= dt; }
  parts = parts.filter((p) => p.life > 0);
  for (const s of shards) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; s.rot += s.vr * dt; s.life -= dt * 0.9;
  }
  shards = shards.filter((s) => s.life > 0);
  for (const f of floats) { f.y -= 50 * dt; f.life -= dt; }
  floats = floats.filter((f) => f.life > 0);
  if (rows) for (const r of rows) r.zap = Math.max(0, r.zap - rdt * 4);
  flash = Math.max(0, flash - dt * 3);
  gflash = Math.max(0, gflash - rdt * 4);
  dflash = Math.max(0, dflash - rdt * 2.2);
  kick = Math.max(0, kick - rdt * 1.6);
  hpulse = Math.max(0, hpulse - rdt * 1.2);
  zoneShow = Math.max(0, zoneShow - rdt); shieldPop = Math.max(0, shieldPop - rdt * 2.5);
  shake = Math.max(0, shake - rdt * 2.5);
  blinkT -= rdt; if (blinkT < -0.12) blinkT = 2 + Math.random() * 3;
  const target = mult > 1 ? 1 : 0;
  ringK += (target - ringK) * ease(10, rdt);
}

function die() {
  alive = false; drag = null; arc = null; ui.fever(false); feverOn = false;
  ui.feel('fail', { sound: false, flash: false, vibrate: false });
  burst(ox, oy, 34, PINK, 260); burst(ox, oy, 18, '#ffffff', 180); burst(ox, oy, 10, CYAN, 320);
  const n = RM ? 6 : 14;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * TAU + Math.random() * 0.4; const v = 120 + Math.random() * 220;
    shards.push({
      x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 14,
      s: 4 + Math.random() * 7, life: 1, col: i % 3 === 0 ? PINK : (i % 3 === 1 ? CYAN : '#ffffff'),
    });
  }
  slow = 0.3; shake = RM ? 0.3 : 1; dflash = 1; hist = [];
  sound.beep(150, 0.35, 'sawtooth', 0.12); buzz(90);
  setTimeout(() => ui.over(score), 700);
}

// ---------- 그리기 ----------
function drawFloor(scrollV, rdt) {
  phase = (phase + (scrollV * rdt) / 230) % 1;
  const fh = H - hy; const vxp = W / 2;
  ctx.save();
  ctx.lineWidth = 1;
  // 가로줄: 멀수록 촘촘(원근)
  const N = 11;
  for (let i = 0; i < N; i += 1) {
    const u = (i + phase) / N; const y = hy + fh * u * u * u;
    ctx.strokeStyle = rgba(PINK, 0.05 + u * 0.28);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // 세로줄: 한 점으로 모인다
  ctx.strokeStyle = rgba(PINK, 0.16);
  ctx.beginPath();
  const st = W / 7;
  for (let i = -10; i <= 10; i += 1) {
    ctx.moveTo(vxp + i * st * 0.12, hy); ctx.lineTo(vxp + i * st * 1.6, H);
  }
  ctx.stroke();
  ctx.restore();
}

function drawStars(ts, scrollV, rdt) {
  ctx.globalCompositeOperation = 'lighter';
  for (const s of stars) {
    s.y += scrollV * rdt * (s.l ? 0.035 : 0.015);
    if (s.y > hy) { s.y = 0; s.x = Math.random() * W; }
    const a = (0.35 + 0.35 * Math.sin(ts / 600 + s.tw)) * Math.min(1, (hy - s.y) / (hy * 0.4));
    ctx.fillStyle = s.l ? `rgba(200,240,255,${a})` : `rgba(255,190,240,${a * 0.8})`;
    ctx.fillRect(s.x, s.y, s.s, s.s);
  }
  ctx.globalCompositeOperation = 'source-over';
}

function drawArc() {
  if (!arc) return;
  const dx = arc.x - ox; const sx = ox + Math.sign(dx || 1) * R; const sy = oy;
  const ex = arc.x; const ey = arc.y;
  const n = 6; const pts = [[sx, sy]];
  for (let i = 1; i < n; i += 1) {
    const k = i / n; pts.push([sx + (ex - sx) * k + (Math.random() - 0.5) * 3, sy + (ey - sy) * k + (Math.random() - 0.5) * 9]);
  }
  pts.push([ex, ey]);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineJoin = 'round';
  [[6, rgba(arc.col, 0.35)], [2.5, rgba(GOLD, 0.8)], [1, '#ffffff']].forEach(([lw, col]) => {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  });
  spr(SPR.glowG, ex, ey, 34 + Math.random() * 10);
  spr(SPR.glowW, ex, ey, 12);
  ctx.globalCompositeOperation = 'source-over';
}

function drawTrail() {
  if (!alive || hist.length < 3) return;
  const n = hist.length;
  const L = []; const Rt = [];
  for (let i = 0; i < n; i += 1) {
    const p = hist[i]; const q = hist[Math.min(n - 1, i + 1)]; const o = hist[Math.max(0, i - 1)];
    let tx = q.x - o.x; let ty = q.y - o.y; const len = Math.hypot(tx, ty) || 1; tx /= len; ty /= len;
    const w = R * 0.95 * (1 - i / n) ** 0.8;
    L.push([p.x - ty * w, p.y + tx * w]); Rt.push([p.x + ty * w, p.y - tx * w]);
  }
  const end = hist[n - 1];
  const gr = ctx.createLinearGradient(ox, oy, end.x, end.y + 1);
  gr.addColorStop(0, rgba(CYAN, 0.85)); gr.addColorStop(0.45, rgba(PINK, 0.5)); gr.addColorStop(1, rgba(PINK, 0));
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = gr; ctx.beginPath();
  L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  for (let i = n - 1; i >= 0; i -= 1) ctx.lineTo(Rt[i][0], Rt[i][1]);
  ctx.closePath(); ctx.fill();
  // 꼬리를 따라 옅어지는 빛 알갱이
  for (let i = 1; i < n; i += 2) {
    const k = 1 - i / n; ctx.globalAlpha = 0.55 * k;
    spr(i < n / 2 ? SPR.glowC : SPR.glowP, hist[i].x, hist[i].y, R * (1.5 + 2.5 * k));
  }
  ctx.globalAlpha = 1;
  // 가운데 밝은 심
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < Math.min(n, 6); i += 1) (i ? ctx.lineTo(hist[i].x, hist[i].y) : ctx.moveTo(hist[i].x, hist[i].y));
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}

function drawComet(ts) {
  if (!alive) return;
  // 꼬리 방향(아래로, 움직이는 반대쪽으로 기운다)
  const lean = Math.max(-0.9, Math.min(0.9, -vx / 700));
  const tx = Math.sin(lean); const ty = Math.cos(lean);
  ctx.globalCompositeOperation = 'lighter';
  if (gflash > 0) { // 색 갈라짐 번쩍
    ctx.globalAlpha = gflash; spr(SPR.glowR, ox - 5 * gflash, oy, R * 5); spr(SPR.glowB, ox + 5 * gflash, oy, R * 5); ctx.globalAlpha = 1;
  }
  spr(mult > 1 ? SPR.glowP : SPR.glowC, ox, oy, R * (6 + flash * 3 + Math.sin(ts / 140) * 0.4));
  ctx.globalCompositeOperation = 'source-over';
  // 물방울 몸
  ctx.save(); ctx.translate(ox, oy);
  const st = 1 + Math.min(0.2, Math.abs(vx) / 3000);
  ctx.rotate(Math.atan2(-tx, ty));
  ctx.scale(1 / st, st);
  const body = ctx.createRadialGradient(-R * 0.3, -R * 0.35, 1, 0, 0, R * 1.6);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.45, '#d8fbff'); body.addColorStop(1, mult > 1 ? '#ff8ae6' : CYAN);
  ctx.fillStyle = body; ctx.beginPath();
  ctx.arc(0, 0, R, Math.PI, 0); // 앞(위) 반원
  ctx.quadraticCurveTo(R, R * 0.9, 0, R * 1.9);
  ctx.quadraticCurveTo(-R, R * 0.9, -R, 0);
  ctx.fill();
  ctx.restore();
  // 눈: 움직이는 쪽을 본다
  const look = Math.max(-2.5, Math.min(2.5, vx / 120));
  const ex = ox + look; const ey = oy - 1.5;
  ctx.fillStyle = '#1a1033';
  if (blinkT < 0) { ctx.fillRect(ex - 6, ey, 4, 1.6); ctx.fillRect(ex + 2, ey, 4, 1.6); } else {
    ctx.beginPath(); ctx.arc(ex - 4, ey, 2, 0, TAU); ctx.arc(ex + 4, ey, 2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(ex - 4.2, ey - 1.4, 1, 1); ctx.fillRect(ex + 3.8, ey - 1.4, 1, 1);
  }
}

function drawRing(ts) {
  if (!alive) return;
  const rad = R + 9 + flash * 4;
  ctx.lineCap = 'round';
  if (shield || shieldPop > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba(GOLD, shield ? 0.55 + Math.sin(ts / 120) * 0.15 : shieldPop * 0.6); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ox, oy, rad + 11 + (shield ? 0 : (1 - shieldPop) * 18), 0, TAU); ctx.stroke();
    ctx.fillStyle = rgba(GOLD, 0.1); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  // 배수 칸: 7칸 중 (mult-1)칸 채움
  const segs = 7; const gap = 0.12; const a0 = -Math.PI / 2;
  for (let i = 0; i < segs; i += 1) {
    const s = a0 + (i / segs) * TAU + gap / 2; const e = a0 + ((i + 1) / segs) * TAU - gap / 2;
    const on = i < mult - 1;
    ctx.strokeStyle = on ? (i === mult - 2 && flash > 0 ? '#ffffff' : PINK) : 'rgba(255,255,255,.12)';
    ctx.lineWidth = on ? 3 : 2;
    ctx.beginPath(); ctx.arc(ox, oy, rad, s, e); ctx.stroke();
  }
  // 배수가 줄어들기까지 남은 시간: 바깥 얇은 고리
  if (ringK > 0.02 && mult > 1) {
    const k = Math.max(0, 1 - calm / 3.5);
    ctx.globalAlpha = ringK * (k < 0.3 ? 0.5 + 0.5 * Math.sin(ts / 60) : 1);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(ox, oy, rad + 5, a0, a0 + TAU * k); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawShards() {
  for (const s of shards) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
    ctx.globalAlpha = Math.min(1, s.life * 1.5);
    ctx.fillStyle = s.col;
    ctx.beginPath(); ctx.moveTo(0, -s.s); ctx.lineTo(s.s * 0.7, s.s * 0.6); ctx.lineTo(-s.s * 0.6, s.s * 0.4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function draw(ts, rdt) {
  const scrollV = rows ? (alive ? speed : speed * 0.15) : 90;
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * 12 * shake, (Math.random() - 0.5) * 12 * shake);
  if (bgImg) ctx.drawImage(bgImg, -6, -6, W + 12, H + 12);
  drawStars(ts, scrollV, rdt);
  drawFloor(scrollV, rdt);
  if (hpulse > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = hpulse; ctx.drawImage(SPR.glowP, -W * 0.2, hy - 50, W * 1.4, 100); ctx.fillStyle = '#fff'; ctx.fillRect(0, hy - 1, W, 2 * hpulse);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  if (rows) {
    ctx.strokeStyle = 'rgba(200,240,255,1)'; ctx.lineWidth = 1.2;
    ctx.globalCompositeOperation = 'lighter';
    for (const s of streaks) { ctx.globalAlpha = s.a; ctx.beginPath(); ctx.moveTo(s.x, s.y - s.len); ctx.lineTo(s.x, s.y); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    // 빨라질수록 살짝 당겨 보인다(시야)
    const zoom = 1 + Math.min(1, Math.max(0, (speed - 170) / 390)) * 0.035 + kick * 0.02;
    ctx.save();
    ctx.translate(W / 2, oy); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -oy);
    for (const r of rows) {
      ctx.drawImage(r.img, -r.pad, r.y - r.pad, W + r.pad * 2, r.h + r.pad * 2);
      if (r.item && !r.item.got) {
        const ix = r.item.x; const iy = r.y + r.h / 2; const bob = Math.sin(ts / 220) * 2;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; spr(SPR.glowG, ix, iy + bob, 46); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = GOLD; ctx.fillStyle = 'rgba(255,246,168,.22)'; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU - Math.PI / 2; const px = ix + Math.cos(a) * 11; const py = iy + bob + Math.sin(a) * 11; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      if (r.zap > 0) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = r.zap * 0.45;
        ctx.drawImage(r.img, -r.pad, r.y - r.pad, W + r.pad * 2, r.h + r.pad * 2);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    }
    if (gflash > 0) { // 벽도 잠깐 색이 갈라진다
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = gflash * 0.3;
      for (const r of rows) { ctx.drawImage(r.img, -r.pad + 3 * gflash, r.y - r.pad, W + r.pad * 2, r.h + r.pad * 2); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    drawArc();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      ctx.globalAlpha = Math.min(1, p.life * 2.5);
      if (p.kind === 1) { ctx.strokeStyle = p.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); } else {
        ctx.fillStyle = p.col; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    drawTrail();
    drawComet(ts);
    drawRing(ts);
    drawShards();
    ctx.restore();
    if (vigImg) ctx.drawImage(vigImg, -6, -6, W + 12, H + 12);

    // 떠오르는 점수
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const f of floats) {
      const a = Math.min(1, f.life * 2); const pop = f.big ? 1 + Math.max(0, f.life - 0.7) * 2.5 : 1;
      ctx.globalAlpha = a;
      if (f.big) {
        ctx.globalCompositeOperation = 'lighter'; spr(SPR.glowP, f.x, f.y, 70); ctx.globalCompositeOperation = 'source-over';
        ctx.font = `900 ${Math.round(26 * pop)}px system-ui, sans-serif`; ctx.fillStyle = GOLD; ctx.fillText(f.txt, f.x, f.y);
        ctx.font = '800 12px system-ui, sans-serif'; ctx.fillStyle = '#ffd0f5'; ctx.fillText(ui.t('skim'), f.x, f.y - 22);
      } else {
        ctx.font = '800 14px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText(f.txt, f.x, f.y);
      }
    }
    ctx.globalAlpha = 1;

    if (alive) {
      ctx.font = '800 12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,208,245,.55)'; ctx.textAlign = 'left'; ctx.fillText(`${ui.t('zone')} ${zoneNo}`, 14, 26); ctx.textAlign = 'center';
      if (zoneShow > 0) { ctx.globalAlpha = Math.min(1, zoneShow * 2); ctx.font = '900 26px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(`${ui.t('zone')} ${zoneNo}`, W / 2, H * 0.36); ctx.globalAlpha = 1; }
    }
    // 배수: 위 가운데 큰 숫자
    if (mult > 1 && alive) {
      const s = 1 + flash * 0.4;
      ctx.fillStyle = 'rgba(14,3,32,.62)'; rr(ctx, W / 2 - 48, 14, 96, 62, 20); ctx.fill();
      ctx.strokeStyle = rgba(PINK, 0.5); ctx.lineWidth = 1; rr(ctx, W / 2 - 48, 14, 96, 62, 20); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; spr(SPR.glowP, W / 2, 40, 110 * s); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.font = `italic 900 ${Math.round(34 * s)}px system-ui, sans-serif`;
      const tg = ctx.createLinearGradient(0, 22, 0, 58); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#ffb3f0');
      ctx.fillStyle = tg; ctx.fillText(`×${mult}`, W / 2, 40);
      const k = Math.max(0, 1 - calm / 3.5);
      ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(ctx, W / 2 - 30, 64, 60, 4, 2); ctx.fill();
      if (k > 0) { ctx.fillStyle = PINK; rr(ctx, W / 2 - 30, 64, 60 * k, 4, 2); ctx.fill(); }
    }
  }
  if (!rows && vigImg) ctx.drawImage(vigImg, -6, -6, W + 12, H + 12);
  ctx.restore();
  if (gflash > 0) { // 스침 성공: 화면 전체 분홍 번쩍
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = gflash * 0.12; ctx.fillStyle = PINK; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  if (dflash > 0) { // 부딪힘: 흰 번쩍 뒤 짧은 붉은 기
    ctx.globalAlpha = Math.min(1, dflash) * 0.5; ctx.fillStyle = dflash > 0.75 ? '#ffffff' : '#ff3366'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
}

// ---------- 마스코트 「혜성」 ----------
function drawMascot(g, s, mood, tt) {
  const u = s / 2;
  const happy = mood === 'happy'; const sad = mood === 'sad';
  const bob = happy ? -Math.abs(Math.sin(tt * 6)) * u * 0.18 : Math.sin(tt * 2.2) * u * 0.05 + (sad ? u * 0.08 : 0);
  g.save(); g.translate(u * 0.22, -u * 0.22 + bob);
  const hr = u * 0.42;
  // 꼬리: 아래 왼쪽으로 흔들리는 리본
  const base = sad ? Math.PI * 0.62 : Math.PI * 0.74;
  const wag = Math.sin(tt * (mood === 'hello' ? 6 : 3.5)) * (sad ? 0.05 : 0.14);
  const len = u * (sad ? 1.0 : 1.25);
  const pts = [];
  for (let i = 0; i <= 10; i += 1) {
    const k = i / 10; const a = base + wag * k * 2 + Math.sin(tt * 5 - k * 4) * 0.08 * k;
    pts.push([Math.cos(a) * len * k, Math.sin(a) * len * k, hr * (1 - k) ** 0.9]);
  }
  const tg = g.createLinearGradient(0, 0, pts[10][0], pts[10][1]);
  tg.addColorStop(0, rgba(CYAN, 0.95)); tg.addColorStop(0.5, rgba(PINK, 0.65)); tg.addColorStop(1, rgba(PINK, 0));
  g.fillStyle = tg; g.beginPath();
  pts.forEach(([x, y, w], i) => {
    const a = base + Math.PI / 2; const px = x + Math.cos(a) * w; const py = y + Math.sin(a) * w;
    if (i) g.lineTo(px, py); else g.moveTo(px, py);
  });
  for (let i = 10; i >= 0; i -= 1) { const [x, y, w] = pts[i]; const a = base - Math.PI / 2; g.lineTo(x + Math.cos(a) * w, y + Math.sin(a) * w); }
  g.closePath(); g.fill();
  // 빛 번짐
  const glow = g.createRadialGradient(0, 0, hr * 0.5, 0, 0, hr * 2.4);
  glow.addColorStop(0, rgba(sad ? '#9fc8ff' : CYAN, sad ? 0.35 : 0.55)); glow.addColorStop(1, rgba(CYAN, 0));
  g.fillStyle = glow; g.beginPath(); g.arc(0, 0, hr * 2.4, 0, TAU); g.fill();
  // 몸
  const body = g.createRadialGradient(-hr * 0.35, -hr * 0.4, 1, 0, 0, hr * 1.3);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.5, '#dafcff'); body.addColorStop(1, sad ? '#8fb6e8' : CYAN);
  g.fillStyle = body; g.beginPath(); g.arc(0, 0, hr, 0, TAU); g.fill();
  // 볼
  g.fillStyle = 'rgba(255,79,216,.45)';
  g.beginPath(); g.ellipse(-hr * 0.55, hr * 0.25, hr * 0.16, hr * 0.1, 0, 0, TAU); g.ellipse(hr * 0.55, hr * 0.25, hr * 0.16, hr * 0.1, 0, 0, TAU); g.fill();
  // 눈과 입
  g.fillStyle = '#1a1033'; g.strokeStyle = '#1a1033'; g.lineCap = 'round'; g.lineWidth = Math.max(1.5, hr * 0.12);
  const ey = sad ? hr * 0.02 : -hr * 0.08; const ex = hr * 0.32; const blink = (tt % 3.4) > 3.25;
  if (happy) {
    g.beginPath(); g.arc(-ex, ey + hr * 0.06, hr * 0.14, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(ex, ey + hr * 0.06, hr * 0.14, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(0, hr * 0.22, hr * 0.2, 0.1 * Math.PI, 0.9 * Math.PI); g.fill();
  } else {
    if (blink) { g.beginPath(); g.moveTo(-ex - hr * 0.1, ey); g.lineTo(-ex + hr * 0.1, ey); g.moveTo(ex - hr * 0.1, ey); g.lineTo(ex + hr * 0.1, ey); g.stroke(); } else {
      g.beginPath(); g.arc(-ex, ey, hr * 0.12, 0, TAU); g.arc(ex, ey, hr * 0.12, 0, TAU); g.fill();
    }
    if (sad) {
      g.beginPath(); g.moveTo(-ex - hr * 0.14, ey - hr * 0.28); g.lineTo(-ex + hr * 0.1, ey - hr * 0.2); g.moveTo(ex + hr * 0.14, ey - hr * 0.28); g.lineTo(ex - hr * 0.1, ey - hr * 0.2); g.stroke();
      g.beginPath(); g.arc(0, hr * 0.42, hr * 0.14, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
    } else {
      g.beginPath(); g.arc(0, hr * 0.2, hr * 0.13, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    }
  }
  // 반짝이(기쁠 때)
  if (happy) {
    g.fillStyle = GOLD;
    for (let i = 0; i < 3; i += 1) {
      const a = tt * 2 + (i * TAU) / 3; const d = hr * 1.7; const ss = hr * 0.18 * (0.6 + 0.4 * Math.sin(tt * 8 + i));
      const x = Math.cos(a) * d; const y = Math.sin(a) * d * 0.7;
      g.beginPath(); g.moveTo(x, y - ss); g.lineTo(x + ss * 0.3, y); g.lineTo(x, y + ss); g.lineTo(x - ss * 0.3, y); g.closePath(); g.fill();
    }
  }
  g.restore();
}

// ---------- 입력: 화면 어디서든 끌면, 손가락이 움직인 만큼 구슬이 따라간다 ----------
function down(e) {
  e.preventDefault();
  if (!alive || !rows) return;
  try { ui.canvas.setPointerCapture(e.pointerId); } catch { /* */ }
  drag = { id: e.pointerId, x: e.clientX, ox };
}
function move(e) {
  if (!drag || e.pointerId !== drag.id) return;
  e.preventDefault();
  if (alive) ox = Math.max(R, Math.min(W - R, drag.ox + (e.clientX - drag.x) * 1.25));
}
function up(e) { if (drag && e.pointerId === drag.id) drag = null; }

ui = mountShell({
  id: 'graze', name: 'Skimdash', color: BG, accent: PINK, strings: STR,
  demo: 'drag-x', drawMascot,
  music: { bpm: 126, key: 'E', scale: 'minor', mood: 'drive' }, events: ['perfect', 'combo'],
  onStart() { resize(); reset(); },
  drawCardArt(g, CW, CH) {
    g.save();
    // 지평선 해와 원근 격자
    const hzy = CH * 0.62; const sr = 230;
    const halo = g.createRadialGradient(CW / 2, hzy, 40, CW / 2, hzy, 700);
    halo.addColorStop(0, 'rgba(255,90,180,.35)'); halo.addColorStop(1, 'rgba(255,90,180,0)');
    g.fillStyle = halo; g.fillRect(0, 0, CW, CH);
    g.save(); g.beginPath(); g.rect(0, 0, CW, hzy); g.clip();
    const sg = g.createLinearGradient(0, hzy - sr * 1.2, 0, hzy);
    sg.addColorStop(0, 'rgba(255,243,168,.55)'); sg.addColorStop(1, 'rgba(255,63,180,.55)');
    g.fillStyle = sg; g.beginPath(); g.arc(CW / 2, hzy - sr * 0.25, sr, 0, TAU); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(255,79,216,.35)'; g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i < 9; i += 1) { const u = i / 9; const y = hzy + (CH - hzy) * u * u; g.moveTo(0, y); g.lineTo(CW, y); }
    for (let i = -8; i <= 8; i += 1) { g.moveTo(CW / 2 + i * 20, hzy); g.lineTo(CW / 2 + i * 260, CH); }
    g.stroke();
    g.restore();
  },
});
ui.canvas.style.touchAction = 'none';
ui.canvas.addEventListener('pointerdown', down, { passive: false });
ui.canvas.addEventListener('pointermove', move, { passive: false });
ui.canvas.addEventListener('pointerup', up);
ui.canvas.addEventListener('pointercancel', up);
document.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft') { keys.l = true; e.preventDefault(); }
  if (e.code === 'ArrowRight') { keys.r = true; e.preventDefault(); }
});
document.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft') keys.l = false;
  if (e.code === 'ArrowRight') keys.r = false;
});
resize();
window.addEventListener('resize', resize);
requestAnimationFrame(frame);
