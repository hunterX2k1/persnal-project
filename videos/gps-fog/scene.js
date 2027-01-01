// GPS explained as bells in the fog. One narrator; every fix creates the next problem.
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
function bellIcon(x, y, s = 1, color = C.gold, rot = 0) {
  at(x, y, s, rot, () => { circle(0, 72, 26, { fill: C.ink }); ctx.beginPath(); ctx.moveTo(-100, 58); ctx.quadraticCurveTo(-62, 30, -60, -30); ctx.quadraticCurveTo(-52, -98, 0, -98); ctx.quadraticCurveTo(52, -98, 60, -30); ctx.quadraticCurveTo(62, 30, 100, 58); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke(); circle(0, -106, 14, { stroke: C.ink, width: 9 }); });
}
function ring(i, p, dr = 0, swap = 1) { // swap 0 = bell, 1 = satellite
  const [x, y, c] = SATS[i];
  circle(x, y, R[i] + dr, { fill: c, alpha: .10 * p });
  circle(x, y, R[i] + dr, { stroke: c, width: 11, to: ease(p) });
  if (swap < .5) bellIcon(x, y, .62 * pop(p * 2.5) * (1 - 2 * swap), c, .16 * Math.sin(NOW * 7)); else sat(x, y, .42 * pop(p * 2.5) * pop(2 * swap - 1), c);
}
function dot(x, y, p, c = C.red) {
  if (p <= 0) return;
  circle(x, y, 22 + 60 * p, { stroke: c, width: 8, alpha: 1 - p }); circle(x, y, 24 * pop(p * 2), { fill: c, stroke: C.bg, width: 7 });
}
const loop = t => t * .8 % 1;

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
// Leo tells the story; a friend beside him listens. fresh: the friend steps in now
function tell(friend, t, dur, { arm = [], fresh = 0, nod = 0, smile = 1, fs = .8 } = {}) {
  THEME.capY = 930; const y = 1075;
  if (friend) { const p = fresh ? pop(prog(t, .1, .34)) : 1; host(friend, 838, y + 14 + (1 - p) * 700, 1.4, t, { smile: fs, turn: v => -17 - 3 * Math.sin(v * 1.6), nod: v => nod * 8 * Math.max(0, Math.sin(v * 4)) - 3, tilt: v => -.03 + .012 * Math.sin(v * 1.9) }); }
  host('leo', friend ? 246 : 440, y, 1.4, t, { talking: true, smile, turn: v => swing(v, dur * .5, .7, -3, 12), nod: () => -4, tilt: v => .02 + .012 * Math.sin(v * 1.9), arms: arm.map(a => ({ ...a, side: 1, ang: a.ang * .25, wrist: a.wrist * .6, dx: 2, dy: a.dy + 10 })) });
}
const PUFF = Array.from({ length: 26 }, (_, i) => [(i * 263) % 1500, 300 + (i * 397) % 1600, 190 + (i * 71) % 170, .5 + (i % 5) * .22]);
function fog(t, a, near = 1) { ctx.save(); for (const [x, y, r, v] of PUFF) { const px = ((x + t * 34 * v * near) % 1700) - 300, g = ctx.createRadialGradient(px, y, 0, px, y, r * 1.5); g.addColorStop(0, `rgba(226,230,228,${.75 * a})`); g.addColorStop(1, 'rgba(226,230,228,0)'); ctx.fillStyle = g; ctx.fillRect(px - r * 1.5, y - r * 1.5, r * 3, r * 3); } ctx.restore(); }
function church(x, y, s, swingA) { at(x, y, s, 0, () => { const ink = '#5C6B78'; ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-120, -260); ctx.lineTo(0, -520); ctx.lineTo(120, -260); ctx.fill(); ctx.fillRect(-100, -262, 200, 620); ctx.fillRect(80, 60, 330, 300); ctx.beginPath(); ctx.moveTo(70, 64); ctx.lineTo(240, -70); ctx.lineTo(430, 64); ctx.fill(); ctx.fillRect(-6, -610, 12, 100); ctx.fillRect(-32, -582, 64, 12); ctx.fillStyle = '#DDE2DF'; ctx.beginPath(); ctx.roundRect(-66, -220, 132, 200, [66, 66, 0, 0]); ctx.fill(); bellIcon(0, -110, .5, C.gold, swingA); }); }
const face = (x, y, r, sec, late) => { circle(x, y, r, { fill: '#FFFDF7', stroke: C.ink, width: 12 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(x + r * .8 * Math.sin(a), y - r * .8 * Math.cos(a), x + r * .9 * Math.sin(a), y - r * .9 * Math.cos(a), C.ink, 7); }
  if (late && sec > 0) { ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * .8, -Math.PI / 2, -Math.PI / 2 + sec * Math.PI / 30); ctx.fillStyle = C.red; ctx.globalAlpha = .3; ctx.fill(); ctx.globalAlpha = 1; } line(x, y, x, y - r * .48, C.ink, 17); line(x, y, x, y - r * .66, C.ink, 11); const a = sec * Math.PI / 30; line(x, y, x + r * .78 * Math.sin(a), y - r * .78 * Math.cos(a), C.red, 8); circle(x, y, 14, { fill: C.ink }); };
