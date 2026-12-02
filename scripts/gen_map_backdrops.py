#!/usr/bin/env python3
"""
Mini Fold map — chapter backdrops (paper-cut scenes), one per chapter tone.

Art direction: Dreamy Paper pastels, layered paper cut-outs with a soft contact shadow, origami objects drawn as
two-tone facets (light half / dark half = a fold). The centre column stays quiet so the trail and nodes read first.
Canvas = 393 × 1190 dp (one chapter = 96 banner + 10 × 108 levels, + 14 dp torn-edge overlap), rendered @3x.
Shown with background-size 100% 100% (≈ ±10 % horizontal stretch on 320–430 dp phones; the organic shapes tolerate it).

Usage:  python3 scripts/gen_map_backdrops.py   (needs rsvg-convert, magick, cwebp on PATH)
Output: public/assets/ui/map_chapter_<tone>.webp   — Android: drawable-nodpi/map_chapter_<tone>.webp
"""
import math, os, random, subprocess, tempfile

W, H, SCALE = 393, 1190, 3   # reference phone width × (chapter 1176 dp + 14 dp torn-edge overlap)
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'ui')
GRAIN = os.path.join(OUT, 'bg_washi_fiber.webp')

THEMES = {
    'lavender': dict(base='#EFE8FD', l=['#E4D9FB', '#D7C7F8', '#C8B3F3'], a=('#F7CFE1', '#EAA9C8'), b=('#FFE6AE', '#F3C871'), leaf=('#C6E8D9', '#93CFB7')),
    'mint':     dict(base='#E6F5EF', l=['#D5EFE4', '#C2E7D8', '#ABDDC9'], a=('#A9DEC8', '#79C3A6'), b=('#FFE6AE', '#F3C871'), leaf=('#A9DEC8', '#79C3A6')),
    'blue':     dict(base='#E7F0FD', l=['#D6E4FB', '#C3D7F8', '#AEC8F3'], a=('#FFFFFF', '#D9E3F5'), b=('#F7CFE1', '#EAA9C8'), leaf=('#FFE6AE', '#F3C871')),
    'pink':     dict(base='#FBEAF2', l=['#F7DAE7', '#F1C7DA', '#EAB1CB'], a=('#FBD3E3', '#F0A9C7'), b=('#FFFFFF', '#F6DCE8'), leaf=('#C6E8D9', '#93CFB7')),
    'yellow':   dict(base='#FFF4D9', l=['#FFEBBD', '#FCDFA0', '#F6D083'], a=('#D9CBFA', '#B6A0F0'), b=('#FFD98A', '#F5BC55'), leaf=('#C6E8D9', '#93CFB7')),
}

DEFS = '''<defs>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="160%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="2.2"/><feOffset dy="2.2" result="b"/>
    <feFlood flood-color="#34285C" flood-opacity="0.13"/><feComposite in2="b" operator="in"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="shs" x="-20%" y="-20%" width="140%" height="160%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="1.2"/><feOffset dy="1.2" result="b"/>
    <feFlood flood-color="#34285C" flood-opacity="0.12"/><feComposite in2="b" operator="in"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>'''


def f(n):
    return f'{n:.1f}'


def torn_top(rnd, fill):
    """Sheet with a torn top edge (overlaps the previous chapter by ~24 dp)."""
    pts = [(0, 14)]
    x = 0
    while x < W:
        x = min(W, x + rnd.uniform(5, 11))
        pts.append((x, rnd.uniform(4, 14)))
    d = 'M' + ' L'.join(f'{f(px)},{f(py)}' for px, py in pts) + f' L{W},{H} L0,{H} Z'
    return f'<path d="{d}" fill="{fill}" filter="url(#sh)"/>'


