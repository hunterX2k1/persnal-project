"""Prepare a painted pose for engine/puppet.js: python studio/rig.py rig.json
rig.json: {"out": folder, "poses": {name: {"src", "mask", "half", "open", "blink", "head":[cx,cy,rx,ry], "neck":[x,y], "eyes":[[cx,cy,rx,ry]..], "mouth":[..], "root":[x,y], "reach":px}}}
Writes <name>.webp (cut out), <name>_half/_open/_blink.webp, <name>_map.png (R hair, G cloth, B head) and rig.json."""
import sys, json
from pathlib import Path
import cv2, numpy as np
R = json.loads(Path(sys.argv[1]).read_text()); out = Path(R["out"]); out.mkdir(parents=True, exist_ok=True); meta = {}
for name, o in R["poses"].items():
    im = cv2.imread(o["src"]); h, w = im.shape[:2]; m = cv2.imread(o["mask"], 0).astype(np.float32) / 255
    al = np.clip((cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3))), (0, 0), 1) - .35) / .5, 0, 1)
    solid = (al > .97).astype(np.uint8)          # spread inside colours outwards so edges carry no old background
    acc, wt = im.astype(np.float32) * solid[..., None], solid.astype(np.float32); near = cv2.GaussianBlur(acc, (0, 0), 3) / (cv2.GaussianBlur(wt, (0, 0), 3)[..., None] + 1e-4)
    clean = lambda q: np.where(solid[..., None] > 0, q, np.clip(near, 0, 255)).astype(np.uint8)
    for k in ("src", "half", "open", "blink"):
        if o.get(k): cv2.imwrite(str(out / f"{name}{'' if k == 'src' else '_' + k}.webp"), np.dstack([clean(cv2.imread(o[k])), (al * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 96])
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32); rx, ry = o["root"]
    pale = ((hsv[..., 1] < 95) & (hsv[..., 2] > 90)).astype(np.float32) * m
    keep = np.zeros_like(m)
    for cx, cy, ex, ey in [*o.get("eyes", []), *([o["mouth"]] if "mouth" in o else [])]: keep = np.maximum(keep, np.exp(-(((xx - cx) / (ex * 1.5)) ** 2 + ((yy - cy) / (ey * 1.9)) ** 2)))
    hair = cv2.GaussianBlur(pale, (0, 0), 14) * np.clip(np.hypot(xx - rx, yy - ry) / o.get("reach", 420), 0, 1) ** 1.5 * (1 - np.clip(keep * 1.3, 0, 1))
    if o.get("nohair"): hair *= 0
    head = np.zeros_like(m)
    if "head" in o:
        cx, cy, ax, ay = o["head"]; d = ((xx - cx) / ax) ** 2 + ((yy - cy) / ay) ** 2; head = 1 / (1 + np.exp((np.sqrt(d) - 1) * 9))
        hair *= ((yy < o.get("hairmax", h)))
    cloth = cv2.GaussianBlur(m * (1 - pale), (0, 0), 24) * (1 - head)
    if "cloth" in o: x0, y0, len_ = o["cloth"]; cloth *= np.clip((np.hypot(xx - x0, yy - y0) - o.get("stiff", 0)) / len_, 0, 1) ** 1.3
    for x, y, r in o.get("still", []): f = 1 - np.exp(-(((xx - x) ** 2 + (yy - y) ** 2) / r ** 2) ** 2); cloth *= f; hair *= f
    cv2.imwrite(str(out / f"{name}_map.png"), np.dstack([head, cv2.GaussianBlur(cloth, (0, 0), 10), cv2.GaussianBlur(hair, (0, 0), 6)]).clip(0, 1).__mul__(255).astype(np.uint8))
    meta[name] = {"w": w, "h": h, **{k: o[k] for k in ("head", "neck", "eyes", "mouth") if k in o}, "faces": [k for k in ("half", "open", "blink") if o.get(k)]}
(out / "rig.json").write_text(json.dumps(meta)); print(meta)
