"""Look inside the parts, where the collision audit cannot.

    blender --background --factory-startup --python blender/forensic.py

Writes geometry-audit/forensic.json.

WHY THIS EXISTS

blender/audit.py tests part against part, and says so plainly in its own
docstring: parts are JOINED before export, so a clash between two things
inside the same part is invisible to it. `shell` is about forty pieces, the
nest is a dozen, and every fitting added by the photorealism phases went
into an existing part. A clean audit run has never said anything at all
about any of them.

This file closes that gap. It wraps `join_part`, keeps every piece exactly
as it was before the join, and then asks of each part the question the other
audit asks of the whole coop.

WHAT IT MEASURES, AND WHY NOT FACE COUNTS

The existing audit reports how many face PAIRS overlap, which says nothing
about whether the result is visible: two panels meeting flush report
hundreds, and a bracket buried 40 mm into a wall can report a dozen. So the
number here is PENETRATION DEPTH in millimetres - how far the deepest vertex
of one piece lies inside the other, measured to the other's surface. Things
that merely touch measure near zero; things that are wrong measure what they
are wrong by.

Inside-ness is ray parity, not a normal dot product: these pieces are not
all convex and a nearest-surface test lies on a concave one.

A CAVEAT, RECORDED RATHER THAN HIDDEN

Pieces are captured BEFORE the bevel, because the bevel runs after the join.
A bevel only removes material at a corner, so it can shrink a penetration
but never create one: this over-reports slightly at the shallow end and
cannot under-report. Anything deeper than the 1.5 mm bevel is unaffected.
"""
import json
import os
import re
import random
import sys
from collections import defaultdict

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, HERE)
import parts  # noqa: E402

OUT = os.path.normpath(os.path.join(HERE, '..', 'geometry-audit'))
os.makedirs(OUT, exist_ok=True)

# Below this, two pieces are touching rather than penetrating. 0.3 mm is a
# tenth of the thinnest sheet in the model and a fifth of the bevel.
TOUCH_MM = 0.3

PIECES = defaultdict(list)          # part name -> [(piece name, verts, faces)]
_join = parts.join_part


def capture(name, objs):
    for o in objs:
        if o is None or o.type != 'MESH':
            continue
        mw = o.matrix_world
        PIECES[name].append((
            o.name,
            [tuple(mw @ v.co) for v in o.data.vertices],
            [list(f.vertices) for f in o.data.polygons],
        ))
    return _join(name, objs)


def tree(verts, faces):
    return BVHTree.FromPolygons(verts, faces, all_triangles=False, epsilon=0.0)


def inside(bvh, point, lo, hi):
    """Ray parity, from a point, in three directions; majority wins.

    One ray can graze an edge and miscount. Three, in directions that are
    not axis aligned, agree unless the geometry is genuinely degenerate -
    and when they disagree the answer is "no", because a false positive
    here becomes a reported defect that is not there.
    """
    if not all(lo[i] - 1e-6 <= point[i] <= hi[i] + 1e-6 for i in range(3)):
        return False
    votes = 0
    for d in ((0.7071, 0.5774, 0.4082), (-0.5774, 0.7071, -0.4082),
              (0.4082, -0.5774, 0.7071)):
        n = 0
        origin = Vector(point)
        direction = Vector(d)
        for _ in range(64):
            hit = bvh.ray_cast(origin + direction * 1e-5, direction, 100.0)
            if hit[0] is None:
                break
            n += 1
            origin = hit[0] + direction * 1e-5
        votes += n % 2
    return votes >= 2


def span(verts):
    return ([min(v[i] for v in verts) for i in range(3)],
            [max(v[i] for v in verts) for i in range(3)])


def overlap_boxes(a, b, pad=0.0):
    la, ha = a
    lb, hb = b
    return all(la[i] - pad <= hb[i] and lb[i] - pad <= ha[i] for i in range(3))


def depth_between(av, af, bv, bf):
    """How far the deepest vertex of A lies inside B, in metres, and where."""
    bt = tree(bv, bf)
    lo, hi = span(bv)
    worst = 0.0
    where = None
    for p in av:
        if not inside(bt, p, lo, hi):
            continue
        near = bt.find_nearest(Vector(p), 2.0)
        if near[0] is None:
            continue
        d = (Vector(p) - near[0]).length
        if d > worst:
            worst = d
            where = p
    return worst, where


