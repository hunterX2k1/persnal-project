"""One narrator for a whole series:  python narrate.py <video>...   then  python voice.py <video>  to time the words.
Every line copies the same recording (videos/warship-map/narrator.wav). A take whose pitch or melody strays from it is recorded again, and all lines get the same loudness."""
import difflib, hashlib, json, re, sys
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
ROOT = Path(__file__).parent; SET = json.loads((ROOT / "videos" / sys.argv[1] / "script.json").read_text())  # "narrator": another saved voice, "pace": letters a second, "gap": silence between parts
NAME = SET.get("narrator", "narrator"); REF = ROOT / f"videos/warship-map/{NAME}.wav"; PACE = SET.get("pace", 16.8); GAP = SET.get("gap", .26)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
m.model.speech_tokenizer.model.float()  # the part that makes the sound must run in full precision: bfloat16 leaves a buzz under every word
ref, sr = sf.read(REF, dtype="float32")
who = m.create_voice_clone_prompt(ref_audio=(ref, sr), ref_text=REF.with_suffix(".txt").read_text().strip())
def traits(x):
    f = librosa.pyin(x, fmin=60, fmax=300 if NAME == 'narrator' else 420, sr=sr, hop_length=512)[0]; f = f[~np.isnan(f)]
    st = 12 * np.log2(f / np.median(f)); return float(np.median(f)), float(np.percentile(st, 90) - np.percentile(st, 10))
def loud(x):  # level of the spoken parts only
    h = sr // 50; r = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); return float(np.sqrt((r[r > .1 * r.max()] ** 2).mean()))
P, _ = traits(ref); LV = loud(ref)
from faster_whisper import WhisperModel
ears = WhisperModel("small.en", cpu_threads=2, compute_type="int8"); NUM = r"^(\d.*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|sixteen|eighteen|twenty.*|thirty|forty.*|fifty|seventy|eighty|ninety|hundred|thousand|lm|mt|mtu)$"
SAY = {'Sachsen': 'Zaksen', 'Visakhapatnam': 'Vishaakha-putnum', 'Shivalik': 'Shivaalik', 'Kirloskar': 'Kirloaskar'}  # names the voice gets wrong, spelled the way they sound. Captions keep the real spelling
def say(t):
    for a, b in SAY.items(): t = t.replace(a, b)
    return t
def words(t): return [w for w in re.sub(r"[^a-z0-9' ]", " ", t.lower().replace("-", " ")).split() if not re.match(NUM, w)]
def garbled(x, t):  # listen back: 0 is perfect. Words that are missing, wrong or unclear count against the take
    y = librosa.resample(x, orig_sr=sr, target_sr=16000); W = [w for s in ears.transcribe(y, word_timestamps=True)[0] for w in s.words]; heard = " ".join(w.word for w in W)
    if "*" in heard or re.search(r"fuck|shit|dick|cock|cunt", heard, re.I): return 9, heard
    return 12 * (1 - difflib.SequenceMatcher(None, words(t), words(heard)).ratio()) + .5 * sum(w.probability < .3 for w in W[1:]), heard
def breaths(lines):  # lines that belong together are spoken in one go, so the voice doesn't start afresh with each sentence
    out = []
    for i, t in enumerate(lines):
        if out and i < len(lines) - 1 and len(out[-1]) + len(t) < 210: out[-1] += " " + t
        else: out.append(t)
    return out
