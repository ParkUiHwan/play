// 마스코트 「등불이(임시 코드 이름 lampkin)」 — 카드 탑 오르기 전용, 전부 캔버스로 직접 그린 원본(바깥 그림·글꼴 없음).
// 이름은 상표 확인 전이라 화면에 쓰지 않는다. 코드 안 이름만 lampkin.
// 모습: 작은 유리 등불이 몸. 1.6등신쯤 통통한 배불뚝이 유리 + 뭉툭한 짧은 팔다리(심지 천 빛깔).
//  · 바뀌지 않는 상징: 구리 뚜껑(둥근 지붕 + 고리 손잡이 + 숨구멍 셋 + 리벳 둘). 표정이 바뀌어도 뚜껑은 늘 같은 모양·같은 자리.
//  · 유리 안 불빛은 불꽃이 아니라 말랑한 빛 알갱이(둥근 빛 덩이 + 떠다니는 빛 부스러기 셋)이고, 얼굴 뒤에서 은은하게 비친다.
//  · 눈·입은 유리면에 그린다. 불빛이 어두우면 유리가 잿빛 보라로 가라앉고 밝으면 따뜻한 크림빛이 된다.
// 표정 7: idle hello happy(승리) sad(짐) worried(체력 낮음) focus(우두머리) sleepy(쉬는 곳)
// 깜빡임: 눈 깜빡임은 3.4초에 한 번, 불빛 일렁임은 초당 2번 이하(번쩍임 규칙). 줄어든 움직임이면 일렁임·흔들림을 끈다.
export const LAMPKIN_MOODS = ['idle', 'hello', 'happy', 'sad', 'worried', 'focus', 'sleepy'];

