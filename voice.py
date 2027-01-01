"""Record a human-sounding narration in one take:  .venv-voice/bin/python voice.py <video>
Reads "voice_design" (a description of the speaker), or "voices" {name: description} plus "who" on each line for a conversation, from script.json, writes voice.wav + words.json.
Uses Qwen3-TTS VoiceDesign (Apache-2.0, commercial use allowed). Slow while other heavy jobs are running."""
import difflib, json, re, sys
from pathlib import Path
import numpy as np, soundfile as sf, torch
from faster_whisper import WhisperModel
from qwen_tts import Qwen3TTSModel

ROOT = Path(__file__).parent
vdir = ROOT / "videos" / sys.argv[1]
script = json.loads((vdir / "script.json").read_text())
clean = lambda s: s.replace("*", "")
lines = [clean(l["text"]) for l in script["lines"]]
local = ROOT / "models/qwen3-tts-voicedesign"
torch.manual_seed(script.get("voice_seed", 7))
ref = script.get("voice_ref")  # a saved recording (x.wav, with its words in x.txt): keeps one narrator for a whole series. A description alone gives a new person every time
take = script.get("voice_take")  # a recording that is already chosen: only work out when each word is said
m = None if take else Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base" if ref else str(local) if local.exists() else "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
def record(text, design):
    torch.manual_seed(script.get("voice_seed", 7))
    if ref:
        wav, sr = m.generate_voice_clone(text=text, language=script.get("language", "English"), ref_audio=str(vdir / ref), ref_text=(vdir / ref).with_suffix(".txt").read_text().strip(), max_new_tokens=1700)
        return np.asarray(wav[0], dtype=np.float32), sr
    wav, sr = m.generate_voice_design(text=text, instruct=design, language=script.get("language", "English"), max_new_tokens=1700)
    return np.asarray(wav[0], dtype=np.float32), sr

def trim_pauses(x, sr, most=.3):  # no long silences inside a line; pauses belong between lines ("gap")
    h = sr // 100; n = len(x) // h; loud = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) > .02 * np.abs(x).max(); out, run = [], 0
    for i in range(n):
        run = 0 if loud[i] else run + 1
        if not loud[i] and run > most * 100: continue
        out.append(x[i * h:(i + 1) * h])
    return np.concatenate(out + [x[n * h:]])

if "voices" in script:  # each speaker records all their lines in one take, then the takes are cut together
    asr = WhisperModel("small.en", compute_type="int8"); plain = lambda s: re.sub(r"[^\w]", "", s.lower()); parts = [None] * len(lines)
    for who, design in script["voices"].items():
        mine = [i for i, l in enumerate(script["lines"]) if l["who"] == who]
        text = " ".join(lines[i] for i in mine); wf, tf = vdir / f"take-{who}.wav", vdir / f"take-{who}.txt"  # unchanged takes are reused
        if wf.exists() and tf.exists() and tf.read_text() == design + "\n" + text: take, sr = sf.read(wf, dtype="float32")
        else: take, sr = record(text, design); sf.write(wf, take, sr); tf.write_text(design + "\n" + text)
        heard = [w for s in asr.transcribe(np.interp(np.arange(0, len(take) / sr, 1 / 16000), np.arange(len(take)) / sr, take).astype(np.float32), word_timestamps=True)[0] for w in s.words]
        want = [(i, plain(w)) for i in mine for w in lines[i].split()]; hit = {}
        for a, b, n in difflib.SequenceMatcher(None, [w for _, w in want], [plain(h.word) for h in heard], autojunk=False).get_matching_blocks():
            for k in range(n): hit.setdefault(want[a + k][0], []).append(heard[b + k])
        cuts = [0]
        for a, b in zip(mine, mine[1:]):  # cut at the quietest moment between two lines
            lo, hi = int(hit[a][-1].end * sr - .08 * sr), int(hit[b][0].start * sr + .08 * sr); lo, hi = min(lo, hi - sr // 20), max(hi, lo + sr // 20)
            e = np.convolve(take[lo:hi] ** 2, np.ones(sr // 50), "same"); cuts.append(lo + int(e.argmin()))
        for i, a, b in zip(mine, cuts, cuts[1:] + [len(take)]):
            x = take[a:b].copy(); on = np.flatnonzero(np.abs(x) > .02 * np.abs(take).max()); x = trim_pauses(x[max(0, on[0] - sr // 25):on[-1] + sr // 8], sr)
            f = sr // 100; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); parts[i] = x / np.sqrt((x ** 2).mean()) * .08
        print("recorded", who, f"{len(take) / sr:.1f}s", flush=True)
    audio = np.concatenate([np.concatenate([p, np.zeros(int(l.get("gap", .1) * sr), np.float32)]) for p, l in zip(parts, script["lines"])]).astype(np.float32); audio /= max(1, np.abs(audio).max() / .95)
elif take:
    audio, sr = sf.read(vdir / take, dtype="float32")
else:
    part = script.get("voice_part", 99)  # with voice_ref: lines per section. Long takes speed up; short ones keep the pace of the sample
    texts = [" ".join(lines[i:i + part]) for i in range(0, len(lines), part)] if ref else [" ".join(lines)]
    takes = []
    for x in texts:
        y, sr = record(x, script.get("voice_design")); on = np.flatnonzero(np.abs(y) > .02 * np.abs(y).max()); y = y[max(0, on[0] - sr // 50):on[-1] + sr // 10]
        takes += [y / np.sqrt((y ** 2).mean()) * .08, np.zeros(int(.45 * sr), np.float32)]; print("section", f"{len(y) / sr:.1f}s", flush=True)
    audio = np.concatenate(takes[:-1]) if len(texts) > 1 else takes[0]; audio = (audio / max(1, np.abs(audio).max() / .95)).astype(np.float32)
sf.write(vdir / "voice.wav", audio, sr)
print(f"recorded {len(audio) / sr:.1f}s", flush=True)

# listen back: check every word was said, and when
pcm = np.interp(np.arange(0, len(audio) / sr, 1 / 16000), np.arange(len(audio)) / sr, audio).astype(np.float32)
heard = [w for s in WhisperModel("small.en" if script.get("language", "English") == "English" else "small", compute_type="int8").transcribe(pcm, word_timestamps=True)[0] for w in s.words]
norm = lambda s: re.sub(r"[^\w]", "", s.lower())
want = [(i, w) for i, l in enumerate(lines) for w in l.split()]
times = [None] * len(want)
for a, b, n in difflib.SequenceMatcher(None, [norm(w) for _, w in want], [norm(h.word) for h in heard], autojunk=False).get_matching_blocks():
    for k in range(n):
        times[a + k] = (heard[b + k].start, heard[b + k].end)
missed = [want[i][1] for i, t in enumerate(times) if t is None]
known = [i for i, t in enumerate(times) if t]
for i, t in enumerate(times):  # words heard differently ("fifty" / "50"): place them between their neighbours
    if t is None:
        a = max((k for k in known if k < i), default=None); b = min((k for k in known if k > i), default=None)
        s0 = times[a][1] if a is not None else 0.0; s1 = times[b][0] if b is not None else len(audio) / sr
        n = (b if b is not None else len(times)) - (a if a is not None else -1) - 1; j = i - (a if a is not None else -1) - 1
        times[i] = (s0 + (s1 - s0) * j / n, s0 + (s1 - s0) * (j + 1) / n)
(vdir / "words.json").write_text(json.dumps([[i, round(float(s), 3), round(float(e), 3)] for (i, _), (s, e) in zip(want, times)]))
print("heard:", " ".join(h.word.strip() for h in heard)); print("not matched exactly:", missed)
