# Part one of episode 1: a 10 m sheet of steel sinks; its edges are bent up and it floats. 1 unit = 1 m. Hands over to hull.py at 'grow'
# python open.py OUTDIR first last step width fast samples   (cue times come from cues.json)
import sys, math, random, time, json, os; sys.path.insert(0, 'engine'); from studio3d import *
out, a, b, step, W, fast, smp = sys.argv[1], *map(int, sys.argv[2:8]); C = json.load(open('videos/ep01-hull/cues.json')); reset(W, W * 16 // 9, smp, bool(fast)); random.seed(5); FPS = 30
cl = lambda v: max(0., min(1., v)); ez = lambda t, s, d: (lambda p: p * p * (3 - 2 * p))(cl((t - s) / d)); mix = lambda p, q, k: p + (q - p) * k; v3 = lambda p, q, k: tuple(mix(x, y, k) for x, y in zip(p, q))
E = lambda: bpy.data.objects.new('e', None)
def empty(par=None): o = E(); bpy.context.collection.objects.link(o); o.parent = par; return o
T = .05; tray = empty(); tray.rotation_mode = 'XYZ'; fl = box(8, 8, T, (0, 0, 0), STEEL(), .015); fl.parent = tray; hinges = []; red = mat('bend', (.46, .49, .53), .9, .3, 0, 0, 9); rb = red.node_tree.nodes['Principled BSDF']
for k in range(4):
    h = empty(tray); r = k * math.pi / 2; h.location = (4 * math.sin(r), -4 * math.cos(r), 0); h.rotation_euler = (0, 0, r); q = empty(h); w = box(7.96, 1, T, (0, -.5, 0), red, .015); w.parent = q; hinges.append(q)
    for i in range(6): o = box(.16, .16, .1, ((i - 2.5) * 1.35, -.86, -.06), BRASS(), .03); o.parent = q
lug = [(x * 3.7, y * 3.7) for x in (-1, 1) for y in (-1, 1)]; eyes = [ball(.15, (x, y, .12), BRASS()) for x, y in lug]; [setattr(e, 'parent', tray) for e in eyes]
def rope(r=.035):
    o = tube([(0, 0, 0), (0, 0, 1)], r, DARK()); return o
def stretch(o, p, q): s = o.data.splines[0].points; s[0].co = (*p, 1); s[1].co = (*q, 1)
ropes = [rope() for _ in lug]; main = rope(.06); hook = ball(.28, (0, 0, 0), BRASS())
load = empty(); [setattr(o, 'parent', load) for o in (box(3, 2.2, 1.7, (-.9, .3, .85), NAVY(), .06), box(2, 2.2, 1.2, (1.9, .2, .6), NAVY(), .06), box(3.06, .16, 1.74, (-.9, -.4, .85), BRASS(), .02), box(2.04, .16, 1.24, (1.9, -.4, .6), BRASS(), .02))]; lrope = rope(.05)
box(16, 4, .5, (4, 8.6, .95), NAVY(), .08); box(16, .12, .2, (4, 6.56, 1.1), BRASS(), .03); [box(.5, .5, 11, (4 + x, 7.2, -4.6), DARK(), .05) for x in (-7, -2.3, 2.3, 7)]; worker((-2.2, 7.3, 1.2), 1.75, -1.6); worker((-.9, 7.7, 1.2), 1.75, -1.8); worker((3.6, 7.3, 1.2), 1.75, -2.2)
# sea: surface, the patch the tray replaces, and the clean-cut front
n = 120; X0, X1, Y0, Y1 = -17, 17, -5.6, 16; gx = lambda i: X0 + (X1 - X0) * i / n; gy = lambda j: Y0 + (Y1 - Y0) * j / n
ins = lambda i, j: -4 < gx(i + .5) < 4 and -4 < gy(j + .5) < 4; flat = [(gx(i), gy(j), 0) for i in range(n + 1) for j in range(n + 1)]; face = lambda i, j: (i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1)
top = mesh('sea', flat, [face(i, j) for i in range(n) for j in range(n) if not ins(i, j)], water()); patch = mesh('patch', flat, [face(i, j) for i in range(n) for j in range(n) if ins(i, j)], water()); front = mesh('front', [(gx(i), Y0, z) for z in (0, -18) for i in range(n + 1)], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], water()); foam = tube([(gx(i), Y0, 0) for i in range(n + 1)], .035, mat('foam', (.8, .93, 1), 0, .3, 0, .35))
mesh('bed', [(x, y, -9.2 + .25 * math.sin(x * .6 + y * .4)) for x in range(-30, 31, 2) for y in range(-6, 31, 2)], [(i * 19 + j, (i + 1) * 19 + j, (i + 1) * 19 + j + 1, i * 19 + j + 1) for i in range(30) for j in range(18)], mat('sand', (.09, .12, .15), 0, .9))
bub = [(random.uniform(-4.5, 4.5), random.uniform(-4.5, 3), random.random(), random.uniform(.015, .07)) for _ in range(90)]; bm = mat('bub', (.75, .92, 1), 0, .15, 0, .5); bo = [ball(r, (0, 0, -50), bm) for *_, r in bub]; drops = [(random.uniform(0, 6.28), random.uniform(2, 5.5), random.uniform(1.2, 3.6), random.uniform(.03, .09)) for _ in range(90)]; dr = [ball(r, (0, 0, -50), bm) for *_, r in drops]
gm = mat('glow', (1, .6, .32), 0, 1, 0, 1.3)
for x, z, r in ((31, 4.5, 1.1), (22, 2.5, .6), (38, 6.5, .8), (27, 8, .5), (44, 3.5, .7)): o = ball(r, (x, 45, z), gm); o.visible_glossy = o.visible_diffuse = o.visible_shadow = False
light((-9, -12, 13), (0, 0, 0), 3000, 9); rim = light((12, 10, 7), (0, 0, 0), 2100, 7, (1, .78, .55)); l = light((-3, -13, -2), (0, 0, -8), 3800, 9, (.45, .8, 1)); dry = bpy.data.collections.new('dry'); [dry.objects.link(o) for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and o not in (top, patch, front)]; rim.light_linking.receiver_collection = dry; l.light_linking.receiver_collection = dry
ink = mat('ink', (.75, .93, 1), 0, .5, 0, 3); arrows = []
for x, y in ((-2.6, -3.4), (0, -3.4), (2.6, -3.4)):
    g = empty(); a1 = tube([(0, 0, -3.2), (0, 0, -.9)], .13, ink); bpy.ops.mesh.primitive_cone_add(radius1=.42, depth=.9, location=(0, 0, -.5)); a2 = bpy.context.object; a2.data.materials.append(ink); a1.parent = a2.parent = g; g.location = (x, y, 0); arrows.append((g, a1, a2)); a1.visible_shadow = a2.visible_shadow = a1.visible_glossy = a2.visible_glossy = False
