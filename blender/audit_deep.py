"""The collision audit, with the gaps this phase found in it closed.

    node audit_configs.mjs          first, to write shots/configs.json
    blender --background --factory-startup --python blender/audit_deep.py

blender/audit.py is kept exactly as it is: it is the gate the whole
programme has been measured against and weakening or replacing it would
make every earlier result incomparable. This runs beside it and answers the
questions it does not ask.

FOUR DIFFERENCES

1. DEPTH, NOT FACE COUNTS. audit.py reports how many face pairs overlap,
   which says nothing about whether the result shows: two panels meeting
   flush report hundreds and a bracket buried in a wall reports a dozen.
   Here the number is how far the deepest vertex of one part lies inside
   the other, in millimetres.

2. THE EXEMPTIONS ARE MEASURED TOO. audit.py's EXPECTED set silences a pair
   completely - once ('nest','shell') is expected, any intersection between
   them is silent, including a new one of a different kind. Here every
   expected pair is measured and printed with its depth, so a change in one
   is visible even though it is not a failure.

3. A FINER SWEEP. audit.py samples a leaf's travel in 8 steps - 12.5 degrees
   at a time on the main door - and a thin obstacle can pass between two
   samples. This uses 36.

4. TWO LEAVES AT ONCE. audit.py swings one leaf against everything else at
   rest, so it has never tested the main door open against the egg hatch
   open, though both are on the same wall and a customer can have both.
"""
import itertools
import json
import os
import sys

import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, HERE)
import parts   # noqa: E402
import audit   # noqa: E402

ROOT = os.path.dirname(HERE)
CONFIGS = os.path.join(ROOT, 'shots', 'configs.json')
OUT = os.path.join(ROOT, 'geometry-audit')
os.makedirs(OUT, exist_ok=True)

STEPS = 36
LEAF_STEPS = 12
TOUCH_MM = 0.3
VERT_CAP = 4000


def tree(verts, faces):
    return BVHTree.FromPolygons(verts, faces, all_triangles=False, epsilon=0.0)


def mesh(o, mat=None):
    vs = [tuple(mat @ v.co) if mat else tuple(v.co) for v in o.data.vertices]
    fs = [list(f.vertices) for f in o.data.polygons]
    return vs, fs


def box(vs):
    return ([min(v[i] for v in vs) for i in range(3)],
            [max(v[i] for v in vs) for i in range(3)])


def inside(bvh, p, lo, hi):
    if not all(lo[i] - 1e-6 <= p[i] <= hi[i] + 1e-6 for i in range(3)):
        return False
    votes = 0
    for d in ((0.7071, 0.5774, 0.4082), (-0.5774, 0.7071, -0.4082),
              (0.4082, -0.5774, 0.7071)):
        n = 0
        o = Vector(p)
        dv = Vector(d)
        for _ in range(48):
            hit = bvh.ray_cast(o + dv * 1e-5, dv, 100.0)
            if hit[0] is None:
                break
            n += 1
            o = hit[0] + dv * 1e-5
        votes += n % 2
    return votes >= 2


