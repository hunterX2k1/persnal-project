"""Realistic 3D look for "Build a Warship From Scratch" (Blender): painted metal, soft studio light, navy background with warm blurred lights, the newest part in red."""
import bpy, math, random
from mathutils import Vector
def reset(w=540, h=960, samples=40, fast=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE' if fast else 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoising_quality = 'FAST'; c.denoising_prefilter = 'FAST'; c.use_light_tree = False; c.max_bounces = 4; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transmission_bounces = 3; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.threads_mode = 'AUTO'; s.render.use_persistent_data = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    wd = s.world = bpy.data.worlds.new('w'); wd.use_nodes = True; n = wd.node_tree.nodes; l = wd.node_tree.links; n.clear(); out, bg, ramp, sep, tc, lp, bg2, mix = [n.new(k) for k in ('ShaderNodeOutputWorld', 'ShaderNodeBackground', 'ShaderNodeValToRGB', 'ShaderNodeSeparateXYZ', 'ShaderNodeTexCoord', 'ShaderNodeLightPath', 'ShaderNodeBackground', 'ShaderNodeMixShader')]
    l.new(tc.outputs['Window'], sep.inputs[0]); l.new(sep.outputs['Y'], ramp.inputs[0]); ramp.color_ramp.elements[0].color = (.012, .028, .07, 1); ramp.color_ramp.elements[1].color = (.045, .105, .22, 1); l.new(ramp.outputs[0], bg.inputs[0]); bg2.inputs[0].default_value = (.2, .3, .5, 1); bg2.inputs[1].default_value = .35
    l.new(lp.outputs['Is Camera Ray'], mix.inputs[0]); l.new(bg2.outputs[0], mix.inputs[1]); l.new(bg.outputs[0], mix.inputs[2]); l.new(mix.outputs[0], out.inputs[0]); return s
M = {}
def mat(name, col, metal=0., rough=.4, coat=0., emit=0., bump=0.):
    if name in M and name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if bump:
        N, L = m.node_tree.nodes, m.node_tree.links; t = N.new('ShaderNodeTexNoise'); u = N.new('ShaderNodeBump'); t.inputs['Scale'].default_value = bump; u.inputs['Strength'].default_value = .12; c = N.new('ShaderNodeTexCoord'); L.new(c.outputs['Object'], t.inputs['Vector']); L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    M[name] = m; return m
STEEL = lambda: mat('steel', (.46, .49, .53), .9, .3, 0, 0, 9); NAVY = lambda: mat('navy', (.02, .05, .14), .25, .3, .7); RED = lambda: mat('red', (.55, .008, .012), .45, .24, .8); BRASS = lambda: mat('brass', (.72, .43, .07), 1, .26); DARK = lambda: mat('dark', (.02, .024, .032), .1, .55)
def mesh(name, v, f, m, smooth=True, solid=0, bevel=0):
    d = bpy.data.meshes.new(name); d.from_pydata(v, [], f); d.update(); o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o); d.materials.append(m)
    for p in d.polygons: p.use_smooth = smooth
    if solid: k = o.modifiers.new('s', 'SOLIDIFY'); k.thickness = solid; k.offset = 0
    if bevel: k = o.modifiers.new('b', 'BEVEL'); k.width = bevel; k.segments = 3; k.limit_method = 'ANGLE'
    return o
def box(sx, sy, sz, loc, m, bevel=.02, rot=(0, 0, 0)):
    x, y, z = sx / 2, sy / 2, sz / 2; o = mesh('box', [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False, 0, bevel); o.location = loc; o.rotation_euler = rot; return o
def tube(pts, r, m, flat=None):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def ball(r, loc, m, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=24, ring_count=14); o = bpy.context.object; o.scale = sc; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def light(loc, at, power, size, col=(1, 1, 1)):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = power; d.size = size; d.color = col; o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
def camera(loc, at, lens=50, fstop=2.8, focus=None):
    d = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); d.lens = lens; d.sensor_fit = 'VERTICAL'; d.clip_end = 3000; d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_distance = (Vector(focus or at) - Vector(loc)).length; bpy.context.scene.camera = o; return o
def glows(cam, dist, spots):  # warm blurred lights far behind: (screen x, screen y, size)
    q = cam.rotation_euler.to_quaternion(); m = mat('glow', (1, .62, .34), 0, 1, 0, 2.2)
    for x, y, r in spots: o = ball(r * dist, cam.location + q @ Vector((x * dist, y * dist, -dist)), m); o.visible_glossy = o.visible_diffuse = o.visible_shadow = False
def worker(loc, h=1.75, face=0):
    k = h / 1.75; Y = mat('vest', (.85, .2, .02), 0, .6); P = mat('pants', (.03, .05, .1), 0, .7); H = mat('helmet', (.95, .6, .04), 0, .25, .6); F = mat('skin', (.5, .28, .17), 0, .5); g = bpy.data.objects.new('w', None); bpy.context.collection.objects.link(g)
    for o in [ball(.11, (0, s * .1, .42), P, (1, .95, 3.9)) for s in (-1, 1)] + [ball(.2, (0, 0, 1.12), Y, (.8, 1.1, 1.75))] + [ball(.065, (.05, s * .26, 1.08), Y, (1, 1, 4.6)) for s in (-1, 1)] + [ball(.12, (0, 0, 1.57), F), ball(.15, (0, 0, 1.63), H, (1.1, 1, .78))]: o.parent = g
    g.location = loc; g.scale = (k, k, k); g.rotation_euler[2] = face; return g
def water(m=None):  # clear blue sea that can be seen into
    if 'water' in bpy.data.materials: return bpy.data.materials['water']
    m = bpy.data.materials.new('water'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o, mx, t, g, f = [N.new(k) for k in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeBsdfTransparent', 'ShaderNodeBsdfGlossy', 'ShaderNodeFresnel')]; t.inputs[0].default_value = (.42, .72, .86, 1); g.inputs['Roughness'].default_value = .06; f.inputs[0].default_value = 1.33; L.new(f.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(g.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); return m
def glass():  # the clean-cut front of the sea: tinted, no reflections
    if 'cut' in bpy.data.materials: return bpy.data.materials['cut']
    m = bpy.data.materials.new('cut'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o, t = N.new('ShaderNodeOutputMaterial'), N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.42, .72, .86, 1); L.new(t.outputs[0], o.inputs[0]); return m
def sea(x0, x1, y0, y1, depth, amp=.12, n=160, hole=None, seed=0):  # a clean-cut piece of sea, front face at y0
    wave = lambda x, y: amp * (math.sin(x * .9 + y * .5 + seed) * .5 + math.sin(x * 1.7 - y * 1.1) * .28 + math.sin(x * 3.1 + y * 2.3) * .16); g = lambda i, j: (x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n); v = [(*g(i, j), wave(*g(i, j))) for i in range(n + 1) for j in range(n + 1)]; ins = lambda i, j: hole and hole[0] < g(i + .5, j + .5)[0] < hole[1] and hole[2] < g(i + .5, j + .5)[1] < hole[3]
    top = mesh('sea', v, [(i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1) for i in range(n) for j in range(n) if not ins(i, j)], water()); fr = [(x0 + (x1 - x0) * i / n, y0, wave(x0 + (x1 - x0) * i / n, y0)) for i in range(n + 1)]
    mesh('front', fr + [(x, y, -depth) for x, y, _ in fr], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], water()); tube([(a, b - .01, c + .01) for a, b, c in fr], .03, mat('foam', (.8, .93, 1), 0, .3, 0, .35)); return top
def save(path): bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
