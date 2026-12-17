"""Mounting, duplication and winding: the three things nothing else asks.

    blender --background --factory-startup --python-expr "...; import audit_mount"

The audit harness as it stood could tell you that two parts intersect
(`audit.py`), how deeply a part intersects itself (`forensic.py`), that a
leaf clears its host through its travel (`check_attachment.py`) and that no
pair collides over a 36-step sweep (`audit_deep.py`). Three classes of
defect get past all four, and all three are things a photograph of a real
coop would show at once:

  FLOATING    a fitting attached to nothing. Every other instrument asks
              whether things touch too MUCH. A bracket that misses its wall
              by 4 mm hangs in the air, intersects nothing, and passes.

  DUPLICATE   the same piece built twice in the same place. Invisible
              except as doubled shading and a z-fight, costs its geometry
              twice, and reads as "expected" to anything that measures
              penetration - a piece penetrates its twin by its own depth.

  WINDING     a closed piece whose faces are wound inside out. With
              backface culling it is a hole; with двух-sided materials it
              is a shading fault. Blender does not complain.

Tolerances are physical, not numerical. TOUCH_MM is forensic.py's, read out
of its source rather than imported so the two instruments cannot drift
apart; FLOAT_MM is the gap at which a joint stops being a joint, and 2 mm
is generous for a product whose panels are 40.

forensic.py is NOT imported. It calls main() at module scope, so importing
it builds the coop - and the first version of this file did exactly that,
then built it again itself. Every piece had a twin at zero distance: 879
duplicates reported, all of them this harness's own, and the floating check
passed by finding each piece's own copy. A check that cannot fail is not a
check (D-104), and that is twice now.

Nothing here is exempted by name. The output is a ranked list to read.
"""
import json
import os
from collections import defaultdict

import re

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

import parts

HERE = os.path.dirname(os.path.realpath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.normpath(os.path.join(HERE, '..', 'geometry-audit'))
CONFIGS = os.path.join(ROOT, 'shots', 'configs.json')

with open(os.path.join(HERE, 'forensic.py')) as _f:
    TOUCH_MM = float(re.search(r'^TOUCH_MM = ([\d.]+)', _f.read(), re.M).group(1))

FLOAT_MM = 2.0                   # beyond this a joint is not a joint
ROUND = 5                        # 0.01 mm, for the duplicate hash

PIECES = {}
_join = parts.join_part


def capture(name, objs):
    """Hold each part's pieces as built, before they are joined."""
    PIECES[name] = [
        (o.name,
         [tuple(o.matrix_world @ v.co) for v in o.data.vertices],
         [list(f.vertices) for f in o.data.polygons])
        for o in objs if o is not None and o.type == 'MESH'
    ]
    return _join(name, objs)


def span(verts):
    xs = [v[0] for v in verts]
    ys = [v[1] for v in verts]
    zs = [v[2] for v in verts]
    return (min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs))


def boxes_near(a, b, pad):
    (a0, a1), (b0, b1) = a, b
    for i in range(3):
        if a0[i] - pad > b1[i] or b0[i] - pad > a1[i]:
            return False
    return True


def tree(verts, faces):
    return BVHTree.FromPolygons([tuple(v) for v in verts], faces,
                                all_triangles=False, epsilon=0.0)


def gap(av, af, bv, bf):
    """How far apart two pieces are, or 0 if they meet.

    Both ways, and overlap first. The first version of this sampled only
    A's vertices against B's surface, and reported the perch rungs 57.5 mm
    from their stringers, the solar panel 40 mm off its rails and the tyre
    treads 21 mm off the tyre - every one of them a piece that meets
    another ACROSS its middle, where neither has a vertex. Three false
    positives out of the first four findings, all from the same shortcut.

    Overlap settles the ones that interpenetrate; the two vertex sweeps
    settle the ones that merely touch. A joint is one or the other.
    """
    ta, tb = tree(av, af), tree(bv, bf)
    if ta.overlap(tb):
        return 0.0
    best = 1e9
    for v in av:
        hit = tb.find_nearest(v)
        if hit and hit[3] is not None:
            best = min(best, (hit[0] - Vector(v)).length)
    for v in bv:
        hit = ta.find_nearest(v)
        if hit and hit[3] is not None:
            best = min(best, (hit[0] - Vector(v)).length)
    return best


