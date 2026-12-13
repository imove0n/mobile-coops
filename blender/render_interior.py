"""Interior close-ups, before and after, under the neutral studio.

Every shot is INSIDE, so the fill light is on for all of them; the roof is
left on and the camera is simply placed in the room, which is the honest way
to judge an interior - taking the roof off changes the light.
"""
import os

import bpy

import parts
import render_views

F = parts.FLOOR_Z
L = parts.LIFT                      # stage() lifts the coop on wheels

# name: (camera, target, lens, extras)
SHOTS = {
    'i1-nest': ((0.72, 0.22, 1.52 + L), (-0.60, -0.70, F + 1.20 + L), 30, ()),
    'i2-nest-shutters': ((0.32, 0.48, 1.46 + L), (-0.60, -0.62, F + 1.16 + L), 28, ()),
    'i3-perches': ((-0.95, -0.55, 1.38 + L), (-0.20, 0.55, F + 0.95 + L), 28, ()),
    'i4-grid-floor': ((0.55, -0.40, 1.25 + L), (-0.45, 0.45, F + 0.18 + L), 26, ()),
    'i5-feeder': ((0.05, 0.42, 1.05 + L), (0.80, -0.30, F + 0.52 + L), 42, ()),
    'i6-drinker': ((-0.25, -0.35, 1.30 + L), (0.58, 0.26, F + 0.45 + L), 34, ()),
    'i7-water-tank': ((-0.35, 0.00, 1.45 + L), (0.70, 0.80, F + 0.80 + L), 32, ()),
    'i8-overview': ((0.78, -0.95, 1.55 + L), (-0.35, 0.55, F + 0.75 + L), 20, ()),
    'i9-lamp-electrics': ((0.62, -0.62, 1.18 + L), (-0.10, 0.34, F + 1.80 + L), 26, ('light',)),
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
    fill.hide_render = False

    for name, (loc, target, lens, extras) in SHOTS.items():
        if only and name not in only:
            continue
        parts.stage('wheels', ('skirt',) + tuple(extras))
        for o in parts.collection().objects:
            o.hide_render = o.hide_get()
        fill.hide_render = False
        cam.data.lens = lens
        render_views._aim(cam, loc, target)
        sc.render.filepath = os.path.join(out_dir, '%s-%s.png' % (name, suffix))
        bpy.ops.render.render(write_still=True)
        print('rendered', name)