cam = camera((0, -20, 5), (0, 0, 0), 40, .22); S0, S1, B0, F0, L0, PB, FL = (C[k] for k in ('lay', 'sink', 'bend', 'float', 'load', 'back', 'floats'))
def sheet(t):  # height and tilt of the sheet
    z = mix(mix(6.2, 2.6, ez(t, -.9, S0 + .6)), .15, ez(t, S0 - .3, 1.3)); sw = 1 - ez(t, S0 - .6, 1.2); rx = .05 * sw * math.sin(t * 1.7 + .6); ry = .09 * sw * math.sin(t * 1.35 + 1)
    if t > S1: u = t - S1; z = max(-9.0, .15 - .7 * u - 2.1 * u * u); k = cl(u / 1.6) * (1 - cl((-z - 7.6) / 1.4)); rx = -.2 * math.sin(k * 3.1); ry = .32 * math.sin(k * 2.4)
    up = ez(t, B0 - .95, 1.05)
    if up > 0: z = mix(z, 2.4, up); rx *= 1 - up; ry *= 1 - up
    dn = ez(t, F0, .8)
    if dn > 0: z = mix(2.4, -.13, dn)
    z -= .73 * ez(t, L0, .9); af = ez(t, F0 + .6, .5); return z + af * .05 * math.sin(t * 2.1), rx + af * .012 * math.sin(t * 1.6), ry + af * .012 * math.sin(t * 1.9)
def view(t):
    K = [(0, (-9, -15.5, 1.3), (-.8, -1, 4.6)), (S0 + .8, (-10.5, -19, 5.0), (.2, 0, .4)), (S1 + .15, (-10.2, -19.5, 4.0), (.2, 0, -.2)), (S1 + 1.45, (-8.5, -19, -2.4), (0, 0, -4.6)), (B0 + .15, (-9.6, -17.5, 4.2), (-.2, 0, 1.6)), (F0 + .3, (-9.6, -17, 4.8), (-.2, -.5, 1.2)), (L0 + .9, (-10.5, -20.5, 4.6), (.3, 0, -.4)), (PB + .7, (-7.5, -19, -2.3), (.3, 0, -1.3)), (FL - .7, (-5.5, -19.5, -1.9), (.3, 0, -1.2)), (FL + 1.3, (-9, -24, 6.2), (.3, 0, .2)), (C['grow'] + .5, (-14, -31, 10.5), (0, 0, .5))]
    for (t0, p0, q0), (t1, p1, q1) in zip(K, K[1:]):
        if t <= t1: k = ez(t, t0, t1 - t0) ; return v3(p0, p1, k), v3(q0, q1, k)
    return K[-1][1:]
