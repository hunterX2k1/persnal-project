"""Accuracy checklist:  python3 accuracy.py <video>   (or no name = all). make.py runs it first and stops if anything fails.

Machines   every real machine drawn has an exact model name, a real photo, a source and a ticked look-alike list (videos/warship-map/machines.json)
Shape      no machine is a shrunk or shortened copy of another: each is drawn only the way its own entry says
Numbers    every spoken line with a number or comparison has a source, and every number on screen is listed with one
Names      the exact model name appears on screen
Pictures   anything simplified or made up is listed as such
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).parent
NUM = r"\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|sixteen|twenty|thirty|fifty|hundred|thousand|million|billion|half|third|quarter|twice|percent)\b"
CLAIM = NUM + r"|\b(biggest|smallest|fastest|lighter|heavier|stronger|faster|slower|more|less|most|first|only|never|every|same)\b"
MAKES = r"\b(diesel20|diesel4000|lm2500cut|lm2500|jumbo|gearwheel|prop5|turbine|warship|cutCylinder|plate|plainSub|dart|mt30|genset|gearbox|man28|k6|belaz|hst|cutter|rtflex|type45|shivalik|sachsen|vikrant|emma|wr21|kirloskar|pa6|genset4000|visakh)\(([^()]*)\)"


def check(name):
    v = ROOT / "videos" / name
    script, scene, known = json.loads((v / "script.json").read_text()), (v / "scene.js" if (v / "scene.js").exists() else v / "finish.py").read_text(), json.loads((ROOT / "videos/warship-map/machines.json").read_text())
    bad, ok = [], []
    used, mine, loose = {f"{a}({b.strip()})" for a, b in re.findall(MAKES, scene)}, {}, script.get("simplified", {})
    for m in script.get("machines", []):
        e = known.get(m)
        if not e: bad.append(f"machine '{m}' has no entry in machines.json"); continue
        for k in ("name", "photo", "source", "specs", "looks", "draw", "checked"):
            if not e.get(k): bad.append(f"{m}: '{k}' is missing")
        if len(e.get("looks", [])) < 6: bad.append(f"{m}: needs at least 6 look-alike points ticked against the photo")
        mine[e["draw"]] = e["name"]; ok.append(f"{e['name']}: {len(e['looks'])} look-alike points ticked, photo and source on file")
    if not script.get("machines") and not script.get("fiction"): bad.append("no machines listed")
    for u in sorted(used):
        if u not in mine and u not in loose: bad.append(f"scene draws {u}, which is not an approved machine for this video")
    for d, n in mine.items():
        if d not in used: bad.append(f"{n} is listed but never drawn with {d}")
    facts = script.get("facts", []); by = {f["line"] for f in facts}; shown = {s for f in facts for s in f.get("shown", [])}
    for f in facts:
        if not f.get("source") or not all(x.startswith("http") for x in f["source"]): bad.append(f"fact for line {f['line'] + 1} has no source")
    for i, l in enumerate(script["lines"]):
        if re.search(CLAIM, l["text"], re.I) and i not in by: bad.append(f"line {i + 1} makes a claim with no source: \"{l['text'][:70]}\"")
    if not (v / "scene.js").exists(): scene = "\n".join(l for l in scene.split("\n") if "subprocess.Popen" not in l)  # the video encoder's settings are not on screen
    texts = {a for a in re.findall(r"'([^'\n]*)'", re.sub(MAKES, "", re.sub(r"//.*", "", scene))) if not re.match(r"#|rgba?\(", a)}  # every piece of text in the scene
    names = " ".join(mine.values()).upper()
    if not (v / "scene.js").exists(): texts = {t for t in texts if t == t.upper() and re.search(r"[A-Z]{2}|^\d[\d,.]*$", t) and "%" not in t}  # finish.py: only the words in capitals are drawn
    for t in sorted(texts):
        if t.upper() in names or re.match(r"M-?\d+ -?\d+ L", t): continue  # an exact model name, or a drawn outline
        if re.search(r"\d", t) and t not in shown: bad.append(f"number on screen with no source: '{t}'")
    bodies = re.split(r"\n  (\w+)\(t, dur, L\)", scene)  # every picture cue must be a word that is really spoken in its line
    for l in script["lines"]:
        said_ = {re.sub(r"[^a-z0-9]", "", w.lower()) for w in l["text"].split()}
        for c in re.findall(r"""cue\(L, ['"]([^'"]+)['"]""", dict(zip(bodies[1::2], bodies[2::2])).get(l["scene"], "")):
            if re.sub(r"[^a-z0-9]", "", c.lower()) not in said_: bad.append(f"scene '{l['scene']}' waits for the word '{c}', which is not spoken")
    flat = scene + " ".join(shown)
    for n in mine.values():
        label = next((e.get("label") for e in known.values() if isinstance(e, dict) and e.get("name") == n), None)
        core = label or n.split(" (")[0].replace("-class", "").upper().split(" ", 1)[-1] if not n.startswith("Miecznik") else "MIECZNIK"
        if core not in flat.upper(): bad.append(f"exact name '{n}' is never shown on screen")
    ok += [f"{len(facts)} sourced facts, {len(shown)} on-screen numbers and names covered"] + [f"simplified on purpose: {k} ({w})" for k, w in loose.items()]
    return ok, bad


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(p.name for p in (ROOT / "videos").glob("warship-*") if (p / "script.json").exists())
    fail = 0
    for n in names:
        ok, bad = check(n); fail += bool(bad)
        print(f"{'FAIL' if bad else 'PASS'}  {n}"); [print("   ok  ", x) for x in ok if len(names) == 1]; [print("   FIX ", x) for x in (bad if len(names) == 1 else bad[:3])]
        if len(names) > 1 and len(bad) > 3: print(f"   ... and {len(bad) - 3} more")
    sys.exit(bool(fail))
