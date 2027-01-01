// Solid models in a bright studio, seen without perspective (2.5D). Needs window.THREE and engine.js.
const C = { paper: '#FFFCF7', cream: '#FFF0DB', sand: '#F4D3A6', amber: '#FFB627', orange: '#F7821B', coral: '#E94F37', brick: '#BF3A22', wine: '#7D2A1E', ink: '#3A1710', steel: '#E3D8CC', grey: '#B3A497', dark: '#5E4A40', peach: '#FFD9BD' };
const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.setPixelRatio(1); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.setClearColor(0, 0);
const eye = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400), M = {};
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return M[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: .62, metalness: 0, ...o }); };
const own = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .62, ...o }); // a material of its own, for parts that light up
const mesh = (g, m) => { const o = new THREE.Mesh(g, typeof m === 'string' ? mat(m) : m); o.castShadow = o.receiveShadow = true; return o; };
const put = (o, x = 0, y = 0, z = 0, rx, ry = 0, rz = 0) => { o.position.set(x, y, z); if (rx !== undefined) o.rotation.set(rx, ry, rz); return o; };
const group = (...k) => { const g = new THREE.Group(); k.flat().forEach(o => o && g.add(o)); return g; };
const G = {}; const once = (k, f) => G[k] ||= f();
function block(w, h, d, m, r = .08) { // box with soft edges, centred
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); return mesh(once(`b${w},${h},${d},${r}`, () => { const a = w / 2 - r, b = h / 2 - r, s = new THREE.Shape(); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, steps: 1 }); g.translate(0, 0, -d / 2 + r); return g; }), m); }
const rod = (r, h, m, r2 = r, n = 40, open = false) => mesh(once(`c${r},${h},${r2},${n},${open}`, () => new THREE.CylinderGeometry(r2, r, h, n, 1, open)), m); // stands along y
const along = (o, ax) => { ax === 'x' ? o.rotation.z = Math.PI / 2 : o.rotation.x = Math.PI / 2; return o; };
const ball = (r, m) => mesh(once('s' + r, () => new THREE.SphereGeometry(r, 28, 20)), m);
const ring = (R, r, m, arc = Math.PI * 2) => mesh(once(`t${R},${r},${arc}`, () => new THREE.TorusGeometry(R, r, 14, 60, arc)), m);
const pipe = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .2), pts.length * 12, r, 14), m);
const turned = (pts, m, from = 0, len = Math.PI * 2) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 72, from, len), m);
function grid3(rows, m) { // a skin through rows of points
  const v = [], ix = [], n = rows[0].length; rows.forEach(r => r.forEach(p => v.push(...p))); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, m); }
function sign(s, w, h, bg, fg, size = .6) { const c = document.createElement('canvas'); c.width = 512; c.height = 512 * h / w; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = fg; x.font = `900 ${c.height * size}px Short`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, c.width / 2, c.height * .53); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const o = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .7 })); o.castShadow = false; return o; }
const worlds = {};
// One set: lights, floor shadow and whatever build() returns ({ root, ...parts }). Built once per page.
function world(name, build, { floor = 0, size = 16, shade = .2 } = {}) {
  if (worlds[name]) return worlds[name]; const s = new THREE.Scene(), w = worlds[name] = build(); s.add(w.root); w.scene = s;
  s.add(new THREE.HemisphereLight('#FFFFFF', '#FFCFA3', 1.75)); const k = new THREE.DirectionalLight('#FFF4E4', 2.5); k.position.set(-14, 26, 17); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: -40, far: 90 }); k.shadow.bias = -.0006; k.shadow.normalBias = .03; k.shadow.radius = 5; s.add(k);
  const f = new THREE.DirectionalLight('#FFB98A', .7); f.position.set(16, 6, 4); s.add(f);
  if (floor !== null) { const p = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ color: '#8A3A1C', opacity: shade })); p.rotation.x = -Math.PI / 2; p.position.y = floor; p.receiveShadow = true; s.add(p); w.floor = p; }
  return w; }