function person(x, y, s = 1) { at(x, y, s, 0, () => { circle(0, -92, 34, { fill: '#C98F66', stroke: C.ink, width: 7 }); box(-42, -54, 84, 120, 34, C.teal, C.ink, 7); }); }

const DIAGRAMS = {
  late(t, dur, L) { const a = said(L, 'three'), sec = 3 * clamp((t - a) / .9); ctx.fillStyle = '#DDE2DF'; ctx.fillRect(-300, 0, 1700, 1400); fog(t + 6, .5);
    face(540, 640, 340, Math.min(3, Math.floor(sec) + ease((sec % 1) * 2.5)), 1); tag('+3 seconds', 540, 1100, C.red, prog(t, said(L, 'seconds'), .3), 92); },
  sound(t, dur, L) { stars(); earth(); const a = said(L, 'sound'), b = said(L, 'kilometer'), p = clamp((t - a - .1) / Math.max(1.6, b - a)), A = [190, 700], B = [880, 960];
    ctx.save(); ctx.beginPath(); ctx.rect(-300, 0, 1700, 1180); ctx.clip(); for (let k = 0; k < 5; k++) { const r = 110 + (p * 640 - k * 110); if (r > 110 && p < 1) circle(...A, r, { stroke: C.red, width: 10, alpha: .85 - k * .15 }); } ctx.restore();
    bellIcon(...A, 1.25, C.gold, (p < 1 ? .3 : .08) * Math.sin(t * 9)); person(...B, 1.15);
    text((3 * p).toFixed(1) + ' s', 800, 420, 150, C.red, { weight: 900 }); const q = prog(t, said(L, 'so') || dur * .6, .5); if (q) { line(190, 1120, lerp(190, 880, ease(q)), 1120, C.ink, 10, [4, 22]); tag('1 km', 540, 1120, C.teal, prog(t, (said(L, 'so') || dur * .6) + .35, .3), 84); } },
  ring(t, dur, L) { map(); const c = said(L, 'anywhere') - .2; ring(0, t < c ? .4 + 0 * t : lerp(.4, 1, prog(t, c, .9)), 0, 0); if (t < c) { const n = Math.floor(t * 3); [0, 1, 2, 3].forEach(i => { const a = -.9 + i * 1.1, x = SATS[0][0] + R[0] * Math.cos(a), y = SATS[0][1] + R[0] * Math.sin(a); text('?', x, y, i === n % 4 ? 190 : 130, C.red, { weight: 900 }); }); }
    else { const a = (t - c) * 1.5 - .9; const x = SATS[0][0] + R[0] * Math.cos(a), y = SATS[0][1] + R[0] * Math.sin(a); circle(x, y, 30, { fill: C.red, stroke: C.bg, width: 8 }); } endMap(); tag('1 km around the bell', 660, 1180, C.teal, prog(t, c + .5, .3), 48); },
  two(t, dur, L) { const c = said(L, 'cross'), p = prog(t, c, .6), q = prog(t, said(L, 'down'), .3); map(); ring(0, 1, 0, 0); ring(1, prog(t, said(L, 'second') - .1, 1.2), 0, 0); dot(...P, p); dot(...MIRROR, p); tag('you?', P[0] + 5, P[1] - 90, C.red, q, 56); tag('or you?', MIRROR[0], MIRROR[1] + 90, C.red, q, 56); endMap(); },
  three(t, dur, L) { const c = said(L, 'only'), p = prog(t, c, .6); map(); ring(0, 1, 0, 0); ring(1, 1, 0, 0); ring(2, prog(t, said(L, 'third') - .1, 1), 0, 0); if (p < 1) circle(...MIRROR, 24 * (1 - ease(p)), { fill: C.red }); dot(...P, Math.max(p, .5)); tag('FOUND YOU', P[0] + 5, P[1] - 95, C.red, prog(t, said(L, 'found') - .05, .3), 66); endMap(); },
  swap(t, dur, L) { const a = said(L, 'satellites') - .3; map(); [0, 1, 2].forEach(i => ring(i, 1, 0, prog(t, a + i * .18, .5))); const b = said(L, 'radio'); if (t > b) [0, 1, 2].forEach(i => { const [x, y, c] = SATS[i], p = (t - b) * 1.6 % 1; circle(lerp(x, P[0], p), lerp(y, P[1], p), 20, { fill: c, stroke: C.bg, width: 5 }); }); at(...P, .34, 0, () => phone(0, 0, 1)); endMap(); const g = pop(prog(t, said(L, 'gps') - .05, .3)); if (g) at(540, 340, g, -.04, () => { box(-230, -110, 460, 220, 34, C.ink); text('GPS', 0, 6, 180, C.gold, { weight: 900 }); }); },
  light(t, dur, L) { const m = said(L, 'clock'), bad = ease(prog(t, said(L, 'land') - .15, .7)); map(); [0, 1, 2].forEach(i => ring(i, 1, 62 * bad)); if (bad < .05) dot(...P, 1); else { circle(...P, 95, { stroke: C.red, width: 8, dash: [18, 14], alpha: bad }); const x = P[0] + 250 * bad, y = P[1] + 130 * bad; line(...P, x, y, C.red, 9, [6, 20]); dot(x, y, 1); }
    const r = t - said(L, 'radio'); if (r > 0 && t < m) [0, 1, 2].forEach(i => { const [x, y] = SATS[i], p = r * 2.4 % 1; line(lerp(x, P[0], Math.max(0, p - .25)), lerp(y, P[1], Math.max(0, p - .25)), lerp(x, P[0], p), lerp(y, P[1], p), C.red, 14); }); endMap();
    const k = prog(t, said(L, 'speed') - .1, .3); if (k) tag(t < m ? '300,000 km / second' : t < said(L, 'land') ? 'clock off by 0.000001 s' : '300 m wrong', 540, 320, t < m ? C.ink : C.red, k, 72); },
  cheap(t, dur, L) { stars(); earth(); const b = said(L, 'phone') - .15, p = pop(prog(t, 0, .35)), q = pop(prog(t, b, .35)); at(280, 620, p, 0, () => { sat(0, -250, .95, C.teal, -.1); face(0, 90, 170, NOW * 6 % 60); tag('atomic clock', 0, 350, C.teal, 1, 54); }); if (q) at(810, 620, q, 0, () => { phone(0, -245, .8); const w = .09 * Math.sin(t * 13); at(0, 90, 1, w, () => { face(0, 0, 170, (NOW * 6 + 5 * Math.sin(t * 5)) % 60); line(60, -150, 20, -70, C.ink, 7); line(20, -70, 70, -20, C.ink, 7); }); tag('cheap clock', 0, 350, C.red, 1, 54); }); },
  four(t, dur, L) { const n = said(L, 'nudges'), fix = ease(prog(t, n, Math.max(.8, dur - n - .7))); map(); [0, 1, 2].forEach(i => ring(i, 1, 62 * (1 - fix))); ring(3, prog(t, said(L, 'fourth') - .1, .9), 62 * (1 - fix)); const d = prog(t, dur - .65, .5); if (fix > .98) { dot(...P, d); tag('YOU', P[0] + 5, P[1] - 95, C.red, d, 66); } else circle(...P, 40 + 60 * (1 - fix), { stroke: C.red, width: 8, dash: [18, 14] }); endMap(); if (t > n - .1) { const off = ((1 - fix) * .000001).toFixed(7); tag(fix < .98 ? 'clock off by ' + off + ' s' : 'clock fixed', 540, 310, fix < .98 ? C.ink : C.teal, prog(t, n - .1, .25), 62); } },
};

