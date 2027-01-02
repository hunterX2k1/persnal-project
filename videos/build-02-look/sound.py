import numpy as np, soundfile as sf, json
C = json.load(open('videos/build-02-look/cues.json')); x, sr = sf.read('videos/build-02-look/voice.wav', dtype='float32'); k = int(5.64 * sr); x = np.concatenate([x[:k], np.zeros(sr, np.float32), x[k:]]); n = int(C['end'] * sr); x = np.pad(x, (0, max(0, n - len(x))))[:n]; x *= .8 / abs(x).max(); rng = np.random.default_rng(1)
def splash(d, a, lo): w = rng.standard_normal(int(d * sr)); s = np.fft.rfft(w); f = np.fft.rfftfreq(len(w), 1 / sr); s *= (f > lo) / (1 + (f / 1100) ** 2); w = np.fft.irfft(s, len(w)); t = np.arange(len(w)) / sr; w *= np.minimum(1, t / .03) * np.exp(-t * 4.2 / d); return a * w / abs(w).max()
for at, s in ((C['lay'] + .85, splash(.9, .10, 250)), (C['sink'] + .25, splash(1.5, .09, 120)), (C['float'] + .55, splash(1.0, .12, 200)), (C['load'] + .05, splash(.5, .12, 60))): i = int(at * sr); m = min(len(s), n - i); x[i:i + m] += s[:m]
sf.write('videos/build-02-look/mix.wav', x / max(1, abs(x).max()), sr); print(n / sr)
