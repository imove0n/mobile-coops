"""Measure a studio render against the manufacturer's studio photograph.

Exposure in product photography is not a taste question when you have the
manufacturer's own shot of the same product: the lit wall and the shaded
wall have values, and a render either lands on them or it does not.

The targets come from 26-Q0040-SP-01-hauptbild.jpg, which has a clipped pure
white backdrop and is therefore neutrally balanced - measured in Phase 02 by
qa/photorealism/tools/sample_colour.py.

Both sides of the comparison are DISPLAY-referred: the photograph is a JPEG
and the render is a PNG written after the view transform. That is what makes
them comparable at all.
"""
import sys

import bpy

TARGET_LIT = (0.1248, 0.2159, 0.1470)
TARGET_SHADE = (0.0331, 0.0561, 0.0409)


def to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def patch(img, x0, y0, x1, y1):
    w, h = img.size
    px = list(img.pixels)
    acc = [[], [], []]
    for y in range(int(y0 * h), int(y1 * h), 2):
        for x in range(int(x0 * w), int(x1 * w), 2):
            j = ((h - 1 - y) * w + x) * 4
            for c in range(3):
                acc[c].append(to_linear(px[j + c]))
    return tuple(sorted(a)[len(a) // 2] for a in acc)


def report(path):
    img = bpy.data.images.load(path)
    # Fractions of the frame, so the patches survive a resolution change.
    lit = patch(img, 0.17, 0.57, 0.27, 0.69)     # door wall, below the hatch
    shade = patch(img, 0.55, 0.60, 0.70, 0.70)   # side wall, below the window
    sweep = patch(img, 0.02, 0.05, 0.10, 0.14)   # the cyclorama itself
    bpy.data.images.remove(img)
    for tag, got, want in (('lit', lit, TARGET_LIT), ('shade', shade, TARGET_SHADE)):
        err = [got[i] / max(want[i], 1e-6) for i in range(3)]
        print('%-6s got %.4f %.4f %.4f   want %.4f %.4f %.4f   ratio %.2f %.2f %.2f'
              % (tag, *got, *want, *err))
    print('%-6s got %.4f %.4f %.4f' % ('sweep', *sweep))
    print('contrast lit/shade  got %.2f   want %.2f'
          % (lit[1] / max(shade[1], 1e-6), TARGET_LIT[1] / TARGET_SHADE[1]))


report(sys.argv[-1])
