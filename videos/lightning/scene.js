// Anime look: cel-shaded clouds, rim light, speed lines, impact frames. All 2D canvas, so it renders fast.
window.THEME = { bg: '#12081f', ink: '#ffffff', accent: '#C9A2FF', kinetic: true, glow: '#9a5cff', keyColor: '#d9b3ff', keyGlow: '#8a2bff' };
const HOOD = { hood: 1, pal: { trim: '#f0b95a', silver: '#f0b95a', inner: '#2b0f6e' } }, BARE = { pal: { silver: '#f0b95a' } };
window.GRADE = T => { // film look: vignette, so the edges fall into darkness
  const g = ctx.createRadialGradient(W / 2, 820, 480, W / 2, 900, 1250); g.addColorStop(0, 'rgba(5,2,16,0)'); g.addColorStop(1, 'rgba(5,2,16,.88)'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
};
const said = (L, w) => (L.words.find(x => x.w.toLowerCase().replace(/[^a-z]/g, '') === w) || { s: 0 }).s;
// Night sky with stars and slow aurora curtains
function aurora(t, warm = 1) {
  const g = ctx.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, '#050a24'); g.addColorStop(.45, '#0d2c55'); g.addColorStop(.75, '#2a6a80'); g.addColorStop(1, warm ? '#e8b765' : '#5b3a9e'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  const r = rng(99); for (let i = 0; i < 170; i++) { const x = r() * W, y = r() * 1000, s = .8 + r() * 2.2; ctx.globalAlpha = .35 + .6 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, s, s); } ctx.globalAlpha = 1;
  add(() => { for (const [k, col] of ['40,230,150', '120,70,255', '30,190,220'].entries()) for (let x = -40; x < W + 60; x += 18) { const y = 330 + k * 120 + Math.sin(x * .006 + t * .5 + k * 2) * 130 + Math.sin(x * .017 - t * .7) * 40, h = 420 + 120 * Math.sin(x * .02 + t + k), a = .10 + .06 * Math.sin(x * .05 + t * 1.6 + k * 3); const q = ctx.createLinearGradient(0, y - h, 0, y + 60); q.addColorStop(0, `rgba(${col},0)`); q.addColorStop(.8, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = q; ctx.fillRect(x, y - h, 19, h + 60); } });
}
function spire(x, y, s) { at(x, y, s, 0, () => { cel(P2('M-70 900 L-54 170 L-80 170 L-80 130 L-40 130 L-26 0 L26 0 L40 130 L80 130 L80 170 L54 170 L70 900 Z'), '#0e0a22', '#f0b95a', 6, 3); for (let k = 0; k < 5; k++) { ctx.fillStyle = '#ffcf7a'; ctx.fillRect(-9, 220 + k * 120, 18, 46); } }); }
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0), ((s ^ s >>> 13) >>> 0) / 4294967296);
const add = fn => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
const P2 = d => new Path2D(d);
function glow(x, y, r, color, a = 1) {
  add(() => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); });
}
// fill a shape, then a rim of light along one edge
function cel(path, base, rim, dx = 7, dy = 4) {
  ctx.save(); ctx.fillStyle = rim; ctx.fill(path); ctx.clip(path); ctx.translate(dx, dy); ctx.fillStyle = base; ctx.fill(path); ctx.restore();
}
function sky(top = '#0c0620', mid = '#3a1670', low = '#c43c8e', hy = 1250) {
  const g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, top); g.addColorStop(.6, mid); g.addColorStop(1, low); ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, H + 200);
}
// Clouds are painted once per lighting level, then reused every frame.
const cache = {};
function cloudImg(seed, lit) {
  const key = seed + '|' + lit; if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = 1500; c.height = 640; const g = c.getContext('2d'), r = rng(seed), puffs = [];
  for (let i = 0; i < 70; i++) { const u = r(); puffs.push([140 + u * 1220, 330 - Math.sin(u * Math.PI) * 170 * r() + r() * 120, 55 + r() * 95 * Math.sin(.4 + u * 2.3)]); }
  const tones = lit ? ['#4a2a8c', '#8a62dc', '#d9c2ff'] : ['#1b0f3a', '#33206a', '#5a3c9e'];
  tones.forEach((col, k) => { g.fillStyle = col; for (const [x, y, s] of puffs) { const rr = s * [1, .78, .42][k]; g.beginPath(); g.arc(x - k * 14, y - k * s * .22 * (lit ? -1 : 1), rr, 0, 7); g.fill(); } });
  return cache[key] = c;
}
function cloud(seed, x, y, s, lit = 0) {
  const w = 1500 * s, h = 640 * s; ctx.drawImage(cloudImg(seed, 0), x - w / 2, y - h / 2, w, h);
  if (lit > .01) { ctx.save(); ctx.globalAlpha *= clamp(lit); ctx.drawImage(cloudImg(seed, 1), x - w / 2, y - h / 2, w, h); ctx.restore(); }
}
const clouds = (t, lit = 0, dy = 0) => { cloud(11, 250 + t * 14, 190 + dy, 1.0, lit); cloud(23, 880 - t * 10, 330 + dy, .9, lit); cloud(5, 430 + t * 22, 60 + dy, 1.25, lit * .8); };
function city(y, color, win, seed, off = 0, scale = 1) {
  const r = rng(seed); let x = -120 + off;
  while (x < W + 160) {
    const w = (70 + r() * 110) * scale, h = (120 + r() * 330) * scale; ctx.fillStyle = color; ctx.fillRect(x, y - h, w + 2, h + 900);
    if (r() > .6) ctx.fillRect(x + w * .45, y - h - 60 * scale, 6 * scale, 62 * scale);
    for (let yy = y - h + 18; yy < y + 60; yy += 30 * scale) for (let xx = x + 12; xx < x + w - 14; xx += 24 * scale) if (r() > .72) { ctx.fillStyle = win; ctx.fillRect(xx, yy, 10 * scale, 14 * scale); }
    x += w + r() * 14;
  }
}
function rain(t, a = .35, n = 90) {
  ctx.save(); ctx.strokeStyle = '#b9a6ff'; ctx.lineWidth = 3; ctx.globalAlpha = a; const r = rng(77); ctx.beginPath();
  for (let i = 0; i < n; i++) { const sp = 2200 + r() * 1200, l = 50 + r() * 60, y = (r() * 2100 + t * sp) % 2100 - 100, x = r() * 1300 - 60 - y * .12; ctx.moveTo(x, y); ctx.lineTo(x - l * .12, y + l); }
  ctx.stroke(); ctx.restore();
}
function boltPts(x1, y1, x2, y2, seed, rough = .22) {
  const r = rng(seed); let pts = [[x1, y1], [x2, y2]];
  for (let k = 0; k < 6; k++) { const q = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], L = Math.hypot(c - a, d - b), o = (r() - .5) * L * rough * 2; q.push([(a + c) / 2 - (d - b) / L * o, (b + d) / 2 + (c - a) / L * o], [c, d]); } pts = q; }
  return pts;
}
function strokePts(pts, p, w, col, a = 1) {
  const n = Math.max(1, Math.floor((pts.length - 1) * clamp(p))); ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i <= n; i++) ctx.lineTo(...pts[i]);
  ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'miter'; ctx.lineCap = 'round'; ctx.stroke(); return pts[n];
}
// p: how much is drawn, from (x1,y1) towards (x2,y2)
function bolt(x1, y1, x2, y2, seed, p = 1, w = 14, a = 1, branches = 5, col = '#8a4dff') {
  if (p <= 0 || a <= 0) return [x1, y1]; const pts = boltPts(x1, y1, x2, y2, seed), r = rng(seed + 9); let tip;
  add(() => {
    for (let b = 0; b < branches; b++) {
      const i = Math.floor((.12 + .7 * r()) * pts.length), side = r() > .5 ? 1 : -1, len = Math.hypot(x2 - x1, y2 - y1) * (.14 + .2 * r()), an = Math.atan2(y2 - y1, x2 - x1) + side * (.4 + .5 * r()), bp = (p - i / pts.length) * 3;
      if (bp > 0) { const q = boltPts(...pts[i], pts[i][0] + Math.cos(an) * len, pts[i][1] + Math.sin(an) * len, seed + b * 7 + 1); strokePts(q, bp, w * 1.8, col, .25 * a); strokePts(q, bp, w * .4, '#e6d6ff', .9 * a); }
    }
    for (const [k, al] of [[6, .10], [3.2, .22], [1.9, .5]]) tip = strokePts(pts, p, w * k, col, al * a);
    strokePts(pts, p, w, '#ffffff', a);
  });
  return tip;
}
function speedLines(cx, cy, t, a = .8, color = '#fff', inner = 420) {
  const r = rng(Math.floor(t * 12) + 3); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
  for (let i = 0; i < 90; i++) { const an = r() * Math.PI * 2, d = inner + r() * 330, w = .004 + r() * .014; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * d, cy + Math.sin(an) * d); ctx.lineTo(cx + Math.cos(an - w) * 2300, cy + Math.sin(an - w) * 2300); ctx.lineTo(cx + Math.cos(an + w) * 2300, cy + Math.sin(an + w) * 2300); ctx.fill(); }
  ctx.restore();
}
const white = a => { if (a > .01) { ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = '#f3eaff'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); } };
const invert = () => { ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); };
const shake = (t, amp) => { const r = rng(Math.floor(t * 24) + 50); ctx.translate((r() - .5) * amp, (r() - .5) * amp); };
function slam(s, x, y, size, p, color = '#fff', rot = -.07) {
  if (p <= 0) return; at(x, y, lerp(2.1, 1, ease(p)), rot, () => { ctx.globalAlpha = clamp(p * 2); ctx.transform(1, 0, -.18, 1, 0, 0); ctx.font = font(size, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#7a35ff'; ctx.lineWidth = 34; ctx.strokeText(s, 0, 0); ctx.strokeStyle = '#12081f'; ctx.lineWidth = 20; ctx.strokeText(s, 0, 0); ctx.fillStyle = color; ctx.fillText(s, 0, 0); });
}

// --- Yoru from behind, for wide shots (close-ups come from cast/yoru.js) ---
// Back view, feet at (0,0), about 560 tall. rise: hair lifting from static, wind: coat strength
function figure(x, y, s, t, { rise = 0, wind = 1, rim = '#b388ff', flip = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  const w = k => Math.sin(t * 5 + k) * 14 * wind, L = 70 * wind;
  cel(P2('M-42 0 L-46 -210 L-4 -210 L-10 0 Z M12 0 L6 -210 L46 -210 L40 0 Z'), '#120a24', rim, 5, 0);
  cel(P2('M-56 0 q0 -26 20 -26 l28 0 l0 26 Z M10 0 l0 -26 l24 0 q22 4 22 26 Z'), '#0a0517', rim, 4, 3);
  cel(P2(`M-62 -400 Q-88 -260 ${-98 + L * .2} ${-90 + w(0) * .4} Q${-20 + L} ${-122 + w(1)} ${40 + L * 1.4} ${-70 + w(2)} Q${120 + L * 2.2} ${-110 + w(3)} ${150 + L * 2} ${-150 + w(3)} Q92 -270 62 -400 Q0 -430 -62 -400 Z`), '#1d1238', rim, 8, 3);
  ctx.strokeStyle = '#0d0720'; ctx.lineWidth = 6; ctx.stroke(P2(`M4 -330 Q0 -220 ${18 + L * .6} ${-104 + w(1)}`));
  cel(P2('M-60 -398 Q-104 -350 -98 -205 L-70 -200 Q-64 -290 -42 -340 Z M60 -398 Q106 -350 100 -205 L72 -200 Q66 -290 42 -340 Z'), '#170e2e', rim, 6, 2);
  // cape tails
  for (const k of [0, 1]) cel(P2(`M20 ${-418 + k * 14} Q${120 + L} ${-450 + k * 40 + w(k)} ${190 + L * 1.6} ${-420 + k * 46 + w(k + 1.4)} T${330 + L * 2} ${-440 + k * 60 + w(k + 2.6)} L${318 + L * 2} ${-404 + k * 60 + w(k + 2.6)} Q${200 + L * 1.5} ${-370 + k * 50 + w(k + 1.4)} 24 ${-386 + k * 12} Z`), k ? '#2b1166' : '#4a1fa8', k ? '#6a35d6' : '#b48cff', 0, 6);
  // hood seen from behind
  cel(P2(`M-104 -384 Q-118 -520 -58 -590 Q-22 -632 ${26 + L * .2} -626 Q92 -560 104 -384 Q0 -340 -104 -384 Z`), '#15102a', rim, 8, 5); ctx.strokeStyle = '#f0b95a'; ctx.lineWidth = 6; ctx.stroke(P2('M-104 -384 Q0 -340 104 -384')); ctx.strokeStyle = '#0a0618'; ctx.stroke(P2('M8 -610 Q-6 -480 0 -366'));
  ctx.restore();
}

const sparks = (cx, cy, t, n, R0, a = 1) => { const r = rng(Math.floor(t * 12) + 8); for (let i = 0; i < n; i++) { const an = r() * 6.28, d = R0 * (.6 + r() * .5); bolt(cx + Math.cos(an) * d, cy + Math.sin(an) * d, cx + Math.cos(an + .5) * d * 1.2, cy + Math.sin(an + .5) * d * 1.2, i + Math.floor(t * 12), 1, 5, a, 0); } };
function roof(y, x0 = -50, w = 620) { ctx.fillStyle = '#0b0618'; ctx.fillRect(x0, y, w, 900); ctx.fillStyle = '#7a4bd6'; ctx.fillRect(x0, y, w, 6); ctx.fillStyle = '#150b2b'; ctx.fillRect(x0, y + 40, w, 10); }
function tower(x, y, h, rim = '#8a5cf0') { cel(P2(`M${x - 60} ${y} L${x - 12} ${y - h} L${x + 12} ${y - h} L${x + 60} ${y} Z M${x - 4} ${y - h} L${x - 4} ${y - h - 130} L${x + 4} ${y - h - 130} L${x + 4} ${y - h} Z`), '#120a26', rim, 6, 0); ctx.strokeStyle = '#3c2470'; ctx.lineWidth = 4; for (let k = 1; k < 7; k++) { const yy = y - h * k / 7, q = lerp(60, 12, k / 7); line(x - q, yy, x + q, yy, '#4d2f8e', 4); } }
function tree(x, y, s) { at(x, y, s, 0, () => { ctx.fillStyle = '#0d0719'; ctx.fillRect(-14, -120, 28, 130); for (const [a, b, r] of [[0, -230, 95], [-70, -170, 70], [70, -170, 72], [0, -150, 80]]) circle(a, b, r, { fill: '#120b28' }); for (const [a, b, r] of [[-14, -262, 58], [-84, -190, 36], [50, -196, 38]]) circle(a, b, r, { fill: '#2b1a58' }); }); }
const MAIN = [760, 700], TOP = [560, -40];

window.SCENES = {
  intro(t, dur, L) { // three shots: the tower, the eyes, the glint
    const a = said(L, 'strikes'), b = said(L, 'how');
    if (t < a) { const z = 1 + .22 * t; ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760); aurora(t); circle(700, 420, 150, { fill: '#fff3d6' }); glow(700, 420, 420, '#ffd98a', .5); cloud(11, 120 + t * 30, 1010, .8, .5); cloud(23, 960 - t * 26, 1100, .8, .4); spire(540, 900, 1.15); figure(520, 904, .62, t, { wind: 1.7, rim: '#ffd98a' }); white(.9 * Math.exp(-t * 8)); }
    else if (t < b) { const u = t - a; aurora(t, 0); yoru(540 - 30 * u, 700, 2.7 + .12 * u, t, { design: HOOD, mouth: talk(), eye: .8, turn: .1, glowEyes: .4, brow: -.5 }); }
    else { const u = t - b, f = said(L, 'naive') - b, k = Math.max(0, u - f); aurora(t, 0); speedLines(540, 760, t, .22, '#cbb0ff', 600); shake(t, 26 * Math.exp(-k * 7) * (k > 0)); yoru(530, 780, 1.45 + .06 * u + .1 * Math.exp(-k * 6) * (k > 0), t, { design: HOOD, mouth: talk(), eye: .82, tilt: .07, turn: .1, brow: -.8, glowEyes: .8, flare: k > 0 ? 1.15 * Math.exp(-k * 1.1) + .15 * Math.sin(t * 20) * Math.exp(-k) : .12 }); }
  },
  hook(t, dur, L) {
    const hit = said(L, 'up'), k = t - hit, on = k > 0 ? Math.exp(-k * 2.2) : 0; if (k > 0) shake(t, 34 * on);
    const z = 1 + .05 * t; ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    aurora(t, 0); clouds(t, on * 1.1 + .12); glow(760, 1100, 700, '#ff5fb0', .35);
    city(1240, '#2b1457', '#d88cff', 4, -t * 5); tower(MAIN[0], 1300, 480); city(1330, '#170b33', '#ffc27a', 9, -t * 10, 1.2);
    if (k > 0) { bolt(MAIN[0], MAIN[1], ...TOP, 42, k * 7, 17, clamp(1.6 - k * .9)); glow(...MAIN, 640, '#a970ff', on); }
    roof(1240); figure(270, 1244, .82, t, { wind: 1 + on * 1.4, rise: .1 }); rain(t);
    if (k > 0 && k < .09) invert(); else if (k >= .09) white(.75 * Math.exp(-(k - .09) * 9));
  },
  cloud(t, dur, L) { // hologram storm above Yoru's palm
    const cut = said(L, 'negative'); if (t > cut) { const z = 1.7 + .12 * (t - cut); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-500, -430); }
    aurora(t, 0); city(1500, '#150a30', '#8b5cd6', 4); const g = ease(t / dur), k = pop(prog(t, 0, .35));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .28 + .05 * Math.sin(t * 20); const q = ctx.createLinearGradient(0, 1080, 0, 300); q.addColorStop(0, '#a35cff'); q.addColorStop(1, 'rgba(90,30,200,0)'); ctx.fillStyle = q; ctx.fill(P2('M680 1110 L70 330 L1010 330 L820 1110 Z')); ctx.restore();
    glow(540, 420, 520, '#7a35ff', .6 * g); at(540, 390, k, 0, () => { cloud(31, -120 + t * 8, -20, .72, .25); cloud(8, 170 - t * 8, 40, .6, .35 + .3 * g);
      const r = rng(5); for (let i = 0; i < 18; i++) { const p = pop(prog(t, .3 + i * .07, .25)), x = -400 + (i * 7 % 18) * 47, y = 60 + (i * 5 % 4) * 44 + r() * 20 + Math.sin(t * 5 + i) * 8; if (p) { circle(x, y, 32 * p, { fill: '#5a1fd0', stroke: '#c9a2ff', width: 4 }); box(x - 15 * p, y - 5, 30 * p, 10, 3, '#fff'); } } });
    if (g > .45) sparks(540, 420, t, 3, 300, .8);
    if (t <= cut) yoru(330, 960, .98, t, { mouth: talk(), eye: blink(t), design: HOOD, turn: .5, look: .5, hand: 'palm', handAt: [430, 190], elbow: [300, 1250], brow: .2 }); rain(t, .15);
  },
  leader(t, dur) {
    ctx.translate(0, -80 * t / dur); sky('#07030f', '#190b3a', '#4a2182', 1500); clouds(t, .12, 0); city(1400, '#130a2c', '#8b5cd6', 4); 
    const steps = 6, u = clamp(t / dur * 1.12) * steps, s = Math.floor(u), hop = clamp((u - s) * 5), p = Math.min(1, (s + hop) / steps);
    const tip = bolt(...TOP, 700, 1120, 61, p, 6, .55, 7, '#5b2ce0'); glow(...tip, 200 + 90 * (1 - hop), '#b48cff', .9); circle(...tip, 13, { fill: '#fff' });
    const y0 = lerp(TOP[1], 1120, Math.max(0, s - .02) / steps), k = pop(prog(t, dur * .55, .25));
    if (k) { line(880, 640, 880, 830, '#fff', 6); line(858, 640, 902, 640, '#fff', 6); line(858, 830, 902, 830, '#fff', 6); slam('50 m', 890, 560, 92, k, '#fff', 0); }
    rain(t, .2);
  },
  reach(t, dur) {
    const z = 1 + .04 * t; ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100); sky('#0a0418', '#2c1260', '#a33a9a'); clouds(t, .2); 
    const tip = bolt(...TOP, 610, 430, 61, 1, 6, .6, 5, '#5b2ce0'); glow(...tip, 240, '#b48cff', .8 + .2 * Math.sin(t * 30));
    city(1260, '#26124e', '#c987ff', 4); tower(560, 1300, 420); city(1370, '#140a2c', '#ffc27a', 12, 0, .55); tree(890, 1290, 1.25); roof(1230, -50, 400); figure(170, 1234, .78, t, { rise: ease(prog(t, .5, 1)), wind: .7 });
    const up = (x, y, h, s0, sd) => { const p = prog(t, s0, .4); if (p) { const q = bolt(x, y, x + 24 * Math.sin(t * 4 + sd), y - h * (.85 + .15 * Math.sin(t * 9 + sd)), sd + Math.floor(t * 8), p, 7, .95, 2, '#ff6ad5'); glow(x, y, 170, '#ff7ae0', .7 * p); } };
    up(890, 930, 210, .5, 3); up(560, 752, 210, 1.5, 7); rain(t);
  },
  people(t, dur) {
    sky('#180838', '#4a1c92', '#c24ab8', 1700); speedLines(540, 760, t, .35, '#d9b8ff', 560); shake(t, 8);
    yoru(500, 790, 1.42 + .1 * t, t, { mouth: talk(), design: BARE, eye: 1.12, turn: 0, tilt: -.05, lift: ease(prog(t, 0, .35)), glowEyes: 1, brow: -.6 }); sparks(500, 560, t, 5, 430, .9); rain(t, .2);
  },
  connect(t, dur) {
    const p = prog(t, dur * .1, dur * .6), hit = t - dur * .74, z = 1.1 + .35 * ease(p); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700); sky('#07030f', '#220d50', '#7a2f9e'); clouds(t, .25, -80);
    const M = [540, 700], a = bolt(430, -80, lerp(470, M[0], p), lerp(330, M[1] - 8, p), 61, 1, 8, .8, 4, '#5b2ce0'), b = bolt(600, 1330, lerp(590, M[0], p), lerp(1010, M[1] + 8, p), 17, 1, 8, .95, 3, '#ff6ad5');
    glow(...a, 230, '#b48cff', 1); glow(...b, 230, '#ff7ae0', 1); speedLines(540, 700, t, .5 * p, '#cbb0ff', 330);
    if (hit > 0) { glow(...M, 900 * Math.min(1, hit * 6), '#fff', 1); if (hit < .1) invert(); else white(ease(hit * 2.4)); }
  },
  flash(t, dur, L) {
    const s = t * 900; shake(t, 26 * Math.exp(-t * 1.6)); sky('#2a1070', '#7b3df0', '#f0b8ff', 1900);
    ctx.save(); ctx.translate(0, s % 1500); for (const k of [0, -1500]) { cloud(11, 160, 300 + k, 1, .9); cloud(23, 930, 760 + k, .95, .9); cloud(5, 260, 1220 + k, 1.05, .9); } ctx.restore();
    glow(540, 700, 900, '#a970ff', .6); bolt(560, 2000, 520, -120, 42 + Math.floor(t * 8), clamp(t * 5), 34, 1, 7);
    const r = rng(Math.floor(t * 24)); for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H; line(x, y, x, y + 160 + r() * 240, 'rgba(255,255,255,.55)', 4); }
    slam('100,000', 540, 560, 210, prog(t, said(L, 'third'), .18)); slam('KM PER SECOND', 540, 740, 92, prog(t, said(L, 'third') + .2, .18), '#e3ccff'); white(.8 * Math.exp(-t * 6));
  },
  heat(t, dur) {
    ctx.fillStyle = '#1a0733'; ctx.fillRect(-100, -100, W + 200, H + 200); speedLines(330, 640, t, .25, '#8a4dff', 380);
    glow(330, 700, 620, '#8a4dff', .8); bolt(330, 1330, 330, -80, 90 + Math.floor(t * 10), 1, 60, 1, 6);
    const k = pop(prog(t, dur * .42, .3)), R0 = 150 * k; ctx.fillStyle = '#3d0f1f'; ctx.fill(P2('M690 -100 L1200 -100 L1200 2050 L560 2050 Z')); line(690, -100, 560, 2050, '#fff', 12);
    if (k) { glow(870, 560, 420, '#ff8a2a', .8); at(870, 560, 1, t * .4, () => { for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillStyle = '#ffb347'; ctx.fill(P2(`M-26 ${-R0 * 1.08} L0 ${-R0 * 1.42} L26 ${-R0 * 1.08} Z`)); } }); circle(870, 560, R0, { fill: '#ff8a2a' }); circle(858, 548, R0 * .8, { fill: '#ffc04d' }); circle(840, 528, R0 * .45, { fill: '#ffe9a0' }); }
    slam('30,000°C', 330, 260, 118, prog(t, .15, .18)); slam('5,500°C', 855, 260, 88, prog(t, dur * .5, .18), '#ffd27a');
    yoru(500, 1010, .98, t, { design: HOOD, mouth: talk(), eye: blink(t + 1), turn: t > dur * .45 ? .6 : -.6, look: t > dur * .45 ? .6 : -.6, brow: .3, tilt: t > dur * .45 ? .04 : -.04 });
  },
  thunder(t, dur, L) {
    const e0 = said(L, 'explodes'), e1 = said(L, 'thunder'), b = Math.max(0, t - e0), amp = 46 * Math.exp(-b * 1.6) * (b > 0) + 30 * Math.exp(-Math.max(0, t - e1) * 3) * (t > e1); shake(t, amp); sky('#12062c', '#4a1f92', '#e069b4'); clouds(t, .5 * Math.exp(-b)); city(1240, '#2b1457', '#d88cff', 4); tower(MAIN[0], 1300, 480); city(1330, '#170b33', '#ffc27a', 9, 0, 1.2);
    for (const s0 of [e0, e0 + .3, e1]) { const q = t - s0; if (q > 0) add(() => { circle(760, 640, q * 1500, { stroke: '#d5b8ff', width: 60 * Math.exp(-q * 2) + 6, alpha: clamp(1 - q * .9) }); circle(760, 640, q * 1350, { stroke: '#8a4dff', width: 120, alpha: clamp(.4 - q * .4) }); }); }
    bolt(760, 700, 560, -40, 42, 1, 12, clamp(.9 - t * 1.4)); roof(1240); figure(270, 1244, .82, t * 1.8, { wind: 1 + 1.6 * Math.exp(-b * .6) }); if (b) speedLines(760, 640, t, .4 * Math.exp(-b * 1.2), '#fff', 520);
    slam('BOOM', 540, 520, 240, prog(t, e0, .15), '#fff', -.12); rain(t);
  },
  end(t, dur, L) { // warning with static hair, then the hood returns and the eye glints
    const cut = said(L, 'it') - .1, fin = said(L, 'chosen');
    if (t < cut) { sky('#12062c', '#3f1a86', '#a33aa6', 1700); clouds(t, .3, -40); city(1500, '#1c0d3e', '#d88cff', 4); const up = ease(prog(t, said(L, 'hair') + .1, .5)); yoru(500, 840, 1.12 + .04 * t, t, { design: BARE, mouth: talk(), eye: blink(t), turn: .35, tilt: .05 * Math.sin(t), lift: up * .9, hand: 'point', handAt: [370, 290], elbow: [280, 1250] }); if (up > .5) sparks(500, 560, t, 3, 420, .7); rain(t); }
    else { const u = t - cut, k = Math.max(0, t - fin); aurora(t, 0); if (k) speedLines(540, 760, t, .25, '#cbb0ff', 600); shake(t, 20 * Math.exp(-k * 5) * (k > 0)); yoru(530, 790, 1.35 + .14 * u, t, { design: HOOD, mouth: talk(), eye: .85, turn: .1, tilt: -.04, brow: -.8, glowEyes: .5 + .5 * (k > 0), flare: k > 0 ? .35 + .9 * Math.exp(-k * 1.6) : 0 }); white(prog(t, dur - .2, .18)); }
  },
};
