# Part two of episode 1, real size: 1 unit = 1 m. One sheet becomes a 155 m hull: plates, ribs, long beams, sharp bow, then it rolls over
# python hull.py OUTDIR first last step width samples      cue times (seconds) in cues.json
import sys, math, random, time, json, os; sys.path.insert(0, 'engine'); from studio3d import *; import mathutils
out, a, b, step, W, smp = sys.argv[1], *map(int, sys.argv[2:7]); C = json.load(open('videos/ep01-hull/cues.json')); sc = reset(W, W * 16 // 9, smp); random.seed(5); FPS = 30
cl = lambda v: max(0., min(1., v)); ez = lambda t, s, d: (lambda p: p * p * (3 - 2 * p))(cl((t - s) / d)); mix = lambda p, q, k: p + (q - p) * k; v3 = lambda p, q, k: tuple(mix(x, y, k) for x, y in zip(p, q))
L, BW, DK, KL = 155., 9.8, 10.3, -7.0  # length, half width, deck height, keel depth; the sea is z = 0
def at(u, j, K, k, hog):  # point j of K round the skin at length u. k: 0 box, 1 warship. hog: bend, metres at the ends
    s = j / (K - 1) * 2 - 1; A = abs(s); sg = 1 if s > 0 else -1 if s < 0 else 0; f = max(0, (u - .55) / .45); bw = BW * (1 - f ** 2.1) * (.88 + .12 * min(1, u * 4)); deck = DK + 6 * max(0, u - .4) ** 1.5; q = min(1, A * 1.9); v = cl((A - .34) / .66); z = mix(KL + 2.6 * f ** 3, deck, v); fl = mix(.72 - .35 * f, 1, v ** .7); c = cl(f * 1.6 + .25)
    shp = (-L / 2 + L * u + f * 10.8 * cl((z + 6.7) / 22.7) ** 1.2 - f * 3, sg * bw * q ** .8 * mix(1, fl, c), z); bx = (-L / 2 + L * u, sg * BW * cl(A / .36), mix(KL, DK, cl((A - .36) / .64))); p = v3(bx, shp, k); return (p[0], p[1], p[2] - hog * (2 * u - 1) ** 2)
def hotmat(name, base, metal, rough, coat=0):  # painted or bare metal that glows red where the "hot" value is 1
    m = bpy.data.materials.new(name); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; B = N['Principled BSDF']; B.inputs['Metallic'].default_value = metal; B.inputs['Roughness'].default_value = rough; B.inputs['Coat Weight'].default_value = coat; at_ = N.new('ShaderNodeAttribute'); at_.attribute_name = 'hot'; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*base, 1); mx.inputs[7].default_value = (.58, .008, .012, 1); K.new(at_.outputs['Fac'], mx.inputs[0]); K.new(mx.outputs[2], B.inputs['Base Color']); return m
def heat(o, vals): d = o.data; h = d.attributes.get('hot') or d.attributes.new('hot', 'FLOAT', 'POINT'); h.data.foreach_set('value', vals)
def split(o, deg=32): k = o.modifiers.new('e', 'EDGE_SPLIT'); k.split_angle = math.radians(deg)
# 1: loose plates, about 8 m each, welded on one after another from the first sheet outwards
PU, PK = 19, 12; PL = []; PV = []; PF = []
for i in range(PU):
    for j in range(PK): g = .012; n = len(PV); PL.append((i, j)); PV += [(i + x, j + y) for x, y in ((g, g), (1 - g, g), (1 - g, 1 - g), (g, 1 - g))]; PF.append((n, n + 1, n + 2, n + 3))
def pj(j): return [0, .107, .213, .32, .38, .427, .5, .573, .62, .68, .787, .893, 1][j] if j == int(j) else mix(pj(int(j)), pj(int(j) + 1), j - int(j))
base = [at(i / PU, pj(j) * 100, 101, 0, 0) for i, j in PV]; pm = hotmat('plates', (.43, .46, .5), .85, .32); plates = mesh('plates', base, PF, pm, False, .12)
mid = PU // 2; order = sorted(range(len(PL)), key=lambda q: -9 if PL[q] in ((mid, 5), (mid, 6)) else (abs(PL[q][0] - mid) * 2.2 + abs(PL[q][1] - 5.5) * .9 + random.random() * 1.5)); rank = {q: r / len(order) for r, q in enumerate(order)}
walls = []; cargo = []
for r_ in range(4):  # the red tray of part one, and its load: still inside when the plates start to fly in
    g = bpy.data.objects.new('wall', None); bpy.context.collection.objects.link(g); w = box(8.1, .07, 1, (0, -4.03, .5), RED(), .015); w.parent = g; g.location = (0, 0, KL); g.rotation_euler = (0, 0, r_ * math.pi / 2); walls.append(g)
    for i in range(6): o = box(.16, .1, .16, ((i - 2.5) * 1.35, -4.1, .86), BRASS(), .03); o.parent = g
