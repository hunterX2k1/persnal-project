// The four hosts: painted bodies (puppet.js) with drawn, moving mouths and hands.
const INK = '#17171f';
const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(clamp(parseInt(hex.slice(i, i + 2), 16) * k, 0, 255)).toString(16).padStart(2, '0')).join('');
// Mouth at (0,0): w half width, o openness 0..1, smile 0..1
function mouthShape(w, o, smile) {
  ctx.lineJoin = ctx.lineCap = 'round'; const up = -5 * smile, line = () => { ctx.moveTo(-w, up); ctx.quadraticCurveTo(0, 7 * smile + 2 * o, w, up); };
  if (o < .07) { ctx.beginPath(); line(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke(); return; }
  const d = 6 + 30 * o, p = new Path2D(`M${-w} ${up} Q0 ${7 * smile} ${w} ${up} C${w * .92} ${d * .75} ${w * .45} ${d} 0 ${d} C${-w * .45} ${d} ${-w * .92} ${d * .75} ${-w} ${up} Z`);
  ctx.fillStyle = '#6b2230'; ctx.fill(p); ctx.save(); ctx.clip(p); ctx.fillStyle = '#e8828a'; ctx.beginPath(); ctx.ellipse(0, d * 1.02, w * .62, d * .42, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fffaf2'; ctx.beginPath(); ctx.moveTo(-w, up - 2); ctx.quadraticCurveTo(0, 7 * smile - 2, w, up - 2); ctx.lineTo(w * .8, up + 6 + 4 * o); ctx.quadraticCurveTo(0, 7 * smile + 5 + 4 * o, -w * .8, up + 6 + 4 * o); ctx.fill(); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke(p);
}
// Hands: five numbers, thumb to little finger, 0 = straight, 1 = folded
const HANDS = { open: [0, 0, 0, 0, 0], one: [1, 0, 1, 1, 1], two: [1, 0, 0, 1, 1], three: [1, 0, 0, 0, 1], four: [1, 0, 0, 0, 0], relax: [.15, .22, .28, .32, .3], fist: [1, 1, 1, 1, 1] };
const FING = [[-31, -80, 74, -.17], [-10.5, -87, 84, -.04], [10.5, -86, 78, .07], [30, -77, 61, .2]];
// Forearm and hand. Elbow at (0,0), arm points up; flip mirrors the hand
function forearm(rig, { len = 270, wrist = 0, hand = HANDS.open, flip = 1, spread = 1 }) {
  const skin = rig.skin, dark = shade(skin, .82), slv = rig.bare ? skin : rig.sleeve, O = 4.6; ctx.lineJoin = ctx.lineCap = 'round';
  const both = (path, fill) => { ctx.strokeStyle = INK; ctx.lineWidth = O * 2; ctx.stroke(path); ctx.fillStyle = fill; ctx.fill(path); };
  ctx.save(); ctx.translate(0, -len); ctx.rotate(wrist); ctx.scale(flip, 1);
  const palm = new Path2D('M-27 14 C-31 -8 -45 -34 -45 -66 Q-45 -92 -22 -94 L24 -92 Q45 -90 44 -62 C43 -34 30 -8 27 14 Z');
  const seg = i => { const [x, y, l, a] = FING[i], c = clamp(hand[i + 1]), t1 = c * 1.45, t2 = c * 3.05, an = a * spread * (1 - c), k1 = l * .5 * Math.cos(t1), k2 = l * .5 * Math.cos(t2), p = new Path2D(); p.moveTo(x, y); p.lineTo(x + k1 * Math.sin(an), y - k1 * Math.cos(an)); p.lineTo(x + (k1 + k2) * Math.sin(an), y - (k1 + k2) * Math.cos(an)); return { p, c, x, y, tip: [x + (k1 + k2) * Math.sin(an), y - (k1 + k2) * Math.cos(an)] }; };
  const W = 21, F = [0, 1, 2, 3].map(seg), back = F.filter(f => f.c < .5), front = F.filter(f => f.c >= .5), stroke = (p, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(p); };
  const tc = clamp(hand[0]), th = new Path2D(); th.moveTo(-30, -26); th.quadraticCurveTo(lerp(-58, -40, tc), lerp(-46, -56, tc), lerp(-82, 6, tc), lerp(-82, -60, tc)); // thumb
  back.forEach(f => stroke(f.p, W + O * 2, INK)); if (tc < .5) stroke(th, 24 + O * 2, INK); both(palm, skin); if (tc < .5) stroke(th, 24, skin); back.forEach(f => stroke(f.p, W, skin));
  ctx.globalAlpha = .55; stroke(new Path2D('M-20 -28 Q-4 -46 -14 -72 M-2 -52 Q18 -60 34 -54'), 2.4, dark); back.forEach(f => stroke(new Path2D(`M${f.x - 7} ${f.y - 2} q7 4 14 0`), 2.2, dark)); ctx.globalAlpha = 1;
  front.forEach(f => { stroke(f.p, W + O * 2, INK); stroke(f.p, W, skin); }); if (tc >= .5) { stroke(th, 23 + O * 2, INK); stroke(th, 23, skin); }
  ctx.restore();
  const a = rig.bare ? 25 : 40, b = rig.bare ? 38 : 56, arm = new Path2D(`M${-a} ${-len + (rig.bare ? 0 : 6)} Q${-a - 9} ${-len * .5} ${-b} 60 L${-b - 6} 420 L${b + 6} 420 L${b} 60 Q${a + 9} ${-len * .5} ${a} ${-len + (rig.bare ? 0 : 6)} Z`);
  if (rig.bare) { ctx.strokeStyle = INK; ctx.lineWidth = O; ctx.fillStyle = slv; ctx.fill(arm); ctx.stroke(new Path2D(`M${-a - 2} ${-len + 2} Q${-a - 9} ${-len * .5} ${-b} 60 L${-b - 6} 420 M${b + 6} 420 L${b} 60 Q${a + 9} ${-len * .5} ${a + 2} ${-len + 2}`)); }
  else { both(arm, slv); ctx.save(); ctx.clip(arm); ctx.fillStyle = shade(slv, .84); ctx.beginPath(); ctx.moveTo(a, -len); ctx.quadraticCurveTo(a - 12, -len * .5, b - 26, 60); ctx.lineTo(b - 26, 420); ctx.lineTo(b + 30, 420); ctx.lineTo(b + 30, -len); ctx.fill(); ctx.restore();
    const cuff = new Path2D(); cuff.roundRect(-a - 5, -len - 10, 2 * a + 10, 34, 12); both(cuff, slv); stroke(new Path2D(`M-22 ${-len - 2} v18 M-4 ${-len - 2} v18 M14 ${-len - 2} v18 M30 ${-len - 2} v18`), 2.4, shade(slv, .62)); stroke(new Path2D(`M${-a + 2} ${-len * .62} q22 12 36 2 M${b - 14} ${-len * .3} q-22 14 -42 2`), 3, INK); }
}
const mixHand = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
// Draw a host. (x, y) is where the top of the hair sits, k the size. arms: [{ side: -1|1, up 0..1, ang, wrist, hand, reach }]
function host(name, x, y, k, t, { talking = false, smile = 1, arms = [], open = null, ...o } = {}) {
  const r = PUP.rig[name], bl = o.blink ?? lid(NOW * .93 + { leo: 0, mina: .8, anya: 1.6, sam: 2.3 }[name]), w = r.w * k, o1 = open ?? (talking ? speak(NOW) : 0), q = puppet(name, x + (r.w / 2 - r.neck[0]) * k, y, w, t, { mouth: o1, glowEyes: 0, wind: .5, res: Math.min(2.4, k), live: talking ? 1 : .35, ...o, blink: bl });
  if (bl > .03) for (const [ex, ey, rx, ry] of r.eyes) { const [lx, ly] = q.pt(ex, ey + lerp(-ry * 1.35, ry * .5, bl)); ctx.save(); ctx.translate(lx, ly); ctx.rotate(q.tilt + r.lean); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-rx, -2); ctx.quadraticCurveTo(0, lerp(-6, 9, bl), rx, -2); ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
  const [mx, my, hw] = r.mouth, [sx, sy] = q.pt(mx, my), round = talking ? .5 + .5 * Math.sin(NOW * 11.3) * Math.sin(NOW * 4.1) : 0;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(r.lean + q.tilt); ctx.scale(k, k); mouthShape(hw * (talking ? lerp(1, .68, round * clamp(o1 * 2)) : 1), o1, smile); ctx.restore();
  for (const { side = 1, up = 1, ang = 0, wrist = 0, hand = HANDS.open, dx = 0, dy = 0, len = 270, spread = 1 } of arms) if (up > .01) {
    ctx.save(); ctx.translate(x + side * (205 + dx) * k, y + (790 + dy + (1 - ease(up)) * 620) * k); ctx.rotate(side * ang); ctx.scale(k * 1.02, k * 1.02); forearm(r, { wrist: side * wrist, hand, flip: side, len, spread }); ctx.restore();
  }
  return q;
}
