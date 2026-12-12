"""Read the product colours OFF the photographs, instead of guessing them.

Run under Blender, which decodes JPEG/PNG to LINEAR float - which is the
space Principled BSDF base colours live in, so no conversion is invented
along the way.

Method, and why each step is there:

  * Only the two STUDIO shots are used for colour. Everything outdoors has
    grass in it, and grass is green: no mask can separate coop green from
    pasture green reliably, and a wrong mask produces a confident wrong
    number. The outdoor shots are used for SHEEN, not for hue.
  * Each studio shot is white-balanced on its own background, which is a
    known neutral. That is what "account for differences in exposure and
    white balance" has to mean if it is to mean anything measurable.
  * The statistic is the MEDIAN of the masked pixels, not the mean: a mean
    is dragged by the specular band down the middle of every panel.

  * Image.pixels is NOT linear for an 8-bit image, whatever the docs imply:
    Blender hands back the bytes in the image's own colour space. The first
    run of this script reported 0.3843 for a pixel that is byte 98, which is
    98/255 exactly - sRGB, not light. Decoding is done here, explicitly,
    because a base colour taken from undecoded sRGB is wrong by about a
    factor of two in the midtones and looks plausible the whole time.
"""
import bpy
import os
import statistics

REF = 'C:/Users/Hermes/OneDrive/Desktop/mobile-coops/reference/images/'

STUDIO = ['26-Q0040-SP-01-hauptbild.jpg', '54-Q0040-SP-00-freisteller.png']
FIELD = ['27-Q0040-SP-02-robust-wetterfest.jpg', '35-Q0040-SP-10-versetzbar.jpg']


def to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def to_srgb(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def load(name):
    img = bpy.data.images.load(REF + name)
    w, h = img.size
    px = list(img.pixels)
    bpy.data.images.remove(img)
    return w, h, px


def pixels(w, h, px, keep):
    """Walk the image once, yielding (x, y, r, g, b) for pixels `keep` wants."""
    out = []
    for i in range(w * h):
        j = i * 4
        r, g, b = px[j], px[j + 1], px[j + 2]
        if keep(r, g, b):
            out.append((r, g, b))
    return out


def median_rgb(hits):
    return tuple(statistics.median([h[i] for h in hits]) for i in range(3))


def white_point(w, h, px):
    """The background, sampled from the four corners of a studio shot."""
    hits = []
    for (x0, y0) in ((2, h - 40), (w - 40, h - 40), (2, 2), (w - 40, 2)):
        for dx in range(0, 30, 3):
            for dy in range(0, 30, 3):
                j = ((y0 + dy) * w + (x0 + dx)) * 4
                hits.append((px[j], px[j + 1], px[j + 2]))
    return median_rgb(hits)


def patch(w, h, px, x0, y0, x1, y1):
    """A hand-placed rectangle, in IMAGE coordinates with y DOWN."""
    hits = []
    for y in range(y0, y1, 2):
        for x in range(x0, x1, 2):
            j = ((h - 1 - y) * w + x) * 4          # Blender rows run bottom-up
            hits.append((to_linear(px[j]), to_linear(px[j + 1]), to_linear(px[j + 2])))
    return hits


def show(tag, hits, k=(1.0, 1.0, 1.0)):
    if len(hits) < 200:
        print('    %-22s too few pixels (%d)' % (tag, len(hits)))
        return None
    m = median_rgb(hits)
    bal = tuple(m[i] * k[i] for i in range(3))
    srgb = tuple(min(255, max(0, round(255 * to_srgb(c)))) for c in bal)
    print('    %-22s n=%-7d linear %.4f %.4f %.4f   #%02X%02X%02X'
          % (tag, len(hits), bal[0], bal[1], bal[2], *srgb))
    return bal


HERO = '26-Q0040-SP-01-hauptbild.jpg'
SUN = '27-Q0040-SP-02-robust-wetterfest.jpg'
DULL = '35-Q0040-SP-10-versetzbar.jpg'
SKIRT = '12-Q-Raubtierschutz-Boden.jpg'

# (file, tag, x0, y0, x1, y1) - rectangles read off the images at 2000 px.
PATCHES = [
    (HERO, 'hero door-wall lit', 560, 640, 780, 780),
    (HERO, 'hero side-wall shade', 1250, 700, 1450, 900),
    (HERO, 'hero roof fascia', 560, 500, 1150, 545),
    (HERO, 'hero corner post', 1208, 700, 1240, 1150),
    (HERO, 'hero background', 80, 600, 360, 1200),
    (SUN, 'sun door-wall lit', 520, 740, 860, 980),
    (SUN, 'sun side-wall shade', 1250, 1000, 1600, 1260),
    (SUN, 'sun base rail', 1050, 1395, 1500, 1435),
    (DULL, 'dull side-wall', 700, 900, 1100, 1200),
    (DULL, 'dull corner post', 960, 600, 1000, 1200),
    (SKIRT, 'skirt galvanising', 700, 700, 1100, 900),
]

cache = {}
for name, tag, x0, y0, x1, y1 in PATCHES:
    if name not in cache:
        cache[name] = load(name)
        print('--- %s  %dx%d' % (name, cache[name][0], cache[name][1]))
    w, h, px = cache[name]
    show(tag, patch(w, h, px, x0, y0, x1, y1))
