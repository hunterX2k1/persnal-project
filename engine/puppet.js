// Moves painted characters smoothly on the GPU: puppet(name, x, y, width, t, options). Pictures come from studio/rig.py.
// Everything is a function of time, so frames can be drawn in any order.
const PUP = {};
const FS = `precision highp float; varying vec2 v; uniform sampler2D B, HA, OP, BL, M; uniform vec2 S, neck, hc, hr, jaw; uniform vec4 e0, e1, mo;
uniform float t, turn, nod, tilt, lag, wind, breath, mouth, blink, lift, glow, faces, blinks, squash, rim, crisp; uniform vec3 lit, skin; uniform float flash;
float el(vec2 p, vec4 e, float k) { vec2 d = (p - e.xy) / (e.zw * k); return clamp(1.6 * exp(-pow(dot(d, d), 2.)), 0., 1.); }
vec2 disp(vec2 p) {
  vec3 m = texture2D(M, p / S).rgb; float hair = m.r, cloth = m.g, head = m.b; vec2 d = vec2(0.);
  vec2 q = (p - hc) / hr; float dome = exp(-dot(q, q) * 1.5);                      // the face is nearer than the hood, so it travels further
  d += head * vec2(turn, nod) * mix(.35 + .95 * dome, .6, squash);   // flat hosts: the head is one solid piece
  vec2 r = p - neck; d += head * tilt * vec2(-r.y, r.x);
  float g = .7 + .3 * sin(t * 1.1) + .2 * sin(t * 2.7 + 1.);                       // gusts
  d.x += hair * (lag + wind * g * (13. * sin(p.y * .011 - t * 3.1 + p.x * .004) + 6. * sin(p.y * .026 - t * 4.7 + p.x * .01)));
  d.y += hair * (wind * g * 5. * sin(p.x * .017 - t * 2.6) - lift * 60. * (.6 + .4 * sin(p.x * .05 + t * 6.)));
  d.x += cloth * wind * g * (15. * sin(p.y * .009 - t * 2.3 + p.x * .006) + 6. * sin(p.y * .021 - t * 3.7));
  d.y += cloth * wind * g * 9. * sin(p.x * .012 - t * 2.5);
  float low = clamp((p.y - neck.y) / (S.y - neck.y + 1.), 0., 1.); d.y -= breath * (1. - low * .7); d.x += breath * .35 * (p.x - neck.x) / S.x * low;
  d.y += jaw.y * mouth * exp(-pow((p.x - mo.x) / (mo.z * 1.5), 2.)) * smoothstep(mo.y - 4., mo.y + mo.w, p.y) * (1. - smoothstep(mo.y + mo.w * 1.6, mo.y + mo.w * 4., p.y));
  return d;
}
float lidded(vec2 p, vec4 e) { // skin-coloured eyelid sliding down; friends.js draws the lashes on its edge
  float y = mix(e.y - e.w * 1.35, e.y + e.w * .75, blink); return smoothstep(1.06, .97, length((p - e.xy) / (e.zw * vec2(1.22, 1.45)))) * smoothstep(y + 1., y - 1., p.y) * step(.03, blink);
}
vec4 col(vec2 p) {
  vec2 u = p / S; vec4 c = texture2D(B, u);
  if (faces > .5) { float k = el(p, mo, 1.3); float a = smoothstep(.06, .4, mouth), b = smoothstep(.42, .85, mouth); vec4 f = mix(mix(c, texture2D(HA, u), a), texture2D(OP, u), b); c = mix(c, f, k); }
  if (blinks > .5) c = mix(c, texture2D(BL, u), max(el(p, e0, 1.25), el(p, e1, 1.25)) * smoothstep(.25, .8, blink));
  if (squash > .5) c.rgb = mix(c.rgb, skin, max(lidded(p, e0), lidded(p, e1)));
  return c;
}
void main() {
  vec2 p = v * S, q = p - disp(p); q = p - disp(q); q = p - disp(q); vec4 c = col(q); float o = .9;
  vec4 n = col(q + vec2(o, 0.)) + col(q - vec2(o, 0.)) + col(q + vec2(0., o)) + col(q - vec2(0., o)); c.rgb = clamp(c.rgb + (c.rgb - n.rgb * .25) * .8 * crisp, 0., 1.);
  float purple = clamp((min(c.r, c.b) - c.g) * 3.5, 0., 1.) * max(el(q, e0, .75), el(q, e1, .75)) * step(.5, blinks) * (1. - blink); c.rgb += glow * purple * vec3(.55, .25, .75);
  float edge = clamp(texture2D(B, q / S).a - texture2D(B, (q + vec2(9., -7.)) / S).a, 0., 1.);  // rim light from the sky
  c.rgb = c.rgb * lit + flash * c.rgb * vec3(.55, .4, .75) + rim * edge * (.35 + flash) * vec3(.62, .42, 1.);
  gl_FragColor = vec4(min(c.rgb, 1.) * c.a, c.a);
}`;
window.loadPuppets = async (art, rig) => {
  const cv = PUP.cv = document.createElement('canvas'), gl = PUP.gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) throw Error('no WebGL');
  const pr = PUP.pr = gl.createProgram(); for (const [ty, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0., 1.); }'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  PUP.u = {}; PUP.rig = rig; PUP.tex = {};
  for (const [k, url] of Object.entries(art)) { const im = new Image(); im.src = url; await im.decode(); const tx = PUP.tex[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
};
const loud = (T, w) => { let a = 0, b = 0; for (let k = -3 * w; k <= 3 * w; k += .02) { const g = Math.exp(-(k * k) / (2 * w * w)); a += g * (MOUTH[Math.max(0, Math.round((T + k) * 50))] || 0); b += g; } return a / b; }; // smoothed voice level
const speak = T => clamp(1.25 * loud(T + .02, .032) - .08);
const lid = t => { const p = 3.1, u = ((t + .9) % p) - (p - .32); return u < 0 ? 0 : u < .1 ? ease(u / .1) : u < .15 ? 1 : 1 - ease((u - .15) / .17); };
const sway = (T, live) => ({ turn: 9 * Math.sin(T * .83) + 5 * Math.sin(T * 1.9 + 1), nod: 3 * Math.sin(T * 1.13 + 2) + live * (loud(T, .22) - .3) * 9, tilt: .012 * Math.sin(T * .7) + .014 * Math.sin(T * 1.47 + 2) });
// turn and nod in picture pixels, tilt in radians; may be functions of time, so hair can trail behind the head
function puppet(name, x, y, width, t, { turn = 0, nod = 0, tilt = 0, wind = 1, lift = 0, mouth = null, blink = null, glowEyes = .4, flash = 0, lit = [1, 1, 1], alpha = 1, res = 1.4, live = 1 } = {}) {
  const { gl, u, cv, pr, tex } = PUP, r = PUP.rig[name], T = NOW, val = (q, d = 0) => typeof q === 'function' ? q(t - d) : q;
  const at = d => { const s = sway(T - d, live); return { turn: s.turn + val(turn, d), nod: s.nod + val(nod, d), tilt: s.tilt + val(tilt, d) }; }, p = at(0), q = at(.16);
  const cw = Math.round(r.w * res), ch = Math.round(r.h * res); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } gl.viewport(0, 0, cw, ch);
  const U = n => u[n] ??= gl.getUniformLocation(pr, n), f = (n, ...a) => gl[`uniform${a.length}f`](U(n), ...a), none = [-999, -999, 1, 1];
  [['B', ''], ['HA', '_half'], ['OP', '_open'], ['BL', '_blink'], ['M', '_map']].forEach(([n, s], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[name + s] || tex[name]); gl.uniform1i(U(n), i); });
  const talkf = r.faces.includes('open'), m = talkf ? (mouth ?? speak(T)) : r.flat ? mouth ?? 0 : 0, head = r.head || none, neck = r.neck || [r.w / 2, r.h / 2], eyes = r.eyes || [none, none];
  f('S', r.w, r.h); f('neck', ...neck); f('hc', head[0], head[1]); f('hr', head[2], head[3]); f('jaw', 0, r.flat ? 0 : 7); f('squash', +!!r.flat); f('skin', ...(r.flat ? [1, 3, 5].map(i => parseInt(r.skin.slice(i, i + 2), 16) / 255) : [0, 0, 0])); f('rim', r.flat ? 0 : 1); f('crisp', r.flat ? 0 : 1); f('e0', ...eyes[0]); f('e1', ...(eyes[1] || none)); f('mo', ...(r.mouth || none));
  f('t', T); f('turn', p.turn); f('nod', p.nod); f('tilt', p.tilt); f('lag', clamp((q.turn - p.turn) * 1.6 + (q.tilt - p.tilt) * -500, -45, 45)); f('wind', wind); f('breath', 5 * Math.sin(T * 1.9)); f('mouth', m); f('blink', blink ?? lid(T)); f('lift', lift); f('glow', glowEyes);
  f('faces', +talkf); f('blinks', +r.faces.includes('blink')); f('lit', ...lit); f('flash', flash);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const s = width / r.w; ctx.save(); ctx.globalAlpha *= alpha; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(cv, x - width / 2, y, width, r.h * s); ctx.restore();
  // where a point of the picture is on screen now, for glints, mouths and hands
  const pt = (ex, ey) => { if (r.flat) return [x - width / 2 + s * (ex + .6 * p.turn - p.tilt * (ey - neck[1])), y + s * (ey + .6 * p.nod + p.tilt * (ex - neck[0]) - 5 * Math.sin(T * 1.9))]; const a = (ex - head[0]) / head[2], b = (ey - head[1]) / head[3], d = Math.hypot(a, b), h = 1 / (1 + Math.exp((d - 1) * 9)), k = h * (.35 + .95 * Math.exp(-d * d * 1.5)); return [x - width / 2 + s * (ex + p.turn * k - h * p.tilt * (ey - neck[1])), y + s * (ey + p.nod * k + h * p.tilt * (ex - neck[0]) - 5 * Math.sin(T * 1.9))]; };
  return { eye: i => pt(...eyes[i]), pt, s, tilt: p.tilt };
}
