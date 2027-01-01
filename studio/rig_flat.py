"""Prepare flat-colour hosts for engine/friends.js: python studio/rig_flat.py rig.json
Each host: src (painting), big (upscaled), mask (cutout.py), eyes, mouth [x, y, half width, angle], head, neck; coordinates are pixels of src.
The painted mouth is removed, because friends.js draws a moving one."""
import json, sys
from pathlib import Path
import cv2, numpy as np
R = json.loads(Path(sys.argv[1]).read_text()); out = Path(R["out"]); out.mkdir(parents=True, exist_ok=True); H = R["crop"]; meta = {}
hexc = lambda c: "#%02x%02x%02x" % tuple(int(v) for v in c[::-1])
for name, o in R["hosts"].items():
    src = cv2.imread(o["src"]); w = src.shape[1]; big = cv2.imread(o["big"]); k = big.shape[1] / w; big = big[:round(H * k)]; sm0 = src
    m = cv2.resize(cv2.imread(o["mask"], 0)[:H], big.shape[1::-1], interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    al = np.clip((cv2.GaussianBlur(m, (0, 0), k * .5) - .5) * 3 + .35, 0, 1)
    yk = np.arange(big.shape[0])[:, None] / k; bgc = np.median(sm0[4:90, 4:60].reshape(-1, 3), 0); diff = np.linalg.norm(cv2.GaussianBlur(big, (0, 0), 1).astype(np.float32) - bgc, axis=2)  # old background showing between curls
    inner = cv2.erode((m > .5).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=round(24 * k)); al *= 1 - (1 - np.clip((diff - 20) / 22, 0, 1)) * (inner == 0) * (yk < o.get("key_to", o["hair_to"]))
    solid = (cv2.erode(al, np.ones((3, 3))) > .97).astype(np.float32)
    near = cv2.GaussianBlur(big * solid[..., None], (0, 0), 4) / (cv2.GaussianBlur(solid, (0, 0), 4)[..., None] + 1e-4)
    big = np.where(solid[..., None] > 0, big, np.clip(near, 0, 255)).astype(np.uint8)
    x, y, hw, an = o["mouth"]; sm = cv2.resize(big, (w, H), interpolation=cv2.INTER_AREA)
    hole = np.zeros(big.shape[:2], np.uint8); cv2.ellipse(hole, (round(x * k), round((y + 2) * k)), (round((hw + 7) * k), round(11 * k)), np.degrees(an), 0, 360, 255, -1)
    skin = np.median(sm[y + 12:y + 20, x - 10:x + 10].reshape(-1, 3), 0)
    fill = cv2.inpaint(cv2.resize(big, None, fx=.5, fy=.5), cv2.resize(hole, None, fx=.5, fy=.5, interpolation=cv2.INTER_NEAREST), 5, cv2.INPAINT_TELEA)
    soft = cv2.GaussianBlur(hole.astype(np.float32) / 255, (0, 0), 2)[..., None]; big = (big * (1 - soft) + cv2.GaussianBlur(cv2.resize(fill, big.shape[1::-1]), (0, 0), 6) * soft).astype(np.uint8)
    cv2.imwrite(str(out / f"{name}.webp"), np.dstack([big, (al * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 97])
    yy, xx = np.mgrid[0:H, 0:w].astype(np.float32); cx, cy, ax, ay = o["head"]; d = np.sqrt(((xx - cx) / ax) ** 2 + ((yy - cy) / ay) ** 2); c = o["chin"]; v = np.clip((c + 62 - yy) / 52, 0, 1); head = v * v * (3 - 2 * v)   # everything above the chin moves together; only the neck bends
    fx, fy, fr = o["face"]; f = np.hypot((xx - fx) / fr, (yy - fy) / (fr * 1.25)); hair = np.clip((f - 1) * 1.6, 0, 1) * (yy < o["hair_to"]) * head   # only the outer hair swings
    cv2.imwrite(str(out / f"{name}_map.png"), (np.dstack([head, np.zeros_like(head), cv2.GaussianBlur(hair, (0, 0), 8) * .22]) * 255).astype(np.uint8))
    sl = np.median(sm[o["cloth"][1] - 6:o["cloth"][1] + 6, o["cloth"][0] - 6:o["cloth"][0] + 6].reshape(-1, 3), 0)
    meta[name] = dict(w=w, h=H, head=o["head"], neck=o["neck"], eyes=o["eyes"], mouth=[x, y, hw, 12], lean=an, faces=[], flat=1, skin=hexc(skin), sleeve=hexc(sl), bare=o.get("bare", 0))
(out / "rig.json").write_text(json.dumps(meta)); print(json.dumps(meta))
