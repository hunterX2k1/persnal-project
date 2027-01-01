// GPS explainer told by four friends talking to each other and to the viewer.
const C = { bg: '#F4EBDA', ink: '#17263C', red: '#D9442B', teal: '#1E7F86', gold: '#E2A12E', pale: '#E6D9C0', road: '#FBF6EC' };
window.THEME = { bg: C.bg, ink: C.ink, accent: C.red, outline: true };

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

const DIAGRAMS = {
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
    const p = prog(t, dur * .55, .6); dot(...P, p); dot(...MIRROR, p); const q = prog(t, dur * .7, .3); tag('you?', P[0] + 5, P[1] - 85, C.red, q); tag('or you?', MIRROR[0], MIRROR[1] + 85, C.red, q); endMap();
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


// --- the friends (engine/friends.js) ---
const said = (L, word, n = 0) => (L.words.filter(w => w.w.toLowerCase().replace(/[^\w]/g, '') === word)[n] || { s: 0 }).s;
const swing = (t, at, len, a, b) => lerp(a, b, ease(prog(t, at, len)));
const inOut = (t, a, b, len = .28) => ease(prog(t, a, len)) * (1 - ease(prog(t, b, len)));
const ARM = -170; // elbow height for a raised hand
const wave = (t, a, b) => ({ up: inOut(t, a, b), ang: .12 + .06 * Math.sin(t * 9), wrist: .3 * Math.sin(t * 9), hand: HANDS.open, spread: 1.5, dy: ARM });
const count = (t, at, end, kind, side) => ({ side, up: inOut(t, at - .25, end), ang: .1 + .03 * Math.sin(t * 5), wrist: -.05 + .06 * Math.sin(t * 5 + 1), hand: mixHand(HANDS.fist, HANDS[kind], ease(prog(t, at - .02, .16))), dy: ARM });
const talkHand = (t, a, b, side, ph = 0) => ({ side, up: inOut(t, a, b), ang: .22 + .09 * Math.sin(t * 3 + ph), wrist: .28 + .2 * Math.sin(t * 3.9 + ph), hand: mixHand(HANDS.relax, HANDS.open, .5 + .5 * Math.sin(t * 2.6 + ph)), dy: ARM + 60 });
const pointUp = (t, a, b, side) => ({ side, up: inOut(t, a, b), ang: -.12 + .05 * Math.sin(t * 6), wrist: -.1 + .05 * Math.sin(t * 6), hand: HANDS.one, dy: ARM - 20 });

function scenery(k = 1) { stars(); ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, 360); earth(); ctx.restore(); }
function diagram(name, t, dur, L, fade = 0) { const s = .72, k = fade ? ease(prog(t, 0, .25)) : 1; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 868); ctx.clip(); ctx.globalAlpha = k; ctx.translate(540 - 540 * s, 78 - 190 * s); ctx.scale(s, s); DIAGRAMS[name](t, dur, L); ctx.restore(); }
// one host close up, looking at the viewer
function solo(name, t, o, { k = 2.25, x = 540, y = 330, from = 1 } = {}) { const p = from ? pop(prog(t, 0, .32)) : 1; return host(name, x, y + (1 - p) * 260, k * (1 + .012 * t), t, { talking: true, ...o }); }
// two hosts below a diagram; who: 0 left speaks, 1 right speaks; fresh: they step in
function pair(names, who, t, dur, { arm = [], fresh = [0, 0], nod = 0, act = {} } = {}) {
  THEME.capY = 930; const y = 1075, X = [246, 838], one = i => { const p = fresh[i] ? pop(prog(t, .04 + i * .08, .34)) : 1, me = i === who, dir = i ? -1 : 1;
    host(names[i], X[i], y + (1 - p) * 700 + (me ? 0 : 14), 1.4, t, { talking: me, smile: me ? 1 : .8, turn: v => me ? swing(v, dur * .55, .5, -4, dir * 16) : dir * (17 + 4 * Math.sin(v * 2)), nod: v => me ? -5 : nod * 9 * Math.max(0, Math.sin(v * 6)) - 3, tilt: v => (me ? .02 : .03 * dir) + .015 * Math.sin(v * 2.3 + i), arms: arm.filter(a => a.who === i).map(a => ({ ...a, side: a.side ?? dir, ang: a.ang * .25, wrist: a.wrist * .6, dx: 2, dy: a.dy + 10 })), ...(me ? act : {}) }); };
  one(1 - who); one(who);
}
function card(name, x, y, p, on, icon, s = 1) { if (p <= 0) return; at(x, y, pop(p) * s * (1 + .06 * on), 0, () => { box(-215, -150, 430, 300, 34, on > .5 ? C.gold : '#FFFDF7', C.ink, 9); at(0, -32, 1, 0, icon); text(name, 0, 106, 50, C.ink, { weight: 900 }); }); }
const satIcon = () => sat(0, 0, .56), phoneIcon = () => phone(0, 0, .5);