for d in ((3, 2.2, 1.7, (-.9, .3, .85)), (2, 2.2, 1.2, (1.9, .2, .6)), (3.06, .16, 1.74, (-.9, -.4, .85)), (2.04, .16, 1.24, (1.9, -.4, .6))): o = box(*d[:3], d[3], BRASS() if d[1] < 1 else NAVY(), .03); o.location[2] += KL + .1; cargo.append(o)
# 2: the whole skin, which can bend and sharpen
NU, NK = 64, 41; idx = [(i, j) for i in range(NU + 1) for j in range(NK)]; fc = [(i * NK + j, (i + 1) * NK + j, (i + 1) * NK + j + 1, i * NK + j + 1) for i in range(NU) for j in range(NK - 1)]; side = hotmat('side', (.03, .075, .19), .25, .3, .7); low = hotmat('low', (.17, .02, .016), .15, .42, .3); bare = hotmat('bare', (.43, .46, .5), .85, .32)
skin = mesh('skin', [at(i / NU, j, NK, 0, 0) for i, j in idx], fc, bare, True, .14); split(skin); [skin.data.materials.append(m) for m in (side, low)]
ends = [mesh('end', [(0, 0, 0)] * (2 * NK), [(j, j + 1, NK + j + 1, NK + j) for j in range(NK - 1)], bare, False, .14) for _ in (0, 1)]; [e.data.materials.append(side) for e in ends]
deck = mesh('deck', [(0, 0, 0)] * (2 * (NU + 1)), [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(NU)], hotmat('deck', (.16, .19, .23), .2, .5), True)
def curve(n, r, m): o = tube([(0, 0, i) for i in range(n)], r, m); return o
def put(o, pts): s = o.data.splines[0].points; [setattr(p, 'co', (*q, 1)) for p, q in zip(s, pts)]
ST = STEEL(); RD = RED(); ribs = [curve(NK, .3, RD) for _ in range(24)]; beams = [curve(NU + 1, .36, RD) for _ in range(7)]; bj = (3, 9, 15, 20, 25, 31, 37)
# the sea: big surface with a hole for the hull, and a clean-cut front; the wave under the middle is part of the surface
n, m2 = 190, 64; X0, X1, Y0, Y1 = -330, 330, -26, 260; GX = [X0 + (X1 - X0) * i / n for i in range(n + 1)]; GY = [Y0 + (Y1 - Y0) * (j / m2) ** 1.5 for j in range(m2 + 1)]; [A_.__setitem__(min(range(len(A_)), key=lambda q: abs(A_[q] - v)), v) for A_ in (GX, GY) for v in (-4.07, 4.07)]; gx = GX.__getitem__; gy = GY.__getitem__; ins = lambda i, j: -4.1 < gx(i) and gx(i + 1) < 4.1 and -4.1 < gy(j) and gy(j + 1) < 4.1; fq = lambda i, j: (i * (m2 + 1) + j, (i + 1) * (m2 + 1) + j, (i + 1) * (m2 + 1) + j + 1, i * (m2 + 1) + j + 1); grid = [(gx(i), gy(j)) for i in range(n + 1) for j in range(m2 + 1)]
top = mesh('sea', [(x, y, 0) for x, y in grid], [fq(i, j) for i in range(n) for j in range(m2) if not ins(i, j)], water()); patch = mesh('patch', [(x, y, 0) for x, y in grid], [fq(i, j) for i in range(n) for j in range(m2) if ins(i, j)], water()); front = mesh('front', [(gx(i), Y0, z) for z in (0, -500) for i in range(n + 1)], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], glass()); foam = tube([(gx(i), Y0, 0) for i in range(n + 1)], .22, mat('foam', (.8, .93, 1), 0, .3, 0, .35))
crest = tube([(gx(i), 0, 0) for i in range(n + 1)], .5, mat('foam', (.8, .93, 1), 0, .3, 0, .35)); ink = mat('ink', (.75, .93, 1), 0, .5, 0, 3); arr = []
for s in (-1, 1):
    for x in (-45, -22, 0, 22, 45):
        g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g); a1 = tube([(0, s * 17, 0), (0, s * 6, 0)], .7, ink); bpy.ops.mesh.primitive_cone_add(radius1=2, depth=4.5, location=(0, s * 4, 0), rotation=(s * math.pi / 2, 0, 0)); a2 = bpy.context.object; a2.data.materials.append(ink); a1.parent = a2.parent = g; g.location = (x, s * BW, 2.5); arr.append((g, s, a1, a2)); a1.visible_shadow = a2.visible_shadow = False