def signed_volume(verts, faces):
    """Six times the signed volume, by the divergence theorem.

    Positive for outward winding. Only meaningful on a closed surface, so
    the caller checks that first; on an open one the number is noise.
    """
    total = 0.0
    for f in faces:
        for k in range(1, len(f) - 1):
            a, b, c = verts[f[0]], verts[f[k]], verts[f[k + 1]]
            total += (a[0] * (b[1] * c[2] - b[2] * c[1])
                      - a[1] * (b[0] * c[2] - b[2] * c[0])
                      + a[2] * (b[0] * c[1] - b[1] * c[0]))
    return total


def outward_fraction(verts, faces):
    """How many faces point away from the piece's own centroid.

    A second opinion on the signed volume, and an independent one: it uses
    the face winding to build a normal and compares it with the direction
    from the centroid, where the volume test uses the triple product. They
    agree on a convex piece. Disagreement means the piece is not convex and
    neither test is worth much on it, which is itself worth knowing.
    """
    cx = sum(v[0] for v in verts) / len(verts)
    cy = sum(v[1] for v in verts) / len(verts)
    cz = sum(v[2] for v in verts) / len(verts)
    centre = Vector((cx, cy, cz))
    out = 0
    n = 0
    for f in faces:
        if len(f) < 3:
            continue
        a, b, c = (Vector(verts[f[0]]), Vector(verts[f[1]]), Vector(verts[f[2]]))
        nrm = (b - a).cross(c - a)
        if nrm.length < 1e-12:
            continue
        mid = sum((Vector(verts[i]) for i in f), Vector()) / len(f)
        n += 1
        if nrm.dot(mid - centre) > 0:
            out += 1
    return (out / n) if n else None


def closed(verts, faces):
    """Every edge used exactly twice: a closed surface, winding aside."""
    edges = defaultdict(int)
    for f in faces:
        for i in range(len(f)):
            a, b = f[i], f[(i + 1) % len(f)]
            edges[(min(a, b), max(a, b))] += 1
    return bool(edges) and all(n == 2 for n in edges.values())


