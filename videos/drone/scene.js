// Labels and captions on top of the Blender frames (see scene3d.py).
window.THEME = { bg: '#14181d', ink: '#ffffff', accent: '#FFB020', outline: true };
const TONE = { y: '#FFB020', b: '#5BC8FF', r: '#FF5A4D' };
window.DRAW = labels => {
  for (const [s, x, y, dx, dy, a, tone] of labels) {
    if (a < .02) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.font = font(38, 800);
    const w = ctx.measureText(s).width + 44, bx = clamp(x + dx, w / 2 + 30, W - w / 2 - 30), by = Math.max(190, y + dy);
    line(x, y, bx, by, '#fff', 3); circle(x, y, 8, { fill: TONE[tone], stroke: '#fff', width: 3 });
    box(bx - w / 2, by - 34, w, 68, 8, 'rgba(18,22,28,.88)'); box(bx - w / 2, by - 34, 8, 68, 3, TONE[tone]);
    text(s, bx + 4, by + 2, 38, '#fff'); ctx.restore();
  }
};
