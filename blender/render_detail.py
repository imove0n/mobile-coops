"""Close-ups of every fitting, so the model can be judged part by part.

    "/d/blender.exe" --background --factory-startup --python-expr "
    import sys; sys.path.insert(0,'<repo>/blender')
    import render_detail; render_detail.run('<repo>/qa/showcase')"

Same fixed lighting as render_views.py - this is for looking at the geometry
and the materials, not for flattering them. Each entry is (camera, target,
lens, extras, hide): `extras` are parts added to the staged configuration,
`hide` are parts taken out of it, because the driven pop hole and the panel
that blanks its hole cannot both be on the coop.

Coordinates come from parts.py, not from guesswork: the lamp is at LAMP_C, the
inlet at POWER_C, the hatch at HATCH_X/HATCH_Z, and so on. Everything is
rendered on the WHEELS configuration, so add LIFT to anything measured off the
floor.
"""
import os

import bpy

import parts
import render_views

L = parts.LIFT
F = parts.FLOOR_Z + L
HY = parts.BODY_Y / 2
HX = parts.BODY_X / 2

# name: (camera, target, lens, extras, hide)
#
# `extras` is not optional decoration: parts.stage() shows BASE plus the
# skirt plus whatever is listed here, and `light`, `power` and `solar` are
# none of those. Two shots in this table named a fitting and passed nothing,
# so d02-exterior-lamp and d05-power-inlet have been rendering BARE WALL
# since the table was written. Found in photorealism Phase 01 while adding
# d17, which had the same fault for the same reason.
DETAILS = {
    'd01-door-furniture': ((-1.15, -2.30, 1.55), (0.42, -HY, F + 1.05), 85, (), ()),
    'd02-exterior-lamp': ((-0.55, -1.95, 2.60), (-0.32, -HY, F + 1.93), 85,
                          ('light',), ()),
    'd03-egg-hatch': ((-1.10, -2.25, 1.90), (-0.52, -HY, F + 1.15), 70, (), ()),
    'd04-window-mesh': ((2.90, -0.65, 2.05), (HX, -0.15, F + 1.32), 70, (), ()),
    'd05-power-inlet': ((2.55, 1.35, 2.35), (HX, 1.00, F + 1.56), 85,
                        ('power',), ()),
    'd06-pop-hole': ((1.25, 2.55, 1.15), (0.65, HY, F + 0.25), 70, (), ()),
    'd07-driven-pop-hole': ((2.30, 1.05, 1.15), (HX, 0.37, F + 0.18), 80,
                            ('pop_hole_auto', 'pop_hole_auto_leaf'), ('auto_blank',)),
    'd08-drawbar-hitch': ((3.70, -1.30, 1.15), (2.55, 0.0, 0.42), 70, (), ()),
    'd09-wheel': ((-2.10, -2.95, 0.90), (-0.45, -1.45, 0.33), 70, (), ()),
    'd10-predator-skirt': ((-1.45, -3.10, 0.60), (-0.35, -1.30, 0.14), 80, (), ()),
    'd11-gutter-downpipe': ((2.35, 2.60, 1.95), (1.05, HY, F + 1.35), 65, (), ()),
    'd12-solar-panel': ((1.70, -1.05, 3.55), (0.10, 0.25, F + 2.05), 60, ('solar',), ()),
    'd13-nest-and-curtain': ((0.75, 0.15, 1.45), (-0.45, -0.72, F + 0.55), 28, (), ()),
    'd14-feeder': ((0.05, 0.55, 1.35), (0.80, -0.30, F + 0.45), 35, (), ()),
    'd15-tank-and-drinker': ((-0.35, 0.05, 1.40), (0.66, 0.55, F + 0.45), 30, (), ()),
    'd16-perches-and-grid': ((0.90, 0.85, 1.55), (-0.15, 0.10, F + 0.55), 24, (), ()),
    # PR-022: the interior batten, which until this phase was not modelled.
    # Looking up and back along the ceiling from just inside the door.
    'd17-interior-lamp': ((0.62, -0.62, 1.18), (-0.10, 0.34, F + 1.80), 26,
                          ('light',), ()),
}

INSIDE = {'d13-nest-and-curtain', 'd14-feeder', 'd15-tank-and-drinker',
          'd16-perches-and-grid', 'd17-interior-lamp'}


def run(out_dir, samples=64, res=(1280, 960), only=None):
    os.makedirs(out_dir, exist_ok=True)
    parts.build_all()
    render_views.studio()
    render_views.ground()
    fill = render_views.inside_fill()

    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.view_settings.view_transform = 'Filmic'
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True

    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam

    for name, (loc, target, lens, extras, hide) in DETAILS.items():
        if only and name not in only:
            continue
        parts.stage('wheels', ('skirt',) + tuple(extras))
        for h in hide:
            o = parts.collection().objects.get(h)
            if o:
                o.hide_set(True)
        # hide_set only affects the viewport; the render reads hide_render.
        for o in parts.collection().objects:
            o.hide_render = o.hide_get()

        fill.hide_render = name not in INSIDE
        cam.data.lens = lens
        render_views._aim(cam, loc, target)
        path = os.path.join(out_dir, name + '.png')
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
        print('rendered', os.path.basename(path))
