"""Drone build. Real quadcopter layout: neighbours spin opposite ways, diagonals match."""
import math, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine"))
from blender_kit import *

reset()
R = math.radians
YEL, DARK = (1, .52, .02), (.035, .04, .05)
yellow = mat("yellow", YEL, .3, coat=.6); dark = mat("dark", DARK, .42); steel = mat("steel", (.72, .74, .78), .25, 1)
copper = mat("copper", (.85, .33, .12), .3, 1); blade = mat("blade", (.93, .94, .96), .3, coat=.5)
disc = mat("disc", (.9, .95, 1), .4, alpha=.13); pcb = mat("pcb", (.01, .22, .13), .35, coat=.5); gold = mat("gold", (1, .6, .15), .3, 1)
chipm = mat("chip", (.02, .02, .025), .3); white = mat("white", (.85, .85, .83), .4)
clay = mat("clay", (.62, .2, .09), .7); cact = mat("cactus", (.08, .30, .10), .55); soil = mat("soil", (.06, .035, .02), .9)
pink = mat("pink", (.95, .12, .3), .4); blue = mat("blue", (.03, .22, .75), .4); red = mat("red", (.8, .04, .03), .4)
glow = mat("glow", (.25, .95, 1), glow=6); arrowA = mat("arrA", (1, .5, .02), glow=.8); arrowB = mat("arrB", (.1, .65, 1), glow=.8)

# --- set: sunny bench, blue-green wall, shelf out of focus
box((16, 12, .4), (0, -2, -.2), mat("wood", (.56, .33, .16), .5, noise=((.36, .18, .075), (.5, 7, 3))), bevel=.05)
box((24, .3, 16), (0, 5.2, 4), mat("wall", (.10, .30, .33), .85, noise=((.13, .35, .37), (.6, .6, .6))), bevel=0)
shelf = mat("shelfwood", (.5, .3, .15), .5)
for z in (3.55, 5.7):
    box((9, 1, .14), (0, 4.5, z), shelf)
for k, (x, w, h, m) in enumerate([(-3.2, .5, 1.1, red), (-2.65, .35, 1.3, white), (-2.2, .4, .95, yellow), (-1.2, .9, .7, blue), (.1, .5, 1.2, white), (.6, .3, 1.0, red), (1.6, .8, .8, clay), (2.7, .5, 1.2, yellow), (3.2, .4, .9, blue)]):
    box((w, .6, h), (x, 4.5, 3.62 + h / 2), m); box((w, .6, h * .8), (-x * .9 + .3, 4.5, 5.77 + h * .4), m)
cyl(.32, .8, (-1.75, 2.9, .4), blue)
for k, c in enumerate((yellow, red, white)):
    cyl(.045, 1.1, (-1.85 + k * .12, 2.9, .95), c, rot=(R(6), R(-9 + 9 * k), 0), seg=12)
box((1.5, .9, .18), (1.9, 3, .09), white, rot=(0, 0, .2)); box((1.3, .8, .16), (1.85, 3, .27), red, rot=(0, 0, -.1))
light((-4, -4, 7), (0, 0, .8), 620, 2.2, (1, .87, .7)); light((5, -2, 4), (0, 0, 1), 170, 4, (.7, .85, 1)); light((2, 3.5, 6), (0, 0, 1.2), 300, 1.5, (1, .9, .8))
light((-1, 1, 8), (0, 5, 4), 260, 3, (1, .9, .75))

# --- cactus, the innocent bystander
CX, CY = 1.02, -.75
cac = empty(loc=(CX, CY, 0))
cyl(.22, .34, (0, 0, .17), clay, cac, r2=.30); cyl(.32, .09, (0, 0, .36), clay, cac); cyl(.27, .03, (0, 0, .41), soil, cac)
def ribs(co):
    a = math.atan2(co.y, co.x); k = 1 + .09 * math.cos(a * 11); return (co.x * k, co.y * k, co.z)
ball(.23, (0, 0, .74), cact, cac, (1, 1, 1.6), ribs)
ball(.045, (-.09, -.21, .84), chipm, cac); ball(.045, (.09, -.21, .84), chipm, cac)
mouth = tube([(-.05, -.238, .74), (0, -.245, .725), (.05, -.238, .74)], .009, chipm, cac)
hat = empty()
cyl(.17, .36, (0, 0, .18), pink, hat, bevel=.004, r2=.004); ball(.05, (0, 0, .37), yellow, hat)
string = cyl(.008, 1, (0, 0, 0), white, bevel=0, seg=8)

