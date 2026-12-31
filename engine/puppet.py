"""Brings a painted character to life ("2.5D"): wind in hair and cloth, breathing, blinking, lip sync, parallax.
A video's scene3d.py calls run(SHOTS). Same command line as blender_kit.run, so make.py treats both alike.

A shot: art      picture folder prefix: <art>.png plus _half, _open, _blink (same picture, face repainted) and _mask (figure)
        eyes     [(cx, cy, rx, ry), ...]   mouth (cx, cy, rx, ry)   root (x, y): where the hair grows from
        cam      ((x, y, zoom), (x, y, zoom)): start and end; x, y = picture point at the frame centre
"""
import json, math, sys
from pathlib import Path
import cv2, numpy as np
RW, RH = 1080, 1920

def load(p, like=None):
    im = cv2.imread(str(p), cv2.IMREAD_COLOR)
    assert im is not None, p
    return im.astype(np.float32)

class Puppet:
    def __init__(s, base, shot):
        s.o = shot; a = str(base / shot["art"]); s.img = load(a + ".png"); s.h, s.w = s.img.shape[:2]
        s.face = {k: load(f"{a}_{k}.png") if Path(f"{a}_{k}.png").exists() else None for k in ("half", "open", "blink")}
        m = cv2.imread(a + "_mask.png", cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
        s.mask = cv2.GaussianBlur(m, (0, 0), 1.2)
        hole = cv2.dilate((m > .1).astype(np.uint8), np.ones((25, 25)))
        small = cv2.inpaint(cv2.resize(s.img, None, fx=.25, fy=.25).astype(np.uint8), cv2.resize(hole, None, fx=.25, fy=.25, interpolation=cv2.INTER_NEAREST), 9, cv2.INPAINT_TELEA)
        fill = cv2.GaussianBlur(cv2.resize(small, (s.w, s.h), interpolation=cv2.INTER_CUBIC).astype(np.float32), (0, 0), 9)
        hs = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 6)[..., None]
        s.bg = s.img * (1 - hs) + fill * hs
        yy, xx = np.mgrid[0:s.h, 0:s.w].astype(np.float32); s.xx, s.yy = xx, yy
        hsv = cv2.cvtColor(s.img.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
        rx, ry = shot["root"]; reach = shot.get("reach", 420)
        pale = ((hsv[..., 1] < 95) & (hsv[..., 2] > 90)).astype(np.float32) * m
        keep = np.zeros_like(m)   # the face itself must not wobble
        for cx, cy, ex, ey in [*shot["eyes"], shot["mouth"]]: keep = np.maximum(keep, np.exp(-(((xx-cx)/(ex*1.5))**2 + ((yy-cy)/(ey*1.9))**2)))
        far = np.clip(np.hypot(xx - rx, (yy - ry)) / reach, 0, 1.2) ** 1.6
        s.hair = cv2.GaussianBlur(pale, (0, 0), 9) * far * (1 - np.clip(keep * 1.3, 0, 1))
        s.cloth = cv2.GaussianBlur(m * (1 - pale), (0, 0), 22) * np.clip(np.abs(xx - rx) / (s.w * .5), 0, 1) ** 1.5
        s.soft = lambda c: np.clip(1.6 * np.exp(-(((xx-c[0])/(c[2]*1.3))**2 + ((yy-c[1])/(c[3]*1.3))**2) ** 2) , 0, 1)[..., None]
        s.meye = np.clip(sum(s.soft(e) for e in shot["eyes"]), 0, 1); s.mmouth = s.soft(shot["mouth"])

    def frame(s, t, p, mouth, blink):
        o = s.o; im = s.img
        k = "open" if mouth > .55 else "half" if mouth > .2 else None
        if k and s.face[k] is not None: im = im * (1 - s.mmouth) + s.face[k] * s.mmouth
        if blink and s.face["blink"] is not None: im = im * (1 - s.meye) + s.face["blink"] * s.meye
        xx, yy, W = s.xx, s.yy, o.get("wind", 1)
        gust = .75 + .45 * math.sin(t * 1.3) + .2 * math.sin(t * 3.1)
        dx = s.hair * W * gust * (9 * np.sin(yy * .013 - t * 3.4 + xx * .004) + 5 * np.sin(yy * .031 - t * 5.3)) + s.cloth * W * 7 * np.sin(yy * .008 - t * 2.1 + xx * .006)
        dy = s.hair * W * gust * 4 * np.sin(xx * .02 - t * 2.9) + s.cloth * W * 4 * np.sin(xx * .012 - t * 2.4) + (np.clip((yy - o["root"][1]) / s.h, 0, 1)) * 5 * math.sin(t * 1.7)
        sway = 2.2 * math.sin(t * .9) * np.clip(1 - (yy - o["root"][1]) / (s.h * .6), 0, 1)  # head drifts a little
        a, b = o["cam"]; e = p * p * (3 - 2 * p); cx, cy, z = (u + (v - u) * e for u, v in zip(a, b))
        sc = z * RH / s.h                                   # screen pixels per picture pixel
        u0, v0 = np.meshgrid(np.arange(RW, dtype=np.float32), np.arange(RH, dtype=np.float32))
        U, V = (u0 - RW / 2) / sc + cx, (v0 - RH / 2) / sc + cy
        g = lambda q: cv2.remap(q.astype(np.float32), U, V, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        mx, my = U - g(dx + sway), V - g(dy)
        fg = cv2.remap(im, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        al = cv2.remap(s.mask, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[..., None]
        zb = 1 + (z - 1) * .35; sb = zb * RH / s.h; bx, by = s.w / 2 + (cx - s.w / 2) * .45, s.h / 2 + (cy - s.h / 2) * .45
        BU = (u0 - RW / 2) / sb + bx + 9 * np.sin(v0 * .004 + t * .8); BV = (v0 - RH / 2) / sb + by + 7 * np.sin(u0 * .006 - t * .7)
        bg = cv2.remap(s.bg, BU, BV, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        bg *= (1 + .13 * np.sin(u0 * .008 + t * 1.5) * np.sin(u0 * .003 - t * .6))[..., None]
        out = np.clip(bg * (1 - al) + fg * al, 0, 255)
        return np.clip(cv2.addWeighted(out, 1.22, cv2.GaussianBlur(out, (0, 0), 2.2), -.22, 0), 0, 255).astype(np.uint8)

def run(shots, pick, base):
    """pick(scene, t, dur, line) -> (shot name, progress 0..1)"""
    a = sys.argv[1:]; build = Path(a[0]); tl = json.loads((build / "timeline.json").read_text()); mouth = json.loads((build / "mouth.json").read_text())
    i, n = (int(a[a.index("--worker") + 1]), int(a[a.index("--worker") + 2])) if "--worker" in a else (0, 1)
    out = Path(a[a.index("--out") + 1]) if "--out" in a else build / "frames3d"; cv2.setNumThreads(2); made = {}
    for f in [int(x) for x in a[a.index("--frames") + 1].split(",")][i::n]:
        jpg = out / f"{f:05d}.jpg"
        if jpg.exists(): continue
        T = f / tl["fps"]; L = next((l for l in tl["lines"] if T < l["start"] + l["dur"]), tl["lines"][-1]); t = T - L["start"]
        name, p = pick(L["scene"], t, L["dur"], L)
        if name not in made: made[name] = Puppet(base, shots[name])
        q = int(T * 12) / 12 * 50; m = max(mouth[min(int(q), len(mouth) - 1)], .8 * mouth[min(int(q) + 2, len(mouth) - 1)])
        im = made[name].frame(T, min(1, max(0, p)), m, T % 2.9 > 2.76)
        (out / f"{f:05d}.json").write_text("[]"); tmp = out / f"tmp-{f:05d}.jpg"; cv2.imwrite(str(tmp), im, [cv2.IMWRITE_JPEG_QUALITY, 95]); tmp.rename(jpg)
