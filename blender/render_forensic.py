"""Close-ups of the two assemblies this audit was asked about, and the
fittings the intra-part scan ranked highest.

    blender --background --factory-startup --python blender/render_forensic.py

No screenshots arrived with the brief, so the reported areas are taken from
its words - exterior hatch frames, protruding triangular metal fittings,
panel and frame intersections, the interior nesting assembly, its sloped
lid, its metal trim and its vertical supports - and the rest comes from
blender/forensic.py's ranking.

Each shot is named for what it is meant to settle, not for where the camera
happens to be. Leaves are rendered shut, part way and open, because a
fitting that is correct in two of those states and wrong in the third is the
kind of thing a still of the closed coop never shows.
"""
import math
import os
import sys
import time

import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, HERE)
import parts          # noqa: E402
import render_views   # noqa: E402

OUT = os.path.normpath(os.path.join(HERE, '..', 'qa', 'geometry', 'renders'))
os.makedirs(OUT, exist_ok=True)

L = parts.LIFT
F = parts.FLOOR_Z + L
HY = parts.BODY_Y / 2
HX = parts.BODY_X / 2

# name: (subject parts, view direction, lens, margin, extras, hide, open)
#
# The camera is NOT typed in. Every shot names the parts it is about, and
# the distance is computed from their bounding box so the subject actually
# fills the frame. The first version of this table carried hand-written
# positions and most of them missed: the hatch close-ups framed 0.54 m of a
# 1.07 m hatch, and "hatch open" was a picture of blank wall.
#
# `direction` is where the camera stands relative to the subject's centre,
# normalised here, so the numbers read as a compass rather than as metres.
SHOTS = {
    # ---- the exterior hatch, which the brief reports ------------------
    'f01-hatch-shut-three-quarter': (('egg_hatch', 'egg_hatch_leaf'), (-0.55, -1.0, 0.45), 50, 1.35, (), (), {}),
    'f02-hatch-shut-square-on': (('egg_hatch', 'egg_hatch_leaf'), (0.0, -1.0, 0.0), 50, 1.25, (), (), {}),
    'f03-hatch-shut-from-below': (('egg_hatch', 'egg_hatch_leaf'), (-0.2, -1.0, -0.6), 50, 1.4, (), (), {}),
    'f04-hatch-shut-raking': (('egg_hatch', 'egg_hatch_leaf'), (0.95, -1.0, 0.18), 65, 1.3, (), (), {}),
    'f05-hatch-part-open': (('egg_hatch', 'egg_hatch_leaf'), (-0.55, -1.0, 0.5), 50, 1.5, (), (),
                            {'egg_hatch_leaf': 0.45}),
    'f06-hatch-open': (('egg_hatch', 'egg_hatch_leaf'), (-0.55, -1.0, 0.5), 50, 1.5, (), (),
                       {'egg_hatch_leaf': 1.0}),
    'f07-hatch-open-from-above': (('egg_hatch', 'egg_hatch_leaf'), (0.0, -0.75, 1.0), 50, 1.5, (), (),
                                  {'egg_hatch_leaf': 1.0}),
    'f25-hatch-hinge-end': (('egg_hatch', 'egg_hatch_leaf'), (-1.0, -0.85, 0.25), 70, 0.9, (), (),
                            {'egg_hatch_leaf': 0.45}),

    # ---- the nesting assembly, which the brief reports ----------------
    'f08-nest-front': (('nest', 'nest_lid'), (1.0, 0.55, 0.45), 24, 1.3, (), (), {}),
    'f09-nest-side': (('nest', 'nest_lid'), (-1.0, 0.1, 0.35), 24, 1.25, (), (), {}),
    'f10-nest-lid-trim': (('nest_lid',), (0.55, 0.65, 0.9), 28, 1.3, (), (), {}),
    'f11-nest-supports': (('nest',), (0.9, -0.35, -0.25), 24, 1.3, (), (), {}),
    'f12-nest-lid-part-open': (('nest', 'nest_lid'), (0.75, 0.5, 0.75), 26, 1.4, (), (),
                               {'nest_lid': 0.5}),
    'f13-nest-lid-open': (('nest', 'nest_lid'), (0.75, 0.5, 0.75), 26, 1.4, (), (),
                          {'nest_lid': 1.0}),
    'f14-nest-approach-brackets': (('nest',), (1.0, -0.15, 0.15), 32, 0.75, (), (), {}),
    'f26-nest-lever-end': (('nest', 'nest_lever'), (1.0, 0.0, 0.3), 30, 1.0, (), (), {}),

    # ---- the triangular fittings the brief mentions -------------------
    'f15-drawbar-gussets': (('drawbar',), (0.1, -1.0, 0.55), 50, 1.25, (), (), {}),
    'f16-drawbar-hitch-block': (('drawbar',), (1.0, -0.55, 0.35), 70, 0.6, (), (), {}),
    'f17-chassis-corner': (('chassis', 'skids'), (-1.0, -1.0, 0.45), 50, 1.3, (), (), {}),

    # ---- the manual pop hole, which the attachment test flagged -------
    # blender/check_attachment.py measures its flap drifting away from its
    # frame as it opens, to 33.2 mm at full travel. These are the states
    # that measurement points at.
    'f27-pop-hole-shut': (('pop_hole', 'pop_hole_leaf'), (0.35, 1.0, 0.35), 50, 1.3, (), (), {}),
    'f28-pop-hole-half': (('pop_hole', 'pop_hole_leaf'), (0.35, 1.0, 0.35), 50, 1.5, (), (),
                          {'pop_hole_leaf': 0.5}),
    'f29-pop-hole-open': (('pop_hole', 'pop_hole_leaf'), (0.35, 1.0, 0.35), 50, 1.6, (), (),
                          {'pop_hole_leaf': 1.0}),
    'f30-pop-hole-hinge': (('pop_hole', 'pop_hole_leaf'), (-0.9, 0.9, 0.2), 70, 0.8, (), (),
                           {'pop_hole_leaf': 1.0}),

    # ---- the highest-ranked intra-part findings elsewhere -------------
    'f18-roof-downpipe-head': (('roof',), (0.8, 1.0, 0.45), 70, 0.55, (), (), {}),
    'f19-power-inlet-collar': (('power',), (1.0, 0.45, 0.35), 70, 1.5, ('power',), (), {}),
    'f20-wheel-tread': (('wheels',), (-0.5, -1.0, 0.3), 65, 1.1, (), (), {}),

    # ---- the two the mounting audit will not let go of ----------------
    #
    # parts.py says of the hub stub that it is "a stub nobody can see the
    # inboard end of anyway". Phase 04 does not take a claim like that on
    # trust: f27 looks straight down the axle line from under the coop,
    # which is where the customer's eye goes when the coop is up on its
    # wheels, and f28 puts the camera on the hub cap.
    'f30-axle-to-hub': (('wheels',), (0.25, -1.0, -0.72), 40, 1.9, ('chassis',), ('skirt',), {}),
    'f31-hub-cap': (('wheels',), (-0.1, -1.0, 0.05), 85, 0.42, (), ('skirt',), {}),
    'f21-window-reveal': (('windows',), (1.0, -0.45, 0.3), 60, 0.55, (), (), {}),
    'f22-door-window-frame': (('door_leaf',), (0.0, -1.0, 0.1), 60, 0.65, (), (), {}),
    'f23-feeder-pan-hopper': (('feeder',), (-0.85, 0.75, 0.4), 26, 1.3, (), (), {}),
    'f24-drinker-hose': (('water_tank',), (-0.9, -0.6, 0.35), 26, 1.25, (), (), {}),
}