def quality(o):
    """Mesh health of a finished part."""
    me = o.data
    verts = [v.co for v in me.vertices]
    out = {}

    # Zero-area and degenerate faces.
    zero = 0
    for f in me.polygons:
        if f.area < 1e-9:
            zero += 1
    out['zeroAreaFaces'] = zero

    # Vertices sharing a position. Legitimate after a join - two pieces that
    # met at a corner - but a cluster of them inside one surface is a sign
    # of geometry built twice.
    grid = defaultdict(int)
    for v in verts:
        grid[(round(v.x, 5), round(v.y, 5), round(v.z, 5))] += 1
    out['duplicateVertexPositions'] = sum(n - 1 for n in grid.values() if n > 1)

    # Loose geometry: a vertex no face uses.
    used = set()
    for f in me.polygons:
        used.update(f.vertices)
    out['looseVertices'] = len(me.vertices) - len(used)

    # Non-manifold edges: used by more than two faces. In a joined part a
    # T-junction between two pieces is normal; a high count is not.
    edges = defaultdict(int)
    for f in me.polygons:
        vs = list(f.vertices)
        for i in range(len(vs)):
            e = (min(vs[i], vs[(i + 1) % len(vs)]), max(vs[i], vs[(i + 1) % len(vs)]))
            edges[e] += 1
    out['edgesUsedByThreeOrMoreFaces'] = sum(1 for n in edges.values() if n > 2)
    out['boundaryEdges'] = sum(1 for n in edges.values() if n == 1)

    # Coplanar face pairs sitting on top of one another: the z-fighting
    # candidates. Same centroid to a third of a millimetre, parallel normals.
    # Sharpened after the first pass. "Same centroid to a millimetre and
    # parallel normals" also describes two small faces that a 1.5 mm bevel
    # put either side of a rounded arris, and it reported 358 pairs of which
    # 290 turned out to be consequences of the degenerate rings in G-004.
    # A true duplicate surface - the classic z-fighting cause - is the same
    # face built twice, so it has the same AREA as well.
    cell = {}
    coplanar = 0
    for f in me.polygons:
        c = f.center
        key = (round(c.x, 3), round(c.y, 3), round(c.z, 3))
        n = f.normal
        a = f.area
        if key in cell:
            for pn, pa in cell[key]:
                if (abs(abs(pn.dot(n)) - 1.0) < 1e-3
                        and abs(pa - a) <= 0.02 * max(pa, a, 1e-9)):
                    coplanar += 1
                    break
            cell[key].append((n, a))
        else:
            cell[key] = [(n, a)]
    out['coplanarFacePairs'] = coplanar

    out['faces'] = len(me.polygons)
    out['verts'] = len(me.vertices)
    return out


def piece_quality(verts, faces):
    """The same health questions, asked of a single piece before the join.

    A joined part says "light has 128 zero-area faces", which is a fact
    nobody can act on. A piece says which builder made them.
    """
    zero = 0
    for f in faces:
        pts = [Vector(verts[i]) for i in f]
        area = 0.0
        for k in range(1, len(pts) - 1):
            area += (pts[k] - pts[0]).cross(pts[k + 1] - pts[0]).length / 2
        if area < 1e-9:
            zero += 1
    cell = {}
    coplanar = 0
    for f in faces:
        pts = [Vector(verts[i]) for i in f]
        c = sum(pts, Vector()) / len(pts)
        n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
        if n.length < 1e-12:
            continue
        n.normalize()
        key = (round(c.x, 3), round(c.y, 3), round(c.z, 3))
        if key in cell:
            if any(abs(abs(m.dot(n)) - 1.0) < 1e-3 for m in cell[key]):
                coplanar += 1
            cell[key].append(n)
        else:
            cell[key] = [n]
    return zero, coplanar