def frame(f):
    t = f / FPS; z, rx, ry = sheet(t); tray.location = (0, 0, z); tray.rotation_euler = (rx, ry, 0); bend = ez(t, B0 + .05, .8)
    for q in hinges: q.rotation_euler = (-bend * math.pi / 2, 0, 0)
    k = ez(t, B0 - .1, .25); rb.inputs['Base Color'].default_value = (*v3((.46, .49, .53), (.55, .008, .012), k), 1); rb.inputs['Metallic'].default_value = mix(.9, .45, k); rb.inputs['Coat Weight'].default_value = .8 * k
    wv = lambda x, y: .12 * (math.sin(x * .9 + y * .5 + t * 1.5) * .5 + math.sin(x * 1.7 - y * 1.1 + t * 2.1) * .28 + math.sin(x * 3.1 + y * 2.3 + t * 2.9) * .16)
    for o in (top, patch): o.data.vertices.foreach_set('co', [c for x, y, _ in flat for c in (x, y, wv(x, y))]); o.data.update()
    for i in range(n + 1): zz = wv(gx(i), Y0); front.data.vertices[i].co.z = zz; foam.data.splines[0].points[i].co = (gx(i), Y0 - .01, zz + .01, 1)
    front.data.update(); inwater = F0 + .62 < t; patch.hide_render = inwater or S0 + .7 < t < S1 + .12
    held = t < S1 - .05 or B0 - 1.2 < t < F0 + .9; import mathutils; R = mathutils.Euler((rx, ry, 0)).to_matrix(); top_ = (0, 0, z + 7); far = t > F0 + .8
    for o, (x, y) in zip(ropes, lug): p = R @ mathutils.Vector((x, y, .15)); stretch(o, (p[0], p[1], p[2] + z), top_); o.hide_render = not held
    hook.location = top_; stretch(main, top_, (0, 0, 60)); hook.hide_render = main.hide_render = not held
    lz = max(z + T, mix(11, z + T, ez(t, L0 - .7, .8))); load.location = (0, 0, lz); stretch(lrope, (0, 0, lz + 1.5), (0, 0, 60)); lrope.hide_render = t < L0 - .7 or t > L0 + .25
    for o in load.children: o.hide_render = t < L0 - .7
    for o, (x, y, p, r) in zip(bo, bub): q = (t * .55 + p) % 1; on = S1 + .25 < t < B0 - .5; o.hide_render = not on; zz = z + q * 5; o.location = (x + .2 * math.sin(t * 4 + p * 9), y, zz if zz < -.1 else -50)
    for o, (an, rr, v, r) in zip(dr, drops): u = max((t - s for s in (S0 + .9, F0 + .55, L0 + .1) if t > s), default=9); u = min([t - s for s in (S0 + .9, F0 + .55, L0 + .1) if t > s] or [9]); zz = v * u - 4.9 * u * u; o.hide_render = u > .8 or zz < 0; d = 4.3 + (rr - 2) * .5 + u * 1.4; o.location = (d * max(-1, min(1, 1.4 * math.cos(an))), d * max(-1, min(1, 1.4 * math.sin(an))), zz)
    for i, (g, *parts) in enumerate(arrows):
        k = ez(t, PB + .1 * i, .45) * (1 - ez(t, FL + .9, .4)); g.location[2] = z - .1 + .12 * math.sin(t * 5 + i); g.scale = (max(.01, k),) * 3
        for o in parts: o.hide_render = k < .02
    p, q = view(t); cam.location = p; cam.rotation_euler = (Vector(q) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.focus_distance = (Vector(p) - Vector((0, -4, z))).length
os.makedirs(out, exist_ok=True); t0 = time.time(); m = 0
for f in range(a, b, step):
    P = f'{out}/{f:05d}.png'
    if os.path.exists(P): continue
    frame(f); save(P); m += 1
print('TIME', m, 'frames', round((time.time() - t0) / max(1, m), 1), 's each', flush=True)