def side_hill(side, y0, h, reach, fill, rnd):
    """Paper-cut hill growing from the left/right edge: rounded crest high up, long gentle slope down."""
    def X(v):
        return v if side == 'l' else W - v
    e = -4
    d = (f'M{f(X(e))},{f(y0)} C{f(X(reach*0.35))},{f(y0+h*0.02)} {f(X(reach))},{f(y0+h*0.12)} {f(X(reach*0.98))},{f(y0+h*0.32)} '
         f'C{f(X(reach*0.95))},{f(y0+h*0.6)} {f(X(reach*0.45))},{f(y0+h*0.82)} {f(X(e))},{f(y0+h)} Z')
    return f'<path d="{d}" fill="{fill}" filter="url(#sh)"/>'


def band(y, amp, fill, rnd, op=1.0):
    """Gentle wavy paper layer across the full width (ground / water)."""
    n = 6
    d = f'M-4,{f(y)}'
    for i in range(n):
        x1 = (i + 0.5) * W / n
        x2 = (i + 1) * W / n
        d += f' Q{f(x1)},{f(y + (amp if i % 2 == 0 else -amp) + rnd.uniform(-2, 2))} {f(x2 + (4 if i == n-1 else 0))},{f(y + rnd.uniform(-2, 2))}'
    d += f' L{W+4},{H+4} L-4,{H+4} Z'
    return f'<path d="{d}" fill="{fill}" opacity="{op}" filter="url(#sh)"/>'


def cloud(x, y, s):
    c = ''.join(f'<circle cx="{f(x+dx*s)}" cy="{f(y+dy*s)}" r="{f(r*s)}"/>' for dx, dy, r in [(-14, 2, 9), (-3, -5, 12), (10, -1, 10), (19, 4, 7)])
    return f'<g fill="#FFFFFF" filter="url(#sh)">{c}<rect x="{f(x-23*s)}" y="{f(y+2*s)}" width="{f(49*s)}" height="{f(9*s)}" rx="{f(4.5*s)}"/></g>'


def facet(points, light, dark, axis='v'):
    """Two-tone origami facet: polygon split down its middle (the fold)."""
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    cx = (min(xs) + max(xs)) / 2
    pts = ' '.join(f'{f(px)},{f(py)}' for px, py in points)
    clip_id = f'c{abs(hash(pts)) % 10**8}'
    return (f'<clipPath id="{clip_id}"><polygon points="{pts}"/></clipPath>'
            f'<polygon points="{pts}" fill="{light}"/>'
            f'<rect x="{f(cx)}" y="{f(min(ys)-1)}" width="{f(max(xs)-cx+1)}" height="{f(max(ys)-min(ys)+2)}" fill="{dark}" clip-path="url(#{clip_id})"/>')


def pine(x, y, s, light, dark, trunk='#C9A98A'):
    g = f'<rect x="{f(x-2*s)}" y="{f(y-4*s)}" width="{f(4*s)}" height="{f(10*s)}" rx="1" fill="{trunk}"/>'
    for i, (w, h) in enumerate([(20, 18), (16, 16), (11, 14)]):
        base = y - 2 * s - i * 11 * s
        g += facet([(x - w * s, base), (x, base - h * s), (x + w * s, base)], light, dark)
    return f'<g filter="url(#sh)">{g}</g>'


def tulip(x, y, s, petal, leaf):
    g = f'<path d="M{f(x)},{f(y)} L{f(x)},{f(y-26*s)}" stroke="{leaf[1]}" stroke-width="{f(2*s)}" stroke-linecap="round"/>'
    g += facet([(x, y - 10 * s), (x - 9 * s, y - 18 * s), (x, y - 14 * s)], leaf[0], leaf[0])
    g += facet([(x - 8 * s, y - 34 * s), (x - 4 * s, y - 26 * s), (x, y - 33 * s), (x + 4 * s, y - 26 * s), (x + 8 * s, y - 34 * s), (x + 7 * s, y - 22 * s), (x, y - 19 * s), (x - 7 * s, y - 22 * s)], petal[0], petal[1])
    return f'<g filter="url(#shs)">{g}</g>'


