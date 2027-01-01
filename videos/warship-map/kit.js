// Shared tools for the warship series: timing, camera, labels, sea, and the cut-open jet engine. Load after ship.js.
const said = (L, word, n = 0) => (L.words.filter(w => w.w.toLowerCase().replace(/[^\w]/g, '') === word)[n] || { s: 0 }).s;
const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const inn = (t, a, d = .35) => ease(prog(t, a, d));
function glow(x, y, r, c, a = 1) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
function finish(t, dur, { open = .18, flash = 0 } = {}) { // edges darker, quick cut in, light grain
  const g = ctx.createRadialGradient(540, 860, 520, 540, 900, 1250); g.addColorStop(0, 'rgba(4,12,22,0)'); g.addColorStop(1, 'rgba(4,12,22,.82)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (flash && t < .3) { ctx.fillStyle = `rgba(244,235,218,${flash * (1 - t / .3) ** 2})`; ctx.fillRect(0, 0, W, H); } else if (t < open) { ctx.fillStyle = `rgba(4,12,22,${1 - t / open})`; ctx.fillRect(0, 0, W, H); }
}
const cam = (fx, fy, z, fn, cx = 540, cy = 860) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-fx, -fy); fn(); ctx.restore(); };
function big(a, b, x, y, size, p, c = N.cream) { if (p <= 0) return; const k = lerp(1.25, 1, ease(p)); ctx.save(); ctx.globalAlpha *= clamp(p * 1.6); at(x, y, k, 0, () => { text(a, 0, 0, size, c, { weight: 900 }); if (b) text(b, 0, size * .74, size * .3, N.gold, { weight: 900 }); }); ctx.restore(); }
const label = (s, x, y, p, c = N.gold, size = 42) => { if (p <= 0) return; at(x, y, pop(p), 0, () => { ctx.font = font(size, 900); const w = ctx.measureText(s).width + 44; box(-w / 2, -size * .8, w, size * 1.6, 10, c, N.ink, 5); text(s, 0, 2, size, N.ink, { weight: 900 }); }); };
function swell(t, y, amp, speed, c, stroke, k = .008) { ctx.beginPath(); ctx.moveTo(-50, 2000); for (let x = -50; x <= 1130; x += 15) ctx.lineTo(x, y + amp * Math.sin(x * k + t * speed) + amp * .5 * Math.sin(x * k * 2.3 + t * speed * 1.4)); ctx.lineTo(1130, 2000); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 5; ctx.stroke(); } }
function night(t, drift = 0) { const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#071423'); g.addColorStop(.7, '#16405A'); g.addColorStop(1, '#E58A4E'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) circle(rnd(i) * W, rnd(i + 70) * 640, 1.5 + 2 * rnd(i + 9), { fill: N.cream, alpha: .3 + .5 * Math.abs(Math.sin(t * 2 + i)) }); for (let i = 0; i < 7; i++) { const x = ((rnd(i + 3) * 1600 - t * drift * (.3 + .2 * i / 7)) % 1600 + 1600) % 1600 - 260, y = 640 + i * 55; ctx.fillStyle = `rgba(244,200,160,${.10 + .03 * i})`; ctx.beginPath(); ctx.ellipse(x, y, 250, 14 + i * 2, 0, 0, 7); ctx.fill(); } }

// Jet engine cut open, 940 wide, centre (540, 0)
function jet(t, hot, L1 = [0, 0, 0, 0]) {
  const spin = (x, h, n, c, v) => { for (let i = 0; i < n; i++) { const a = t * v + i * 6.283 / n, s = Math.sin(a), f = Math.cos(a); if (f < -.2) continue; line(x, 0, x + 9 * s, h * s, c, 10 + 7 * f); } line(x, -h, x, h, N.ink, 4); };
  P2('M70 -250 Q200 -262 360 -185 L700 -150 L1010 -195 L1010 -232 L690 -196 L370 -240 Q210 -315 70 -292 Z', N.hull, 8); P2('M70 250 Q200 262 360 185 L700 150 L1010 195 L1010 232 L690 196 L370 240 Q210 315 70 292 Z', N.hull, 8);
  const inside = new Path2D('M70 -250 Q200 -262 360 -185 L700 -150 L1010 -195 L1010 195 L700 150 L360 185 Q200 262 70 250 Z'); ctx.fillStyle = '#0A1B2C'; ctx.fill(inside); ctx.save(); ctx.clip(inside);
  const g = ctx.createLinearGradient(60, 0, 1010, 0); g.addColorStop(0, 'rgba(63,182,174,.35)'); g.addColorStop(.45, 'rgba(242,179,61,.25)'); g.addColorStop(.6, `rgba(228,87,61,${.25 + .6 * hot})`); g.addColorStop(1, `rgba(242,179,61,${.15 + .4 * hot})`); ctx.fillStyle = g; ctx.fillRect(60, -300, 960, 600);
  for (let i = 0; i < 90; i++) { const p = (t * (.55 + .5 * rnd(i)) + rnd(i + 11)) % 1, x = 40 + 990 * p, sq = p < .5 ? lerp(1, .42, p * 2) : lerp(.42, .75, (p - .5) * 2), y = (rnd(i + 31) - .5) * 470 * sq, c = p < .42 ? N.teal : p < .55 ? N.gold : hot > .3 ? '#FF7A45' : N.gold; line(x, y, x + 26 + 46 * p, y, c, 6); }
  if (hot > 0) for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const f = .7 + .3 * Math.sin(t * 31 + i * 2), x = 520 + i * 26; ctx.fillStyle = i % 2 ? '#FFD36B' : '#FF6A3A'; ctx.beginPath(); ctx.ellipse(x, d * (92 - i * 2), 34 * hot * f, 24 * hot * f, .2 * d, 0, 7); ctx.fill(); }
  ctx.restore();
  box(90, -26, 890, 52, 26, N.hullD, N.ink, 7); for (let i = 0; i < 14; i++) { const x = 90 + ((i * 66 + t * 150) % 890); line(x, -24, x + 20, 24, N.ink, 4); }
  P2('M60 0 Q70 -74 150 -86 L150 86 Q70 74 60 0 Z', N.light, 7);
  spin(172, 236, 16, N.light, 9); for (let i = 0; i < 6; i++) spin(262 + i * 38, 196 - i * 14, 14, i % 2 ? N.light : N.hull, 11 + i); for (let i = 0; i < 4; i++) spin(752 + i * 48, 132 + i * 11, 14, i % 2 ? '#E9A35B' : '#C97B3F', 13);
  ctx.strokeStyle = N.ink; ctx.lineWidth = 8; ctx.stroke(inside); if (hot) glow(600, 0, 420, 'rgba(255,120,50,.5)', hot);
}
const person = (x, y, s, c) => { circle(x, y - 9 * s, 5 * s, { fill: c }); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - 6 * s, y - 3 * s, 12 * s, 15 * s, [6 * s, 6 * s, 2 * s, 2 * s]); ctx.fill(); };
const SUB = 'M70 0 Q80 -62 190 -66 L430 -66 L446 -130 L530 -130 L546 -66 L720 -62 Q860 -50 920 0 Q860 50 720 62 L190 66 Q80 62 70 0 Z M920 -10 L975 -70 L985 -66 L962 0 L985 66 L975 70 Z';
