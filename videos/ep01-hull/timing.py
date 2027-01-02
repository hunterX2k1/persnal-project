# adds breathing room between sentences, then writes final.wav, timed.json and the cue times both scenes use
import json, soundfile as sf, numpy as np
D = 'videos/ep01-hull/'; x, sr = sf.read(D + 'voice.wav', dtype='float32'); W = json.load(open(D + 'words.json')); T = [(i, w) for i, l in enumerate(json.load(open(D + 'script.json'))['lines']) for w in l['text'].split()]; assert len(T) == len(W)
EXTRA = {'steel.': .15, 'bottom.': 1.1, 'edges.': .35, 'floats.': .35, 'tons.': .2, 'field.': .5, 'fold.': .2, 'yours.': .4, 'straight.': .25, 'half.': .5, 'end.': .45, 'way.': .25, 'through.': .5, 'over.': 1.0}
out, tw, add, last = [], [], 0., 0
for k, ((i, w), (_, a, b)) in enumerate(zip(T, W)):
    tw.append([i, w, round(a + add, 2), round(b + add, 2)]); e = EXTRA.get(w, 0)
    if e and k + 1 < len(W):
        lo, hi = int((b - .05) * sr), int(W[k + 1][1] * sr); n = int(.02 * sr); en = [float((x[q:q + n] ** 2).sum()) for q in range(lo, max(lo + 1, hi - n), n // 2)]; c = lo + int(np.argmin(en)) * (n // 2) + n // 2
        out += [x[last:c], np.zeros(int(e * sr), np.float32)]; last = c; add += e
out.append(x[last:]); y = np.concatenate(out); sf.write(D + 'final.wav', y, sr); json.dump(tw, open(D + 'timed.json', 'w'))
def at(line, word, n=0): return [q[2] for q in tw if q[0] == line and q[1].strip('.,').lower() == word][n]
c = dict(lay=at(0, 'lay') - .2, sink=at(0, 'goes') + .1, bend=at(1, 'bend') - .05, float=at(1, 'now') - .15, load=at(1, 'sixty-five') + .1, back=at(1, 'pushes'), floats=at(1, 'floats'), warship=at(2, 'warship'), goal=at(2, 'nine'),
    grow=at(2, 'weld') - .45, weld=at(2, 'weld') - .05, longer=at(2, 'football') + .3, holds=at(3, 'hold'), squeeze=at(3, 'squeezes'), ribs=at(3, 'put'), straight=at(4, 'stay'), lifts=at(4, 'lifts') - .3, snap=at(4, 'snap'), run=at(4, 'run'), flat=at(5, 'flat'), point=at(5, 'pull') + .2, hull=at(6, 'hull'), wave=at(6, 'wave'), rolls=at(6, 'rolls'), end=at(7, 'so') + .1, ship=at(7, 'building'), stop=len(y) / sr + .9)
json.dump({k: round(v, 2) for k, v in c.items()}, open(D + 'cues.json', 'w'), indent=0); print({k: round(v, 2) for k, v in c.items()}, round(len(tw) / len(y) * sr * 60), 'wpm')