def depth(av, bv, bf):
    """Deepest vertex of A inside B, in millimetres."""
    bt = tree(bv, bf)
    lo, hi = box(bv)
    step = max(1, len(av) // VERT_CAP)
    worst = 0.0
    where = None
    for p in av[::step]:
        if not inside(bt, p, lo, hi):
            continue
        near = bt.find_nearest(Vector(p), 2.0)
        if near[0] is None:
            continue
        d = (Vector(p) - near[0]).length
        if d > worst:
            worst = d
            where = p
    return round(worst * 1000, 2), where


def both_ways(av, af, bv, bf):
    d1, w1 = depth(av, bv, bf)
    d2, w2 = depth(bv, av, af)
    return (d1, w1) if d1 >= d2 else (d2, w2)


def poses(op, steps):
    if 'travel' in op:
        d = Vector(op['travel'])
        return [Matrix.Translation(d * (k / steps)) for k in range(steps + 1)]
    piv, ax = Vector(op['pivot']), Vector(op['axis']).normalized()
    return [Matrix.Translation(piv) @ Matrix.Rotation(op['angle'] * k / steps, 4, ax)
            @ Matrix.Translation(-piv) for k in range(steps + 1)]


def main():
    if not os.path.exists(CONFIGS):
        raise SystemExit('run `node audit_configs.mjs` first')
    cfg = json.load(open(CONFIGS))
    parts.build_all()
    for o in bpy.data.objects:
        o.matrix_world = Matrix.Identity(4)
    obj = {o.name: o for o in bpy.data.objects if o.type == 'MESH'}
    base = {n: mesh(o) for n, o in obj.items()}
    trees = {n: tree(*m) for n, m in base.items()}

    covis = {}
    for c in cfg['configs']:
        for pair in itertools.combinations(sorted(c['parts']), 2):
            covis.setdefault(pair, c['name'])
    leaves = {op['part']: op for op in parts.openings()}

    print('%d configurations, %d co-visible pairs, %d leaves'
          % (len(cfg['configs']), len(covis), len(leaves)))
    print('sweep %d steps (audit.py uses 8), leaf-vs-leaf %dx%d\n'
          % (STEPS, LEAF_STEPS, LEAF_STEPS))

    rows = []
    for (a, b), example in sorted(covis.items()):
        expected = (a, b) in audit.EXPECTED
        if a in leaves and b in leaves:
            worst = (0.0, None, None)
            for ka, ma in enumerate(poses(leaves[a], LEAF_STEPS)):
                av, af = mesh(obj[a], ma)
                ta = tree(av, af)
                for kb, mb in enumerate(poses(leaves[b], LEAF_STEPS)):
                    bv, bf = mesh(obj[b], mb)
                    if not ta.overlap(tree(bv, bf)):
                        continue
                    d, w = both_ways(av, af, bv, bf)
                    if d > worst[0]:
                        worst = (d, w, '%d/%d of travel' % (ka, kb))
            d, where, at = worst
            kind = 'leaf-vs-leaf'
        elif a in leaves or b in leaves:
            leaf, other = (a, b) if a in leaves else (b, a)
            ov, of = base[other]
            worst = (0.0, None, None)
            for k, m in enumerate(poses(leaves[leaf], STEPS)):
                lv, lf = mesh(obj[leaf], m)
                if not tree(lv, lf).overlap(trees[other]):
                    continue
                d, w = both_ways(lv, lf, ov, of)
                if d > worst[0]:
                    worst = (d, w, '%d/%d of travel' % (k, STEPS))
            d, where, at = worst
            kind = 'swept'
        else:
            if not trees[a].overlap(trees[b]):
                continue
            d, where = both_ways(*base[a], *base[b])
            at = 'static'
            kind = 'static'
        if d < TOUCH_MM:
            continue
        rows.append({
            'a': a, 'b': b, 'depthMm': d, 'kind': kind, 'at': at,
            'expected': expected, 'example': example,
            'where': [round(c, 4) for c in (where or (0, 0, 0))],
        })

    rows.sort(key=lambda r: -r['depthMm'])
    unexpected = [r for r in rows if not r['expected']]
    print('PENETRATIONS deeper than %.1f mm: %d, of which %d are NOT in audit.py\'s EXPECTED'
          % (TOUCH_MM, len(rows), len(unexpected)))
    print('  %8s %-12s %-20s %-20s %-16s %s' % ('depth', 'kind', 'a', 'b', 'at', 'exempt'))
    for r in rows:
        print('  %7.2f  %-12s %-20s %-20s %-16s %s'
              % (r['depthMm'], r['kind'], r['a'], r['b'], r['at'],
                 'EXPECTED' if r['expected'] else '<-- NOT EXEMPT'))

    with open(os.path.join(OUT, 'audit_deep.json'), 'w', encoding='utf-8') as f:
        json.dump({'steps': STEPS, 'leafSteps': LEAF_STEPS,
                   'touchMm': TOUCH_MM, 'rows': rows}, f, indent=2)
    print('\nWROTE geometry-audit/audit_deep.json')


main()
