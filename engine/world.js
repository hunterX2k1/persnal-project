// The compositor: every shot is built in layers, like film CGI.
//   1 sky plate (painted once)  2 place pass: sea or room, a little soft  3 machine pass, sharp, cut at the waterline  4 front: foam, spray, mist  5 grade
// A place lives in engine/places/<name>.js as  PLACES.<name> = { sky(x, w, h), build(w, o) -> { root, run(t, v), front(t, cam) }, water, still, light, fog }
//   sky(x, w, h)   paints the far background once on a canvas w x h; horizon at y = h * .5; nothing that moves
//   build          makes the 3D surroundings; ground or calm water is y = 0 of the place; 'level' in world() puts it lower or higher
//   water: true    the machine pass is clipped below the water (set w.dry = true in a scene for cutaways)
//   still: true    nothing moves, so the place pass is kept while the camera stands still
//   front(t, cam)  draws on ctx after the machine, with spot(x, y, z) for positions
// Use:  const w = world('name', build, { env: 'sea', level: 0, size: 22 });  then run things, then shot(w, {...}). paper() is not needed.
const PLACES = {}, plates = {}, TAN = .25; // TAN: half the picture's width as a slope; a mild long lens
const flatEye = eye, deepEye = new THREE.PerspectiveCamera(); deepEye.matrixAutoUpdate = true;
const world2d = world; // studio.js
world = function (name, build, o = {}) {
  if (worlds[name]) return worlds[name]; const P = PLACES[o.env]; if (!P) { const q = world2d(name, build, { ...o, floor: o.floor ?? o.level ?? 0 }); q.bare = !!o.env; return q; }
  const level = o.level ?? 0, w = world2d(name, build, { ...o, floor: P.water ? null : level + .01, shade: o.shade ?? .3 }); w.place = P; w.level = level; w.kind = o.env;
  const s = new THREE.Scene(), e = P.build(w, o); e.root.position.y = level; s.add(e.root); s.environment = env(); s.environmentIntensity = P.env ?? .5; if (P.fog) s.fog = new THREE.Fog(P.fog[0], P.fog[1] * (o.zoom ?? 1), P.fog[2] * (o.zoom ?? 1));
  const L = P.light || {}; s.add(new THREE.HemisphereLight(L.sky || '#FFFFFF', L.ground || '#E8C9A0', L.fill ?? .9)); const k = new THREE.DirectionalLight(L.sun || '#FFF1DE', L.power ?? 1.8); k.position.set(-14, 26, 17); s.add(k); w.far = s; w.env = e;
  w.scene.traverse(q => { if (q.userData.slab) q.scale.setScalar(1e-5); }); return w; };
const CUT = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function aim({ az = 35, el = 26, wide = 14, look = [0, 0, 0], cx = 540, cy = 830 }) { // same words as the flat camera, real perspective
  const a = az * Math.PI / 180, e = el * Math.PI / 180, t = new THREE.Vector3(...look), D = wide / 2 / TAN, n = Math.max(.1, D * .05), f = 4000, k = 2 * TAN * n / W;
  eye = deepEye; eye.position.set(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)).multiplyScalar(D).add(t); eye.up.set(0, 1, 0); eye.lookAt(t); eye.updateMatrixWorld();
  eye.projectionMatrix.makePerspective(-cx * k, (W - cx) * k, cy * k, -(H - cy) * k, n, f); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); return { az, el, wide, look, cx, cy, horizon: cy - Math.tan(e) / (2 * TAN) * W }; }
const shot2d = shot, soft = document.createElement('canvas'); let kept = '';
shot = function (w, c = {}) {
  if (!w.place) { if (w.bare) paper(); eye = flatEye; return shot2d(w, c); }
  const P = w.place, cam = aim(c), T = w.time ?? window.NOW ?? 0;
  // 1 sky: twice as wide as the picture, slides when the camera turns
  const sky = plates[w.kind] ||= (() => { const q = document.createElement('canvas'); q.width = 2160; q.height = 1920; P.sky(q.getContext('2d'), 2160, 1920); return q; })();
  ctx.fillStyle = P.back || C.paper; ctx.fillRect(0, 0, W, H); const sx = ((cam.az * 6) % 2160 + 2160) % 2160, sy = cam.horizon - 960; for (const d of [-2160, 0, 2160]) if (d - sx + 2160 > 0 && d - sx < W) ctx.drawImage(sky, d - sx, sy);
  // 2 place, at a lower size: softer than the machine and quicker
  w.env.run?.(T, w.speed ?? 1, cam); const Q = P.sharp ?? .6, k = gl.getPixelRatio(), key = w.kind + [cam.az, cam.el, cam.wide, ...cam.look].map(v => v.toFixed(3)); if (!(P.still && kept === key)) {
    gl.setViewport(0, H * (1 - Q), W * Q, H * Q); gl.render(w.far, eye); gl.setViewport(0, 0, W, H); if (soft.width !== Math.round(W * Q * k)) { soft.width = Math.round(W * Q * k); soft.height = Math.round(H * Q * k); } const q = soft.getContext('2d'); q.clearRect(0, 0, soft.width, soft.height); q.drawImage(gl.domElement, 0, 0, soft.width, soft.height, 0, 0, soft.width, soft.height); kept = key; }
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(soft, 0, 0, W, H); if (P.blur) { const y = w.env.edge ? w.env.edge(w) : H; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y); ctx.clip(); ctx.filter = `blur(${P.blur * (w.blur ?? 1) * ctx.getTransform().a}px)`; ctx.drawImage(soft, 0, 0, W, H); ctx.restore(); } w.env.middle?.(T, cam, w);
  // 3 machine
  CUT.constant = -(w.level + (w.cutAt ?? -.05)); gl.clippingPlanes = P.water && !w.dry ? [CUT] : []; gl.render(w.scene, eye); gl.clippingPlanes = []; ctx.drawImage(gl.domElement, 0, 0, W, H);
  // 4 front, 5 grade: light behind the title and the captions so they always read
  w.env.front?.(T, cam, w); const g = ctx.createLinearGradient(0, 0, 0, H), h = P.haze || '255,252,247'; [[0, .72], [.2, .42], [.3, 0], [.7, 0], [.8, .55], [1, .8]].forEach(([p, a]) => g.addColorStop(p, `rgba(${h},${a * (P.grade ?? 1)})`)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); return cam; };