def boat(x, y, s, light, dark, sail=('#FFFFFF', '#E4DDED')):
    g = facet([(x - 18 * s, y - 8 * s), (x + 18 * s, y - 8 * s), (x + 11 * s, y + 2 * s), (x - 11 * s, y + 2 * s)], light, dark)
    g += facet([(x - 1 * s, y - 34 * s), (x - 1 * s, y - 10 * s), (x - 14 * s, y - 10 * s)], sail[0], sail[0])
    g += facet([(x + 1 * s, y - 30 * s), (x + 1 * s, y - 10 * s), (x + 12 * s, y - 10 * s)], sail[1], sail[1])
    return f'<g filter="url(#sh)">{g}</g>'


def crane(x, y, s, light, dark, flip=False):
    k = -1 if flip else 1
    P = lambda dx, dy: (x + k * dx * s, y + dy * s)
    g = facet([P(-10, 0), P(0, -4), P(12, 0), P(0, 6)], light, dark)                 # body
    g += facet([P(-2, -2), P(-6, -26), P(6, -2)], light, dark)                         # wing
    g += f'<polygon points="{" ".join(f"{f(a)},{f(b)}" for a, b in [P(10, 0), P(22, -16), P(24, -15), P(14, 2)])}" fill="{dark}"/>'  # neck
    g += f'<polygon points="{" ".join(f"{f(a)},{f(b)}" for a, b in [P(22, -16), P(28, -14), P(23, -13)])}" fill="{dark}"/>'           # head
    g += f'<polygon points="{" ".join(f"{f(a)},{f(b)}" for a, b in [P(-8, 0), P(-22, -12), P(-4, 3)])}" fill="{light}"/>'            # tail
    return f'<g filter="url(#shs)">{g}</g>'


def blossom_tree(x, y, s, canopy, trunk='#C7A2B5'):
    g = f'<path d="M{f(x)},{f(y)} C{f(x+2*s)},{f(y-14*s)} {f(x-3*s)},{f(y-24*s)} {f(x+1*s)},{f(y-36*s)}" stroke="{trunk}" stroke-width="{f(5*s)}" fill="none" stroke-linecap="round"/>'
    for dx, dy, r, c in [(-14, -40, 13, 0), (12, -42, 14, 1), (0, -54, 15, 0), (-4, -36, 11, 1), (16, -30, 9, 0)]:
        g += f'<circle cx="{f(x+dx*s)}" cy="{f(y+dy*s)}" r="{f(r*s)}" fill="{canopy[c]}"/>'
    return f'<g filter="url(#sh)">{g}</g>'


def sun(x, y, s, light, dark):
    g = ''
    for i in range(10):
        a = i * math.pi / 5
        p1 = (x + math.cos(a - 0.16) * 18 * s, y + math.sin(a - 0.16) * 18 * s)
        p2 = (x + math.cos(a) * 30 * s, y + math.sin(a) * 30 * s)
        p3 = (x + math.cos(a + 0.16) * 18 * s, y + math.sin(a + 0.16) * 18 * s)
        g += f'<polygon points="{f(p1[0])},{f(p1[1])} {f(p2[0])},{f(p2[1])} {f(p3[0])},{f(p3[1])}" fill="{light if i % 2 else dark}"/>'
    g += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(17*s)}" fill="{light}"/>'
    return f'<g filter="url(#sh)">{g}</g>'


def tuft(x, y, s, light, dark):
    g = ''.join(facet([(x + dx * s - 4 * s, y), (x + dx * s, y - h * s), (x + dx * s + 4 * s, y)], light, dark) for dx, h in [(-6, 9), (0, 13), (6, 8)])
    return f'<g filter="url(#shs)">{g}</g>'


def petal(x, y, s, col, rot):
    return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(4*s)}" ry="{f(2.4*s)}" fill="{col}" transform="rotate({rot} {f(x)} {f(y)})" opacity="0.85"/>'


