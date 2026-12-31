"""Record a human-sounding narration in one take:  .venv-voice/bin/python voice.py <video>
Reads "voice_design" (a description of the speaker) from script.json, writes voice.wav + words.json.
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
m = Qwen3TTSModel.from_pretrained(str(local) if local.exists() else "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16)
wav, sr = m.generate_voice_design(text=" ".join(lines), instruct=script["voice_design"], language=script.get("language", "English"), max_new_tokens=1100)
audio = np.asarray(wav[0], dtype=np.float32)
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