window.SCENES = {
  hook(t, dur, L) { THEME.capY = 1430; scenery(); const b = Math.sin(t * 3) * 10, q = prog(t, said(L, 'how') - .05, .3);
    phone(870, 330 + b, .95, () => { circle(0, -6, 52 + 40 * loop(t), { fill: C.teal, alpha: .25 }); at(0, -10, 1, 0, () => { ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, -16, 34, Math.PI * .85, Math.PI * 2.15); ctx.lineTo(0, 46); ctx.fill(); circle(0, -16, 13, { fill: C.bg }); }); }); if (q) text('?', 215, 330 - b, 330 * pop(q), C.red, { weight: 900 });
    solo('leo', t, { turn: v => swing(v, said(L, 'phone') - .2, .5, -6, 22) - swing(v, said(L, 'you') - .1, .4, 0, 20), tilt: v => .03 * Math.sin(v * 2.2), arms: [{ side: -1, ...wave(t, -.4, said(L, 'how')), ang: .02 + .03 * Math.sin(t * 9), wrist: .1 + .2 * Math.sin(t * 9), dx: -20 }, { ...pointUp(t, said(L, 'your') - .1, dur, 1), ang: .01 + .03 * Math.sin(t * 6), dx: -40 }] }, { from: 0, x: 580, y: 390, k: 2.15 }); },
  guess(t, dur, L) { THEME.capY = 1430; scenery(); const x = 250 + 50 * Math.sin(t * 1.4), a = said(L, 'satellite'), p = prog(t, a, .3); if (p) { ctx.save(); ctx.globalAlpha = .3 * p; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(690, 520); ctx.lineTo(560, 740); ctx.fill(); ctx.restore(); } sat(x, 270, 1.05 * pop(prog(t, .02, .3)), C.teal, -.25);
    host('mina', 625, 390 + (1 - pop(prog(t, 0, .3))) * 300, 2.16, t, { talking: true, turn: v => swing(v, a - .15, .4, 4, -26), nod: v => swing(v, a - .15, .4, 0, -14), tilt: v => swing(v, 0, .5, .05, -.03), arms: [{ ...pointUp(t, a - .35, dur + 1, -1), ang: .04 + .04 * Math.sin(t * 7), dx: 0 }] }); },
  nope(t, dur, L) { THEME.capY = 1430; scenery(); const n = said(L, 'no'), wag = inOut(t, .15, n - .05); sat(815, 260, 1.05, C.teal, .18 + .08 * Math.sin(t * 5)); if (t > n) text('?', 815 + 150, 160, 190 * pop(prog(t, n, .25)), C.red, { weight: 900 });
    host('anya', 420, 390 + (1 - pop(prog(t, 0, .3))) * 300, 2.16, t, { talking: true, turn: v => 12 * Math.sin(v * 7) * inOut(v, .1, 1) + swing(v, n - .2, .4, 0, 20), tilt: v => .02 * Math.sin(v * 3), arms: [{ side: 1, up: wag, ang: .05, wrist: .34 * Math.sin(t * 12), hand: HANDS.one, dy: ARM }, { ...talkHand(t, n - .1, dur + 1, 1), ang: .06 + .05 * Math.sin(t * 3), dx: -10 }] }); },
  you(t, dur, L) { THEME.capY = 1430; scenery(); const d = said(L, 'did'), lean = swing(t, d - .1, .35, 0, 1);
    card('YES', 270, 235, prog(t, d + .15, .25), 0, () => text('✓', 0, 4, 150, C.teal, { weight: 900 }), .92); card('NO', 810, 235, prog(t, d + .3, .25), +(Math.sin(t * 8) > 0 && t > d + .8), () => text('✕', 0, 4, 140, C.red, { weight: 900 }), .92);
    host('sam', 500, 415 - 25 * lean, 2.12 + .16 * lean, t, { talking: true, turn: v => swing(v, d - .2, .3, -28, 0), nod: v => swing(v, 0, .3, -16, 0) + swing(v, d, .3, 0, 8), tilt: v => swing(v, d - .1, .4, -.05, .05), smile: lerp(.2, 1, lean), arms: [{ side: 1, up: inOut(t, .02, d - .1), ang: .2, dx: -25, wrist: .45 + .08 * Math.sin(t * 9), hand: HANDS.open, spread: 1.4, dy: ARM + 40 }, { side: -1, up: inOut(t, .02, d - .1), ang: .2, dx: -25, wrist: .45 + .08 * Math.sin(t * 9), hand: HANDS.open, spread: 1.4, dy: ARM + 40 }, { side: 1, up: inOut(t, d, dur + 1), dx: -8, ang: .02, wrist: -.05 + .08 * Math.sin(t * 7), hand: HANDS.one, dy: ARM + 30 }] }); },
  shout(t, dur, L) { diagram('shout', t, dur, L, 1); pair(['anya', 'mina'], 0, t, dur, { fresh: [1, 1], nod: 1, arm: [{ who: 0, ...count(t, said(L, 'one'), said(L, 'it'), 'one', 1) }, { who: 0, ...talkHand(t, said(L, 'it'), dur + 1, 1) }] }); },
  delay(t, dur, L) { diagram('delay', t, dur, L); pair(['anya', 'mina'], 0, t, dur, { nod: 1, arm: [{ who: 0, ...talkHand(t, -1, dur - .3, 1) }] }); },
  distance(t, dur, L) { diagram('distance', t, dur, L, 1); pair(['anya', 'leo'], 1, t, dur, { fresh: [0, 1], nod: 1, arm: [{ who: 1, ...talkHand(t, .25, dur - .1, -1, 1) }] }); },
  one(t, dur, L) { diagram('one', t, dur, L, 1); pair(['anya', 'mina'], 0, t, dur, { fresh: [0, 1], arm: [{ who: 0, ...count(t, said(L, 'somewhere'), dur - .2, 'one', 1) }] }); },
  two(t, dur, L) { diagram('two', t, dur, L); pair(['anya', 'mina'], 1, t, dur, { nod: 1, arm: [{ who: 1, ...count(t, said(L, 'second'), dur - .1, 'two', -1) }] }); },
  three(t, dur, L) { diagram('three', t, dur, L); const d = said(L, 'done'); pair(['leo', 'mina'], 0, t, dur, { fresh: [1, 0], nod: 1, arm: [{ who: 0, ...count(t, said(L, 'third'), d - .15, 'three', 1) }, { who: 0, up: inOut(t, d - .1, dur + 1), side: 1, ang: .15, wrist: .22 * Math.sin(t * 13), hand: HANDS.open, spread: 1.4, dy: ARM - 20 }] }); },
  almost(t, dur, L) { THEME.capY = 1430; scenery(); const c = said(L, 'clock'), k = pop(prog(t, c - .1, .3)); if (k) at(800, 290, k, .05 * Math.sin(t * 16), () => { circle(0, 0, 150, { fill: '#FFFDF7', stroke: C.ink, width: 12 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(118 * Math.sin(a), -118 * Math.cos(a), 134 * Math.sin(a), -134 * Math.cos(a), C.ink, 6); } line(0, 0, 60 * Math.sin(2 + t * .6), -60 * Math.cos(2 + t * .6), C.ink, 13); line(0, 0, 104 * Math.sin(t * 5), -104 * Math.cos(t * 5), C.red, 8); circle(0, 0, 12, { fill: C.ink }); });
    solo('anya', t, { smile: .6, turn: v => 10 * Math.sin(v * 7) * inOut(v, .05, .8) + swing(v, c - .3, .4, 0, 20), nod: v => swing(v, c - .3, .4, 4, -8), tilt: v => swing(v, c - .3, .5, .03, -.03), arms: [{ ...talkHand(t, .1, dur + 1, 1), ang: .03 + .05 * Math.sin(t * 3), dx: -40 }] }, { k: 2.15, y: 390 }); },
  catch(t, dur, L) { diagram('catch', t, dur, L, 1); const m = said(L, 'millionth'); pair(['anya', 'sam'], 0, t, dur, { fresh: [1, 1], nod: 0, arm: [{ who: 0, up: inOut(t, m - .4, m + 1), side: 1, ang: .12, wrist: .06 * Math.sin(t * 9), hand: [.55, .5, 1, 1, 1], dy: ARM }, { who: 0, ...talkHand(t, m + 1.1, dur + 1, 1) }] }); },
  four(t, dur, L) { diagram('four', t, dur, L); pair(['anya', 'sam'], 1, t, dur, { nod: 1, arm: [{ who: 1, ...count(t, said(L, 'fourth'), dur - .3, 'four', -1) }] }); },
  payoff(t, dur, L) { diagram('end', t, dur, L, 1); const w = said(L, 'works'); pair(['anya', 'sam'], 0, t, dur, { nod: 1, arm: [{ who: 0, ...talkHand(t, said(L, 'your') - .2, w - .2, 1) }, { who: 0, ...pointUp(t, w + .1, dur - .2, 1) }] }); },
  end(t, dur, L) { THEME.capY = 700; scenery(); const a = said(L, 'satellite'), b = said(L, 'phone'); card('SATELLITE', 285, 300, prog(t, a - .15, .25), +(t > a && t < b), satIcon, 1.12); card('PHONE', 795, 300, prog(t, b - .15, .25), +(t > b && t < b + .7), phoneIcon, 1.12); if (t < a - .1) text('?', 540, 310, 380 * pop(prog(t, 0, .3)), C.red, { weight: 900 });
    const who = [['mina', 165, 985, 1.33, 1], ['sam', 915, 985, 1.33, -1], ['anya', 735, 1130, 1.33, -1], ['leo', 385, 1130, 1.38, 1]];
    who.forEach(([n, x, y, k, d], i) => host(n, x, y + (1 - pop(prog(t, .03 * i, .32))) * 700, k, t, { talking: n === 'leo', turn: v => d * 5 * Math.sin(v * 1.7 + i), tilt: v => .025 * Math.sin(v * 2.1 + i), arms: n === 'leo' ? [talkHand(t, .1, a - .2, -1), { side: -1, up: inOut(t, b + .4, dur + 1), ang: -.05, wrist: .25 * Math.sin(t * 12), hand: HANDS.open, spread: 1.4, dy: ARM }] : [] })); },
};
