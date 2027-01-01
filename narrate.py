"""One narrator for a whole series:  python narrate.py <video>...   then  python voice.py <video>  to time the words.
Every line copies the same recording (videos/warship-map/narrator.wav). A take whose pitch or melody strays from it is recorded again, and all lines get the same loudness."""
import hashlib, json, sys
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
ROOT = Path(__file__).parent; REF = ROOT / "videos/warship-map/narrator.wav"
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
ref, sr = sf.read(REF, dtype="float32")
who = m.create_voice_clone_prompt(ref_audio=(ref, sr), ref_text=REF.with_suffix(".txt").read_text().strip())
def traits(x):
    f = librosa.pyin(x, fmin=60, fmax=300, sr=sr, hop_length=512)[0]; f = f[~np.isnan(f)]
    st = 12 * np.log2(f / np.median(f)); return float(np.median(f)), float(np.percentile(st, 90) - np.percentile(st, 10))
def loud(x):  # level of the spoken parts only
    h = sr // 50; r = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); return float(np.sqrt((r[r > .1 * r.max()] ** 2).mean()))
P, _ = traits(ref); LV = loud(ref)
for v in sys.argv[1:]:
    vdir = ROOT / "videos" / v; lines = [l["text"].replace("*", "") for l in json.loads((vdir / "script.json").read_text())["lines"]]; out = []
    for i, t in enumerate(lines):
        keep = ROOT / "build/lines"; keep.mkdir(parents=True, exist_ok=True); saved = keep / (hashlib.md5(t.encode()).hexdigest() + ".npy")  # finished lines are kept, so a stop costs nothing
        if saved.exists(): out += [np.load(saved), np.zeros(int(sr * .3), np.float32)]; continue
        best = None
        for seed in range(31, 36):
            torch.manual_seed(seed); w, _ = m.generate_voice_clone(text=t, language="English", voice_clone_prompt=who, max_new_tokens=int(60 + len(t) * 1.6)); x = np.asarray(w[0], dtype=np.float32)
            on = np.flatnonzero(np.abs(x) > .02 * np.abs(x).max()); x = x[max(0, on[0] - sr // 50):on[-1] + sr // 12]; p, mel = traits(x); pace = len(t) / (len(x) / sr)
            bad = abs(12 * np.log2(p / P)) / 1.3 + max(0, 5 - mel) / 2 + max(0, mel - 11) / 3 + max(0, abs(pace - 18.5) - 2.5) / 2
            if best is None or bad < best[0]: best = (bad, x, p, mel, pace, seed)
            if bad < 1: break
        x = best[1] * (LV / loud(best[1])); f = sr // 100; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); np.save(saved, x); out += [x, np.zeros(int(sr * .3), np.float32)]
        print(v, i, "seed", best[5], "pitch", round(best[2]), "melody", round(best[3], 1), "pace", round(best[4], 1), flush=True)
    a = np.concatenate(out); sf.write(vdir / "take.flac", a / max(1, np.abs(a).max() / .97), sr); print("done", v, round(len(a) / sr, 1), flush=True)
