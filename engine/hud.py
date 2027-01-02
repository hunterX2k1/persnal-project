"""Corner counter in the style of the owner's reference: big condensed words top left, small line under them, a big number for the goal."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F = lambda z, w=700: ImageFont.truetype(f'engine/fonts/Oswald-{w}.ttf', int(z))
def hud(src, out, big, small, goal=None, goal_line='WE NEED'):
    im = Image.open(src).convert('RGBA'); k = im.width / 1080; lay = Image.new('RGBA', im.size); d = ImageDraw.Draw(lay); x = 84 * k
    d.text((x, 100 * k), big, font=F(98 * k), fill='#FFF8E8'); d.text((x, 222 * k), small, font=F(42 * k, 500), fill='#FFF8E8')
    if goal: d.text((x, 318 * k), goal_line, font=F(42 * k, 500), fill='#FFF8E8'); d.text((x, 352 * k), goal, font=F(124 * k), fill='#F6BE4B')
    sh = Image.new('RGBA', im.size, (0, 0, 10, 0)); sh.putalpha(lay.getchannel('A').filter(ImageFilter.GaussianBlur(7 * k)).point(lambda v: int(v * .75))); im.alpha_composite(sh); im.alpha_composite(lay); im.convert('RGB').save(out)