INTERIOR = {
    'f08-nest-front', 'f09-nest-side', 'f10-nest-lid-trim', 'f11-nest-supports',
    'f12-nest-lid-part-open', 'f13-nest-lid-open', 'f14-nest-approach-brackets',
    'f23-feeder-pan-hopper', 'f24-drinker-hose', 'f26-nest-lever-end',
}


def swing(name, fraction):
    """Put a leaf part way through its travel, exactly as the app does."""
    op = next((o for o in parts.openings() if o['part'] == name), None)
    o = parts.collection().objects.get(name)
    if not op or not o:
        print('no leaf', name)
        return
    if 'travel' in op:
        o.matrix_world = Matrix.Translation(Vector(op['travel']) * fraction) @ o.matrix_world
        return
    piv = Vector(op['pivot'])
    ax = Vector(op['axis']).normalized()
    o.matrix_world = (Matrix.Translation(piv)
                      @ Matrix.Rotation(op['angle'] * fraction, 4, ax)
                      @ Matrix.Translation(-piv) @ o.matrix_world)


def main():
    t0 = time.time()
    parts.build_all()
    shown = parts.stage('wheels', ('skirt',))
    render_views.studio()
    render_views.ground()

    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 1400, 1050
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Filmic'
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 96
    sc.cycles.use_denoising = True

    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam
    fill = render_views.inside_fill()

    col = parts.collection()
    rest = {o.name: o.matrix_world.copy() for o in col.objects}

    def frame(subjects, direction, lens, margin, interior_shot=False):
        """Where to stand so the named parts fill the frame.

        The bounding box is read AFTER any leaf has been swung, so a shot of
        an open hatch frames the hatch where it actually is.
        """
        lo = Vector((1e9, 1e9, 1e9))
        hi = Vector((-1e9, -1e9, -1e9))
        for name in subjects:
            o = col.objects.get(name)
            if not o or o.type != 'MESH':
                continue
            for v in o.data.vertices:
                w = o.matrix_world @ v.co
                for i in range(3):
                    lo[i] = min(lo[i], w[i])
                    hi[i] = max(hi[i], w[i])
        centre = (lo + hi) / 2
        radius = (hi - lo).length / 2
        # 36 mm sensor; the half-angle a lens of this length sees.
        half = math.atan(18.0 / lens)
        dist = max(0.35, radius * margin / math.tan(half))
        pos = centre + Vector(direction).normalized() * dist
        # An interior subject has to be looked at from INSIDE the coop. The
        # fit alone put the nest camera 2.7 m away on the far side of the
        # +X wall, and three of those shots came back as pictures of the
        # outside of the coop. Clamped into the room, a stride off the
        # lining; the lens is what makes the subject fit from there.
        if interior_shot:
            inset = parts.PANEL_T + parts.LINING_T + 0.14
            lo_i = (-parts.BODY_X / 2 + inset, -parts.BODY_Y / 2 + inset,
                    parts.FLOOR_Z + parts.LIFT + 0.25)
            hi_i = (parts.BODY_X / 2 - inset, parts.BODY_Y / 2 - inset,
                    parts.roof_u(0.0) + parts.LIFT - 0.18)
            for i in range(3):
                pos[i] = max(lo_i[i], min(hi_i[i], pos[i]))
        return pos, centre

    only = os.environ.get('ONLY', '')
    for name, (subjects, direction, lens, margin, extras, hide, opened) in SHOTS.items():
        if only and not any(k in name for k in only.split(',')):
            continue
        for p in extras:
            o = col.objects.get(p)
            if o:
                o.hide_render = False
        for p in hide:
            o = col.objects.get(p)
            if o:
                o.hide_render = True
        interior = name in INTERIOR
        fill.hide_render = not interior
        for p in render_views.INTERIOR_HIDE:
            o = col.objects.get(p)
            if o:
                o.hide_render = interior or (p not in shown and p not in extras)
        for leaf, k in opened.items():
            swing(leaf, k)

        cam.data.lens = lens
        loc, target = frame(subjects, direction, lens, margin, interior)
        render_views._aim(cam, loc, target)
        sc.render.filepath = os.path.join(OUT, name + '.png')
        bpy.ops.render.render(write_still=True)
        print('rendered', name)

        for o in col.objects:
            if o.name in rest:
                o.matrix_world = rest[o.name]
        for p in extras:
            o = col.objects.get(p)
            if o:
                o.hide_render = p not in shown
        for p in hide:
            o = col.objects.get(p)
            if o:
                o.hide_render = p not in shown
    print('TOTAL %.0f s' % (time.time() - t0))


main()
