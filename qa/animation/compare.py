"""Did the coop come back to where it started?

Mean absolute difference per pixel, against the renderer's own noise floor.
A hash will not do this job: five screenshots of an untouched settled scene
come back as three different files.

The threshold is the noise floor times four, and the floor is measured in
the same run from two frames of a scene nobody touched - so it tracks the
machine rather than a number somebody wrote down once.
"""
import json
import os
import sys

from PIL import Image, ImageChops
import statistics

HERE = os.path.dirname(os.path.realpath(__file__))


# The 3D only.
#
# A canvas screenshot is a clip of the page, not a readback of the GL
# buffer, so it carries whatever the application draws ON the canvas: the
# open-all button, the view bar, the interior panel, the hotspot toggle.
# The first run of this comparison reported the coop failing to return
# after five cycles, and the difference image was the button relabelling
# itself. This box is the coop, clear of every overlay.
CROP = (280, 60, 1080, 660)


def mad(a, b):
    """Mean absolute difference per pixel, 0..255, over the 3D only."""
    ia = Image.open(os.path.join(HERE, a)).convert('RGB').crop(CROP)
    ib = Image.open(os.path.join(HERE, b)).convert('RGB').crop(CROP)
    if ia.size != ib.size:
        return None
    diff = ImageChops.difference(ia, ib)
    h = diff.convert('L').histogram()
    total = sum(i * n for i, n in enumerate(h))
    return total / float(ia.size[0] * ia.size[1])


base = '00-all-closed.png'
floor = mad(base, '00b-all-closed-again.png')
limit = max(floor * 4, 0.05)

rows = []
ok = True


def check(what, other, want_same=True):
    global ok
    d = mad(base, other)
    if d is None:
        rows.append('FAIL  %s: different size' % what)
        ok = False
        return
    good = (d <= limit) if want_same else (d > limit * 4)
    ok = ok and good
    rows.append('%s  %s: %.4f  (limit %.4f)'
                % ('PASS' if good else 'FAIL', what, d, limit))


rows.append('noise floor, two frames of an untouched scene: %.4f' % floor)
rows.append('threshold, four times the floor: %.4f' % limit)
rows.append('')

check('five open-and-shut cycles come back to the opening frame',
      '04-all-closed-after-five.png')
check('the coop actually opened (this must NOT match)', '02-all-open.png', want_same=False)
check('leaving the cutaway restores the exterior', '07-back-outside.png')

clicked = json.load(open(os.path.join(HERE, 'clicked.json')))['clicked']
moved, back = [], []
for part in clicked:
    a = '10-after-click-%s.png' % part
    b = '11-after-reset-%s.png' % part
    if not os.path.exists(os.path.join(HERE, a)):
        continue
    d_open = mad(base, a)
    d_back = mad(base, b)
    if d_open > limit * 4:
        moved.append(part)
        if d_back <= limit:
            back.append(part)
        else:
            rows.append('      %s did not come back after a reset: %.4f' % (part, d_back))
    elif d_back > limit:
        rows.append('      %s moved nothing, yet the view changed: %.4f' % (part, d_back))
rows.append('')
rows.append('%s  parts whose click moved something: %d (%s)'
            % ('PASS' if len(moved) >= 3 else 'FAIL', len(moved), ', '.join(moved)))
rows.append('%s  and a close-all brings every one back exactly: %d of %d'
            % ('PASS' if len(back) == len(moved) else 'FAIL', len(back), len(moved)))
ok = ok and len(moved) >= 3 and len(back) == len(moved)

d = mad('05-cutaway-shut.png', '05b-cutaway-shut-again.png')
rows.append('%s  the cutaway closes back to its own frame: %.4f (limit %.4f)'
            % ('PASS' if d <= limit else 'FAIL', d, limit))
ok = ok and d <= limit

errs = json.load(open(os.path.join(HERE, 'clicked.json')))['errors']
rows.append('%s  console errors: %d' % ('PASS' if not errs else 'FAIL', len(errs)))
ok = ok and not errs

out = '# mechanical animation regression\n\n' + '\n'.join(rows) + '\n'
open(os.path.join(HERE, 'report.md'), 'w', encoding='utf-8').write(out)
print(out)
sys.exit(0 if ok else 1)
