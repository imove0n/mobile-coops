"""Does a leaf stay attached to the thing it hinges on?

    blender --background --factory-startup --python blender/check_attachment.py

audit.py asks whether parts COLLIDE. Nothing in the project has ever asked
whether they stay in CONTACT - and a leaf that drifts away from its frame
as it opens is a defect no collision test can report, because drifting apart
is the opposite of colliding.

For each leaf, at each step of its travel, this measures the shortest
distance from the leaf to its host. A real hinge keeps that at zero: the
knuckles never separate. A gap that grows with the angle means the pivot is
not where the hinge is.
"""
import json
import os
import sys

import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, HERE)
import parts  # noqa: E402

OUT = os.path.normpath(os.path.join(HERE, '..', 'geometry-audit'))
STEPS = 12


def mesh(o, mat=None):
    vs = [tuple(mat @ v.co) if mat else tuple(v.co) for v in o.data.vertices]
    fs = [list(f.vertices) for f in o.data.polygons]
    return vs, fs


def nearest(av, bv, bf):
    bt = BVHTree.FromPolygons(bv, bf, all_triangles=False, epsilon=0.0)
    return min((bt.find_nearest(Vector(p), 1.0)[0] - Vector(p)).length
               for p in av
               if bt.find_nearest(Vector(p), 1.0)[0] is not None)


def axis_gap(o, piv, ax):
    """How far the hinge AXIS is from the leaf it is supposed to hinge.

    This is the question, and the first version of this file asked a
    different one. "Shortest distance from the leaf to its host, through the
    travel" grows whenever a leaf is BIGGER than its frame - which the pop
    hole's flap is, by 42 mm all round, exactly as the manufacturer's
    photograph shows it. Opening it moves its lower edge away from the frame
    because that is what opening is.

    What cannot be right is a hinge whose axis does not touch the thing it
    hinges. Rotation preserves distance to the axis, so if the axis lies on
    the leaf's hinge arris the two stay joined at every angle, and if it
    floats above the leaf the leaf swings on an invisible arm.
    """
    best = 1e9
    for v in o.data.vertices:
        d = (o.matrix_world @ v.co) - piv
        best = min(best, (d - ax * d.dot(ax)).length)
    return best * 1000


def main():
    parts.build_all()
    for o in bpy.data.objects:
        o.matrix_world = Matrix.Identity(4)
    obj = {o.name: o for o in bpy.data.objects if o.type == 'MESH'}
    rows = []
    print('%-22s %-14s %9s %9s   %s'
          % ('leaf', 'host', 'axis mm', 'host mm', 'gap to host through travel'))
    for op in parts.openings():
        leaf, host = op['part'], op['host']
        if leaf not in obj or host not in obj:
            continue
        hv, hf = mesh(obj[host])
        worst = 0.0
        series = []
        for k in range(STEPS + 1):
            f = k / STEPS
            if 'travel' in op:
                m = Matrix.Translation(Vector(op['travel']) * f)
            else:
                piv, ax = Vector(op['pivot']), Vector(op['axis']).normalized()
                m = (Matrix.Translation(piv) @ Matrix.Rotation(op['angle'] * f, 4, ax)
                     @ Matrix.Translation(-piv))
            lv, _ = mesh(obj[leaf], m)
            g = nearest(lv, hv, hf) * 1000
            series.append(round(g, 2))
            worst = max(worst, g)
        ag = (axis_gap(obj[leaf], Vector(op['pivot']), Vector(op['axis']).normalized())
              if 'pivot' in op else 0.0)
        rows.append({'leaf': leaf, 'host': host, 'worstGapMm': round(worst, 2),
                     'axisToLeafMm': round(ag, 2), 'series': series})
        print('%-22s %-14s %9.2f %9.2f   %s'
              % (leaf, host, ag, worst, series))
    rows.sort(key=lambda r: -r['axisToLeafMm'])
    with open(os.path.join(OUT, 'attachment.json'), 'w', encoding='utf-8') as f:
        json.dump({'steps': STEPS, 'rows': rows}, f, indent=2)
    print('\nWROTE geometry-audit/attachment.json')


main()
