"""Build a Short:  .venv/bin/python make.py <video>  ->  output/<video>.mp4
Quick look:     .venv/bin/python make.py <video> --stills  ->  build/<video>/stills.jpg

videos/<video>/script.json  what is said, line by line
cast/<name>.js              recurring characters, listed as "cast" in script.json
videos/<video>/scene.js     what is drawn for each line (custom per video)
videos/<video>/scene3d.py   optional: Blender scene behind it. Slow, but it resumes if stopped.
"""
import hashlib, json, os, shutil, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).parent
SR = 24000


def ping(f, d=0.5, amp=0.16):
    t = np.arange(int(SR * d)) / SR
    return amp * np.exp(-t * 9) * (np.sin(2*np.pi*f*t) + 0.3*np.sin(4*np.pi*f*t))

def whoosh(d=0.35, amp=0.10):
    n = int(SR * d)
    x = np.convolve(np.random.default_rng(1).standard_normal(n), np.ones(12) / 12, "same")
    return amp * x * np.sin(np.pi * np.arange(n) / n) ** 2

def thud(d=0.45, amp=0.4):
    t = np.arange(int(SR * d)) / SR
    return amp * np.exp(-t * 10) * np.sin(2*np.pi*(55*t + 6*(1 - np.exp(-t*20))))

def boom(d=1.6, amp=0.5):
    n = int(SR * d)
    t = np.arange(n) / SR
    x = np.convolve(np.random.default_rng(2).standard_normal(n + 299), np.ones(300) / 300, "valid") * 8
    return amp * np.exp(-t * 2.6) * np.clip(x * 0.6 + np.sin(2*np.pi*(42*t + 5*(1 - np.exp(-t*15)))), -1, 1)