window.SCENES = {
  fog(t, dur, L) { const r = said(L, 'bell'), n = said(L, 'then'); THEME.capY = 1430; ctx.fillStyle = '#DDE2DF'; ctx.fillRect(0, 0, W, H); const c = ease(prog(t, n - .2, 1.2)); ctx.save(); ctx.globalAlpha = c; church(800, 560, .88, t > r ? .55 * Math.sin((t - r) * 7) * Math.exp(-(t - r) * .5) : 0); for (let k = 0; k < 4; k++) { const p = (t - r) * .9 - k * .35; if (p > 0) circle(800, 465, 70 + p * 420, { stroke: C.red, width: 10, alpha: clamp(1 - p / 1.6) }); } ctx.restore(); fog(t, .62, .6);
    host('leo', 400, 560 - 10 * t, 1.75 + .02 * t, t, { talking: true, smile: .25, turn: v => 14 * Math.sin(v * 1.5) * (1 - ease(prog(v, n - .3, .4))) + swing(v, r - .1, .4, 0, 24), nod: v => swing(v, r - .1, .4, 0, -10), tilt: v => .025 * Math.sin(v * 1.3), arms: [{ side: -1, up: inOut(t, r + .1, dur + 1), ang: -.02, wrist: .25, hand: HANDS.open, spread: .6, dy: ARM - 40, dx: -10 }] }); fog(t * 1.3 + 9, .34, 1.6); },
  late(t, dur, L) { diagram('late', t, dur, L, 1); tell(null, t, dur, { smile: .3, arm: [pointUp(t, said(L, 'watch') - .2, dur + 1, 1)] }); },
  sound(t, dur, L) { diagram('sound', t, dur, L, 1); tell('mina', t, dur, { fresh: 1, nod: 1, arm: [talkHand(t, .2, said(L, 'so') || dur * .6, 1), count(t, said(L, 'one', 1), dur - .1, 'one', 1)] }); },
  ring(t, dur, L) { diagram('ring', t, dur, L, 1); tell('mina', t, dur, { smile: .5, fs: .3, arm: [talkHand(t, .1, dur - .2, 1)] }); },
  two(t, dur, L) { diagram('two', t, dur, L); tell('mina', t, dur, { arm: [count(t, said(L, 'second'), dur - .1, 'two', 1)] }); },
  three(t, dur, L) { diagram('three', t, dur, L); const f = said(L, 'found'); tell('mina', t, dur, { nod: 1, fs: 1, arm: [count(t, said(L, 'third'), f - .2, 'three', 1), pointUp(t, f - .05, dur + 1, 1)] }); },
  swap(t, dur, L) { diagram('swap', t, dur, L); tell('anya', t, dur, { fresh: 1, nod: 1, arm: [talkHand(t, .2, dur - .2, 1)] }); },
  light(t, dur, L) { diagram('light', t, dur, L); const m = said(L, 'millionth'); tell('anya', t, dur, { smile: .5, fs: .2, arm: [talkHand(t, .2, m - .5, 1), { up: inOut(t, m - .4, m + .9), ang: .12, wrist: .05 * Math.sin(t * 7), hand: [.55, .5, 1, 1, 1], dy: ARM }, talkHand(t, m + 1.1, dur, 1)] }); },
  cheap(t, dur, L) { diagram('cheap', t, dur, L, 1); tell('sam', t, dur, { fresh: 1, smile: .7, arm: [talkHand(t, .2, dur - .2, 1)] }); },
  four(t, dur, L) { diagram('four', t, dur, L, 1); tell('sam', t, dur, { nod: 1, arm: [count(t, said(L, 'fourth'), said(L, 'now') || dur * .3, 'four', 1), talkHand(t, said(L, 'so', 1) || dur * .6, dur - .2, 1)] }); },
  payoff(t, dur, L) { const b = said(L, 'bells'), c = said(L, 'and'), f = ease(prog(t, b - .5, .8)) * (1 - ease(prog(t, c, .8))), m = 1 - 2 * Math.abs(.5 - prog(t, b - .45, .5)); THEME.capY = 720; ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = '#DDE2DF'; ctx.fillRect(0, 0, W, H); ctx.restore(); stars();
    [[170, 300], [540, 220], [910, 300]].forEach(([x, y], i) => { if (t < b - .2 || t > c + .3) sat(x, y, .8 * pop(prog(t, t > c + .3 ? c + .3 : .05 * i, .3)), SATS[i][2], -.1); else bellIcon(x, y, 1.15 * pop(prog(t, b - .2 + i * .06, .3)), SATS[i][2], .35 * Math.sin(t * 7 + i)); const p = (t * .8 + i * .33) % 1; if (t > c) circle(lerp(x, 540, p), lerp(y + 90, 1010, p), 17, { fill: SATS[i][2], stroke: C.bg, width: 5 }); });
    if (f > .02) fog(t, .5 * f);
    [['mina', 165, 985, 1.33, 1], ['sam', 915, 985, 1.33, -1], ['anya', 735, 1130, 1.33, -1], ['leo', 385, 1130, 1.38, 1]].forEach(([n, x, y, k, d], i) => host(n, x, y + (1 - pop(prog(t, .03 * i, .32))) * 700, k, t, { talking: n === 'leo', turn: v => d * 5 * Math.sin(v * 1.3 + i), tilt: v => .02 * Math.sin(v * 1.7 + i) }));
    const q = pop(prog(t, said(L, 'phone') - .15, .35)); if (q) { const g = 1.0; at(540, 1010, q * .62, .03 * Math.sin(t * 3), () => phone(0, 0, g, () => { circle(0, 0, 28 + 34 * loop(t), { fill: C.teal, alpha: .3 }); circle(0, 0, 26, { fill: C.teal }); })); } },
};
