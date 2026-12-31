// YORU: this channel's own anime teacher. Silver hair, violet eyes, high-collar night coat.
// yoru(x, y, scale, t, {opts}) draws head + bust; (x, y) is the point between the eyes.
//   mouth 0..1 (window.AMP drives it), eye 0..1.2, turn -1..1, tilt radians, brow -1 angry .. 1 raised,
//   glowEyes 0..1, wind, lift 0..1 (static hair), hand: 'palm' | 'point' | null, handAt: [x, y] in local units
const Y = { hair: '#e6e2fa', hairS: '#a79fdc', hairD: '#6d62ad', ink: '#241a45', skin: '#ffe6da', skinS: '#dba3bd', coat: '#15102a', coatL: '#2a2050', rim: '#a77bff', lining: '#6a2fd6', silver: '#d6d3ee', inner: '#431a99', eye: ['#26095e', '#7a2ff2', '#f0a8ff'], glow: '190,90,255', shine: '#ffffff' };
const Y0 = { ...Y };
function lock(x0, y0, cx, cy, x1, y1, w, { base = Y.hair, shade = Y.hairS, side = 1, ink = Y.ink, lw = 3.5 } = {}) {
  const L = [], R = [], M = []; const N = 16;
  for (let i = 0; i <= N; i++) {
    const u = i / N, v = 1 - u, x = v * v * x0 + 2 * v * u * cx + u * u * x1, y = v * v * y0 + 2 * v * u * cy + u * u * y1;
    let dx = 2 * v * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * v * (cy - y0) + 2 * u * (y1 - cy); const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const h = w * Math.min(1, .15 + u * 5) * Math.pow(v, .75) * (.72 + .5 * Math.sin(Math.PI * Math.min(1, u * 1.35))) * .62;
    L.push([x - dy * h, y + dx * h]); R.push([x + dy * h, y - dx * h]); M.push([x + dy * h * .25 * side, y - dx * h * .25 * side]);
  }
  const poly = (a, b) => { ctx.beginPath(); a.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); [...b].reverse().forEach(p => ctx.lineTo(...p)); ctx.closePath(); };
  poly(L, R); ctx.fillStyle = base; ctx.fill(); poly(side > 0 ? R : L, M); ctx.fillStyle = shade; ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath(); L.slice(3).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); [...R.slice(3)].reverse().forEach(p => ctx.lineTo(...p)); ctx.stroke();
}
function gloveHand(kind, x, y, t, ex, ey) {
  // sleeve from the elbow (off-body) to the wrist, then a gloved hand built from rounded strokes
  const a = Math.atan2(y - ey, x - ex), px = -Math.sin(a), py = Math.cos(a), wx = x - Math.cos(a) * 34, wy = y - Math.sin(a) * 34;
  const sl = new Path2D(`M${ex + px * 86} ${ey + py * 86} L${wx + px * 60} ${wy + py * 60} L${wx - px * 60} ${wy - py * 60} L${ex - px * 86} ${ey - py * 86} Z`);
  ctx.save(); ctx.fillStyle = Y.rim; ctx.fill(sl); ctx.clip(sl); ctx.translate(7, 9); ctx.fillStyle = Y.coat; ctx.fill(sl); ctx.restore();
  ctx.save(); ctx.lineCap = 'butt'; ctx.strokeStyle = Y.silver; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(wx + px * 60 - Math.cos(a) * 22, wy + py * 60 - Math.sin(a) * 22); ctx.lineTo(wx - px * 60 - Math.cos(a) * 22, wy - py * 60 - Math.sin(a) * 22); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.lineCap = ctx.lineJoin = 'round';
  const seg = (pts, w) => { for (const [c, k, o] of [[Y.rim, w + 7, 0], ['#1c1436', w, 0], ['#33265e', w * .32, -w * .2]]) { ctx.strokeStyle = c; ctx.lineWidth = k; ctx.beginPath(); pts.forEach(([p, q], i) => i ? ctx.lineTo(p + o, q + o) : ctx.moveTo(p + o, q + o)); ctx.stroke(); } };
  const f = Math.sin(t * 2.2) * 5;
  if (kind === 'palm') { // open hand, palm up, holding the hologram
    seg([[-46, -4], [-84, -46], [-92, -86 - f]], 26); seg([[60, 6], [112, -14], [146, -52 - f]], 24); seg([[48, 0], [96, -36], [120, -84 + f]], 25); seg([[30, -8], [62, -56], [74, -108 + f]], 26); seg([[8, -8], [22, -62], [22, -116 - f]], 26);
    const p = new Path2D('M-62 -20 Q0 -44 72 -12 Q66 46 20 60 Q-36 58 -62 -20 Z'); ctx.fillStyle = '#1c1436'; ctx.fill(p); ctx.strokeStyle = Y.rim; ctx.lineWidth = 4; ctx.stroke(p);
  } else { // pointing up
    seg([[10, 0], [16, -70], [12, -150 + f]], 30); const p = new Path2D('M-52 -34 Q-46 -66 0 -58 Q54 -60 58 -14 Q62 48 10 56 Q-54 52 -52 -34 Z'); ctx.fillStyle = '#1c1436'; ctx.fill(p); ctx.strokeStyle = Y.rim; ctx.lineWidth = 4; ctx.stroke(p);
    seg([[44, -34], [18, -16]], 24); seg([[48, -4], [20, 8]], 23); seg([[40, 26], [18, 32]], 21); seg([[-44, -12], [-8, -26], [16, -34]], 24);
  }
  ctx.restore();
}
// look: { pal: colour overrides, bangs: 'messy'|'swept'|'curtain', spiky 0..1, long, hood, glasses, mask, patch, earring }
function yoru(x, y, s, t, o = {}) {
  const look = o.design || {}; Object.assign(Y, Y0, look.pal);
  const { mouth = 0, eye = 1, turn = .25, tilt = 0, brow = 0, glowEyes = 0, wind = 1, lift = 0, hand = null, handAt = [330, 250], elbow = [215, 960], smirk = 1 } = o;
  const w = (k, a = 9) => Math.sin(t * 2.6 + k) * a * wind, breathe = Math.sin(t * 1.9) * 3, P = d => new Path2D(d);
  ctx.save(); ctx.translate(x, y + breathe); ctx.scale(s, s);
  // --- back hair
  ctx.save(); ctx.rotate(tilt);
  const B = { base: Y.hairS, shade: Y.hairD, ink: Y.ink };
  for (const [i, [a, b, c, d, e, f, k]] of [[-90, -120, -210, -60, -206, 90, 120], [-100, -60, -190, 40, -160, 176, 110], [90, -120, 214, -60, 214, 84, 120], [100, -60, 196, 40, 170, 170, 110], [-60, 0, -120, 120, -104, 214, 100], [60, 0, 128, 120, 116, 208, 100]].entries()) lock(a, b, c, d - lift * 90, e + w(i), f - lift * 190, k, { ...B, side: a < 0 ? -1 : 1 });
  ctx.restore();
  if (look.hood && !look.capeless) { const c = P(`M-250 250 Q-420 ${200 + w(1, 14)} -640 ${60 + w(2, 26)} Q-520 420 -600 1300 L600 1300 Q520 420 650 ${90 + w(3, 26)} Q420 ${210 + w(4, 14)} 250 250 Z`); ctx.fillStyle = Y.inner; ctx.fill(c); ctx.strokeStyle = Y.trim || Y.rim; ctx.lineWidth = 9; ctx.stroke(c); }
  if (look.hood) { const h = P('M-250 330 Q-300 60 -214 -150 Q-120 -318 0 -326 Q120 -318 214 -150 Q300 60 250 330 Z'); ctx.save(); ctx.fillStyle = Y.rim; ctx.fill(h); ctx.clip(h); ctx.translate(9, 10); ctx.fillStyle = Y.coat; ctx.fill(h); ctx.restore(); ctx.fillStyle = Y.inner; ctx.fill(P('M-206 330 Q-246 60 -176 -120 Q-100 -262 0 -268 Q100 -262 176 -120 Q246 60 206 330 Z')); }
  // --- coat: shoulders, lining, standing collar
  const cut = (d, base, rx = 8, ry = 9, rim = Y.rim) => { const p = P(d); ctx.save(); ctx.fillStyle = rim; ctx.fill(p); ctx.clip(p); ctx.translate(rx, ry); ctx.fillStyle = base; ctx.fill(p); ctx.restore(); };
  ctx.fillStyle = Y.skinS; ctx.fill(P('M-52 120 L-58 262 L0 330 L62 262 L56 120 Z'));
  cut('M-470 1300 L-430 520 Q-400 360 -240 306 L-80 232 L0 420 L84 232 L244 306 Q404 360 434 520 L474 1300 Z', Y.coat);
  ctx.fillStyle = '#0b0718'; ctx.fill(P('M-74 262 L0 330 L78 262 L60 760 L-52 760 Z'));
  ctx.fillStyle = Y.coatL; ctx.fill(P('M-80 236 L-190 330 L-150 470 L-196 500 L-40 1300 L-8 1300 L-20 520 Z M84 236 L194 330 L154 470 L200 500 L70 1300 L28 1300 L24 520 Z'));
  ctx.strokeStyle = Y.silver; ctx.lineWidth = 6; ctx.stroke(P('M-190 330 L-150 470 L-196 500 L-40 1300 M194 330 L154 470 L200 500 L70 1300'));
  ctx.strokeStyle = '#0a0618'; ctx.lineWidth = 6; ctx.stroke(P('M-330 470 Q-300 700 -330 1100 M336 470 Q306 700 336 1100'));
  // chain + clasp
  ctx.strokeStyle = Y.silver; ctx.lineWidth = 6; ctx.stroke(P(`M-112 440 Q0 ${500 + w(1, 4)} 116 440`)); for (const q of [-112, 116]) { ctx.save(); ctx.translate(q, 438); ctx.rotate(Math.PI / 4); ctx.fillStyle = Y.silver; ctx.fillRect(-15, -15, 30, 30); ctx.fillStyle = Y.lining; ctx.fillRect(-8, -8, 16, 16); ctx.restore(); }
  // collar: violet inside, dark outside
  ctx.fillStyle = Y.inner; ctx.fill(P('M-150 108 Q-96 226 0 300 Q100 226 158 108 L120 300 L0 380 L-112 300 Z'));
  cut('M-176 84 Q-214 210 -186 330 L-62 430 L-14 334 Q-118 250 -146 128 Z', Y.coat, 7, 6); cut('M184 84 Q222 210 194 330 L70 430 L20 334 Q126 250 154 128 Z', Y.coat, 7, 6);
  ctx.strokeStyle = Y.silver; ctx.lineWidth = 5; ctx.stroke(P('M-146 128 Q-118 250 -14 334 M154 128 Q126 250 20 334'));
  if (look.long) for (const [a, e, f, k] of [[-128, -206, 640, 96], [-100, -120, 540, 74], [130, 210, 660, 96], [104, 128, 560, 74]]) lock(a, 40, a * 1.5, 320, e + w(a, 14), f, k, { side: a < 0 ? -1 : 1 });
  // --- head
  ctx.save(); ctx.rotate(tilt); const T = turn * 26, f = P(`M-134 -110 Q-142 -10 -128 44 Q-112 96 ${-34 + T * .6} 162 Q${T * .7} 180 ${36 + T * .6} 162 Q118 96 132 44 Q144 -10 138 -110 Z`);
  ctx.fillStyle = Y.skin; ctx.fill(f); ctx.save(); ctx.clip(f);
  ctx.fillStyle = Y.skinS; ctx.fill(P(`M-150 -130 H150 V-52 L112 -20 L92 -58 L58 -16 L34 -60 L-4 -12 L-32 -58 L-70 -10 L-92 -54 L-124 -14 L-150 -40 Z M150 -60 L104 -10 Q104 70 ${50 + T * .6} 118 L${20 + T} 190 L150 190 Z`));
  if (glowEyes) { ctx.globalAlpha = .4 * glowEyes; ctx.fillStyle = '#9a5cff'; ctx.fill(P('M-150 -100 L-108 -100 Q-116 40 -84 96 L-20 176 L-150 190 Z')); } ctx.restore();
  ctx.strokeStyle = '#7b3f63'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke(P(`M-130 -20 Q-136 24 -128 44 Q-112 96 ${-34 + T * .6} 162 Q${T * .7} 180 ${36 + T * .6} 162 Q118 96 132 44 Q140 20 136 -20`));
  // eyes: long, sharp, half covered by the lid
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 64 + T * .8, 8); ctx.scale(sd * (1 - sd * turn * .12), 1); const e = eye;
    const sh = P(`M-38 ${8} Q-30 ${-18 * e} 2 ${-25 * e} Q34 ${-28 * e} 50 ${-16 * e} Q46 ${14 * e + 2} 18 ${22 * e + 2} Q-14 ${24 * e + 2} -38 8 Z`);
    ctx.fillStyle = '#f7f1ff'; ctx.fill(sh); ctx.save(); ctx.clip(sh); const ix = 6 + sd * (T * .22 + (o.look || 0) * 9);
    const g = ctx.createLinearGradient(0, -28, 0, 26); g.addColorStop(0, Y.eye[0]); g.addColorStop(.45, Y.eye[1]); g.addColorStop(1, Y.eye[2]); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ix, -2, 22, 27, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#1b0848'; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.fillStyle = '#12032e'; ctx.beginPath(); ctx.ellipse(ix, -2, 6.5, 14, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(50,15,90,.4)'; ctx.fillRect(-60, -34, 130, 17);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ix - 9 * sd, -11, 6, 8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ix + 8 * sd, 11, 3.5, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = Y.ink; ctx.fill(P(`M-43 11 Q-34 ${-24 * e - 3} 2 ${-33 * e - 2} Q36 ${-38 * e} 66 ${-30 * e + 1} L56 ${-15 * e + 1} Q50 ${-13 * e} 48 ${-13 * e + 2} Q32 ${-24 * e + 1} 2 ${-21 * e + 2} Q-26 ${-14 * e + 3} -43 11 Z`));
    ctx.strokeStyle = '#7b3f63'; ctx.lineWidth = 3; ctx.stroke(P(`M4 ${25 * e + 2} Q24 ${24 * e + 2} 38 ${10 * e + 2}`)); ctx.stroke(P(`M-22 ${-32 * e - 6} Q10 ${-46 * e - 4} 50 ${-42 * e - 4}`));
    ctx.fillStyle = Y.hairD; const by = -58 - brow * 10, inn = brow < 0 ? -brow * 14 : -brow * 6; ctx.fill(P(`M-42 ${by + 12 + inn} Q6 ${by - 10} 62 ${by - 4} Q8 ${by} -40 ${by + 22 + inn} Z`)); ctx.restore(); }
  // nose + mouth
  ctx.fillStyle = Y.skinS; ctx.fill(P(`M${T * 1.3 + 2} 52 L${T * 1.3 + 13} 74 L${T * 1.3 - 3} 76 Z`)); ctx.strokeStyle = '#7b2f4f'; ctx.lineWidth = 4.5; const mx = T * 1.1, my = 116;
  if (mouth > .12) { const h = 7 + 25 * mouth, ww = 30 - 5 * mouth, m = P(`M${mx - ww} ${my - 5} Q${mx} ${my - 9} ${mx + ww + 4} ${my - 8 * smirk} Q${mx + 18} ${my + h} ${mx} ${my + h} Q${mx - 20} ${my + h} ${mx - ww} ${my - 5} Z`); ctx.fillStyle = '#6e1836'; ctx.fill(m); ctx.save(); ctx.clip(m); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 40, my - 14, 90, 13); ctx.fillStyle = '#e0607f'; ctx.beginPath(); ctx.ellipse(mx + 2, my + h + 2, 19, 10, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.stroke(m); }
  else ctx.stroke(P(`M${mx - 26} ${my} Q${mx + 4} ${my + 7} ${mx + 30} ${my - 9 * smirk}`));
  if (look.mask) { const m = P(`M-132 34 Q${T} 62 136 34 Q124 92 ${40 + T * .6} 160 Q${T * .7} 180 ${-38 + T * .6} 160 Q-116 96 -132 34 Z`); ctx.fillStyle = Y.coat; ctx.fill(m); ctx.strokeStyle = Y.rim; ctx.lineWidth = 5; ctx.stroke(m); ctx.stroke(P(`M${T} 50 L${T} 168 M${T - 62} 92 L${T - 22} 104 M${T + 62} 92 L${T + 22} 104`)); }
  if (look.patch) { ctx.fillStyle = '#0d0818'; ctx.strokeStyle = Y.silver; ctx.lineWidth = 5; const e = P(`M${22 + T} -30 L${118 + T * .5} -34 Q${116 + T * .5} 38 ${70 + T} 52 Q${26 + T} 40 ${22 + T} -30 Z`); ctx.stroke(P(`M${24 + T} -28 L-130 -70 M${116 + T * .5} -30 L140 -46`)); ctx.fill(e); ctx.stroke(e); }
  if (look.glasses) { ctx.strokeStyle = Y.silver; ctx.lineWidth = 6; for (const sd of [-1, 1]) { const gx = sd * 68 + T * .8; ctx.beginPath(); ctx.roundRect(gx - 54, -28, 108, 74, 18); ctx.fillStyle = `rgba(${Y.glow},.16)`; ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill(P(`M${gx - 40} 60 L${gx - 4} -40 L${gx + 14} -40 L${gx - 22} 60 Z`)); ctx.restore(); } ctx.stroke(P(`M${-14 + T * .8} -2 Q${T * .8} -12 ${14 + T * .8} -2`)); }
  // --- front hair: crown, outward spikes, then overlapping bangs
  ctx.fillStyle = Y.hair; ctx.fill(P('M-146 -40 Q-178 -238 -6 -246 Q176 -240 150 -40 L118 -112 L-112 -112 Z')); 
  const up = lift; const spikes = [[-96, -120, -190, -150, -214, -40, 92], [-90, -165, -190, -236, -238, -160, 88], [-50, -190, -120, -304, -186, -270, 88], [-6, -200, -28, -320, -92, -326, 84], [40, -196, 70, -318, 22, -346, 80], [70, -180, 150, -290, 150, -306, 84], [100, -160, 206, -226, 236, -184, 88], [104, -120, 200, -140, 222, -44, 90]];
  const sp = look.hood ? 0 : look.spiky ?? 1;
  if (sp < 1) { ctx.fillStyle = Y.hair; ctx.strokeStyle = Y.ink; ctx.lineWidth = 3.5; const cp = P('M-152 -20 Q-196 -256 0 -262 Q196 -256 156 -20 L110 -120 L-106 -120 Z'); ctx.fill(cp); ctx.stroke(P('M-152 -20 Q-196 -256 0 -262 Q196 -256 156 -20')); }
  spikes.map(([a, b, c, d, e, g, k]) => [a, b, lerp(a * 1.5, c, sp), lerp(b, d, sp), lerp(a * 1.6, e, sp), lerp(b + 40, g, sp), k]).forEach(([a, b, c, d, e, g, k], i) => sp > 0 && lock(a, b, c * (1 - .15 * up), d - 60 * up, e * (1 - .22 * up) + w(i, 7), g - (90 + 60 * (i % 2)) * up, k, { side: a < 10 ? -1 : 1 }));
  const bangs = [[-104, -178, -164, -70, -150, 66, 74], [104, -178, 170, -70, 160, 62, 74], [-70, -206, -146, -110, -112, 22, 84], [84, -204, 150, -110, 122, 18, 84], [-34, -218, -96, -110, -62, 4, 84], [60, -214, 106, -100, 84, -8, 80], [44, -222, 66, -96, 40, 14, 76], [20, -226, -26, -110, -8, 40, 84]];
  const sets = {
    swept: [[-90, -190, -170, -60, -158, 84, 80], [104, -178, 176, -70, 160, 70, 78], [70, -214, 140, -130, 146, 0, 92], [50, -226, 60, -120, 112, 14, 92], [20, -234, -20, -120, 62, 6, 96], [-10, -234, -90, -130, 6, 24, 104], [-40, -226, -150, -130, -58, 20, 100], [-70, -206, -180, -110, -112, 26, 84]],
    curtain: [[-96, -180, -176, -60, -160, 120, 84], [104, -178, 180, -60, 164, 120, 84], [-60, -214, -160, -130, -140, 50, 96], [66, -214, 166, -130, 146, 50, 96], [-20, -234, -120, -170, -112, 0, 90], [30, -234, 130, -170, 120, 0, 90], [4, -236, -30, -150, -58, -40, 60]] };
  (sets[look.bangs] || bangs).forEach(([a, b, c, d, e, g, k], i) => lock(a, b, c, d - 26 * up, e + w(i + 4, 5) + (i > 1 ? Math.sign(e) * 16 * up : 0), g - (i > 1 ? 34 : 60) * up, k, { side: a < 0 ? -1 : 1 }));
  if (!look.hood) lock(16, -232, 70, -330, 118 + w(9, 12), -300 - 60 * up, 20, { side: 1 }); // stray strand
  // hard-edged shine band
  ctx.save(); ctx.globalAlpha = .95; ctx.fillStyle = Y.shine; for (const [a, b, r, l] of [[-106, -150, .55, 40], [-72, -166, .35, 50], [-34, -176, .16, 54], [50, -176, -.14, 50], [84, -164, -.36, 44]]) { ctx.save(); ctx.translate(a, b); ctx.rotate(r); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(0, -l / 2); ctx.lineTo(9, 0); ctx.lineTo(0, l / 2); ctx.fill(); ctx.restore(); } ctx.restore();
  if (look.hood) {
    const out = 'M-262 330 Q-300 90 -226 -130 Q-150 -300 -14 -352 Q24 -340 40 -318 Q160 -280 232 -130 Q306 90 266 330 L176 330 Q206 90 158 -70 Q96 -196 0 -214 Q-96 -196 -154 -70 Q-202 90 -172 330 Z', edge = 'M176 330 Q206 90 158 -70 Q96 -196 0 -214 Q-96 -196 -154 -70 Q-202 90 -172 330';
    const sg = ctx.createLinearGradient(0, -210, 0, look.shade ?? 30); sg.addColorStop(0, 'rgba(12,5,34,.95)'); sg.addColorStop(.55, 'rgba(16,7,44,.62)'); sg.addColorStop(1, 'rgba(20,8,50,0)'); ctx.fillStyle = sg; ctx.fill(P('M176 330 Q206 90 158 -70 Q96 -196 0 -214 Q-96 -196 -154 -70 Q-202 90 -172 330 Z'));
    cut(out, Y.coat, 9, 8); ctx.fillStyle = Y.coatL; ctx.fill(P('M-14 -352 Q-30 -280 0 -214 Q-70 -206 -112 -140 Q-100 -270 -14 -352 Z M232 -130 Q250 60 226 330 L176 330 Q206 90 158 -70 Z'));
    ctx.strokeStyle = Y.trim || Y.silver; ctx.lineWidth = 9; ctx.stroke(P(edge)); ctx.lineWidth = 3; ctx.save(); ctx.translate(0, -4); ctx.scale(1.1, 1.085); ctx.stroke(P(edge)); ctx.restore();
  }
  if (glowEyes) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]) { const gx = sd * 70 + T * .8, g = ctx.createRadialGradient(gx, 6, 0, gx, 6, 95); g.addColorStop(0, `rgba(${Y.glow},${.34 * glowEyes})`); g.addColorStop(1, 'rgba(90,20,200,0)'); ctx.fillStyle = g; ctx.fillRect(gx - 120, -114, 240, 240); } ctx.restore(); }
  ctx.restore();
  if (look.earring) { ctx.save(); ctx.rotate(tilt); ctx.strokeStyle = Y.silver; ctx.lineWidth = 5; ctx.stroke(P('M-136 62 L-136 92')); ctx.fillStyle = Y.rim; ctx.fill(P('M-136 88 L-124 112 L-136 142 L-148 112 Z')); ctx.restore(); }
  if (o.flare) { // the anime eye glint: a star with long streaks
    ctx.save(); ctx.rotate(tilt); ctx.globalCompositeOperation = 'lighter'; const fx = -70 + turn * 21, fy = 4, F = o.flare, ray = (len, wid, a) => { ctx.save(); ctx.translate(fx, fy); ctx.rotate(a); const g = ctx.createLinearGradient(-len, 0, len, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, `rgba(${Y.glow},1)`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, -wid); ctx.lineTo(len, 0); ctx.lineTo(0, wid); ctx.fill(); ctx.restore(); };
    ray(620 * F, 9 * F, 0); ray(620 * F, 5 * F, 0); ray(400 * F, 8 * F, Math.PI / 2); ray(150 * F, 7 * F, Math.PI / 4); ray(150 * F, 7 * F, -Math.PI / 4);
    const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 95 * F); g.addColorStop(0, '#fff'); g.addColorStop(.18, `rgba(${Y.glow},.9)`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, 95 * F, 0, 7); ctx.fill(); ctx.restore(); }
  if (hand) gloveHand(hand, handAt[0], handAt[1] + w(3, 4), t, elbow[0], elbow[1]);
  ctx.restore();
}