# --- propeller + motor
def propeller(parent, z, r=.5):
    e = empty(parent, (0, 0, z)); cyl(.055, .07, (0, 0, .01), dark, e)
    for s in (0, 1):
        def f(bm, n=12):
            rows = []
            for i in range(n + 1):
                u = i / n; x = .03 + u * (r - .03); w = .035 + .055 * math.sin(math.pi * min(1, u * .85 + .15)) ; tw = R(32 - 22 * u)
                rows.append([bm.verts.new((x, y * math.cos(tw), y * math.sin(tw) + dz)) for y, dz in ((-w, 0), (0, .012), (w, 0), (0, -.006))])
            for a, b in zip(rows, rows[1:]):
                for j in range(4): bm.faces.new((a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j]))
            bm.faces.new(rows[0]); bm.faces.new(rows[-1])
        import blender_kit as k
        o = k._mesh("blade", f); o.rotation_euler = (0, 0, math.pi * s); k._done(o, blade, e)
    d = cyl(r, .004, (0, 0, .01), disc, parent, bevel=0, seg=64); d.location = (0, 0, z + .01)
    return e, d

def motor(parent, z=0):
    cyl(.15, .05, (0, 0, z + .025), dark, parent); cyl(.115, .1, (0, 0, z + .09), copper, parent, seg=18, bevel=.012)
    cyl(.15, .13, (0, 0, z + .2), steel, parent, bevel=.025); cyl(.025, .1, (0, 0, z + .3), steel, parent, bevel=0)

def arrow(parent, r, z, ccw, m, span=250):
    e = empty(parent, (0, 0, z)); s = 1 if ccw else -1
    tube([(r * math.cos(R(s * a)), r * math.sin(R(s * a)), 0) for a in range(0, span + 1, 6)], .022, m, e)
    a = R(s * (span + 6)); c = cyl(.075, .17, (r * math.cos(a), r * math.sin(a), 0), m, e, bevel=0, r2=0, seg=20)
    c.rotation_euler = Vector((-math.sin(a) * s, math.cos(a) * s, 0)).to_track_quat("Z", "Y").to_euler(); return e

# --- stage 1: one motor on a block
mono = empty(); body = empty(mono)
box((.42, .42, .4), (0, 0, .2), yellow, body, .05); box((.2, .02, .12), (0, -.215, .2), dark, body, .01); ball(.035, (0, -.225, .2), glow, body)
for s in (-1, 1): box((.3, .06, .06), (s * .3, 0, .05), dark, body, .02)
motor(body, .4); mprop, mdisc = propeller(mono, .76, .62)
arrA, arrB = arrow(mono, .74, .8, True, arrowA), arrow(mono, .58, .12, False, arrowB)

# --- stage 2+: centre plate and four arms
quad = empty(); cyl(.30, .07, (0, 0, .06), dark, quad, seg=8); cyl(.25, .05, (0, 0, .12), steel, quad, seg=8)
pods = []
for i in range(4):
    pv = empty(quad); q = empty(pv); L = .92
    box((L - .1, .11, .07), (L / 2 + .08, 0, .06), yellow, q, .02); e = empty(q, (L, 0, 0)); cyl(.17, .06, (0, 0, .03), yellow, e)
    motor(e, .05); cyl(.035, .16, (0, 0, -.07), dark, e); pr, dc = propeller(e, .4, .5)
    pods.append((pv, q, e, pr, dc))
DIR = (1, -1, 1, -1)  # front-right, front-left, back-left, back-right
gyro = empty(quad); box((.26, .26, .025), (0, 0, 0), pcb, gyro, .006); box((.13, .13, .04), (0, 0, .03), steel, gyro, .008); ball(.014, (.035, -.035, .052), glow, gyro)
for k in range(5):
    for s in (-1, 1): box((.02, .035, .012), (-.09 + k * .045, s * .108, .017), gold, gyro, 0)
ctrl = empty(quad); box((.42, .42, .03), (0, 0, 0), pcb, ctrl, .01)
box((.15, .15, .04), (-.05, .04, .035), chipm, ctrl, .008); box((.09, .06, .035), (.12, -.12, .03), steel, ctrl, .006); box((.1, .05, .05), (-.1, -.15, .035), white, ctrl, .006)
for k in range(4): cyl(.025, .05, (.14, -.02 + k * .055, .04), blue if k % 2 else gold, ctrl, seg=14, bevel=.005)
for x in (-.18, .18):
    for y in (-.18, .18): cyl(.018, .1, (x, y, -.03), gold, ctrl, seg=12, bevel=0)
