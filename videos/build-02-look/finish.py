# counter on every frame, then the video:  python finish.py FRAMES OUT.mp4
import sys, json, glob, subprocess, numpy as np; sys.path.insert(0, 'engine')
from PIL import Image, ImageDraw, ImageFilter; from hud import F
C = json.load(open('videos/build-02-look/cues.json')); fs = sorted(glob.glob(sys.argv[1] + '/*.png')); p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-i', 'videos/build-02-look/mix.wav', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-af', 'aresample=96000,alimiter=limit=0.84:attack=3:release=80:level=0', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', sys.argv[2]], stdin=subprocess.PIPE)
e = lambda t, s, d: (lambda q: q * q * (3 - 2 * q))(max(0., min(1., (t - s) / d))); WHITE, GOLD = '#FFF8E8', '#F6BE4B'
for i, f in enumerate(fs):
    t = i / 30; im = Image.open(f).convert('RGB').resize((1080, 1920), Image.LANCZOS).convert('RGBA'); lay = Image.new('RGBA', im.size); d = ImageDraw.Draw(lay)
    def text(x, y, s, z, w, c, k): d.text((x, y + 18 * (1 - k)), s, font=F(z, w), fill=c + f'{int(255 * k):02X}')
    k = e(t, C['sink'] + .5, .3); n = round(65 * e(t, C['load'], .8))
    if k > 0: text(84, 130, f'HOLDS UP {n} TONS', 98, 700, WHITE, k); text(84, 252, 'ONE FLAT SHEET OF STEEL' if t < C['bend'] + .5 else 'SAME SHEET, EDGES BENT UP', 42, 500, WHITE, k)
    g = e(t, C['warship'] + .5, .3)
    if g > 0: text(84, 352, 'WE NEED', 42, 500, WHITE, g); text(84, 386, f"{round(9000 * e(t, C['warship'] + .5, .8)):,}", 150, 700, GOLD, g)
    a = lay.getchannel('A'); sh = Image.new('RGBA', im.size, (0, 0, 12, 0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .8))); im.alpha_composite(sh); im.alpha_composite(lay); p.stdin.write(im.convert('RGB').tobytes())
p.stdin.close(); sys.exit(p.wait())