def main():
    parts.join_part = capture
    parts.build_all()
    parts.join_part = _join

    flat = []           # (part, piece, verts, faces, box)
    for part, pieces in sorted(PIECES.items()):
        for name, verts, faces in pieces:
            if not verts or not faces:
                continue
            flat.append((part, name, verts, faces, span(verts)))
    print('PIECES %d in %d parts' % (len(flat), len(PIECES)))
    # The coop has 866 pieces. If this says otherwise the harness has built
    # it twice, which is how the first run of this file reported 879
    # duplicates that were its own.
    assert len(flat) < 1000, 'built twice: %d pieces' % len(flat)

    report = {'touchMm': TOUCH_MM, 'floatMm': FLOAT_MM,
              'pieces': len(flat), 'parts': len(PIECES),
              'floating': [], 'duplicate': [],
              'winding': [], 'open': []}

    # --- DUPLICATE: the same vertex set twice -------------------------
    #
    # Only where the two parts can be on the coop AT ONCE. `door` and
    # `door_large` are alternatives - no configuration has both - and
    # their hinges, seals and chamfers are the same hardware modelled in
    # each, which is not duplication, it is two variants of one door. All
    # thirteen of the first run's findings were that. Co-visibility comes
    # from the application's own enumeration in shots/configs.json, the
    # same file audit.py reads, so this cannot drift from the real rules.
    with open(CONFIGS) as f:
        covis = set()
        for c in json.load(f)['configs']:
            ps = sorted(set(c['parts']))
            for i in range(len(ps)):
                for j in range(i + 1, len(ps)):
                    covis.add((ps[i], ps[j]))
    report['coVisiblePairs'] = len(covis)

    def together(a, b):
        if a == b:
            return True
        return (min(a, b), max(a, b)) in covis

    seen = {}
    exclusive = 0
    for part, name, verts, faces, _ in flat:
        key = (len(faces), tuple(sorted(tuple(round(c, ROUND) for c in v)
                                        for v in verts)))
        if key in seen:
            other = seen[key]
            if not together(part, other[0]):
                exclusive += 1
                continue
            report['duplicate'].append({
                'part': part, 'piece': name,
                'sameAs': {'part': other[0], 'piece': other[1]},
                'verts': len(verts), 'faces': len(faces),
            })
        else:
            seen[key] = (part, name)
    report['sharedByAlternatives'] = exclusive

    # --- WINDING: closed pieces turned inside out ---------------------
    for part, name, verts, faces, _ in flat:
        if not closed(verts, faces):
            report['open'].append({'part': part, 'piece': name,
                                   'faces': len(faces)})
            continue
        vol = signed_volume(verts, faces)
        frac = outward_fraction(verts, faces)
        if vol < 0:
            report['winding'].append({
                'part': part, 'piece': name, 'faces': len(faces),
                'sixVolume': round(vol, 9),
                'facesPointingOut': None if frac is None else round(frac, 3),
            })

    # --- FLOATING: attached to nothing --------------------------------
    #
    # Candidates by padded box first, because 866 pieces is 374k pairs and
    # an exact distance on each would take longer than the whole audit.
    # The pad is generous: a piece whose box does not come within 20 mm of
    # any other piece's box cannot be within 2 mm of its surface.
    PAD = 0.020
    measured = 0
    attached = 0
    for i, (part, name, verts, faces, bx) in enumerate(flat):
        best = 1e9
        nearest = None
        for j, (part2, name2, verts2, faces2, bx2) in enumerate(flat):
            if i == j:
                continue
            if not boxes_near(bx, bx2, PAD):
                continue
            d = gap(verts, faces, verts2, faces2)
            if d < best:
                best, nearest = d, (part2, name2)
            if best * 1000 <= TOUCH_MM:
                break
        if nearest is not None:
            measured += 1
        if best * 1000 <= TOUCH_MM:
            attached += 1
        if best * 1000 > FLOAT_MM:
            report['floating'].append({
                'part': part, 'piece': name,
                'gapMm': round(best * 1000, 2) if best < 1e8 else None,
                'nearest': ('%s/%s' % nearest) if nearest else None,
                'at': [round(c, 4) for c in
                       ((bx[0][0] + bx[1][0]) / 2,
                        (bx[0][1] + bx[1][1]) / 2,
                        (bx[0][2] + bx[1][2]) / 2)],
            })

    report['floating'].sort(key=lambda r: -(r['gapMm'] or 1e9))

    # A floating check that found every piece attached has either found a
    # well-built coop or found nothing at all. Say which: how many pieces
    # it actually measured a neighbour for.
    report['measured'] = measured
    report['attached'] = attached

    print('\nDUPLICATE PIECES: %d (and %d more shared between parts that '
          'never appear together, which is not duplication)'
          % (len(report['duplicate']), report['sharedByAlternatives']))
    for r in report['duplicate'][:20]:
        print('  %-12s %-20s == %s/%s'
              % (r['part'], r['piece'], r['sameAs']['part'], r['sameAs']['piece']))

    print('\nINSIDE-OUT CLOSED PIECES: %d' % len(report['winding']))
    # `(x or 1) < 0.5` is False when x is 0.0, because 0.0 is falsy - so
    # the first run of this line said the two tests agreed on NONE of 163
    # pieces when in fact they agreed on all of them. Compare to None.
    agree = [r for r in report['winding']
             if r['facesPointingOut'] is not None and r['facesPointingOut'] < 0.5]
    print('  of which the centroid test agrees with: %d' % len(agree))
    for r in report['winding'][:20]:
        print('  %-12s %-22s %d faces  6V=%+.3e  out=%s'
              % (r['part'], r['piece'], r['faces'], r['sixVolume'],
                 r['facesPointingOut']))

    print('\nFLOATING PIECES (gap > %.1f mm): %d' % (FLOAT_MM, len(report['floating'])))
    for r in report['floating'][:30]:
        print('  %8s mm  %-12s %-20s nearest %-24s at (%.3f, %.3f, %.3f)'
              % (r['gapMm'], r['part'], r['piece'], r['nearest'] or '-', *r['at']))

    print('  measured a neighbour for %d of %d pieces; %d of them touching'
          % (measured, len(flat), attached))
    print('\n(open surfaces, not a defect in itself: %d)' % len(report['open']))

    with open(os.path.join(OUT, 'mount.json'), 'w') as f:
        json.dump(report, f, indent=2)
    print('\nWROTE geometry-audit/mount.json')


main()
