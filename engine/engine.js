// Shared helpers + captions. Everything specific to a video lives in its scene.js, which must set:
//   window.THEME  = { bg, ink, accent }
//   window.SCENES = { sceneName: (t, dur, line) => { ...draw... } }   t = seconds since the line began
const W = 1080, H = 1920, ctx = document.getElementById('c').getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = p => (p = clamp(p), p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const pop = p => (p = clamp(p), p === 0 ? 0 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2);
const prog = (t, start, len) => clamp((t - start) / len);
const font = (size, weight = 800) => `${weight} ${size}px Short`;

function text(s, x, y, size, color, { weight = 800, align = 'center', alpha = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = font(size, weight); ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
}
function circle(x, y, r, { fill, stroke, width = 6, dash, alpha = 1, from = 0, to = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), from * Math.PI * 2 - Math.PI / 2, to * Math.PI * 2 - Math.PI / 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; if (dash) ctx.setLineDash(dash); ctx.stroke(); }
  ctx.restore();
}
function box(x, y, w, h, r, fill, stroke, width = 6) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function line(x1, y1, x2, y2, color, width = 6, dash) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function at(x, y, scale, rot, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale); fn(); ctx.restore(); }

// Captions: up to 4 words at a time, current word highlighted, kept clear of the Shorts buttons.
// Kinetic captions (THEME.kinetic): words glow in as they are spoken. Mark the big ones in script.json with *stars*.
function kinetic(L, t) {
  const groups = []; let g = [];
  for (const w of L.words) { g.push(w); if (w.key || g.length === 4 || /[.!?,]$/.test(w.w)) { groups.push(g); g = []; } }
  if (g.length) groups.push(g);
  let i = groups.findIndex((x, k) => t < (groups[k + 1] ? groups[k + 1][0].s : 1e9)); if (i < 0) i = groups.length - 1;
  const cur = groups[i], plain = cur.filter(w => !w.key), key = cur.find(w => w.key), clean = s => s.replace(/[.,]+$/, '').toUpperCase();
  const draw = (s, x, y, f, col, glowC, p, blur) => { if (p <= 0) return; ctx.save(); ctx.globalAlpha = clamp(p * 1.4); ctx.translate(x, y); const k = lerp(1.35, 1, ease(p)); ctx.scale(k, k); ctx.font = f; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(5,2,14,.9)'; ctx.lineWidth = 14; ctx.strokeText(s, 0, 0); ctx.shadowColor = glowC; ctx.shadowBlur = blur; ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.shadowBlur = blur * .4; ctx.fillText(s, 0, 0); ctx.restore(); };
  if (plain.length) {
    let size = 70; const widths = () => { ctx.font = `800 ${size}px Cinzel`; return plain.map(w => ctx.measureText(clean(w.w)).width); }; let ws = widths(), sum = () => ws.reduce((a, b) => a + b + 24, -24);
    if (sum() > 880) { size *= 880 / sum(); ws = widths(); } let x = W / 2 - sum() / 2;
    plain.forEach((w, k) => { draw(clean(w.w), x + ws[k] / 2, 1330, `800 ${size}px Cinzel`, '#fff', THEME.glow, prog(t, w.s - .03, .14), 26); x += ws[k] + 24; });
  }
  if (key) { let size = 190; const s = clean(key.w); ctx.font = `400 ${size}px Metal`; const m = ctx.measureText(s).width; if (m > 860) size *= 860 / m; const j = t - key.s < .25 ? (Math.floor(t * 24) % 2 ? 7 : -7) : 0; draw(s, W / 2 + j, plain.length ? 1465 : 1390, `400 ${size}px Metal`, THEME.keyColor, THEME.keyGlow, prog(t, key.s - .03, .12), 46); }
}
function captions(L, t) {
  if (THEME.kinetic) return kinetic(L, t);
  const groups = []; let g = [];
  const split = p => { // even chunks, so no word is left alone at the end of a phrase
    const n = Math.ceil(p.length / 4);
    for (let k = 0; k < n; k++) groups.push(p.slice(Math.round(k * p.length / n), Math.round((k + 1) * p.length / n)));
  };
  for (const w of L.words) { g.push(w); if (/[.!?,]$/.test(w.w)) { split(g); g = []; } }
  if (g.length) split(g);
  let i = groups.findIndex(x => t < x[x.length - 1].e); if (i < 0) i = groups.length - 1;
  const cur = groups[i], size = 80, sp = 20, max = 820;
  ctx.font = font(size, 900);
  const rows = [[]]; let x = 0;
  for (const w of cur) {
    const cw = ctx.measureText(w.w).width;
    if (x && x + cw > max) { rows.push([]); x = 0; }
    rows[rows.length - 1].push([w, cw]); x += cw + sp;
  }
  const k = lerp(.9, 1, pop(prog(t, cur[0].s, .15)));
  let night = false; // on a dark picture the words turn white with a dark edge
  if (THEME.outline) { const q = ctx.getTransform(), y = Math.round((THEME.capY ?? 1370) * q.d + q.f), d = ctx.getImageData(Math.round(W * .1 * q.a), y, Math.round(W * .8 * q.a), 1).data; let m = 0, n = 0; for (let i = 0; i < d.length; i += 40) { m += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++; } night = m / n < 126; }
  at(W / 2, THEME.capY ?? 1370, k, 0, () => rows.forEach((r, ri) => {
    let px = -(r.reduce((a, b) => a + b[1] + sp, -sp)) / 2; const y = ri * 98;
    for (const [w, cw] of r) {
      const on = t >= w.s && t < w.e;
      if (THEME.outline) { ctx.save(); ctx.font = font(size, 900); ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = night ? '#1E1512' : THEME.bg; ctx.textBaseline = 'middle'; ctx.strokeText(w.w, px, y); ctx.restore(); }
      else if (on) box(px - 13, y - 50, cw + 26, 98, 16, THEME.accent);
      text(w.w, px, y, size, on ? (night ? '#FFB53D' : THEME.outline ? THEME.accent : THEME.bg) : night ? '#FFFFFF' : THEME.ink, { weight: 900, align: 'left' });
      px += cw + sp;
    }
  }));
}
// How open a talking mouth should be right now (follows the voice, held for 2 frames like real anime)
function talk() { const i = Math.floor(NOW * 12) / 12 * 50, v = ((MOUTH[Math.floor(i)] || 0) + (MOUTH[Math.floor(i) + 2] || 0)) / 2; return v < .18 ? 0 : clamp(v * .95); }
function blink(t) { return t % 2.7 > 2.58 ? .1 : 1; }
function drawFrame(T, img, labels) { // img + labels come from Blender in 3D videos
  let i = TL.lines.findIndex(l => T < l.start + l.dur); if (i < 0) i = TL.lines.length - 1;
  const L = TL.lines[i], t = T - L.start;
  window.NOW = T;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = THEME.bg; ctx.fillRect(0, 0, W, H);
  if (img) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, W, H); }
  ctx.save(); img ? DRAW(labels) : SCENES[L.scene](t, L.dur, L); ctx.restore();
  if (window.GRADE) GRADE(T);
  captions(L, t);
}