def main():
    random.seed(7)
    parts.join_part = capture
    parts.build_all()
    parts.join_part = _join

    finished = {o.name: o for o in bpy.data.objects if o.type == 'MESH'}
    print('PARTS %d, pieces captured %d'
          % (len(PIECES), sum(len(v) for v in PIECES.values())))

    report = {'touchMm': TOUCH_MM, 'parts': {}, 'intra': [], 'quality': {}}

    for part, pieces in sorted(PIECES.items()):
        report['parts'][part] = len(pieces)
        boxes = [span(v) for _, v, _ in pieces]
        pairs = 0
        for i in range(len(pieces)):
            for j in range(i + 1, len(pieces)):
                if not overlap_boxes(boxes[i], boxes[j]):
                    continue
                ni, vi, fi = pieces[i]
                nj, vj, fj = pieces[j]
                ti, tj = tree(vi, fi), tree(vj, fj)
                hits = ti.overlap(tj)
                if not hits:
                    continue
                pairs += 1
                d1, w1 = depth_between(vi, fi, vj, fj)
                d2, w2 = depth_between(vj, fj, vi, fi)
                depth, where = (d1, w1) if d1 >= d2 else (d2, w2)
                mm = round(depth * 1000, 2)
                if mm < TOUCH_MM:
                    continue
                report['intra'].append({
                    'part': part,
                    'a': ni,
                    'b': nj,
                    'facePairs': len(hits),
                    'depthMm': mm,
                    'at': [round(c, 4) for c in (where or (0, 0, 0))],
                })
        print('  %-16s %3d pieces, %3d overlapping pairs' % (part, len(pieces), pairs))

    report['intra'].sort(key=lambda r: -r['depthMm'])

    # 643 rows is a list nobody reads. The same bracket repeated down a
    # frame, or the same tread block round a tyre, is ONE thing to judge -
    # so rows are grouped by what they are rather than by how many of them
    # there are, and each group carries its worst example to go and look at.
    def kind(n):
        n = re.sub(r'[_.]\d+$', '', n)
        n = re.sub(r'_-?\d+(_-?\d+)*$', '', n)
        return re.sub(r'\d+$', '', n)

    groups = {}
    for r in report['intra']:
        key = (r['part'], kind(r['a']), kind(r['b']))
        g = groups.setdefault(key, {
            'part': r['part'], 'a': kind(r['a']), 'b': kind(r['b']),
            'count': 0, 'worstMm': 0.0, 'example': None, 'at': None,
        })
        g['count'] += 1
        if r['depthMm'] > g['worstMm']:
            g['worstMm'] = r['depthMm']
            g['example'] = '%s / %s' % (r['a'], r['b'])
            g['at'] = r['at']
    report['groups'] = sorted(groups.values(), key=lambda g: -g['worstMm'])

    print('\nINTRA-PART PENETRATIONS deeper than %.1f mm: %d rows in %d groups'
          % (TOUCH_MM, len(report['intra']), len(report['groups'])))
    print('  %7s %5s  %-14s %-20s %-20s %s' % ('worst', 'n', 'part', 'a', 'b', 'at'))
    for g in report['groups']:
        print('  %7.2f %5d  %-14s %-20s %-20s %s'
              % (g['worstMm'], g['count'], g['part'], g['a'], g['b'], g['at']))

    # Which BUILDER made the bad faces, not just which part carries them.
    bad = []
    for part, pieces in sorted(PIECES.items()):
        for name, verts, faces in pieces:
            z, cp = piece_quality(verts, faces)
            if z or cp:
                bad.append({'part': part, 'piece': name, 'faces': len(faces),
                            'zeroArea': z, 'coplanar': cp})
    bad.sort(key=lambda r: -(r['zeroArea'] + r['coplanar']))
    report['pieceQuality'] = bad
    print('\nPIECES WITH DEGENERATE OR COPLANAR FACES: %d' % len(bad))
    print('  %-14s %-24s %6s %6s %7s' % ('part', 'piece', 'faces', 'zero', 'coplan'))
    for r in bad[:40]:
        print('  %-14s %-24s %6d %6d %7d'
              % (r['part'], r['piece'], r['faces'], r['zeroArea'], r['coplanar']))

    print('\nMESH QUALITY')
    print('  %-16s %6s %6s %6s %6s %6s %6s' %
          ('part', 'faces', 'zero', 'dupV', 'loose', 'nm>2', 'coplan'))
    for name, o in sorted(finished.items()):
        q = quality(o)
        report['quality'][name] = q
        flag = ''
        if q['zeroAreaFaces'] or q['looseVertices'] or q['coplanarFacePairs']:
            flag = '  <--'
        print('  %-16s %6d %6d %6d %6d %6d %6d%s' %
              (name, q['faces'], q['zeroAreaFaces'], q['duplicateVertexPositions'],
               q['looseVertices'], q['edgesUsedByThreeOrMoreFaces'],
               q['coplanarFacePairs'], flag))

    with open(os.path.join(OUT, 'forensic.json'), 'w', encoding='utf-8') as f:
        json.dump(report, f, indent=2)
    print('\nWROTE geometry-audit/forensic.json')


main()
