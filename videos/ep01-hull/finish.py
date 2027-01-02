# joins both parts, adds the counter and the sound:  python finish.py OPEN_FRAMES HULL_FRAMES OUT.mp4 [still seconds,...  -> PNGs in OUT dir]
import sys, json, subprocess, os, glob, numpy as np; sys.path.insert(0, 'engine')
from PIL import Image, ImageDraw, ImageFilter; from hud import F
D = 'videos/ep01-hull/'; C = json.load(open(D + 'cues.json')); A, B, OUT = sys.argv[1:4]; stills = [round(float(x) * 30) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else None; N = int(C['stop'] * 30); J0, J1 = round(C['grow'] * 30), round(C['grow'] * 30) + 12; LOOP = 12
def near(d, i):
    p = f'{d}/{i:05d}.png'
    if not os.path.exists(p) and stills: p = min(glob.glob(d + '/*.png'), key=lambda q: abs(int(os.path.basename(q)[:5]) - i))
    return Image.open(p).convert('RGB')
def pic(i):
    im = near(A, i) if i < J1 else near(B, i)
    if J0 <= i < J1: im = Image.blend(im, near(B, i), (i - J0 + 1) / (J1 - J0 + 1))
    if i >= N - LOOP: im = Image.blend(im, near(A, 0), (i - N + LOOP + 1) / (LOOP + 1))
    return im.resize((1080, 1920), Image.LANCZOS).convert('RGBA')
e = lambda t, s, d: (lambda q: q * q * (3 - 2 * q))(max(0., min(1., (t - s) / d))); WHITE, GOLD = '#FFF8E8', '#F6BE4B'; c = C
shade = Image.new('L', (1, 1920)); [shade.putpixel((0, y), int(150 * max(0, 1 - y / 680) ** .8)) for y in range(1920)]; top = Image.new('RGBA', (1080, 1920), (4, 10, 26, 0)); top.putalpha(shade.resize((1080, 1920)))
SMALL = [(0, 'SO FAR: ONE SHEET OF STEEL'), (c['sink'] + .5, 'ONE FLAT SHEET OF STEEL'), (c['bend'] + .5, 'SAME SHEET, EDGES BENT UP'), (c['weld'] + .3, 'MORE SHEETS, WELDED TOGETHER'), (c['squeeze'], 'BUT THE WALLS FOLD'), (c['ribs'] + .5, '+ RIBS INSIDE'), (c['snap'] - .2, 'BUT IT SNAPS IN HALF'), (c['run'] + .3, '+ LONG STEEL BEAMS'), (c['flat'], 'BUT THE FRONT IS FLAT'), (c['point'] + .4, '+ A SHARP FRONT'), (c['rolls'], 'BUT IT ROLLS OVER'), (c['end'] + .2, 'THE REST IS STILL TO COME')]
def draw(i):
    t = i / 30; im = pic(i); im.alpha_composite(top); lay = Image.new('RGBA', im.size); d = ImageDraw.Draw(lay); al = 1 - e(i, N - LOOP, LOOP - 2)
    text = lambda x, y, s, z, w, col, k: d.text((x, y + 16 * (1 - k)), s, font=F(z, w), fill=col + f'{int(255 * k * al):02X}')
    n = 0 if t < c['load'] else round(65 * e(t, c['load'], .8)) if t < c['weld'] else round(65 + 8935 * e(t, c['weld'] + .2, c['holds'] + .3 - c['weld']))
    big = 'YOUR FIRST WARSHIP' if t < c['sink'] + .5 or t > c['hull'] + .2 else f'HOLDS UP {n:,} TONS'; text(84, 130, big, 98, 700, GOLD if c['holds'] + .2 < t < c['hull'] + .2 else WHITE, 1)
    k0, s = [q for q in SMALL if q[0] <= t][-1]; text(84, 252, s, 46, 500, '#FF7A6B' if s.startswith('BUT') else WHITE, 1 if k0 == 0 else e(t, k0, .25))
    g = e(t, c['goal'] - .15, .25) * (1 - e(t, c['holds'] + .2, .3))
    if g > 0: text(84, 352, 'WE NEED', 42, 500, WHITE, g); text(84, 386, '9,000', 150, 700, GOLD, g)
    sh = Image.new('RGBA', im.size, (0, 0, 12, 0)); sh.putalpha(lay.getchannel('A').filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .8))); im.alpha_composite(sh); im.alpha_composite(lay); return im.convert('RGB')
if stills:
    os.makedirs(OUT, exist_ok=True); [draw(i).resize((270, 480)).save(f'{OUT}/{i:05d}.png') for i in stills]; sys.exit()
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-i', D + 'mix.wav', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-af', 'aresample=96000,volume=2.2dB,alimiter=limit=0.84:attack=3:release=80:level=0', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for i in range(N): p.stdin.write(draw(i).tobytes())
p.stdin.close(); sys.exit(p.wait())