def zap(d=0.45, amp=0.16):
    n = int(SR * d)
    r = np.random.default_rng(3)
    gate = np.repeat(r.random(n // 240 + 1) > 0.45, 240)[:n]
    return amp * r.uniform(-1, 1, n) * gate * np.exp(-np.arange(n) / SR * 7)

def bell(d=2.2, amp=0.13):  # church bell: uneven overtones that die away at different speeds
    t = np.arange(int(d * SR)) / SR
    return amp * sum(a * np.sin(2 * np.pi * 392 * r * t) * np.exp(-t * k) for r, a, k in [(.5, .5, 1.2), (1, .8, 1.8), (1.19, .5, 2.4), (1.5, .35, 3), (2, .5, 4), (2.74, .2, 7)]) * np.minimum(1, t * 400)

def sonar(d=1.8, amp=0.16):
    t = np.arange(int(d * SR)) / SR; x = np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 5) * np.minimum(1, t * 200); k = int(.42 * SR)
    for g in (.45, .2): x[k:] += g * x[:-k]
    return amp * x

SFX = {"sonar": sonar, "bell": bell, "boom": boom, "zap": zap, "ping": lambda: ping(880), "ping2": lambda: ping(1108), "ping3": lambda: ping(1318),
       "tick": lambda: ping(2200, 0.08, 0.10), "whoosh": whoosh, "thud": thud}


def music(n, mood=None):
    """Quiet synthesized chord bed: original, so no copyright claims."""
    out, step = np.zeros(n), int(SR * 4)
    if mood == "trailer":  # low drone, steady pulse that gets busier, swell into the end
        t = np.arange(n) / SR; u = t / t[-1]
        for f, a in ((55, .05), (82.4, .03), (110, .022), (164.8, .012)): out += a * (.45 + .55 * u) * np.sin(2 * np.pi * f * t + .7 * np.sin(2 * np.pi * .13 * t + f))
        for k, a in enumerate(range(0, n, SR // 4)):
            if k % 2 == 0 or a > n * .3: q = ping((110, 110, 130.8, 98)[k // 16 % 4] * (2 if k % 4 == 3 else 1), .22, .03 + .03 * a / n); b = min(n, a + len(q)); out[a:b] += q[:b - a]
            if k % 8 == 0: q = thud(.5, .16); b = min(n, a + len(q)); out[a:b] += q[:b - a]
        return out * np.minimum(1, t / .4) * np.clip((t[-1] - t) / 1.2, 0, 1)
    chords = [(110, 220, 261.6, 329.6), (87.3, 174.6, 220, 261.6),
              (130.8, 196, 261.6, 329.6), (98, 196, 246.9, 293.7)]
    if mood == "dark":
        chords = [(55, 110, 164.8, 261.6), (43.7, 87.3, 174.6, 207.7), (73.4, 110, 146.8, 174.6), (82.4, 123.5, 164.8, 207.7)]
        for a in range(0, n, SR // 2):  # heartbeat pulse
            p = thud(0.3, 0.09)
            out[a:a+len(p)] += p[:max(0, n - a)]
    for i, s in enumerate(range(0, n, step)):
        L = min(step + SR, n - s)
        t = np.arange(L) / SR
        env = np.minimum(1, t / 0.8) * np.clip((5 - t) / 1, 0, 1)
        for f in chords[i % 4]:
            out[s:s+L] += 0.012 * env * np.sin(2*np.pi*f*t + 0.8*np.sin(2*np.pi*0.2*t))
        for k in range(8):  # soft pluck pulse
            p = ping(chords[i % 4][1 + k % 3] * 2, 0.4, 0.014)
            a = s + int(k * SR / 2)
            b = min(n, a + len(p))
            if a < n:
                out[a:b] += p[:b-a]
    return out


def tighten(voice, longest=0.2, floor=0.012):
    """Shorten every long silence, which is what makes an AI voice sound robotic.
    Returns the new audio and a time map (new seconds, old seconds) so the picture can follow."""
    w = SR // 100
    n = len(voice) // w
    quiet = np.append(np.sqrt((voice[:n*w].reshape(n, w) ** 2).mean(1)) < floor, False)
    keep, new_t, old_t, pos, start, i = [], [0.0], [0.0], 0, 0, 0
    half, fade = int(longest * SR / 2), int(.005 * SR)
    while i < n:
        j = i
        while quiet[j]:
            j += 1
        a, b = i * w, j * w
        if b - a > 2 * half and a > 0:
            left, right = voice[start:a+half].copy(), voice[b-half:b].copy()
            left[-fade:] *= np.linspace(1, 0, fade)
            right[:fade] *= np.linspace(0, 1, fade)
            pos += a - start
            new_t.append(pos / SR), old_t.append(a / SR)
            pos += 2 * half
            new_t.append(pos / SR), old_t.append(b / SR)
            keep += [left, right]
            start = b
        i = max(j, i + 1)
    keep.append(voice[start:])
    pos += len(voice) - start
    return np.concatenate(keep), new_t + [pos / SR], old_t + [len(voice) / SR]


def render3d(vdir, build, timeline, stills, needed):
    """Blender frames, split over the CPU cores. Kept between runs until the scene or timing changes."""
    n = max(1, os.cpu_count() // 2)  # two threads each was fastest
    out, extra = build / ("stills3d" if stills else "frames3d"), ["--frames", ",".join(map(str, needed))]
    if stills:
        extra = ["--frames", ",".join(str(int((l["start"] + f * l["dur"]) * timeline["fps"])) for l in timeline["lines"] for f in (.3, .88))]
    src = (vdir / "scene3d.py").read_bytes() + b"".join((ROOT / "engine" / f).read_bytes() for f in ("blender_kit.py", "puppet.py")) + (build / "timeline.json").read_bytes()
    stamp, h = out / "stamp", hashlib.sha1(src).hexdigest()
    if not stamp.exists() or stamp.read_text() != h:
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir()
        stamp.write_text(h)
    ps = []
    for i in range(n):
        log = open(build / f"blender{i}.log", "w")
        ps.append(subprocess.Popen([sys.executable, vdir / "scene3d.py", build, "--worker", str(i), str(n), "--out", out, *extra],
                                   stdout=log, stderr=log))
    if any([p.wait() for p in ps]):
        sys.exit(f"Blender failed: see {build}/blender*.log")


def main(name, stills=False, voice_only=False):
    vdir, build = ROOT / "videos" / name, ROOT / "build" / name
    build.mkdir(parents=True, exist_ok=True)
    (ROOT / "output").mkdir(exist_ok=True)
    script = json.loads((vdir / "script.json").read_text())
    if name.startswith("warship") and not stills and not voice_only:  # real machines: nothing is rendered until the checklist passes
        import accuracy
        _, bad = accuracy.check(name)
        if bad:
            sys.exit("Accuracy checklist failed:\n  " + "\n  ".join(bad))
    fps = script.get("fps", 30)
    tts = None

    def speak(text):  # cached, so only changed lines are spoken again
        nonlocal tts
        opts = (script["voice"], script.get("speed", 1.0), script.get("lang", "en-us"))
        f = build / f"voice-{hashlib.sha1(repr((text, opts)).encode()).hexdigest()[:16]}.npy"
        if not f.exists():
            tts = tts or Kokoro(str(ROOT / "models/kokoro-v1.0.onnx"), str(ROOT / "models/voices-v1.0.bin"))
            audio, sr = tts.create(text, voice=opts[0], speed=opts[1], lang=opts[2])
            assert sr == SR
            np.save(f, audio)
        return np.load(f)

    chunks, lines, cues, pos = [], [], [], 0
    human = vdir / "voice.wav"  # recorded by voice.py, with real word timings
    if human.exists():
        take, sr = sf.read(human, dtype="float32")
        assert sr == SR
        timing = json.loads((vdir / "words.json").read_text())
        starts = [0.0] + [max(0, min(s for k, s, _ in timing if k == i) - 0.06) for i in range(1, len(script["lines"]))] + [len(take) / SR]
        for i, ln in enumerate(script["lines"]):
            words = [{"w": w.replace("*", ""), "s": s - starts[i], "e": e - starts[i], "key": "*" in w}
                     for w, (_, s, e) in zip(ln["text"].split(), [t for t in timing if t[0] == i])]
            lines.append({"scene": ln["scene"], "start": starts[i], "dur": starts[i+1] - starts[i], "words": words})
            for at, kind in ln.get("sfx", []):  # a cue can name the word it lands on
                if isinstance(at, str):
                    at = next(w["s"] for w in words if w["w"].strip(".,?!").lower() == at)
                cues.append((starts[i] + at, kind))
        chunks = [take]
    for ln in script["lines"] if not human.exists() else []:
        audio = speak(ln.get("say", ln["text"]))
        speech = len(audio) / SR
        # The engine gives no word timings, so spread words by length within each line.
        words = ln["text"].split()
        w = np.array([len(x) + 2 + (5 if x[-1] in ".!?" else 3 if x[-1] == "," else 0) for x in words], float)
        ends = np.cumsum(w) / w.sum() * speech
        gap = int(SR * ln.get("pause", 0.12))
        dur = speech + gap / SR
        lines.append({"scene": ln["scene"], "start": pos / SR, "dur": dur,
                      "words": [{"w": a, "s": float(e - d), "e": float(e)}
                                for a, e, d in zip(words, ends, w / w.sum() * speech)]})
        cues += [(pos / SR + at, kind) for at, kind in ln.get("sfx", [])]
        chunks += [audio, np.zeros(gap)]
        pos += len(audio) + gap

    voice = np.concatenate(chunks)
    total = len(voice) / SR  # the timeline stays in untightened time; the maps convert
    voice, new_t, old_t = tighten(voice, script.get("max_pause", 0.2))
    if script.get("tail"):  # hold the last picture after the final word
        x = script["tail"]; voice = np.append(voice, np.zeros(int(x * SR))); lines[-1]["dur"] += x; total += x
        new_t, old_t = list(new_t) + [new_t[-1] + x], list(old_t) + [old_t[-1] + x]
    mix = voice / np.abs(voice).max() * 0.8 + music(len(voice), script.get("mood")) * script.get("music", 1)
    for at, kind in cues:
        s, a = SFX[kind](), int(np.interp(at, old_t, new_t) * SR)
        b = min(len(mix), a + len(s))
        if b > a:
            mix[a:b] += s[:b-a] * script.get("fx", 1)
    sf.write(build / "audio.wav", mix / max(1, np.abs(mix).max()), SR)  # never clipped: clipping crackles
    times = np.interp(np.arange(int(len(mix) / SR * fps)) / fps, new_t, old_t)
    timeline = {"fps": fps, "total": total, "lines": lines}
    (build / "timeline.json").write_text(json.dumps(timeline))
    is3d = (vdir / "scene3d.py").exists()
    if is3d:  # Blender draws whole frames only
        times = np.minimum(np.round(times * fps), int(total * fps) - 1) / fps
    lv = np.array([np.sqrt((c ** 2).mean()) for c in np.array_split(np.concatenate(chunks), int(total * 50))])
    (build / "mouth.json").write_text(json.dumps(np.round(np.clip(lv / np.percentile(lv, 92), 0, 1), 2).tolist()))  # loudness, for lip sync
    (build / "times.json").write_text(json.dumps(times.tolist()))
    print(f"voice done: {len(mix) / SR:.1f}s (long pauses cut from {total:.1f}s)", flush=True)
    if voice_only:
        return
    if is3d:
        render3d(vdir, build, timeline, stills, sorted({round(t * fps) for t in times}))

    subprocess.run(["node", ROOT / "engine/render.js", vdir, build] + ["stills"] * stills, check=True)
    if stills:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-pattern_type", "glob", "-i", build / "frames/*.jpg",
                        "-vf", f"scale=380:-1,tile=5x{-(-len(lines) * 2 // 5)}", "-frames:v", "1", build / "stills.jpg"], check=True)
        return print("wrote", build / "stills.jpg")
    heard = subprocess.run(["ffmpeg", "-hide_banner", "-i", build / "audio.wav", "-af", "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    q = json.loads(heard[heard.rindex("{"):]); gain = min(-15.5 - float(q["input_i"]), 2.5 - float(q["input_tp"]))  # one fixed gain for the whole video. loudnorm by itself rides the volume up and down, which makes the voice tremble
    out = ROOT / "output" / f"{name}.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps),
                    "-i", build / "frames/%05d.jpg", "-i", build / "audio.wav",
                    "-af", f"volume={gain:.2f}dB,aresample=96000,alimiter=limit=0.84:attack=3:release=80:level=0", "-ar", "48000",
                    "-c:v", "libx264", "-crf", "20", "-preset", "fast", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
                    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
    print("wrote", out)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1:
        sys.exit(__doc__)
    main(args[0], "--stills" in sys.argv, "--voice" in sys.argv)