// az, el: where we look from (degrees). wide: how many units fit across the screen. look: what sits at screen point (cx, cy).
function shot(w, { az = 35, el = 26, wide = 14, look = [0, 0, 0], cx = 540, cy = 830 } = {}) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180, u = wide / W, d = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)), t = new THREE.Vector3(...look);
  eye.left = -cx * u; eye.right = (W - cx) * u; eye.top = cy * u; eye.bottom = -(H - cy) * u; eye.updateProjectionMatrix(); eye.position.copy(t).addScaledVector(d, 60); eye.up.set(0, 1, 0); eye.lookAt(t); eye.updateMatrixWorld();
  gl.render(w.scene, eye); ctx.drawImage(gl.domElement, 0, 0); }
const spot = (x, y, z, o) => { const v = new THREE.Vector3(x, y, z); if (o) { o.updateWorldMatrix(true, false); o.localToWorld(v); } v.project(eye); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }; // screen position of a point, after shot()
// ---- flat layer
function paper(c = C.peach, x = 540, y = 800, r = 470, p = 1) { ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H); const q = r * lerp(.82, 1, ease(p)); circle(x, y, q, { fill: c, alpha: .55 * clamp(p * 2) }); circle(x, y, q + 46, { stroke: c, width: 5, alpha: .5 * clamp(p * 2), dash: [4, 22] }); }
const fit = (s, size, max, w = 900) => { ctx.font = font(size, w); return Math.min(size, size * max / ctx.measureText(s).width); };
function head(a, b, p = 1, y = 250, ca = C.ink, cb = C.coral) { if (p <= 0) return; const z = fit(a, 150, 940), q = ease(p); ctx.save(); ctx.globalAlpha *= clamp(p * 2); text(a, 540, y + 26 * (1 - q), z, ca, { weight: 900 }); if (b) tag(b, 540, y + z * .5 + 58 + 40 * (1 - q), 1, cb, 52); ctx.restore(); }
function tag(s, x, y, p = 1, c = C.coral, size = 44, ink = C.paper) { if (p <= 0) return; at(x, y, pop(p), 0, () => { ctx.font = font(size, 900); const w = ctx.measureText(s).width + size * 1.1, h = size * 1.62; ctx.save(); ctx.shadowColor = 'rgba(122,42,20,.28)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10; box(-w / 2, -h / 2, w, h, h / 2, c); ctx.restore(); text(s, 0, 2, size, ink, { weight: 900 }); }); }
function note(s, from, x, y, p = 1, c = C.coral, size = 42) { if (p <= 0) return; const q = ease(p * 1.6), [a, b] = from; line(a, b, lerp(a, x, q), lerp(b, y, q), C.ink, 5); circle(a, b, 11 * pop(p), { fill: C.paper, stroke: C.ink, width: 6 }); tag(s, x, y, prog(p, .45, .55), c, size); }
function rule(a, b, s, p, tx, ty, c = C.ink) { if (p <= 0) return; const q = ease(p), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], A = [lerp(m[0], a[0], q), lerp(m[1], a[1], q)], B = [lerp(m[0], b[0], q), lerp(m[1], b[1], q)], g = Math.atan2(b[1] - a[1], b[0] - a[0]); line(...A, ...B, c, 7); for (const [e] of [[A], [B]]) line(e[0] - 20 * Math.sin(g), e[1] + 20 * Math.cos(g), e[0] + 20 * Math.sin(g), e[1] - 20 * Math.cos(g), c, 7); tag(s, tx ?? m[0], ty ?? m[1], prog(p, .3, .7), C.coral, 46); }
function shine(x, y, r, c, a = 1) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
function wipe(t, dur, first) { if (first || t > .26) return; const p = lerp(.24, 1, 1 - (1 - t / .26) ** 2); ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(540, 820, 1500, 0, 7); ctx.arc(540, 820, 1500 * p, 0, 7, true); ctx.fill('evenodd'); ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(540, 820, 1500 * p + 90 * (1 - p), 0, 7); ctx.arc(540, 820, 1500 * p, 0, 7, true); ctx.fill('evenodd'); }
