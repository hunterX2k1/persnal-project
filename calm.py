"""Slower, calmer speech without echo. Voices are stretched one pitch pulse at a time (PSOLA) and the natural pauses are made longer.
Never use rubberband or another phase vocoder on a voice: it leaves a copy of every sound about 85 ms later. echo() measures that."""
import numpy as np, parselmouth
from parselmouth.praat import call
def calm(x, sr, slow=1.0, rest=0.0):  # slow: 1.1 = 10% longer. rest: seconds added to each pause inside the speech
    x = np.asarray(x, float)
    if slow != 1: x = call(parselmouth.Sound(x, sr), "Lengthen (overlap-add)", 60, 300, slow).values[0]
    if rest:
        h = sr // 100; r = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); q = np.append(r < .03 * r.max(), False); out = []; last = a = 0
        for i, s in enumerate(q):
            if s: continue
            if i - a >= 14 and a > 0: m = (a + i) // 2 * h; out += [x[last:m], np.zeros(int(rest * sr))]; last = m
            a = i + 1
        x = np.concatenate(out + [x[last:]])
    return x.astype(np.float32)
def echo(x, sr):  # strongest repeat of the voice 30-400 ms later, in spreads above normal. Clean speech stays under about 9
    n = int(1.024 * sr); C = [np.fft.irfft(np.log(np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n))) + 1e-6)) for i in range(0, len(x) - n, n // 2) if np.sqrt((x[i:i + n] ** 2).mean()) > .01]
    c = np.mean(C, 0)[int(.03 * sr):int(.4 * sr)]; k = int(c.argmax()); return round(float(c[k] / c.std()), 1), round((k / sr + .03) * 1000)