batt = empty(quad); box((.34, .5, .17), (0, 0, 0), blue, batt, .035); box((.345, .16, .172), (0, -.05, 0), white, batt, .02)
shell = empty(quad)
ball(.42, (0, 0, 0), yellow, shell, (1, 1, .62)); ball(.36, (0, -.13, .01), dark, shell, (.9, .9, .5))
eyes = [ball(.055, (x, -.445, .03), glow, shell, (1, .5, 1.25)) for x in (-.12, .12)]

def set_quad(loc, tilt=(0, 0, 0), T=0, spread=1, n=4, spins=(1, 1, 1, 1), offs=(0, 0, 0, 0), flat=False):
    quad.location = loc; quad.rotation_euler = tilt
    base = [lerp(0, -45, spread), lerp(180, 225, spread), 135, 45]
    for i, (pv, q, e, pr, dc) in enumerate(pods):
        show(pv, i < n); pv.rotation_euler = (0, 0, R(base[i])); q.location = (offs[i] * 1.6, 0, offs[i] * .9); q.rotation_euler = (0, offs[i] * .8, offs[i])
        # blades drawn at a readable speed; the translucent disc gives the blur
        pr.rotation_euler = (0, 0, DIR[i] * (T * 17 * min(1, spins[i]) + i * .8)); show(dc, spins[i] > .3 and i < n)

def wob(T, a=1): return (R(1.4 * a * math.sin(T * 2.3)), R(1.6 * a * math.sin(T * 1.7 + 1)), 0)