const TAU = Math.PI * 2;
const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = {
  cap0: '#f0a062', cap1: '#c4682f', cap2: '#7d3b1b', line: '#4a2616', ink: '#2b1a14',
  cloth0: '#f6e9c9', cloth1: '#dcc48f', rim: 'rgba(255,244,214,.6)',
};
// 상황마다 불빛 밝기(0 꺼질 듯 ~ 1.3 활활). o.glow 로 덮어쓸 수 있다(지도 화면은 남은 기름으로).
const GLOW = { idle: 0.78, hello: 1, happy: 1.25, sad: 0.24, worried: 0.5, focus: 1.1, sleepy: 0.34 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function mix(a, b, k) { const p = hex(a); const q = hex(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k)).join(',')})`; }

function star4(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU - Math.PI / 2; const q = i % 2 ? r * 0.32 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath();
}

export function drawLampkin(g, s, mood = 'idle', t = 0, o = {}) {
  const m = GLOW[mood] !== undefined ? mood : 'idle';
  const k = s * 0.9;
  const look = clamp(o.look || 0, -1, 1);
  let glow = o.glow !== undefined ? clamp(o.glow, 0.12, 1.3) : GLOW[m];
  if (!RM) { // 불빛 일렁임: 가장 빠른 것도 초당 1.5번
    if (m === 'worried') glow *= 0.86 + 0.14 * Math.sin(t * 9.4);
    else if (m === 'sleepy') glow *= 0.9 + 0.1 * Math.sin(t * 1.7);
    else glow *= 0.97 + 0.03 * Math.sin(t * 3.1);
  }
  const lv = clamp(glow, 0, 1);
  const up = m === 'happy'; const sad = m === 'sad'; const worried = m === 'worried'; const focus = m === 'focus'; const sleepy = m === 'sleepy';
  const breath = Math.sin(t * (sleepy ? 1.5 : 2.4)) * (sleepy ? 0.03 : 0.018);
  let hop = 0; let tilt = 0; let jx = 0;
  if (m === 'happy') { hop = Math.abs(Math.sin(t * 6)) * s * 0.07; tilt = Math.sin(t * 6) * 0.03; }
  else if (m === 'hello') tilt = Math.sin(t * 2.2) * 0.05;
  else if (worried) jx = RM ? 0 : Math.sin(t * 20) * s * 0.006;
  else if (sad) tilt = 0.07;
  else if (sleepy) tilt = -0.08 + Math.sin(t * 1.5) * 0.02;
  else if (focus) tilt = 0;
  if (RM) hop *= 0.3;
  const lw = Math.max(1.2, s * 0.024);
  const line = (w = 1, col = C.line) => { g.strokeStyle = col; g.lineWidth = lw * w; g.stroke(); };

  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  // 바깥 후광(불빛이 밝을수록 넓게)
  const halo = g.createRadialGradient(0, k * 0.04, k * 0.1, 0, k * 0.04, k * (0.62 + 0.3 * lv));
  halo.addColorStop(0, `rgba(255,205,110,${0.34 * lv})`); halo.addColorStop(1, 'rgba(255,170,70,0)');
  g.fillStyle = halo; g.beginPath(); g.arc(0, k * 0.04, k * (0.62 + 0.3 * lv), 0, TAU); g.fill();
  // 그림자
  g.fillStyle = `rgba(40,24,16,${0.26 - Math.min(0.14, hop / s)})`;
  g.beginPath(); g.ellipse(0, k * 0.5, Math.max(1, k * (0.3 - (hop / k) * 0.6)), k * 0.05, 0, 0, TAU); g.fill();
  g.translate(jx, -hop); g.translate(0, k * 0.4); g.rotate(tilt); g.translate(0, -k * 0.4);

  // 발 둘
  for (const d of [-1, 1]) { g.fillStyle = C.cloth1; g.beginPath(); g.ellipse(d * k * 0.14, k * 0.45, k * 0.095, k * 0.055, 0, 0, TAU); g.fill(); line(); }
  // 팔 둘(뭉툭)
  const wave = Math.sin(t * 9);
  const arm = (d, ang) => { g.save(); g.translate(d * k * 0.33, k * 0.1); g.rotate(ang); g.fillStyle = C.cloth0; g.beginPath(); g.ellipse(0, k * 0.075, k * 0.06, k * 0.095, 0, 0, TAU); g.fill(); line(); g.restore(); };
  const rest = (d) => (sad ? -d * 0.1 : worried ? -d * 0.62 : focus ? -d * 0.78 : sleepy ? -d * 0.2 : -d * 0.4);
  arm(-1, up ? 2.5 + wave * 0.15 : rest(-1));
  arm(1, m === 'hello' ? -2.35 + wave * 0.4 : up ? -2.5 - wave * 0.15 : rest(1));

  // ---- 유리 몸 ----
  const gy = 1 + breath; // 숨쉬기: 유리가 살짝 늘었다 줄었다
  const glass = () => {
    g.beginPath(); g.moveTo(-0.29 * k, -0.25 * k * gy); g.lineTo(0.29 * k, -0.25 * k * gy);
    g.bezierCurveTo(0.41 * k, -0.12 * k * gy, 0.41 * k, 0.18 * k * gy, 0.27 * k, 0.33 * k * gy);
    g.quadraticCurveTo(0, 0.39 * k * gy, -0.27 * k, 0.33 * k * gy);
    g.bezierCurveTo(-0.41 * k, 0.18 * k * gy, -0.41 * k, -0.12 * k * gy, -0.29 * k, -0.25 * k * gy); g.closePath();
  };
  glass(); g.strokeStyle = C.rim; g.lineWidth = lw * 3; g.stroke(); // 밝은 바깥 테(어두운 바탕에서도 모양이 보이게)
  glass(); g.fillStyle = mix('#7a7fa2', '#fff0c8', clamp(lv * 0.95, 0, 1)); g.fill();
  g.save(); glass(); g.clip();
  // 빛 알갱이(불꽃 아님): 둥근 빛 덩이
  const gr = k * (0.2 + 0.2 * Math.min(glow, 1.3)); const ga = clamp(0.3 + 0.7 * glow, 0, 1);
  const orb = g.createRadialGradient(0, k * 0.07, 0, 0, k * 0.07, gr * 1.45);
  orb.addColorStop(0, `rgba(255,253,232,${ga})`); orb.addColorStop(0.42, `rgba(255,208,118,${ga * 0.85})`); orb.addColorStop(1, 'rgba(255,160,72,0)');
  g.fillStyle = orb; g.fillRect(-k * 0.5, -k * 0.4, k, k * 0.9);
  if (focus) { g.fillStyle = 'rgba(255,255,244,.5)'; g.beginPath(); g.arc(0, k * 0.07, gr * 0.5, 0, TAU); g.fill(); }
  // 떠다니는 빛 부스러기 셋
  for (let i = 0; i < 3; i += 1) {
    const ph = t * (RM ? 0 : 0.6) + i * 2.1; const mx = Math.sin(ph) * k * 0.22; const my = k * 0.06 + Math.cos(ph * 0.8 + i) * k * 0.17;
    g.fillStyle = `rgba(255,250,210,${0.25 + 0.4 * lv})`; g.beginPath(); g.arc(mx, my, k * (0.016 + 0.006 * (i % 2)), 0, TAU); g.fill();
  }
  // 아래쪽 그늘(바닥에 앉은 느낌) + 위쪽 잔 반사
  const sh = g.createLinearGradient(0, k * 0.1, 0, k * 0.36); sh.addColorStop(0, 'rgba(70,32,30,0)'); sh.addColorStop(1, 'rgba(70,32,30,.2)');
  g.fillStyle = sh; g.fillRect(-k * 0.5, k * 0.1, k, k * 0.3);
  g.restore();
  glass(); line(1.15);

  // ---- 얼굴(유리면) ----
  const ey = k * 0.03; const ex = k * 0.125; const lx = look * k * 0.03;
  g.fillStyle = `rgba(240,100,96,${0.3 + 0.12 * lv})`;
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * k * 0.215, ey + k * 0.1, k * 0.05, k * 0.03, 0, 0, TAU); g.fill(); }
  g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineWidth = Math.max(1.5, k * 0.03);
  const blink = (m === 'idle' || m === 'hello' || m === 'focus') && (t % 3.4) > 3.28;
  const eyeOpen = (er, ew, sy = 0) => {
    for (const d of [-1, 1]) {
      g.fillStyle = C.ink; g.beginPath(); g.ellipse(d * ex + lx, ey + sy, k * ew, k * er, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(d * ex + lx - k * 0.012, ey + sy - k * 0.016, k * 0.013, 0, TAU); g.fill();
    }
    g.fillStyle = C.ink;
  };
  if (up) { for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex, ey + k * 0.02, k * 0.042, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
  else if (sleepy) { for (const d of [-1, 1]) { g.beginPath(); g.arc(d * ex, ey - k * 0.012, k * 0.042, Math.PI * 0.12, Math.PI * 0.88); g.stroke(); } }
  else if (blink) { for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex + lx - k * 0.04, ey); g.lineTo(d * ex + lx + k * 0.04, ey); g.stroke(); } }
  else if (focus) eyeOpen(0.036, 0.05);
  else if (worried) eyeOpen(0.056, 0.049);
  else if (sad) eyeOpen(0.044, 0.04, k * 0.02);
  else eyeOpen(0.05, 0.043);
  // 눈썹
  g.lineWidth = Math.max(1.3, k * 0.024);
  if (worried || sad) { const yy = sad ? 0.082 : 0.098; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex + d * k * 0.055, ey - k * (yy - 0.026)); g.lineTo(d * ex - d * k * 0.045, ey - k * (yy + 0.002 + (worried ? 0.018 : -0.012))); g.stroke(); } }
  if (focus) { for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * ex + d * k * 0.06, ey - k * 0.095); g.lineTo(d * ex - d * k * 0.04, ey - k * 0.062); g.stroke(); } }
  // 입
  const my = ey + k * 0.115; g.lineWidth = Math.max(1.4, k * 0.028); g.fillStyle = C.ink;
  if (m === 'hello' || up) {
    const w = up ? 0.075 : 0.055;
    g.beginPath(); g.moveTo(-k * w, my - k * 0.01); g.quadraticCurveTo(0, my + k * w * 1.6, k * w, my - k * 0.01); g.closePath(); g.fill();
    g.fillStyle = '#f0788c'; g.beginPath(); g.ellipse(0, my + k * w * 0.55, k * w * 0.45, k * w * 0.24, 0, 0, TAU); g.fill(); g.fillStyle = C.ink;
  } else if (worried) { g.beginPath(); g.ellipse(0, my + k * 0.006, k * 0.026, k * 0.03, 0, 0, TAU); g.fill(); }
  else if (sad) { g.beginPath(); g.arc(0, my + k * 0.05, k * 0.05, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (focus) { g.beginPath(); g.moveTo(-k * 0.045, my + k * 0.005); g.lineTo(k * 0.045, my + k * 0.005); g.stroke(); }
  else if (sleepy) { const r = k * (0.022 + 0.008 * Math.sin(t * 1.5)); g.beginPath(); g.ellipse(0, my + k * 0.008, r, r * 1.15, 0, 0, TAU); g.fill(); }
  else { g.beginPath(); g.arc(0, my - k * 0.02, k * 0.04, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  // 덧붙임: 눈물(짐), 식은땀(걱정), 졸음 z
  if (sad) { const dy = ((t * 0.55) % 1) * k * 0.06; g.fillStyle = 'rgba(80,170,235,.95)'; g.beginPath(); g.ellipse(ex + k * 0.01, ey + k * 0.085 + dy, k * 0.016, k * 0.026, 0, 0, TAU); g.fill(); }
  if (worried) { const dy = ((t * 0.8) % 1) * k * 0.05; const sx = k * 0.3; const sy = -k * 0.1 + dy; g.fillStyle = 'rgba(110,190,240,.95)'; g.beginPath(); g.moveTo(sx, sy - k * 0.05); g.quadraticCurveTo(sx + k * 0.035, sy, sx, sy + k * 0.012); g.quadraticCurveTo(sx - k * 0.035, sy, sx, sy - k * 0.05); g.fill(); }
  // 유리 반사(얼굴 위가 아니라 왼쪽 가장자리와 오른쪽 아래 한 점)
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = lw * 1.3; g.beginPath(); g.moveTo(-k * 0.31, -k * 0.13 * gy); g.quadraticCurveTo(-k * 0.35, k * 0.02, -k * 0.29, k * 0.17); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-k * 0.3, k * 0.24, k * 0.017, 0, TAU); g.fill();

  // ---- 구리 뚜껑(바뀌지 않는 상징): 손잡이 고리 + 지붕 + 숨구멍 셋 + 띠 + 리벳 둘 ----
  const capY = -0.25 * k * gy;
  g.save(); g.translate(0, capY - (-0.25 * k));
  g.strokeStyle = C.line; g.lineWidth = lw * 3.4; g.beginPath(); g.ellipse(0, -k * 0.5, k * 0.08, k * 0.065, 0, 0, TAU); g.stroke();
  g.strokeStyle = C.cap0; g.lineWidth = lw * 1.6; g.stroke();
  const dome = () => { g.beginPath(); g.moveTo(-0.3 * k, -0.3 * k); g.bezierCurveTo(-0.3 * k, -0.52 * k, 0.3 * k, -0.52 * k, 0.3 * k, -0.3 * k); g.closePath(); };
  dome(); g.strokeStyle = C.rim; g.lineWidth = lw * 3; g.stroke();
  dome(); { const cg = g.createLinearGradient(-0.3 * k, -0.45 * k, 0.3 * k, -0.3 * k); cg.addColorStop(0, C.cap0); cg.addColorStop(0.55, C.cap1); cg.addColorStop(1, C.cap2); g.fillStyle = cg; g.fill(); } line(1.1);
  g.fillStyle = C.cap2; for (const x of [-0.1, 0, 0.1]) { g.beginPath(); g.ellipse(x * k, -0.395 * k, k * 0.017, k * 0.026, 0, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(255,236,200,.7)'; g.lineWidth = lw * 1.1; g.beginPath(); g.moveTo(-0.22 * k, -0.36 * k); g.quadraticCurveTo(-0.2 * k, -0.43 * k, -0.11 * k, -0.45 * k); g.stroke();
  const band = (y, h) => { g.beginPath(); const x = -0.355 * k; const w = 0.71 * k; const r = h / 2; g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); const bg = g.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, C.cap0); bg.addColorStop(1, C.cap2); g.fillStyle = bg; g.fill(); line(1.1); };
  band(-0.325 * k, 0.085 * k);
  g.fillStyle = '#ffe2b8'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 0.27 * k, -0.2825 * k, k * 0.014, 0, TAU); g.fill(); }
  g.restore();
  // 아래 받침(같은 구리)
  { const y = 0.3 * k * gy; g.save(); const x = -0.31 * k; const w = 0.62 * k; const h = 0.085 * k; const r = h / 2; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); const bg = g.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, C.cap1); bg.addColorStop(1, C.cap2); g.fillStyle = bg; g.fill(); line(1.1); g.restore(); }

  // ---- 덧붙임(몸 밖): 반짝(승리), z(쉬는 곳), 집중 고리 ----
  if (up) {
    const kk = 0.5 + 0.5 * Math.sin(t * 6); g.fillStyle = '#ffd24a'; g.strokeStyle = C.line; g.lineWidth = Math.max(1, lw * 0.6);
    for (const [x, y, r] of [[-0.46, -0.28, 0.07 + 0.03 * kk], [0.47, -0.16, 0.085 - 0.03 * kk], [-0.42, 0.18, 0.05 + 0.02 * (1 - kk)]]) { star4(g, x * k, y * k, r * k); g.fill(); g.stroke(); }
  }
  if (sleepy) {
    g.fillStyle = 'rgba(235,240,255,.95)'; g.strokeStyle = C.line; g.lineWidth = Math.max(1, lw * 0.5); g.font = `900 ${Math.round(k * 0.17)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 2; i += 1) { const q = RM ? 0.4 + i * 0.3 : ((t * 0.28 + i * 0.5) % 1); const x = k * (0.34 + q * 0.18); const y = -k * (0.12 + q * 0.34); g.globalAlpha = Math.min(1, (1 - q) * 2.2); g.font = `900 ${Math.round(k * (0.12 + i * 0.05))}px system-ui, sans-serif`; g.strokeText('z', x, y); g.fillText('z', x, y); }
    g.globalAlpha = 1;
  }
  if (focus) {
    const pr = 0.5 + 0.5 * Math.sin(t * 3); g.strokeStyle = `rgba(255,214,120,${0.35 + 0.25 * pr})`; g.lineWidth = lw * 1.4; g.setLineDash([k * 0.05, k * 0.06]);
    g.beginPath(); g.ellipse(0, k * 0.04, k * 0.56 + pr * k * 0.02, k * 0.62 + pr * k * 0.02, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  }
  g.restore();
}