# what is still to come: the finished ship drawn in light
ghost = []
def line(p): o = tube([tuple(q) for q in p], .22, ink); o.visible_shadow = False; ghost.append(o)
def cage(x0, x1, w, z0, z1, tx=0, tw=0):
    lo = [(x0, -w, z0), (x1, -w, z0), (x1, w, z0), (x0, w, z0)]; hi = [(x0 + tx, -w + tw, z1), (x1 - tx, -w + tw, z1), (x1 - tx, w - tw, z1), (x0 + tx, w - tw, z1)]; line(lo + lo[:1]); line(hi + hi[:1]); [line((p, q)) for p, q in zip(lo, hi)]
cage(2, 34, 8.4, 11, 21, 3, 1.5); cage(8, 26, 6.5, 21, 27, 2, 1.2); cage(-46, -16, 8, 11, 17.5, 2, 1.2); cage(-8, -1, 3, 17, 25, 1, .6); cage(-36, -29, 3, 17.5, 25, 1, .6); line([(13, 0, 27), (10, 0, 46)]); line([(11, -6, 38), (11, 6, 38)]); cage(50, 57, 2.6, 13.5, 17, 1.2, .6); line([(57, 0, 15.6), (67, 0, 17.4)]); cage(38, 47, 5, 12.5, 13.4)
men = [worker((x, -BW + 1.2, DK), 1.8, a_) for x, a_ in ((-8, 1), (-5.5, 2), (20, .4))]
gm = mat('glow', (1, .6, .32), 0, 1, 0, 1.3)
for x, z, r in ((120, 60, 7), (30, 48, 4), (170, 90, 6), (70, 92, 3.5), (220, 50, 5), (-20, 80, 4), (-90, 62, 5)): o = ball(r, (x, 330, z), gm); o.visible_glossy = o.visible_diffuse = o.visible_shadow = False
l1 = light((-70, -110, 110), (0, 0, 0), 330000, 80); l2 = light((110, 90, 60), (0, 0, 0), 260000, 60, (1, .78, .55)); l3 = light((-20, -90, -25), (0, 0, -5), 45000, 60, (.45, .8, 1)); near = light((-9, -12, 15), (0, 0, 0), 4200, 9); near.data.use_shadow = True; dry = bpy.data.collections.new('dry'); [dry.objects.link(o) for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and o not in (top, patch, front)]; l2.light_linking.receiver_collection = l3.light_linking.receiver_collection = dry
cam = camera((0, -50, 20), (0, 0, 0), 26, .07); rig = bpy.data.objects.new('ship', None); bpy.context.collection.objects.link(rig)
for o in [plates, skin, deck] + ends + ribs + beams + ghost + men + walls + cargo: o.parent = rig
c = lambda k: C[k]
def view(t):
    K = [(c('grow') + .5, (-14, -31, 10.5), (0, 0, .5)), (c('longer'), (-128, -92, 52), (-6, 0, -4)), (c('squeeze'), (-112, -70, 44), (-16, 0, 0)), (c('ribs') + .6, (-62, -40, 40), (-14, 2, 2)), (c('straight') + .6, (-78, -52, 46), (-12, 0, 1)), (c('lifts') + .5, (-70, -215, 26), (0, 0, -6)), (c('snap') + .5, (-46, -205, 22), (0, 0, -5)), (c('run') + .9, (-96, -58, 52), (-14, 0, 0)), (c('flat'), (142, -62, 30), (54, 0, 0)), (c('point') + 1.2, (150, -74, 36), (50, 0, 0)), (c('hull') + .6, (196, -96, 52), (16, 0, -4)), (c('wave'), (190, -112, 48), (10, 0, -4)), (c('rolls') + 1.2, (176, -116, 44), (8, 0, -4)), (c('end') + 1, (186, -120, 50), (10, 0, 4)), (c('stop'), (172, -142, 46), (8, 0, 6))]
    if t <= K[0][0]: return K[0][1:]
    for (t0, p0, q0), (t1, p1, q1) in zip(K, K[1:]):
        if t <= t1: k = ez(t, t0, t1 - t0); return v3(p0, p1, k), v3(q0, q1, k)
    return K[-1][1:]
