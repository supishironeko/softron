"""Recolour Softron's sprite sheets into other furs.

Every output keeps the source pixels in place, so joints, eyelids and hit areas
stay valid. Needs Pillow and numpy: python tools/fur.py [black gold snow]
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent / 'public'
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
I1, I2 = np.linalg.inv(M1), np.linalg.inv(M2)

def to_lab(rgb):
    lin = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    return np.cbrt(np.clip(lin @ M1.T, 0, None)) @ M2.T

def to_rgb(lab):
    lin = np.clip(((lab @ I2.T) ** 3) @ I1.T, 0, 1)
    return np.where(lin <= .0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - .055)

def ramp(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def bezier(points, steps=14):
    """Flatten a path given as [start, (c1, c2, end) or (c, end), ...]."""
    at, out = np.array(points[0], float), []
    for seg in points[1:]:
        ctrl = [at, *(np.array(p, float) for p in seg)]
        for t in np.linspace(0, 1, steps):
            pts = ctrl
            while len(pts) > 1:
                pts = [(1 - t) * a + t * b for a, b in zip(pts, pts[1:])]
            out.append(tuple(pts[0]))
        at = ctrl[-1]
    return out

# The eye openings and muzzle use portrait coordinates shared by every sheet.
SOCKET = bezier([(366, 439), ((358, 390), (378, 342), (417, 326)), ((480, 301), (531, 348), (530, 405)), ((530, 443), (499, 451)), ((417, 471), (366, 439))])
SIDE = bezier([(358, 426), ((341, 370), (388, 311), (439, 321)), ((490, 319), (530, 360), (530, 404)), ((530, 462), (458, 460)), ((373, 462), (358, 426))])
DOWN = bezier([(369, 434), ((348, 379), (391, 330), (443, 332)), ((492, 330), (536, 370), (533, 411)), ((532, 468), (451, 465)), ((384, 464), (369, 434))])
FRAME = (76, -5, 986, 683)
CELLS = [(41, 0, 699, 517), (755, 0, 697, 517), (41, 530, 699, 515), (755, 530, 697, 515)]
# Which cells have open eyes: [left opening, right opening], cut at the brow or lid.
# Closed lids are left out, so their lashes and brows follow the fur colour.
cut = lambda shape, top: [(x, max(y, top)) for x, y in shape]
OPEN = {
    'faces': {2: [SOCKET, SOCKET], 3: [SOCKET, SOCKET]},
    'reactions': {1: [SOCKET, SOCKET], 2: [None, cut(SOCKET, 368)], 3: [cut(SOCKET, 350)] * 2},
    'visemes': {0: [cut(SOCKET, 366)] * 2, 1: [SOCKET, SOCKET], 2: [DOWN, DOWN], 3: [SIDE, SIDE]},
}

def guard(size, name):
    """White where the original colours must survive: eyes, mouth, nose, belly."""
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    def face(place, eyes):
        for mirrored, shape in enumerate(eyes or []):
            if not shape:
                continue
            pts = [place(1158 - x if mirrored else x, y) for x, y in shape]
            draw.polygon(pts, fill=255)
            draw.line(pts + pts[:1], fill=255, width=5)
        for cx, cy, rx, ry in ((580, 542, 122, 76), (586, 441, 56, 31)):
            draw.ellipse([place(cx - rx, cy - ry), place(cx + rx, cy + ry)], fill=255)
    if name == 'softron':
        face(lambda x, y: (x, y), [SOCKET, SOCKET])
        draw.ellipse([(498, 725), (662, 856)], fill=255)
    elif name == 'parts':
        draw.ellipse([(786, 786), (1068, 1130)], fill=255)
    elif name in OPEN:
        for i, (cx, cy, w, h) in enumerate(CELLS):
            face(lambda x, y: (cx + (x - FRAME[0]) / FRAME[2] * w, cy + (y - FRAME[1]) / FRAME[3] * h), OPEN[name].get(i))
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(2.2)), float) / 255

FACE = [(586, 292), (548, 238), (505, 208), (450, 200), (392, 212), (348, 248), (322, 315), (321, 385), (338, 440),
        (306, 482), (300, 535), (332, 592), (402, 633), (485, 652), (580, 660), (680, 653), (768, 633), (832, 592),
        (862, 535), (857, 482), (824, 440), (838, 385), (836, 315), (812, 248), (768, 212), (712, 200), (660, 208), (620, 238)]
EARS = [(192, 450, 57, 98), (961, 450, 57, 98)]

def skin(size, name):
    """Soft map of bare skin: 1 deep inside the face, ears, palms and soles."""
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    def face(place, left=0, right=0, chin=1):
        fit = lambda x, y: (x, 592 + (y - 592) * chin) if y > 592 else (x, max(y, left if x < 586 else right))
        draw.polygon([place(*fit(x, y)) for x, y in FACE], fill=255)
        for cx, cy, rx, ry in EARS:
            draw.ellipse([place(cx - rx, cy - ry), place(cx + rx, cy + ry)], fill=255)
    if name == 'softron':
        face(lambda x, y: (x, y), chin=.82)
        for x0, x1, y0, y1 in ((232, 372, 884, 1028), (776, 914, 884, 1028), (314, 530, 1152, 1250), (608, 826, 1152, 1250)):
            draw.rectangle([(x0, y0), (x1, y1)], fill=255)
    elif name == 'parts':
        draw.polygon([(188, 352), (302, 458), (302, 600), (40, 600), (40, 352)], fill=255)
        draw.polygon([(60, 1042), (238, 1046), (330, 1054), (416, 1074), (470, 1080), (470, 1250), (60, 1250)], fill=255)
    else:
        for i, (cx, cy, w, h) in enumerate(CELLS):
            # The brows push the hairline down when he winces or pouts.
            tops = {('reactions', 0): (262, 262), ('reactions', 2): (262, 0), ('reactions', 3): (268, 268)}.get((name, i), (0, 0))
            face(lambda x, y: (cx + (x - FRAME[0]) / FRAME[2] * w, cy + (y - FRAME[1]) / FRAME[3] * h), *tops, .5)
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(9)), float) / 255

def upper(size, name):
    """The part of each face where dark hair means a brow or a lash."""
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    if name == 'softron':
        draw.rectangle([(330, 205), (830, 480)], fill=255)
    elif name in OPEN:
        for cx, cy, w, h in CELLS:
            place = lambda x, y: (cx + (x - FRAME[0]) / FRAME[2] * w, cy + (y - FRAME[1]) / FRAME[3] * h)
            draw.rectangle([place(330, 205), place(830, 480)], fill=255)
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(5)), float) / 255

def hairline(deep, outside):
    """Follow dark hair inward from the coat. Brows are islands, so they are never reached."""
    size = (deep.shape[1] // 2, deep.shape[0] // 2)
    half = lambda m: np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(size, Image.BILINEAR)) > 110
    hair, grown = half(deep), half(outside)
    for _ in range(70):
        wider = np.asarray(Image.fromarray(grown.astype('uint8') * 255).filter(ImageFilter.MaxFilter(3))) > 0
        wider = grown | (wider & hair)
        if (wider == grown).all():
            break
        grown = wider
    soft = Image.fromarray(((grown & hair) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3))
    return np.asarray(soft.resize((deep.shape[1], deep.shape[0]), Image.BILINEAR), float) / 255

def coat(lab, name, size):
    """Return (fur, brows): how much each pixel belongs to the coat and to facial hair."""
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    chroma, hue = np.hypot(a, b), np.degrees(np.arctan2(b, a)) % 360
    deep = ramp(-L, -.53, -.45)
    mid = ramp(-L, -.735, -.68) * ramp(hue, 41.5, 47)
    # Backlit strands glow orange or cream. Peach skin has a redder hue and less colour.
    lit = ramp(chroma, .1, .118) * ramp(hue, 52, 59) * ramp(-hue, -108, -98)
    cream = ramp(hue, 66, 71) * ramp(chroma, .045, .06) * ramp(-L, -.96, -.92)
    guess = np.maximum.reduce([deep, mid, lit, cream])
    # Colour only decides the soft border. The map settles everything else.
    bare = skin(size, name)
    inside, outside = ramp(bare, .72, .93), 1 - ramp(bare, .04, .3)
    fur = guess * (1 - inside) * (1 - outside) + outside
    brow = upper(size, name)
    fur = np.maximum(fur, deep * inside * (1 - brow))
    strands = hairline(deep, outside) * np.maximum(deep, mid)
    fur, brow = np.maximum(fur, strands), brow * (1 - strands)
    if name == 'softron':
        area = Image.new('L', size, 0)
        ImageDraw.Draw(area).polygon([(462, 648), (694, 648), (800, 742), (722, 832), (752, 970), (390, 970), (436, 832), (350, 742)], fill=255)
        shirt = (np.asarray(area) > 0) & (L > .47) & (chroma > .09) & ((hue > 60) | (chroma > .13))
        cloth = np.asarray(Image.fromarray((shirt * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7)), float) / 255
        fur = fur * (1 - cloth)
    keep = 1 - guard(size, name)
    return fur * keep, deep * inside * brow * keep

def style(kind, lab, fur, brows):
    L, a, b = lab[..., 0].copy(), lab[..., 1].copy(), lab[..., 2].copy()
    soft = np.asarray(Image.fromarray((np.clip(L, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5)), float) / 255
    strands = (L - soft) * fur
    t = np.clip((L - .16) / .7, 0, 1)
    skin = 1 - fur
    if kind == 'black':
        fur = np.maximum(fur, brows)
        skin = 1 - fur
        nl = .118 + .33 * t + .3 * t ** 2.3 + .55 * strands
        rim = ramp(t, .5, .95)
        na = .001 * (1 - rim) + a * .2 * rim
        nb = -.014 * (1 - rim) + b * .24 * rim
        sl, sa, sb = L * .985, a * .93, b * .9
    elif kind == 'gold':
        nl = .445 + .5 * t ** .8 + .5 * strands
        c = .138 - .03 * ramp(t, .62, 1)
        h = np.radians(57 + 19 * ramp(t, .1, .75))
        na, nb = c * np.cos(h), c * np.sin(h)
        sl, sa, sb = L * 1.005, a * .96, b * .94
    else:
        nl = .66 + .345 * t ** .62 + .8 * strands
        rim = ramp(t, .4, .8)
        na = -.004 * (1 - rim) + .004 * rim
        nb = -.022 * (1 - rim) + .03 * rim
        sl, sa, sb = L * 1.01, a * 1.06 + .004, b * .84
    out = np.stack([fur * nl + skin * sl, fur * na + skin * sa, fur * nb + skin * sb], -1)
    return out

def main(kinds):
    for name in ('softron', 'parts', 'faces', 'reactions', 'visemes'):
        im = Image.open(ROOT / f'{name}.webp').convert('RGBA')
        px = np.asarray(im, float) / 255
        lab = to_lab(px[..., :3])
        fur, brows = coat(lab, name, im.size)
        keep = guard(im.size, name)[..., None]
        for kind in kinds:
            rgb = to_rgb(style(kind, lab, fur, brows))
            kept = px[..., :3]
            if name == 'parts' and kind == 'snow':
                kept = to_rgb(np.stack([lab[..., 0] * .72 + .27, lab[..., 1] * .5, lab[..., 2] * .36], -1))
            rgb = kept * keep + rgb * (1 - keep)
            out = np.dstack([rgb, px[..., 3]])
            target = ROOT / 'fur' / kind
            target.mkdir(parents=True, exist_ok=True)
            Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype('uint8'), 'RGBA').save(target / f'{name}.webp', quality=84, method=6, alpha_quality=92)
            print(kind, name, (target / f'{name}.webp').stat().st_size // 1024, 'KB')

if __name__ == '__main__':
    main(sys.argv[1:] or ['black', 'gold', 'snow'])
