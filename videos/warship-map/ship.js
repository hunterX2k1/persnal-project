// The warship series' master drawing: a cutaway of a (made-up) modern destroyer, 1000 wide, bow on the right.
const N = { bg: '#0E2238', grid: '#1B3652', ink: '#081626', cream: '#F4EBDA', gold: '#F2B33D', red: '#E4573D', teal: '#3FB6AE', hull: '#8FA0AF', hullD: '#71828F', light: '#B9C6CF', room: '#1C3A55', sea: '#1B6A80' };
const PARTS = [ // name, what the episode answers, dot on the ship
  ['Engines', 'Why is a jet engine inside a ship?', 470, 815, N.red], ['Propeller', 'How do you hide the noise?', 92, 935, N.red],
  ['Hull', 'Why is it shaped like a knife?', 905, 790, N.red], ['Power plant', 'Where does a floating city get power?', 335, 815, N.red],
  ['Radar', 'How does it see past the horizon?', 655, 520, N.teal], ['Sonar', 'How does it hear a submarine?', 960, 915, N.teal],
  ['Control room', 'Why is the brain hidden inside?', 615, 715, N.teal], ['Missile cells', 'Why do missiles launch straight up?', 765, 800, N.gold],
  ['Main gun', 'Why keep a gun in the missile age?', 868, 612, N.gold], ['Last-ditch gun', 'What if everything else misses?', 727, 560, N.gold],
  ['Decoys', 'How do you fool a missile?', 405, 560, N.gold], ['Helicopter', 'How do you land on a moving deck?', 165, 625, N.teal],
  ['Damage control', 'How does it survive a hole?', 545, 890, N.cream], ['Life on board', 'How do 300 people live in there?', 225, 755, N.cream]];