def scene(tone, t):
    rnd = random.Random(tone)
    L = t['l']
    out = [torn_top(rnd, t['base'])]
    # quiet full-width paper layers in the background (depth, very low contrast)
    for y in (300, 640, 940):
        out.append(band(y, 10, L[0], rnd, 0.55))
    # side hills in three depths, alternating sides down the sheet
    for i, y0 in enumerate([40, 250, 470, 700, 900]):
        side = 'l' if i % 2 == 0 else 'r'
        other = 'r' if side == 'l' else 'l'
        out.append(side_hill(side, y0 - 10, 250, 96, L[0], rnd))
        out.append(side_hill(side, y0 + 60, 210, 72, L[1], rnd))
        out.append(side_hill(side, y0 + 125, 160, 50, L[2], rnd))
        out.append(side_hill(other, y0 + 150, 150, 38, L[0], rnd))
        out.append(cloud(rnd.uniform(40, 80) if side == 'r' else rnd.uniform(280, 320), y0 + 30, rnd.uniform(0.7, 0.9)))

    # theme props on the hills (edges only — centre stays clear for the trail)
    props = []
    for i, y0 in enumerate([40, 250, 470, 700, 900]):
        side = 'l' if i % 2 == 0 else 'r'
        xs = [14, 34, 54] if side == 'l' else [W - 14, W - 34, W - 54]
        yb = y0 + 175
        if tone == 'lavender':
            for k, x in enumerate(xs):
                props.append(tulip(x, yb - k * 10, 1.25 - k * 0.15, t['a'] if k % 2 == 0 else t['b'], t['leaf']))
            props.append(tuft(xs[1] + (18 if side == 'l' else -18), yb + 46, 1.3, *t['leaf']))
        elif tone == 'mint':
            for k, x in enumerate(xs):
                props.append(pine(x, yb - k * 16, 1.4 - k * 0.2, t['a'][0], t['a'][1]))
            props.append(tuft(xs[0], yb + 40, 1.3, *t['leaf']))
        elif tone == 'blue':
            props.append(boat(xs[1], yb - 10, 1.3, t['b'][0], t['b'][1]))
            props.append(boat(xs[0] + (30 if side == 'l' else -30), yb + 56, 0.95, t['leaf'][0], t['leaf'][1]))
        elif tone == 'pink':
            props.append(blossom_tree(xs[1], yb + 6, 1.35, t['a']))
            for _ in range(5):
                props.append(petal(rnd.uniform(70, 290), rnd.uniform(y0, y0 + 200), 1.0, t['a'][1], rnd.randint(0, 180)))
        elif tone == 'yellow':
            if i == 0:
                props.append(sun(292, 96, 1.25, t['b'][0], t['b'][1]))
            props.append(crane(xs[1] + (10 if side == 'l' else -10), yb - 70, 1.35, t['a'][0], t['a'][1], flip=side == 'r'))
            props.append(tuft(xs[0], yb + 40, 1.3, *t['leaf']))
    # blue: rows of paper waves across the bottom of each block
    if tone == 'blue':
        for y in (220, 520, 820):
            props.insert(0, band(y, 6, '#DCE8FC', rnd, 0.9))
    out += props
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{DEFS}{"".join(out)}</svg>'


def main():
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for tone, t in THEMES.items():
            svg = os.path.join(tmp, f'{tone}.svg')
            png = os.path.join(tmp, f'{tone}.png')
            grain = os.path.join(tmp, f'{tone}-g.png')
            with open(svg, 'w') as fh:
                fh.write(scene(tone, t))
            subprocess.run(['rsvg-convert', '-z', str(SCALE), svg, '-o', png], check=True)
            # washi grain: desaturated fibre squeezed into 90–100 % grey, multiplied (≤ 10 % darkening), alpha kept (torn edge stays transparent)
            subprocess.run(['magick', png, '(', GRAIN, '-colorspace', 'gray', '-resize', f'{W*SCALE}x{H*SCALE}^', '-gravity', 'center',
                            '-extent', f'{W*SCALE}x{H*SCALE}', '+level', '90%,100%', ')',
                            '-compose', 'multiply', '-composite', '(', png, '-alpha', 'extract', ')', '-compose', 'copyopacity', '-composite', grain], check=True)
            dst = os.path.join(OUT, f'map_chapter_{tone}.webp')
            subprocess.run(['cwebp', '-quiet', '-q', '78', '-alpha_q', '90', grain, '-o', dst], check=True)
            print(dst, os.path.getsize(dst) // 1024, 'KB')


if __name__ == '__main__':
    main()
