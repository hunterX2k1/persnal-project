// GPS explainer: printed-atlas look, cream paper and ink.
const C = { bg: '#F4EBDA', ink: '#17263C', red: '#D9442B', teal: '#1E7F86', gold: '#E2A12E', pale: '#E6D9C0', road: '#FBF6EC' };
window.THEME = { bg: C.bg, ink: C.ink, accent: C.red };

function sat(x, y, s = 1, color = C.teal, rot = -.35) {
  at(x, y, s, rot, () => {
    for (const d of [-1, 1]) {
      line(d * 40, 0, d * 70, 0, C.ink, 10);
      box(d > 0 ? 70 : -190, -42, 120, 84, 8, color, C.ink, 7);
      for (const k of [30, 60, 90]) line((d > 0 ? 70 : -190) + k, -40, (d > 0 ? 70 : -190) + k, 40, C.ink, 3);
    }
    box(-42, -56, 84, 112, 14, C.bg, C.ink, 8);
    circle(0, 72, 26, { fill: C.gold, stroke: C.ink, width: 7 });
  });
}
function phone(x, y, s = 1, screen) {
  at(x, y, s, 0, () => {
    box(-85, -160, 170, 320, 28, C.ink); box(-72, -140, 144, 280, 14, C.bg);
    if (screen) screen(); else { circle(0, 0, 40, { fill: C.teal, alpha: .25 }); circle(0, 0, 20, { fill: C.teal }); }
  });
}
function earth(y = 2160) {
  circle(W / 2, y, 1080, { fill: C.pale, stroke: C.ink, width: 8 });
}
const STARS = Array.from({ length: 34 }, (_, i) => [(i * 379) % 1040 + 20, (i * 211) % 900 + 60, 2 + i % 3]);
const stars = () => STARS.forEach(([x, y, r]) => circle(x, y, r, { fill: C.ink, alpha: .35 }));
function heading(a, b, t) {
  const p = t < 0 ? 1 : pop(prog(t, 0, .3));
  at(W / 2, 270, p, 0, () => { text(a, 0, 0, 104, C.ink, { weight: 900 }); if (b) text(b, 0, 112, 104, C.red, { weight: 900 }); });
}
function tag(s, x, y, color, p = 1, size = 46) {
  if (p <= 0) return;
  at(x, y, pop(p), 0, () => { ctx.font = font(size, 800); const w = ctx.measureText(s).width + 48;
    box(-w / 2, -size * .8, w, size * 1.6, size * .8, color, C.ink, 5); text(s, 0, 2, size, C.bg); });
}

