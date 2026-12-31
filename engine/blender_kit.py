"""Blender helpers + frame loop, shared by every 3D video. A video's scene3d.py calls run(build, pose).

  python scene3d.py <buildDir> [--worker i n] [--frames a,b,c] [--out dir]
"""
import json, math, os, sys
from pathlib import Path
import bpy, bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

RES = (540, 960)
clamp = lambda x, a=0.0, b=1.0: min(b, max(a, x))
lerp = lambda a, b, p: a + (b - a) * p
def ease(p): p = clamp(p); return p * p * (3 - 2 * p)
def prog(t, s, d): return clamp((t - s) / d)
def land(p): p = clamp(p); return 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2  # overshoots a little
def mix(a, b, p): return tuple(lerp(x, y, p) for x, y in zip(a, b))


def mat(name, color, rough=0.45, metal=0.0, glow=0.0, alpha=1.0, noise=None, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Alpha"].default_value = alpha
    b.inputs["Coat Weight"].default_value = coat
    if glow:
        b.inputs["Emission Color"].default_value = (*color, 1); b.inputs["Emission Strength"].default_value = glow
    if noise:  # (second colour, scale xyz): wood grain, plaster...
        c2, sc = noise
        tc, mp, nz, cr = (nt.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB"))
        mp.inputs["Scale"].default_value = sc; nz.inputs["Detail"].default_value = 5
        cr.color_ramp.elements[0].position, cr.color_ramp.elements[1].position = .35, .68
        cr.color_ramp.elements[0].color, cr.color_ramp.elements[1].color = (*color, 1), (*c2, 1)
        nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], nz.inputs["Vector"])
        nt.links.new(nz.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs["Base Color"])
    return m

def _done(o, m, parent, bevel=0.0, smooth=True):
    if m: o.data.materials.append(m)
    if parent: o.parent = parent
    if bevel:
        k = o.modifiers.new("b", "BEVEL"); k.width = bevel; k.segments = 3; k.limit_method = "ANGLE"
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        k = o.modifiers.new("n", "WEIGHTED_NORMAL"); k.keep_sharp = True
        o.data.set_sharp_from_angle(angle=math.radians(40))
    return o

def _mesh(name, fn):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); fn(bm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def empty(parent=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new("e", None); bpy.context.scene.collection.objects.link(o)
    o.parent = parent; o.location = loc; return o

def box(size, loc, m, parent=None, bevel=0.03, rot=(0, 0, 0)):
    def f(bm):
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: v.co = Vector([a * b for a, b in zip(v.co, size)])
    o = _mesh("box", f); o.location = loc; o.rotation_euler = rot; return _done(o, m, parent, bevel)

def cyl(r, h, loc, m, parent=None, bevel=0.02, r2=None, seg=40, rot=(0, 0, 0)):
    o = _mesh("cyl", lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h))
    o.location = loc; o.rotation_euler = rot; return _done(o, m, parent, bevel)

def ball(r, loc, m, parent=None, scale=(1, 1, 1), shape=None):
    def f(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=r)
        if shape:
            for v in bm.verts: v.co = Vector(shape(v.co))
    o = _mesh("ball", f); o.location = loc; o.scale = scale; return _done(o, m, parent)

def tube(points, r, m, parent=None):
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True
    s = cu.splines.new("POLY"); s.points.add(len(points) - 1)
    for p, q in zip(s.points, points): p.co = (*q, 1)
    o = bpy.data.objects.new("tube", cu); bpy.context.scene.collection.objects.link(o)
    cu.materials.append(m); o.parent = parent; return o

def light(loc, target, energy, size, color=(1, 1, 1)):
    d = bpy.data.lights.new("l", "AREA"); d.energy, d.size, d.color = energy, size, color
    o = bpy.data.objects.new("l", d); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o

def show(o, on):
    o.hide_render = not on
    for c in o.children: show(c, on)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def run(pose):
    a = sys.argv[1:]; build = Path(a[0])
    opt = lambda k, n=1: a[a.index(k) + 1:a.index(k) + 1 + n] if k in a else None
    tl = json.loads((build / "timeline.json").read_text()); fps = tl["fps"]
    total = math.ceil(tl["total"] * fps)
    i, n = map(int, opt("--worker", 2) or (0, 1))
    frames = [int(x) for x in opt("--frames")[0].split(",")] if "--frames" in a else list(range(total))
    out = Path((opt("--out") or [build / "frames3d"])[0]); out.mkdir(parents=True, exist_ok=True)

    s = bpy.context.scene; r = s.render
    s.world = bpy.data.worlds.new("w"); s.world.use_nodes = True
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (.75, .82, 1, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = .35
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); s.collection.objects.link(cam); s.camera = cam
    cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 36; cam.data.lens = 50
    cam.data.dof.use_dof = True
    r.engine = "CYCLES"; r.resolution_x, r.resolution_y = RES; r.use_persistent_data = True
    c = s.cycles; c.samples = 6; c.use_adaptive_sampling = True; c.adaptive_threshold = .08; c.use_denoising = True
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transparent_max_bounces = 2, 1, 1, 6
    c.use_light_tree = False; c.denoising_quality = c.denoising_prefilter = "FAST"
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3
    r.threads_mode = "FIXED"; r.threads = max(1, (os.cpu_count() or 4) // n)
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - High Contrast"; s.view_settings.exposure = -.25
    r.image_settings.file_format = "JPEG"; r.image_settings.quality = 95

    for f in frames[i::n]:
        jpg, js = out / f"{f:05d}.jpg", out / f"{f:05d}.json"
        if jpg.exists() and js.exists(): continue  # resumable
        T = f / fps
        L = next((l for l in tl["lines"] if T < l["start"] + l["dur"]), tl["lines"][-1])
        pos, tgt, focus, fstop, labels = pose(L["scene"], T - L["start"], L["dur"], T)
        cam.location = pos; cam.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
        cam.data.dof.focus_distance = (Vector(focus) - Vector(pos)).length; cam.data.dof.aperture_fstop = fstop
        bpy.context.view_layer.update()
        L2 = []
        for txt, p, dx, dy, alpha, tone in labels:
            w = p.matrix_world.translation if hasattr(p, "matrix_world") else Vector(p)
            v = world_to_camera_view(s, cam, w)
            L2.append([txt, v.x * 1080, (1 - v.y) * 1920, dx, dy, alpha, tone])
        tmp = out / f"tmp-{f:05d}.jpg"
        r.filepath = str(tmp); bpy.ops.render.render(write_still=True)
        js.write_text(json.dumps(L2)); tmp.rename(jpg)
        print(f"3d frame {f}", flush=True)
