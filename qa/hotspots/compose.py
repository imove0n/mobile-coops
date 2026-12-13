"""Stack the before over the after, one file per state.

Vertical rather than side by side: these frames are 1440 wide and the thing
being judged is a 26 px disc, so halving the width to fit two across would
throw away the only detail that matters.

    blender --background --factory-startup --python qa/hotspots/compose.py -- \
        qa/hotspots/before qa/hotspots/after qa/hotspots/compare
"""
import os
import sys

import bpy

args = sys.argv[sys.argv.index('--') + 1:]
before, after, out = args[0], args[1], args[2]
os.makedirs(out, exist_ok=True)

GAP = 10


def load(path):
    img = bpy.data.images.load(path)
    w, h = img.size
    px = list(img.pixels)
    bpy.data.images.remove(img)
    return w, h, px


made = 0
for f in sorted(os.listdir(before)):
    if not f.endswith('.png'):
        continue
    a = os.path.join(after, f)
    if not os.path.exists(a):
        print('no pair for', f)
        continue
    wb, hb, pb = load(os.path.join(before, f))
    wa, ha, pa = load(a)
    if (wb, hb) != (wa, ha):
        print('skip %s: %dx%d vs %dx%d' % (f, wb, hb, wa, ha))
        continue

    W, H = wb, hb + GAP + ha
    buf = [0.0] * (W * H * 4)
    # Blender images are bottom-up, so the AFTER goes in first to land on top.
    buf[0:wa * ha * 4] = pa
    base = (ha + GAP) * W * 4
    buf[base:base + wb * hb * 4] = pb
    for y in range(ha, ha + GAP):
        row = y * W * 4
        for x in range(W):
            buf[row + x * 4:row + x * 4 + 4] = [0.9, 0.11, 0.14, 1.0]

    img = bpy.data.images.new(f[:-4], W, H, alpha=False)
    img.pixels.foreach_set(buf)
    img.update()
    img.file_format = 'PNG'
    img.filepath_raw = os.path.join(out, f)
    img.save()
    bpy.data.images.remove(img)
    made += 1
    print('paired', f)
print('PAIRS', made)
