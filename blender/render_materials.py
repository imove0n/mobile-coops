"""Nine material close-ups under the neutral studio, for comparison.

One surface per shot, framed tight and lit the same way every time, so that
a before and an after differ only by the material. Grazing angles where the
point is a normal map: a surface lit straight on tells you nothing about its
microstructure.
"""
import os

import bpy

import parts
import render_views

F = parts.FLOOR_Z
L = parts.LIFT
HX, HY = parts.BODY_X / 2, parts.BODY_Y / 2

# name: (camera, target, lens, extras, inside)
#
# Heights include parts.LIFT. stage() raises the whole coop by 0.17 when the
# wheels are on, which is what these shots use, so a target written as
# "floor plus the drawing dimension" aims 170 mm low. It only shows on the
# tight shots - m4 framed a blank wall below the window the first time.
SHOTS = {
    'm1-panel-green': ((-2.30, 0.95, 1.55), (-HX, -0.35, F + 0.95), 85, (), False),
    'm2-galvanised': ((2.35, -2.35, 1.45), (HX, -HY, F + 1.05), 110, (), False),
    'm3-tyre': ((-1.95, -2.55, 0.74), (-0.45, -1.47, 0.30), 80, (), False),
    'm4-glazing': ((0.80, -2.35, 1.96), (0.76, -HY, F + 1.46 + L), 55, (), False),
    'm5-roof': ((0.15, -3.05, 3.40), (0.00, 0.10, 2.30 + L), 72, (), False),
    'm6-floor-ply': ((0.35, -0.55, 0.98), (-0.10, 0.25, F), 30, (), True),
    'm7-feeder': ((0.10, 0.40, 1.02), (0.80, -0.30, F + 0.52), 45, (), True),
    'm8-water': ((-0.35, 0.05, 1.40), (0.66, 0.55, F + 0.45), 30, (), True),
    'm9-solar': ((0.95, -0.65, 3.22), (0.20, 0.10, F + 2.05 + L), 90, ('solar',), False),
}


def run(out_dir, suffix, samples=96, res=(1100, 825), only=None):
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

    for name, (loc, target, lens, extras, inside) in SHOTS.items():
        if only and name not in only:
            continue
        parts.stage('wheels', ('skirt',) + tuple(extras))
        for o in parts.collection().objects:
            o.hide_render = o.hide_get()
        fill.hide_render = not inside
        cam.data.lens = lens
        render_views._aim(cam, loc, target)
        sc.render.filepath = os.path.join(out_dir, '%s-%s.png' % (name, suffix))
        bpy.ops.render.render(write_still=True)
        print('rendered', name)