def pose(sc, t, dur, T):
    lab = []; p = t / dur
    one = sc in ("hook", "almost", "twist")
    show(mono, one); show(quad, not one); show(string, False); show(hat, False)
    for a in (arrA, arrB): show(a, sc == "twist")
    cac.rotation_euler = (0, 0, 0); cac.location = (CX, CY, 0)
    stage = ("second", "tips", "four", "blind", "gyro", "control", "forward", "build", "end").index(sc) if not one else -1
    show(gyro, stage >= 4 and stage < 7); show(ctrl, stage in (5, 6, 7)); show(batt, stage >= 7); show(shell, stage >= 7)
    gyro.location = (0, 0, .16); ctrl.location = (0, 0, .25); batt.location = (0, 0, -.09); shell.location = (0, 0, .2)
    lb = lambda txt, o, dx, dy, a, tone="y": lab.append((txt, o, dx, dy, clamp(a), tone))
    cam = lambda a, b, q=p: (mix(a[0], b[0], ease(q)), mix(a[1], b[1], ease(q)))
    fst = .45

    if one:
        if sc == "hook":
            d = land(prog(t, .05, .55)); z = 1.1 * ease(prog(t, dur * .55, dur * .45)); spin = 26 * max(0, t - dur * .38) ** 1.3
            mprop.location = (lerp(-.9, 0, d), 0, .76 + lerp(1.0, 0, d)); mono.location = (0, 0, z); body.rotation_euler = (0, 0, .35)
            mprop.rotation_euler = (lerp(.7, 0, d), lerp(-.5, 0, d), spin); show(mdisc, t > dur * .5)
            lb("PROPELLER", mprop, 170, -170, prog(t, .0, .15) * (1 - prog(t, dur * .5, .2)), "y")
            lb("MOTOR", (0, 0, z + .6), 210, 40, prog(t, .55, .2) * (1 - prog(t, dur * .5, .2)), "y")
            c = cam(((-1.3, -6.6, 2.0), (.12, 0, .55)), ((-.4, -7.6, 1.9), (.12, 0, .95)))
        else:
            mprop.location = (0, 0, .76); mprop.rotation_euler = (0, 0, T * 17); show(mdisc, True)
            sp = -(t ** 2 * 3) if sc == "almost" else -(8 * t + 3)
            body.rotation_euler = (0, 0, .35 + sp); mono.location = (.04 * math.sin(T * 9), 0, 1.1 + .05 * math.sin(T * 5))
            mono.rotation_euler = (R(5) * math.sin(T * 8), R(5) * math.cos(T * 8), 0)
            if sc == "almost": c = cam(((-.4, -7.6, 1.9), (.12, 0, .95)), ((0, -6.8, 1.9), (.1, 0, .95)))
            else:
                k1, k2 = land(prog(t, .1, .35)), land(prog(t, dur * .5, .35))
                arrA.scale = (k1,) * 3; arrB.scale = (max(k2, .001),) * 3
                arrA.rotation_euler = (0, 0, T * 4); arrB.rotation_euler = (0, 0, -T * 4)
                lb("BLADES", (.55, 0, mono.location.z + .85), 120, -150, k1, "y"); lb("BODY", (.4, -.2, mono.location.z + .15), 140, 130, k2, "b")
                c = cam(((0, -6.4, 2.5), (.08, 0, 1.0)), ((.5, -5.7, 2.6), (.08, 0, 1.0)))
        return (*c, (0, 0, mono.location.z + .5), fst, lab)

    H = 1.35; tl = wob(T); loc = (0, .1, H + .04 * math.sin(T * 2.4)); c = None
    if sc == "second":
        d = land(prog(t, .1, .65)); z = lerp(.16, H, ease(prog(t, dur * .55, dur * .45))); loc = (0, .1, z)
        on = 1 if t > dur * .42 else 0
        set_quad(loc, (0, 0, 0), T, 0, 2, (on, on, 0, 0), (0, 1 - d, 0, 0))
        lb("COUNTERCLOCKWISE", pods[0][3], 30, -260, prog(t, dur * .5, .2), "y"); lb("CLOCKWISE", pods[1][3], 0, -190, prog(t, dur * .6, .2), "b")
        c = cam(((-.8, -8.6, 2.5), (0, 0, .45)), ((.2, -8.9, 2.5), (0, 0, .7)))
    elif sc == "tips":
        fall = prog(t, dur * .55, dur * .24); f2 = fall ** 2
        loc = (0, lerp(.1, .4, f2), lerp(H, .42, f2)); tilt = (R(112) * f2, 0, 0)
        b = max(0, t - dur * .79); tilt = (tilt[0] - R(10) * math.sin(b * 22) * math.exp(-b * 7), 0, R(6) * f2)
        set_quad(loc, tilt, T if fall < 1 else 0, 0, 2, (1, 1, 0, 0) if fall < 1 else (0, 0, 0, 0))
        k = max(0, t - dur * .79); cac.rotation_euler = (0, R(9) * math.sin(k * 20) * math.exp(-k * 4) * (k > 0), 0)
        lb("NO TWIST", quad, 0, -230, prog(t, .3, .2) * (1 - prog(t, dur * .5, .15)), "b")
        c = cam(((.2, -8.9, 2.5), (0, 0, .7)), ((.6, -7.6, 2.0), (0, 0, .35)))
    elif sc == "four":
        a, b = land(prog(t, .15, .5)), land(prog(t, .45, .5)); z = lerp(.16, H, ease(prog(t, dur * .6, dur * .4)))
        on = 1 if t > dur * .5 else 0
        set_quad((0, .1, z), (0, 0, 0), T, ease(prog(t, 0, .35)), 4, (on,) * 4, (0, 0, 1 - a, 1 - b))
        c = cam(((-1.6, -6.8, 4.6), (0, 0, .15)), ((-.6, -7.9, 3.4), (0, 0, .6)))
    elif sc == "blind":
        f = prog(t, dur * .5, dur * .3); f2 = f ** 2; b = max(0, t - dur * .8)
        loc = (lerp(0, -.1, f2), lerp(.1, .5, f2), lerp(H, .62, f2)); tilt = (R(4) * f2, R(40) * f2 - R(6) * math.sin(b * 22) * math.exp(-b * 6), 0)
        set_quad(loc, mix(wob(T, 2), tilt, f), T if f < 1 else 0, 1, 4, (1,) * 4 if f < 1 else (0,) * 4)
        cac.rotation_euler = (0, R(16) * (1 - math.exp(-b * 9)) + R(8) * math.sin(b * 20) * math.exp(-b * 4), 0)
        lb("TILT: ??", quad, -170, -230, prog(t, dur * .45, .15), "r")
        c = cam(((-.6, -7.9, 3.0), (.1, 0, .6)), ((.3, -7.2, 2.4), (.12, 0, .4)))
    elif sc == "gyro":
        d = land(prog(t, .2, .5)); gyro.location = (0, 0, lerp(1.4, .16, d)); gyro.rotation_euler = (lerp(1.2, 0, d), 0, lerp(2, 0, d))
        q = prog(t, dur * .38, .3); ang = 17 * math.sin((t - dur * .38) * 4.2) * q
        set_quad((0, 0, 1), (0, R(ang), 0), T, 1, 4, (1,) * 4)
        if q == 0: lb("GYROSCOPE", gyro, 190, -170, prog(t, .55, .2), "y")
        else: lb(f"TILT {ang:+.1f}°", gyro, 0, -300, q, "b")
        c = cam(((-.7, -3.2, 3.3), (0, 0, .92)), ((.4, -4.4, 2.6), (0, 0, .78))); fst = .35
    elif sc == "control":
        d = land(prog(t, .3, .5)); ctrl.location = (0, 0, lerp(1.6, .25, d)); ctrl.rotation_euler = (lerp(-1, 0, d), 0, lerp(-2, 0, d))
        x = t - dur * .5; dip = (ease(prog(x, 0, .45)) - ease(prog(x, dur * .3, .5)))
        # left side drops (+x is right): tilt about y, negative lowers the left
        set_quad((0, .1, H), (0, -R(20) * dip + tl[1] * .5, 0), T, 1, 4, (1,) * 4)
        lb("FLIGHT CONTROLLER", ctrl, 60, -230, prog(t, .7, .2) * (1 - prog(t, dur * .48, .15)), "y")
        boost = prog(t, dur * .72, .15)
        lb("FASTER", pods[1][3], 40, 210, boost, "y"); lb("FASTER", pods[2][3], 60, -210, boost, "y")
        c = cam(((-.6, -4.6, 3.5), (0, 0, 1.1)), ((0, -7.6, 2.7), (0, 0, .75)), ease(prog(t, dur * .28, dur * .3)))
    elif sc == "forward":
        k = prog(t, dur * .55, dur * .2); lean = ease(k); go = ease(prog(t, dur * .7, dur * .5))
        # seen from the side: nose (-y) swings to face right
        yaw = R(68) * ease(prog(t, dur * .28, .7)); m = lerp(0, .75, go)
        quad.rotation_mode = "ZYX"
        set_quad((lerp(-.25, .5, go) * ease(prog(t, dur * .28, .7)), .1, H), (R(20) * lean + tl[0] * (1 - lean), 0, yaw), T, 1, 4, (1,) * 4)
        quad.rotation_mode = "XYZ"
        lb("FASTER", pods[2][3], -30, -200, lean, "y"); lb("FASTER", pods[3][3], -90, 230, lean, "y")
        c = cam(((0, -7.6, 2.7), (0, 0, .75)), ((-.3, -8.6, 2.2), (.05, 0, .72)))
    elif sc == "build":
        a, b = land(prog(t, .15, .45)), land(prog(t, dur * .5, .45))
        batt.location = (0, lerp(-1.6, 0, a), lerp(-.5, -.09, a)); shell.location = (0, 0, lerp(2.2, .2, b)); show(shell, t > dur * .42)
        set_quad((0, .1, 1.1), (0, 0, R(-14) * (1 - p)), T, 1, 4, (0,) * 4)
        lb("BATTERY", batt, 200, 190, prog(t, .5, .15) * (1 - prog(t, dur * .55, .15)), "b")
        c = cam(((-1.2, -6.2, 2.5), (0, 0, .72)), ((.2, -5.6, 1.9), (0, 0, .75)))
    else:
        # flies in with a party hat for the cactus, lowers it, and lets go
        q = ease(prog(t, 0, dur * .45)); x = lerp(-.55, CX - .35, q); hz = lerp(1.35, 1.04, ease(prog(t, dur * .3, dur * .2)))
        up = ease(prog(t, dur * .56, dur * .4)); loc = (lerp(x, 0, up), lerp(0, CY, q), lerp(hz + .95, 2.25, up) + .03 * math.sin(T * 3))
        set_quad(loc, (0, R(9) * math.sin(math.pi * q) * (1 - up), 0), T, 1, 4, (1,) * 4)
        cac.location = (CX - .35, CY, 0); drop = t > dur * .54
        hat.location = (cac.location.x, CY, 1.04) if drop else (loc[0], loc[1], hz + .03); show(hat, True); show(string, not drop)
        string.location = (loc[0], loc[1], (loc[2] + hz + .4) / 2); string.scale = (1, 1, loc[2] - hz - .4)
        bl = 1 if (T % 1.7) > .12 else .12
        for e in eyes: e.scale = (1, .5, 1.25 * bl)
        cac.scale = (1, 1, 1 + .05 * math.sin((t - dur * .54) * 18) * math.exp(-(t - dur * .54) * 5) * drop)
        c = cam(((-.2, -8.2, 2.3), (.2, 0, .95)), ((.15, -8.8, 2.0), (.25, 0, 1.0)))
    return (*c, tuple(quad.location), fst, lab)

run(pose)
