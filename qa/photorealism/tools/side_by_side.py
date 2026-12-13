"""Paste a before and an after into one image, with a divider.

A pair of files in a folder is a comparison only if somebody opens both at
once. One file is a comparison you can put in a report.

    blender --background --factory-startup --python side_by_side.py -- \
        <dir> <before-suffix> <after-suffix> <out-dir>
"""
import os
import sys

import bpy

args = sys.argv[sys.argv.index('--') + 1:]
src, before, after, out = args[0], args[1], args[2], args[3]
os.makedirs(out, exist_ok=True)

GAP = 12


def load(path):
    img = bpy.data.images.load(path)
    w, h = img.size
    px = list(img.pixels)
    bpy.data.images.remove(img)
    return w, h, px


made = 0
for f in sorted(os.listdir(src)):
    if not f.endswith('-%s.png' % before):
        continue
    stem = f[:-len('-%s.png' % before)]
    b = os.path.join(src, f)
    a = os.path.join(src, '%s-%s.png' % (stem, after))
    if not os.path.exists(a):
        continue
    wb, hb, pb = load(b)
    wa, ha, pa = load(a)
    if (wb, hb) != (wa, ha):
        print('skip %s: %dx%d vs %dx%d' % (stem, wb, hb, wa, ha))
        continue

    W, H = wb + GAP + wa, hb
    buf = [0.0] * (W * H * 4)
    for y in range(H):
        row = y * W * 4
        for x in range(wb):
            s = (y * wb + x) * 4
            d = row + x * 4
            buf[d:d + 4] = pb[s:s + 4]
        for x in range(wa):
            s = (y * wa + x) * 4
            d = row + (wb + GAP + x) * 4
            buf[d:d + 4] = pa[s:s + 4]
        for x in range(wb, wb + GAP):
            d = row + x * 4
            buf[d:d + 4] = [0.08, 0.08, 0.08, 1.0]

    img = bpy.data.images.new(stem, W, H, alpha=False)
    img.pixels.foreach_set(buf)
    img.update()
    img.file_format = 'PNG'
    img.filepath_raw = os.path.join(out, '%s--%s-vs-%s.png' % (stem, before, after))
    img.save()
    bpy.data.images.remove(img)
    made += 1
    print('paired', stem)
print('PAIRS', made)
