"""Every interior assembly on its own, and then installed.

NOT render_interior.py, which is photorealism Phase 03's and does a
different job - interior close-ups with the roof left on. This one takes
the shell away so an assembly can be looked at with nothing in front of it.
The first draft of this file was written OVER that one; it was restored from
git and this is the same work under its own name.

    blender --background --factory-startup --python blender/render_assemblies.py

Phase 00 could not inspect the nest: three attempts at automatic framing put
the camera outside the coop, in a corner, and against an unlit slab. The
answer is to take the shell away rather than to fight it. Each assembly is
rendered ALONE first - front, side, rear, top, close - where nothing can be
in the way and nothing can be hidden by something else; then in place, from
the standing position the application actually uses.

Isolated shots use fit-to-bounds, which is reliable once there is no wall to
stand behind. Installed shots are placed by hand, because inside a 2.3 m
room a computed distance has nowhere to go.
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

OUT = os.path.normpath(os.path.join(HERE, '..', 'qa', 'geometry', 'interior'))
os.makedirs(OUT, exist_ok=True)

L = parts.LIFT
F = parts.FLOOR_Z + L

# assembly -> the parts that make it up
ASSEMBLIES = {
    'nest': ('nest', 'nest_lid', 'nest_lever'),
    'perches': ('perches', 'kotrost'),
    'feeder': ('feeder',),
    'water': ('water_tank',),
}
# name, direction, lens, margin
AROUND = [
    ('front', (0.15, 1.0, 0.30), 55, 1.25),
    ('side', (1.0, 0.12, 0.25), 55, 1.25),
    ('rear', (0.0, -1.0, 0.28), 55, 1.25),
    ('top', (0.10, 0.25, 1.0), 55, 1.20),
    ('close', (0.55, 0.85, 0.35), 95, 0.55),
]


def frame(objs, direction, lens, margin):
    lo = Vector((1e9, 1e9, 1e9))
    hi = Vector((-1e9, -1e9, -1e9))
    for o in objs:
        for v in o.data.vertices:
            w = o.matrix_world @ v.co
            for i in range(3):
                lo[i] = min(lo[i], w[i])
                hi[i] = max(hi[i], w[i])
    centre = (lo + hi) / 2
    radius = (hi - lo).length / 2
    half = math.atan(18.0 / lens)
    return centre + Vector(direction).normalized() * (radius * margin / math.tan(half)), centre


def swing(name, fraction):
    op = next((o for o in parts.openings() if o['part'] == name), None)
    o = parts.collection().objects.get(name)
    if not op or not o:
        return
    if 'travel' in op:
        o.matrix_world = Matrix.Translation(Vector(op['travel']) * fraction) @ o.matrix_world
        return
    piv = Vector(op['pivot'])
    ax = Vector(op['axis']).normalized()
    o.matrix_world = (Matrix.Translation(piv) @ Matrix.Rotation(op['angle'] * fraction, 4, ax)
                      @ Matrix.Translation(-piv) @ o.matrix_world)


def main():
    t0 = time.time()
    parts.build_all()
    shown = parts.stage('wheels', ('skirt', 'nest_slider'))
    render_views.studio()
    render_views.ground()
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 1400, 1050
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Filmic'
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 80
    sc.cycles.use_denoising = True
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam
    fill = render_views.inside_fill()
    col = parts.collection()
    rest = {o.name: o.matrix_world.copy() for o in col.objects}
    only = os.environ.get('ONLY', '')

    # ---- isolated -----------------------------------------------------
    fill.hide_render = False
    for aname, members in ASSEMBLIES.items():
        if only and aname not in only.split(','):
            continue
        for o in col.objects:
            o.hide_render = o.name not in members
        objs = [col.objects[n] for n in members if n in col.objects]
        if not objs:
            continue
        for view, direction, lens, margin in AROUND:
            cam.data.lens = lens
            loc, target = frame(objs, direction, lens, margin)
            render_views._aim(cam, loc, target)
            sc.render.filepath = os.path.join(OUT, 'i-%s-%s.png' % (aname, view))
            bpy.ops.render.render(write_still=True)
            print('rendered', aname, view)
        # And the one state a still of a shut lid never shows.
        if aname == 'nest':
            for k, tag in ((0.5, 'lid-half'), (1.0, 'lid-open')):
                swing('nest_lid', k)
                cam.data.lens = 55
                loc, target = frame(objs, (0.3, 0.9, 0.5), 55, 1.3)
                render_views._aim(cam, loc, target)
                sc.render.filepath = os.path.join(OUT, 'i-nest-%s.png' % tag)
                bpy.ops.render.render(write_still=True)
                print('rendered nest', tag)
                for o in col.objects:
                    if o.name in rest:
                        o.matrix_world = rest[o.name]

    # ---- installed, from where a customer actually stands -------------
    for o in col.objects:
        o.hide_render = o.name not in shown
    for p in render_views.INTERIOR_HIDE:
        o = col.objects.get(p)
        if o:
            o.hide_render = True
    fill.hide_render = False
    eye = (0.458, -0.752, F + 1.60 - parts.FLOOR_Z)
    INSTALLED = [
        ('fp-nest', (-0.60, -0.72, F + 1.15), 30),
        ('fp-perches', (-0.44, 0.34, F + 0.95), 26),
        ('fp-feeder', (0.80, -0.30, F + 0.55), 30),
        ('fp-water', (0.70, 0.55, F + 0.70), 30),
        ('fp-window', (1.152, -0.15, F + 1.32), 34),
        ('fp-ceiling', (0.10, 0.10, F + 1.95), 24),
    ]
    for name, target, lens in INSTALLED:
        if only and 'installed' not in only.split(',') and only:
            continue
        cam.data.lens = lens
        render_views._aim(cam, Vector(eye), Vector(target))
        sc.render.filepath = os.path.join(OUT, 'i-%s.png' % name)
        bpy.ops.render.render(write_still=True)
        print('rendered', name)
    print('TOTAL %.0f s' % (time.time() - t0))


main()