def phrase(x, t, short=.13):  # pauses belong at full stops. A breath in the middle of a sentence is closed up
    W = [w for g in ears.transcribe(librosa.resample(x, orig_sr=sr, target_sr=16000), word_timestamps=True)[0] for w in g.words]; real = t.split(); plain = lambda w: re.sub(r"[^a-z0-9]", "", w.lower()); ends = []
    for a, b, n in difflib.SequenceMatcher(None, [plain(w) for w in real], [plain(w.word) for w in W], autojunk=False).get_matching_blocks():
        ends += [(W[b + k].end, real[a + k][-1] in ".?!") for k in range(n)]
    h = sr // 100; r = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); q = np.append(r < .03 * r.max(), False); out = []; last = a = 0
    for i, s in enumerate(q):
        if s: continue
        if a > 0 and i - a >= 9:  # a silence from a to i
            stop = min(ends, key=lambda e: abs(e[0] - a / 100))[1]; want = SET["sentence_gap"] if stop else min(short, (i - a) / 100); pad = int(want * sr / 2); A, B = a * h, i * h
            out += [x[last:min(A + pad, (A + B) // 2)], np.zeros(max(0, 2 * pad - (B - A)), np.float32)]; last = max(B - pad, (A + B) // 2); print("   pause", round(a / 100, 1), "s", round((i - a) / 100, 2), "->", round(want, 2), "after a sentence" if stop else "mid-sentence", flush=True)
        a = i + 1
    return np.concatenate(out + [x[last:]])
for v in sys.argv[1:]:
    vdir = ROOT / "videos" / v; lines = breaths([l["text"].replace("*", "") for l in json.loads((vdir / "script.json").read_text())["lines"]]); out = []; keep = ROOT / "build/lines"; keep.mkdir(parents=True, exist_ok=True)
    for i, t in enumerate(lines):
        gap = np.zeros(int(sr * (GAP + .22 * ((i * 7 + len(t)) % 10) / 10)), np.float32); saved = keep / (hashlib.md5(((NAME if NAME != 'narrator' else '') + say(t)).encode()).hexdigest() + ".npy")  # pauses differ; finished takes are kept, so a stop costs nothing
        if saved.exists(): out += [np.load(saved), gap]; continue
        best = None
        for seed in range(31, 36):
            torch.manual_seed(seed); w, _ = m.generate_voice_clone(text=say(t), language="English", voice_clone_prompt=who, max_new_tokens=int(60 + len(t) * 1.6)); x = np.asarray(w[0], dtype=np.float32)
            on = np.flatnonzero(np.abs(x) > .02 * np.abs(x).max()); x = x[max(0, on[0] - sr // 50):on[-1] + sr // 12]; p, mel = traits(x); pace = len(t) / (len(x) / sr); g, heard = garbled(x, say(t))
            bad = g + abs(12 * np.log2(p / P)) / 1.3 + max(0, 6.5 - mel) / 1.5 + max(0, mel - 12) / 3 + max(0, abs(pace - PACE) - (2.2 if PACE > 16 else 1.3)) / 1.5  # flat reading counts against it
            print(f"   {v} {i} seed {seed} score {bad:.2f} garble {g:.1f} pitch {p:.0f} melody {mel:.1f} pace {pace:.1f} | {heard}", flush=True)
            if best is None or bad < best[0]: best = (bad, x)
            if bad < .9 or (seed > 32 and best[0] < 1.6): break
        x = best[1] * (LV / loud(best[1])); f = sr // 100; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); np.save(saved, x); out += [x, gap]; print(v, i, "of", len(lines), "kept", round(best[0], 2), "" if best[0] < 3 else "CHECK BY EAR", flush=True)
    from calm import calm, echo; q = SET.get("stretch", 1); SG = SET.get("sentence_gap")  # "stretch" below 1 = slower speech at the same pitch, "sentence_gap" = silence after each full stop; any other pause is kept very short
    a = np.concatenate([calm(phrase(x, lines[k // 2]) if SG else x, sr, 1 / q) if k % 2 == 0 else x for k, x in enumerate(out)]); sf.write(vdir / "take.flac", a / max(1, np.abs(a).max() / .97), sr); e = echo(a, sr)
    print("echo", *e, "ms", flush=True)
    if q != 1 and e[0] > 10: print(v, "ECHO CHECK BY EAR", flush=True)
    print("done", v, round(len(a) / sr, 1), flush=True)
