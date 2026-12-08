"""Collide-test the kit against every configuration the app can reach.

    node audit_configs.mjs          first, to write shots/configs.json
    import audit; audit.run()       in Blender

Why this exists: the configurator lets a customer bolt options onto the coop
in combinations nobody ever renders, and a part modelled in isolation can sit
inside another part that only appears when some box is ticked. The predator
skirt ran straight through both tyres for weeks, in the DEFAULT running gear,
and nobody saw it because no screenshot happened to look at a wheel.

Three things are checked, all on the real geometry rather than on bounding
boxes, because a bounding box says the roof and the drawbar collide:

    shut        every pair of parts that can be on the coop at once
    moving      every leaf, swept through its whole travel, against the rest
    ground      the lowest point of each configuration, after its lift

ONE BLIND SPOT, worth knowing before trusting a clean run: parts are JOINED
before export, so a clash between two things inside the same part is
invisible here. The wall fitting lives inside `shell`, and ('shell',
'windows') is expected - so when that fitting grew up into the window frame
this said nothing at all. Anything added to an existing part still has to
be looked at.

A hit is NOT automatically a defect. Frames are meant to sit in walls and the
chassis is meant to pass through the shell, so the output is a ranked list to
read, not a pass/fail. EXPECTED below carries the ones that have been looked
at and are correct by design; everything else is printed loudly.
"""
import itertools
import json
import os

import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

import parts

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIGS = os.path.join(HERE, 'shots', 'configs.json')

# Pairs that intersect because that is how the thing is built. Each one has
# been looked at: a frame bedded into the panel it is screwed to, a fitting
# standing on the floor, the axle passing under the body.
EXPECTED = {
    ('roof', 'shell'), ('chassis', 'shell'), ('shell', 'windows'),
    ('nest', 'shell'), ('kotrost', 'shell'), ('shell', 'water_tank'),
    ('feeder', 'shell'), ('nest', 'windows'), ('nest', 'nest_lid'),
    ('nest', 'nest_lever'), ('nest_lid', 'shell'), ('roof', 'solar'),
    ('door', 'shell'), ('door_leaf', 'shell'), ('door', 'door_leaf'),
    ('door_large', 'shell'), ('door_large_leaf', 'shell'),
    ('door_large', 'door_large_leaf'), ('door', 'nest'), ('door_large', 'nest'),
    ('egg_hatch', 'shell'), ('egg_hatch_leaf', 'shell'),
    ('egg_hatch', 'egg_hatch_leaf'), ('egg_hatch', 'nest'),
    ('pop_hole', 'shell'), ('pop_hole_leaf', 'shell'), ('pop_hole', 'pop_hole_leaf'),
    ('pop_hole_auto', 'shell'), ('pop_hole_auto', 'pop_hole_auto_leaf'),
    ('chassis', 'pop_hole'), ('chassis', 'pop_hole_auto'),
    ('chassis', 'drawbar'), ('chassis', 'drawbar_stowed'), ('chassis', 'skids'),
    ('chassis', 'skirt'), ('chassis', 'wheels'), ('drawbar', 'skirt'),
    ('skids', 'skirt'), ('light', 'shell'), ('power', 'shell'),
    ('drawbar', 'shell'),
    ('door', 'light'), ('door_large', 'light'),
    # auto_blank fills the driven door's hole exactly, so its edges are
    # flush with the cut. Expected in the same way a frame bedded into the
    # panel it is screwed to is.
    ('auto_blank', 'shell'),
    # The egg hatch's chain stay. Drawn where it hangs with the hatch OPEN,
    # which is the only state anybody looks at it in; the quarter turn that
    # shuts the hatch lays it 0.25 m into the nest. A stay is slack shut
    # and taut open and one rigid part cannot be both, so this is a
    # deliberate compromise, recorded rather than hidden. Shut, it is
    # behind a closed hatch and cannot be seen from outside.
    ('egg_hatch_leaf', 'nest'),
}


def _tree(obj, mat=None):
    me = obj.data
    vs = [tuple(mat @ v.co) if mat else tuple(v.co) for v in me.vertices]
    return BVHTree.FromPolygons(vs, [list(f.vertices) for f in me.polygons],
                                all_triangles=False, epsilon=0.0)


def _span(obj, mat=None):
    vs = [(mat @ v.co) if mat else v.co for v in obj.data.vertices]
    return ([min(v[i] for v in vs) for i in range(3)],
            [max(v[i] for v in vs) for i in range(3)])


def _poses(op, steps=8):
    """Every position a leaf passes through, shut included."""
    if 'travel' in op:
        d = Vector(op['travel'])
        return [Matrix.Translation(d * (k / steps)) for k in range(steps + 1)]
    piv, ax = Vector(op['pivot']), Vector(op['axis']).normalized()
    return [Matrix.Translation(piv) @ Matrix.Rotation(op['angle'] * k / steps, 4, ax)
            @ Matrix.Translation(-piv) for k in range(steps + 1)]


def run(steps=8):
    if not os.path.exists(CONFIGS):
        raise SystemExit('run `node audit_configs.mjs` first - no %s' % CONFIGS)
    cfg = json.load(open(CONFIGS))

    parts.build_all()
    for o in bpy.data.objects:
        o.matrix_world = Matrix.Identity(4)
    obj = {o.name: o for o in bpy.data.objects if o.type == 'MESH'}

    # A pair only matters if some configuration shows both. door and
    # door_large never appear together, so their overlap is not a defect.
    covis = {}
    for c in cfg['configs']:
        for pair in itertools.combinations(sorted(c['parts']), 2):
            covis.setdefault(pair, c['name'])

    tree = {n: _tree(o) for n, o in obj.items()}
    leaves = {op['part']: op for op in parts.openings()}

    print('%d configurations, %d co-visible pairs, %d leaves\n'
          % (len(cfg['configs']), len(covis), len(leaves)))

    found = []
    for (a, b), example in sorted(covis.items()):
        # A leaf is tested over its whole travel, not just shut.
        if a in leaves or b in leaves:
            leaf, other = (a, b) if a in leaves else (b, a)
            n = max(len(_tree(obj[leaf], m).overlap(tree[other]))
                    for m in _poses(leaves[leaf], steps))
        else:
            n = len(tree[a].overlap(tree[b]))
        if n and (a, b) not in EXPECTED:
            found.append((n, a, b, example))

    found.sort(reverse=True)
    print('UNEXPECTED INTERSECTIONS: %d' % len(found))
    for n, a, b, example in found:
        print('  %5d faces  %-20s %-20s  e.g. %s' % (n, a, b, example))

    print('\nGROUND CLEARANCE (lowest point once the lift is applied)')
    low = []
    for c in cfg['configs']:
        z = min(_span(obj[p])[0][2] for p in c['parts'] if p in obj) + c['lift']
        who = min(((_span(obj[p])[0][2], p) for p in c['parts'] if p in obj))[1]
        low.append((round(z, 4), who, c['name']))
    for z, who, name in sorted(set(low))[:6]:
        flag = '  <-- BELOW GROUND' if z < -0.002 else ''
        print('  %7.3f  %-12s %s%s' % (z, who, name, flag))
    return found