def frame(f):
    t = f / FPS; g = cl((t - c('weld')) / (c('longer') + .6 - c('weld'))); full = t > c('longer') + 1.25; done = ez(t, c('end') - .35, .9)
    plates.hide_render = full; skin.hide_render = not full; [setattr(e, 'hide_render', not full) for e in ends]
    if not full:
        co, ht = [], []
        for q, (i, j) in enumerate(PL):
            r = rank[q] * .8; p = cl((g - r) / .2); first = rank[q] < .007; p = 1 if first else p; e = 1 - (1 - p) ** 3; pop = 0 if p <= 0 else 1; cx = sum(base[q * 4 + w][0] for w in range(4)) / 4; off = (cx * .25 * (1 - e), -12 * (1 - e) * (1 if j < 6 else -.3), 26 * (1 - e)); h = 0 if first else (1 - cl((g - r - .2) / .12)) if g < 1 else 1 - ez(t, c('longer') + .5, .5)
            for w in range(4): x, y, z = base[q * 4 + w]; co += (x + off[0], y + off[1], z + off[2]) if pop else (0, 0, -300); ht.append(h)
        plates.data.vertices.foreach_set('co', co); heat(plates, ht); plates.data.update()
    near.data.energy = 4200 * (1 - ez(t, c('weld') + .3, 1.5)); near.hide_render = near.data.energy < 1
    sq = ez(t, c('squeeze') - .2, 1.1) * (1 - ez(t, c('ribs') - .15, .5)); hog = 9 * ez(t, c('lifts'), 1.3) * (1 - ez(t, c('run') + .3, .8)); k = ez(t, c('point') - .1, 1.2); paint = t > c('hull') - .25
    if full:
        co = []; ht = []
        for i, j in idx:
            u = i / NU; x, y, z = at(u, j, NK, k, hog); s = abs(j / (NK - 1) * 2 - 1); d = sq * max(0, math.sin(cl((s - .36) / .64) * math.pi)) * (1.6 + 2.3 * math.sin(u * 22) ** 2); co += (x, y - math.copysign(d, y) if abs(y) > 1 else y, z); hf = max(sq * .0, ez(t, c('point') - .3, .3) * (1 - ez(t, c('hull') - .5, .4)) * cl((u - .6) * 8)) ; hm = math.exp(-((u - .5) * 13) ** 2) * ez(t, c('snap') - .3, .4) * (1 - ez(t, c('run') + .4, .6)); ht.append(max(hf, hm))
        skin.data.vertices.foreach_set('co', co); heat(skin, ht); skin.data.polygons.foreach_set('material_index', [(2 if at((i + .5) / NU, j + .5, NK, k, 0)[2] < .6 else 1) if paint else 0 for i in range(NU) for j in range(NK - 1)]); skin.data.update()
        for e, u in zip(ends, (0, 1)):
            r = [at(u, j, NK, k, hog) for j in range(NK)]; e.data.vertices.foreach_set('co', [w for p in r + [(p[0], 0, p[2]) for p in r] for w in p]); heat(e, [0.] * 2 * NK if u == 0 else [ez(t, c('flat') - .1, .3) * (1 - ez(t, c('hull') - .5, .4))] * 2 * NK); e.data.polygons.foreach_set('material_index', [1 if paint else 0] * (NK - 1)); e.data.update()
        d_ = [p for i in range(NU + 1) for p in (at(i / NU, 0, NK, k, hog), at(i / NU, NK - 1, NK, k, hog))]; deck.data.vertices.foreach_set('co', [w for p in d_ for w in (p[0], p[1] * .98, p[2] - .1)]); deck.data.update()
    deck.hide_render = t < c('hull') - .3
    for i, r in enumerate(ribs):
        u = .03 + i * .04; p = cl((t - c('ribs') - .2 - i * .035) / .5); r.hide_render = p <= 0 or not deck.hide_render; h = 30 * (1 - p) ** 3; put(r, [(x, y * .935, z + .35 + h) for x, y, z in (at(u, j, NK, k, hog) for j in range(NK))]); r.data.materials[0] = RD if t < c('straight') + .2 else ST
    for i, r in enumerate(beams):
        p = ez(t, c('run') + .1 + i * .06, .9); r.hide_render = p <= 0 or not deck.hide_render; put(r, [(x, y * .93, z + .7) for x, y, z in (at(.01 + mix(.97, .74, k) * p * w / NU, bj[i], NK, k, hog) for w in range(NU + 1))]); r.data.materials[0] = RD if t < c('flat') - .1 else ST
    wv = c('wave'); roll = ez(t, c('rolls') - .15, 1.5) * (1 - done); hit = math.sin(cl((t - wv - .2) / 1.0) * math.pi); rig.rotation_euler = (2.7 * roll + .16 * hit * (1 - done), 0, 0); rig.location = (0, 0, -2.5 * roll)
    big = 9 * ez(t, c('lifts') - .5, 1.2) * (1 - ez(t, c('run'), 1.0)); sw = cl((t - wv + .5) / 1.7); yw = mix(120, 15, sw ** .8); hw = 17 * math.sin(sw * math.pi) ** .6 * (1 - done) if 0 < sw < 1 else 0
    Z = lambda x, y: .55 * (math.sin(x * .11 + y * .07 + t * 1.3) * .5 + math.sin(x * .23 - y * .16 + t * 1.9) * .3 + math.sin(x * .41 + y * .3 + t * 2.6) * .2) + big * (math.exp(-(x / 34) ** 2) - .55) + hw * math.exp(-((y - yw) / 13) ** 2)
    zz = [Z(x, y) for x, y in grid]; zz = [(-8.5 if abs(y) < BW * .93 * (1 - max(0, (x - 10) / 72) ** 2.1 * k if x > 10 else 1) and abs(x) < L / 2 - 1 and roll < .25 and t > c('weld') + .4 else z) if not (t < c('longer') + .6) else z for (x, y), z in zip(grid, zz)]; pts = [w for (x, y), z in zip(grid, zz) for w in (x, y, z)]; patch.hide_render = t < c('longer') + .6
    for o in (top, patch): o.data.vertices.foreach_set('co', pts); o.data.update()
    for i in range(n + 1): z = Z(gx(i), Y0); front.data.vertices[i].co.z = z; foam.data.splines[0].points[i].co = (gx(i), Y0 - .05, z + .05, 1)
    crest.hide_render = hw < 2
    for i in range(n + 1): crest.data.splines[0].points[i].co = (gx(i), yw - 2.5 + 1.2 * math.sin(gx(i) * .13 + t * 2), Z(gx(i), yw - 2.5) + .1, 1)
    front.data.update(); rig.location[2] += big * .35 + 6.14 * (1 - ez(t, c('weld') + .2, c('longer') - c('weld'))); fold = ez(t, c('weld') + .1, .6); cam.data.lens = mix(40, 26, ez(t, c('grow') + .5, c('longer') - c('grow') - .5))
    for g_ in walls:
        g_.scale = (1, 1, max(.02, 1 - fold))
        for o in g_.children: o.hide_render = fold > .97
    for o in cargo: o.hide_render = t > c('hull') - .4
    ka = ez(t, c('squeeze') - .3, .5) * (1 - ez(t, c('ribs') + .1, .4))
    for g_, s, *ps in arr: g_.scale = (max(.01, ka),) * 3; g_.location[1] = s * (BW + 1 + 1.5 * math.sin(t * 4)); [setattr(o, 'hide_render', ka < .03) for o in ps]
    for i, o in enumerate(ghost): o.hide_render = t < c('ship') + i * .035
    for o in men:
        for q in o.children: q.hide_render = not (c('longer') + 1.3 < t < wv)
        x = o.location[0]; o.location[2] = at(x / L + .5, 0, NK, k, hog)[2]
    p, q = view(t); cam.location = p; cam.rotation_euler = (Vector(q) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.focus_distance = (Vector(p) - Vector(q)).length - 8
os.makedirs(out, exist_ok=True); t0 = time.time(); m = 0
for f in range(a, b, step):
    P = f'{out}/{f:05d}.png'
    if os.path.exists(P): continue
    frame(f); save(P); m += 1
print('TIME', m, 'frames', round((time.time() - t0) / max(1, m), 1), 's each', flush=True)
