import sys, math, random, time; sys.path.insert(0, 'engine'); from studio3d import *
which, out = sys.argv[1], sys.argv[2]; t0 = time.time(); reset(720, 1280, 40); random.seed(3)
if which == 'tray':  # real size: a 10 m sheet, 1 m edges bent up, holds up 65 tons. 1 unit = 1 m
    sit = -.32; box(8, 8, .05, (0, 0, sit), STEEL(), .02)
    for a in range(4): r = a * math.pi / 2; box(8.05, .05, 1, (4 * math.sin(r), -4 * math.cos(r), sit + .5), RED(), .02, (0, 0, r)); [box(.16, .1, .16, (4.03 * math.sin(r) + (k - 2.5) * 1.3 * math.cos(r), -4.03 * math.cos(r) + (k - 2.5) * 1.3 * math.sin(r), sit + .88), BRASS(), .04, (0, 0, r)) for k in range(6)]
    sea(-15, 15, -5.2, 14, 9, .13, 170, (-4, 4, -4, 4)); worker((-1.2, -.6, sit + .03), 1.75, -1.2); worker((2.3, .9, sit + .03), 1.75, 2.4); box(1.5, 1, .9, (.3, 1.8, sit + .5), NAVY(), .05)
    light((-9, -12, 13), (0, 0, 0), 2600, 9); light((12, 10, 7), (0, 0, 0), 1900, 7, (1, .78, .55)); light((0, -14, -5), (0, 0, -4), 700, 9, (.5, .75, 1)).visible_glossy = False
    c = camera((-10.5, -23, 6.2), (.3, 0, -.9), 40, .22, (0, -3, 0)); glows(c, 28, [])
else:  # the 155 m hull being built: 1 unit = 5.17 m, a person is .34
    N, K = 60, 21
    def at(u, j, k=1.):
        s = j / (K - 1) * 2 - 1; a = abs(s); sg = 1 if s > 0 else -1 if s < 0 else 0; f = max(0, (u - .55) / .45); bw = 1.9 * (1 - f ** 2.1) * (.88 + .12 * min(1, u * 4)); deck = 2 + 1.15 * max(0, u - .4) ** 1.5; q = min(1, a * 1.9); v = min(1, max(0, (a - .34) / .66)); y = -1.35 + .5 * f ** 3 + (deck + 1.35 - .5 * f ** 3) * v; fl = .72 - .35 * f + (.28 + .35 * f) * v ** .7; c = min(1, f * 1.6 + .25)
        return (-15 + 30 * u + f * 2.1 * min(1, max(0, (y + 1.3) / 4.4)) ** 1.2 - f * .6, sg * bw * q ** .8 * (1 + (fl - 1) * c) * k, y)
    skin = lambda a, b, m: mesh('skin', [at(i / N, j) for i in range(N + 1) for j in range(a, b + 1)], [(i * (b - a + 1) + j, (i + 1) * (b - a + 1) + j, (i + 1) * (b - a + 1) + j + 1, i * (b - a + 1) + j + 1) for i in range(N) for j in range(b - a)], m, True, .05)
    P2 = mat('under', (.16, .018, .014), .1, .45, .3); skin(0, 5, NAVY()); skin(5, 15, P2); skin(15, 20, NAVY()); hot = .72
    for i in range(40):
        u = .02 + i * .0233
        if u > hot - .012: break
        tube([(p[0], p[1] * .965, p[2] + .05) for p in (at(u, j) for j in range(K))], .05, STEEL())
    lift = 1.15; rib = [(p[0], p[1] * .965, p[2] + .05 + lift) for p in (at(hot, j) for j in range(K))]; tube(rib, .065, RED()); top = (rib[0][0], 0, 7.5)
    for p in (rib[0], rib[-1]): tube([p, top], .018, DARK()); ball(.1, p, BRASS())
    tube([top, (top[0], 0, 30)], .03, DARK()); ball(.16, top, BRASS())
    for j in (4, 7, 10, 13, 16): tube([(p[0], p[1] * .95, p[2] + .06) for p in (at(.02 + k * .0155, j) for k in range(45))], .035, BRASS())
    box(64, 34, .1, (0, 0, -2.0), mat('floor', (.035, .045, .065), .2, .42, .2, 0, 1.2), 0)
    for i in range(14): box(.7, .7, .5, (-14 + i * 2.2, 0, -1.68), mat('wood', (.2, .09, .035), 0, .7), .03)
    for x, y, a in ((9.5, -3.4, 2.2), (6.8, -3.9, 1.2), (11.6, -2.9, 2.8), (3.4, -3.6, 1.6)): worker((x, y, -1.95), .34, a)
    light((16, -15, 16), (6, 0, 0), 7500, 11); light((-4, 16, 10), (5, 0, 1), 4200, 9, (1, .76, .52)); light((24, 4, 5), (10, 0, 0), 1500, 7, (.55, .75, 1))
    c = camera((25, -13.5, 8.2), (7.6, 0, 1.3), 40, .2, (9, -1, 1.5)); glows(c, 150, [(.165, .19, .013), (-.03, .215, .007), (.05, .17, .005)])
save(out); print('TIME', which, round(time.time() - t0, 1))