const P2 = (d, fill, w = 7, stroke = N.ink) => { const p = new Path2D(d); ctx.fillStyle = fill; ctx.fill(p); if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(p); } return p; };
function grid() { ctx.fillStyle = N.bg; ctx.fillRect(0, 0, W, H); for (let x = 0; x <= W; x += 54) line(x, 0, x, H, N.grid, x % 270 ? 1.5 : 3); for (let y = 0; y <= H; y += 54) line(0, y, W, y, N.grid, y % 270 ? 1.5 : 3); }
// Pieces, drawn at their place on the ship. EX: how far each flies when the ship is taken apart.
const PIECE = {
  heli() { line(120, 640, 120, 600, N.ink, 6); P2('M100 652 L108 622 Q150 590 196 604 L214 622 L262 612 L262 624 L212 644 Q200 660 170 660 L120 660 Z', N.light, 6); line(70, 588, 250, 588, N.cream, 6); line(160, 588, 160, 604, N.ink, 7); circle(262, 612, 15, { stroke: N.cream, width: 5 }); circle(130, 664, 7, { fill: N.ink }); circle(192, 664, 7, { fill: N.ink }); },
  hangar() { P2('M292 672 L302 585 L396 585 L404 672 Z', N.hull); box(312, 604, 66, 68, 4, N.hullD, N.ink, 5); for (let i = 1; i < 5; i++) line(314, 604 + i * 13, 376, 604 + i * 13, N.ink, 2); },
  decoys() { P2('M392 590 L398 545 L424 545 L430 590 Z', N.hullD, 6); for (const k of [0, 1, 2]) line(404 + k * 7, 546, 398 + k * 8, 522, N.cream, 6); },
  funnel() { P2('M418 672 L432 520 L500 520 L512 672 Z', N.hull); P2('M440 520 L446 494 L488 494 L492 520 Z', N.ink, 5); },
  mast() { P2('M600 470 L612 360 L628 360 L648 470 Z', N.hullD); line(584, 405, 656, 405, N.ink, 8); line(594, 380, 646, 380, N.ink, 6); circle(620, 340, 17, { fill: N.light, stroke: N.ink, width: 6 }); line(620, 322, 620, 290, N.ink, 6); },
  bridge() { P2('M524 672 L548 560 L584 470 L700 470 L716 560 L752 580 L770 672 Z', N.hull); for (let i = 0; i < 4; i++) box(566 + i * 32, 580, 22, 15, 3, N.teal, N.ink, 4); },
  radar() { P2('M634 492 L678 492 L694 510 L694 540 L678 556 L634 556 L618 540 L618 510 Z', N.light, 7); for (let i = 1; i < 5; i++) line(624 + i * 13, 498, 624 + i * 13, 550, N.hullD, 2); },
  ciws() { box(706, 566, 42, 22, 3, N.hullD, N.ink, 5); P2('M710 566 L710 536 Q727 512 744 536 L744 566 Z', N.cream, 5); line(742, 550, 782, 546, N.ink, 9); },
  gun() { box(845, 628, 66, 40, 6, N.hullD, N.ink, 6); P2('M846 632 L858 600 L896 606 L906 632 Z', N.light, 6); line(900, 616, 985, 598, N.ink, 13); line(900, 616, 984, 598, N.light, 5); },
  bulb() { P2('M1000 915 Q1000 942 950 944 Q905 944 880 930 L880 905 Z', N.hullD, 8); },
  prop(t) { for (const a of [0, 1, 2]) at(104, 920, 1, t * 4 + a * 2.09, () => P2('M-7 0 Q-20 -34 0 -50 Q20 -34 7 0 Z', N.gold, 5)); circle(104, 920, 10, { fill: N.cream, stroke: N.ink, width: 5 }); box(58, 880, 22, 74, 5, N.hullD, N.ink, 6); },
  engines() { for (const y of [794, 834]) { P2(`M404 ${y - 14} L440 ${y - 8} L440 ${y + 8} L404 ${y + 14} Z M444 ${y - 10} L486 ${y - 10} L486 ${y + 10} L444 ${y + 10} Z M490 ${y - 8} L524 ${y - 15} L524 ${y + 15} L490 ${y + 8} Z`, N.red, 4); for (let i = 0; i < 4; i++) line(410 + i * 8, y - 11, 410 + i * 8, y + 11, N.cream, 3); } box(528, 782, 24, 66, 4, N.gold, N.ink, 5); }, plant() { box(304, 796, 72, 50, 6, N.gold, N.ink, 5); P2('M346 802 L330 824 L340 824 L334 842 L354 818 L343 818 Z', N.ink, 0); }, cells() { for (let i = 0; i < 4; i++) { const x = 704 + i * 32; box(x, 704, 25, 150, 4, '#0F2A42', N.cream, 3); P2(`M${x + 6} 848 L${x + 6} 742 L${x + 12.5} 722 L${x + 19} 742 L${x + 19} 848 Z`, N.cream, 3); } }, control() { for (let i = 0; i < 3; i++) { box(574 + i * 37, 712, 30, 21, 3, N.teal, N.ink, 4); circle(589 + i * 37, 745, 6, { fill: N.cream }); box(581 + i * 37, 752, 16, 16, 5, N.cream); } }, bunks() { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = 152 + i * 44, y = 722 + j * 26; line(x, y, x + 34, y, N.cream, 6); circle(x + 7, y - 7, 4.5, { fill: N.gold }); } },
};
const EX = { heli: [0, -150], hangar: [0, -60], decoys: [-25, -235], funnel: [0, -140], mast: [-20, -210], bridge: [0, -110], radar: [170, -290], ciws: [85, -150], gun: [10, -90], bulb: [10, 150], prop: [0, 150], engines: [-22, 430], plant: [-25, 306], cells: [38, 320], control: [12, 480], bunks: [-60, 430] };
const SHOW = { engines: [395, 774, 170, 82], plant: [294, 786, 92, 70], cells: [694, 696, 146, 168], control: [564, 702, 124, 72], bunks: [142, 708, 144, 48] };
// e: 0 whole .. 1 apart. cut: side cut away. sea: water in front
function destroyer(t = 0, { e = 0, cut = true, sea = true } = {}) {
  const put = (n, k = e) => { ctx.save(); ctx.translate(EX[n][0] * k, EX[n][1] * k); PIECE[n](t); ctx.restore(); };
  ['heli', 'hangar', 'decoys', 'funnel', 'mast', 'bridge', 'radar', 'ciws', 'gun', 'bulb'].forEach(n => put(n));
  const hull = P2('M50 672 L1046 660 Q1010 790 960 918 Q900 940 840 940 L190 940 Q120 905 78 860 Z', N.hull, 0);
  ctx.save(); ctx.clip(hull); ctx.fillStyle = '#A6423A'; ctx.fillRect(0, 868, W, 100); ctx.restore();
  if (cut) { const cut = P2('M130 700 L880 694 Q868 812 838 912 L210 912 Q150 880 138 838 Z', N.room, 7);
  ctx.save(); ctx.clip(cut); line(120, 772, 900, 768, N.ink, 7); line(120, 864, 900, 864, N.ink, 7); for (const x of [290, 390, 560, 690, 838]) line(x, 690, x, 915, N.ink, 7);
  ctx.fillStyle = 'rgba(228,87,61,.24)'; ctx.fillRect(393, 772, 164, 90); ctx.fillStyle = 'rgba(242,179,61,.18)'; ctx.fillRect(293, 772, 94, 90); ctx.fillRect(693, 692, 142, 172); ctx.fillStyle = 'rgba(63,182,174,.28)'; ctx.fillRect(563, 692, 124, 76);
  if (e < .02) ['engines', 'plant', 'cells', 'control', 'bunks'].forEach(n => put(n, 0));
  for (let i = 0; i < 9; i++) if (i % 2) { ctx.fillStyle = 'rgba(63,182,174,.5)'; ctx.fillRect(210 + i * 70, 868, 60, 44); } ctx.restore(); } else for (let i = 0; i < 9; i++) circle(190 + i * 82, 742, 8, { fill: N.hullD });
  ctx.strokeStyle = N.ink; ctx.lineWidth = 9; ctx.stroke(hull); if (cut && e < .02) { ctx.strokeStyle = N.ink; ctx.lineWidth = 9; ctx.stroke(hull); line(528, 815, 560, 815, N.gold, 9); line(404, 888, 118, 918, N.ink, 15); line(404, 888, 118, 918, N.gold, 7); } put('prop');
  if (e >= .02) for (const n of ['engines', 'plant', 'cells', 'control', 'bunks']) { const [x, y, w, h] = SHOW[n], [dx, dy] = EX[n].map(v => v * e); line(x + w / 2, y + h / 2, x + w / 2 + dx, y + h / 2 + dy, N.teal, 4, [3, 14]); box(x + dx - 12, y + dy - 12, w + 24, h + 24, 14, N.room, N.cream, 5); put(n); }
  if (sea) { const s = new Path2D(); s.moveTo(-20, 1010); for (let x = -20; x <= 1100; x += 20) s.lineTo(x, 862 + 6 * Math.sin(x * .02 + t * 2)); s.lineTo(1100, 1010); s.closePath(); ctx.fillStyle = 'rgba(63,182,174,.16)'; ctx.fill(s); ctx.beginPath(); for (let x = -20; x <= 1100; x += 20) ctx.lineTo(x, 862 + 6 * Math.sin(x * .02 + t * 2)); ctx.strokeStyle = N.teal; ctx.lineWidth = 5; ctx.stroke(); }
}
const badge = (i, x, y, r = 25) => { const c = PARTS[i][4]; circle(x, y, r + 5, { fill: N.ink }); circle(x, y, r, { fill: c }); text(String(i + 1), x, y + 2, r * 1.15, N.ink, { weight: 900 }); };
function poster() {
  grid(); text('INSIDE A', 540, 110, 62, N.gold, { weight: 900 }); text('MODERN WARSHIP', 540, 200, 108, N.cream, { weight: 900 }); destroyer(0); PARTS.forEach((p, i) => badge(i, p[2], p[3]));
  PARTS.forEach(([n, q], i) => { const col = i < 7 ? 0 : 1, x = 58 + col * 518, y = 1090 + (i % 7) * 112; badge(i, x + 16, y, 30); text(n, x + 64, y - 18, 42, N.cream, { align: 'left', weight: 900 }); ctx.font = font(25, 600); let s = 25; const w = ctx.measureText(q).width; if (w > 420) s = 25 * 420 / w; text(q, x + 64, y + 24, s, '#A9C0CF', { align: 'left', weight: 600 }); });
  [['Moving', N.red], ['Seeing', N.teal], ['Defending', N.gold], ['Surviving', N.cream]].forEach(([s, c], i) => { const x = [100, 320, 530, 800][i]; circle(x, 1862, 13, { fill: c }); text(s, x + 26, 1864, 32, N.cream, { align: 'left', weight: 700 }); });
}