// Map view: circles are computed so they really do cross at the phone.
const P = [540, 790], SATS = [[215, 600, C.teal], [850, 520, C.gold], [700, 1105, C.red], [235, 1050, C.ink]];
const R = SATS.map(([x, y]) => Math.hypot(x - P[0], y - P[1]));
const MIRROR = (() => { // the second crossing point of circles 1 and 2
  const [a, b] = SATS, dx = b[0] - a[0], dy = b[1] - a[1], k = ((P[0] - a[0]) * dx + (P[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [2 * (a[0] + k * dx) - P[0], 2 * (a[1] + k * dy) - P[1]];
})();
function map() {
  ctx.save(); ctx.beginPath(); ctx.roundRect(50, 190, 980, 1070, 36); ctx.clip();
  ctx.fillStyle = C.pale; ctx.fillRect(0, 0, W, H);
  for (const [x1, y1, x2, y2, w] of [[0, 380, 1080, 300, 26], [0, 720, 1080, 860, 44], [0, 1120, 1080, 1010, 26], [180, 0, 330, 1400, 26], [560, 0, 500, 1400, 44], [900, 0, 800, 1400, 26], [0, 950, 700, 180, 18]]) line(x1, y1, x2, y2, C.road, w);
}
const endMap = () => { ctx.restore(); box(50, 190, 980, 1070, 36, null, C.ink, 8); };
function ring(i, p, dr = 0, label = true) {
  const [x, y, c] = SATS[i];
  circle(x, y, R[i] + dr, { fill: c, alpha: .10 * p });
  circle(x, y, R[i] + dr, { stroke: c, width: 11, to: ease(p) });
  sat(x, y, .42 * pop(p * 2.5), c);
}
function dot(x, y, p, c = C.red) {
  if (p <= 0) return;
  circle(x, y, 22 + 60 * p, { stroke: c, width: 8, alpha: 1 - p }); circle(x, y, 24 * pop(p * 2), { fill: c, stroke: C.bg, width: 7 });
}
const loop = t => t * .8 % 1;

window.SCENES = {
  hook(t, dur) {
    stars(); earth();
    const x = 540 + 60 * Math.sin(t * 1.1 + .4);
    // search beam sweeps past the phone and finds nothing
    ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = C.gold; ctx.beginPath();
    const s = 540 + 420 * Math.sin(t * 1.7 + 1);
    ctx.moveTo(x, 640); ctx.lineTo(s - 130, 1130); ctx.lineTo(s + 130, 1130); ctx.fill(); ctx.restore();
    sat(x, 570, 1.25, C.teal, -.12 + .08 * Math.sin(t * 2));
    const gone = ease(prog(t, dur * .62, .5));
    ctx.save(); ctx.globalAlpha = 1 - .8 * gone; phone(800, 1010, .62); ctx.restore();
    heading('GPS HAS', 'NO IDEA', -1);
    if (t > dur * .62) text('?', 800, 1010, 210 * pop(prog(t, dur * .62, .35)), C.red, { weight: 900 });
  },
  shout(t) {
    stars(); earth();
    for (let k = 0; k < 6; k++) {
      const p = t - k + .6; if (p > 0) circle(540, 640, 80 + p * 330, { stroke: C.red, width: 9, alpha: clamp(1 - p / 2.4) * .9 });
    }
    sat(540, 640, 1.35, C.teal, 0);
    box(190, 215, 700, 140, 24, C.ink);
    const ms = Math.floor(t * 1000);
    text(`12:00:0${Math.floor(ms / 1000)}.${String(ms % 1000).padStart(3, '0')}`, 236, 288, 88, C.gold, { align: 'left', weight: 800 });
    text('“The time is…”', 540, 425, 52, C.ink, { weight: 700 });
  },
  delay(t, dur) {
    stars(); earth();
    const p = ease(prog(t, .35, dur * .55)), a = [270, 430], b = [790, 965];
    line(...a, ...b, C.ink, 5, [4, 20]);
    line(...a, lerp(a[0], b[0], p), lerp(a[1], b[1], p), C.red, 13);
    sat(...a, 1); phone(...b, .75);
    if (p < 1) circle(lerp(a[0], b[0], p), lerp(a[1], b[1], p), 26, { fill: C.red, stroke: C.bg, width: 7 });
    else circle(...b, 150 + 90 * prog(t, .35 + dur * .55, .6), { stroke: C.red, width: 9, alpha: 1 - prog(t, .35 + dur * .55, .6) });
    text((p * .067).toFixed(3) + ' s', 760, 440, 112, C.red, { weight: 900 });
    text('20,000 km up', 290, 800, 50, C.ink, { weight: 700 });
  },
  distance(t, dur) {
    const row = (y, a, b, c, s) => { const p = pop(prog(t, s, .3)); if (p > 0) at(540, y, p, 0, () => { box(-400, -95, 800, 190, 28, c, C.ink, 7); text(a, 0, -20, 92, C.bg, { weight: 900 }); text(b, 0, 56, 38, C.bg, { weight: 700 }); }); };
    row(370, '0.067 s', 'delay', C.red, .1);
    text('×', 540, 530, 110 * pop(prog(t, dur * .32, .25)), C.ink);
    row(690, '300,000 km/s', 'speed of light', C.teal, dur * .37);
    text('=', 540, 850, 110 * pop(prog(t, dur * .7, .25)), C.ink);
    row(1010, '≈ 20,000 km', 'distance to the satellite', C.ink, dur * .74);
  },
  one(t, dur) {
    map(); ring(0, prog(t, .05, .9));
    const a = t * 2.2 - .6, [x, y] = SATS[0]; if (t > .8) circle(x + R[0] * Math.cos(a), y + R[0] * Math.sin(a), 26, { fill: C.red, stroke: C.bg, width: 7 });
    endMap(); tag('flat-map view (really spheres)', 540, 1210, C.ink, 1, 32);
  },
  two(t, dur) {
    map(); ring(0, 1); ring(1, prog(t, .1, .9));
    const p = prog(t, dur * .55, .6); dot(...P, p); dot(...MIRROR, p); endMap();
  },
  three(t, dur) {
    map(); ring(0, 1); ring(1, 1); ring(2, prog(t, .1, .8));
    const p = prog(t, dur * .55, .6);
    if (p < 1) circle(...MIRROR, 24 * (1 - ease(p)), { fill: C.red });
    dot(...P, Math.max(p, .5)); tag('YOU', P[0] + 5, P[1] - 85, C.red, prog(t, dur * .58, .3)); endMap();
  },
  catch(t, dur) {
    const bad = ease(prog(t, dur * .42, .7)); map();
    for (const i of [0, 1, 2]) ring(i, 1, 62 * bad);
    if (bad < .05) dot(...P, 1); else circle(...P, 95, { stroke: C.red, width: 8, dash: [18, 14], alpha: bad });
    if (bad > .5) text('?', ...P, 110, C.red, { weight: 900 });
    endMap();
    const p = pop(prog(t, dur * .14, .3));
    if (p) at(540, 330, p, 0, () => { box(-430, -85, 860, 170, 28, C.ink);
      text(t < dur * .42 ? 'phone clock: cheap' : t < dur * .74 ? 'off by 0.000001 s' : '= 300 m wrong', 0, 4, 78, t < dur * .74 ? C.gold : '#FF8A73', { weight: 900 }); });
  },
  four(t, dur) {
    const fix = ease(prog(t, dur * .55, .8)); map();
    for (const i of [0, 1, 2]) ring(i, 1, 62 * (1 - fix)); ring(3, prog(t, .1, .9), 62 * (1 - fix));
    if (fix > .9) { dot(...P, prog(t, dur * .55 + .7, .6)); tag('YOU', P[0] + 5, P[1] - 85, C.red, prog(t, dur * .55 + .7, .3)); }
    endMap();
    if (fix > 0) tag(fix < 1 ? 'fixing clock…' : 'clock fixed', 540, 290, fix < 1 ? C.ink : C.teal, prog(t, dur * .55, .25), 60);
  },
  end(t) {
    stars(); earth();
    for (const [i, x] of [180, 420, 660, 900].entries()) {
      const y = 480 + 60 * Math.abs(i - 1.5), p = loop(t + i * .3);
      line(x, y + 60, 540, 960, C.ink, 4, [4, 20]);
      circle(lerp(x, 540, p), lerp(y + 60, 960, p), 18, { fill: C.red, alpha: 1 - p * .3 });
      sat(x, y, .55, SATS[i][2], 0);
    }
    phone(540, 985, .85, () => { circle(0, 0, 28 + 34 * loop(t), { fill: C.teal, alpha: .3 }); circle(0, 0, 26, { fill: C.teal }); });
    heading('IT ONLY', 'LISTENS', t);
  },
};
