"""Card thumbnails for the configurator's selection controls.

    "/d/blender.exe" --background --factory-startup --python-expr "
    import sys; sys.path.insert(0,'<repo>/blender')
    import render_cards; render_cards.run('<repo>/configurator/public/cards')"

These are ORIGINAL renders of our own model. The product photographs under
reference/ are Huehnerbaron's copyright and cannot be shipped in the app, so
every card image is made here instead - which also means a card always shows
the geometry the configurator will actually draw.

WebP at quality 80: a card is 320 px wide on screen and there are ten of them,
so the whole set has to cost less than the kit does.
"""
import os

import bpy

import parts
import render_views

L = parts.LIFT
F = parts.FLOOR_Z + L
HX = parts.BODY_X / 2
HY = parts.BODY_Y / 2

BASE = list(parts.BASE)
PRO = BASE + ['light', 'power']
ELITE = [p for p in PRO if p != 'auto_blank'] + [
    'solar', 'pop_hole_auto', 'pop_hole_auto_leaf',
]
LARGE = [p for p in BASE if p not in ('door', 'door_leaf')] + [
    'door_large', 'door_large_leaf',
]
SLIDER = [p for p in BASE if p != 'nest_lever'] + ['nest_slider']

# name: (parts, running, camera, target, lens, inside)
CARDS = {
    'pack-starter': (BASE, 'wheels', (4.6, -4.9, 2.7), (0.3, 0, 1.2), 50, False),
    'pack-pro': (PRO, 'wheels', (4.6, -4.9, 2.7), (0.3, 0, 1.2), 50, False),
    'pack-elite': (ELITE, 'wheels', (4.6, -4.9, 2.9), (0.3, 0, 1.25), 50, False),
    'running-skids': (BASE, 'skids', (-3.6, -4.2, 1.35), (-0.2, -0.4, 0.45), 55, False),
    'running-wheels': (BASE, 'wheels', (-3.6, -4.2, 1.45), (-0.3, -0.9, 0.5), 55, False),
    'opt-skirt': (BASE + ['skirt'], 'skids', (-2.3, -3.4, 0.95), (-0.3, -1.2, 0.2), 60, False),
    'opt-autoPopHole': (ELITE, 'wheels', (2.9, 1.1, 1.3), (HX, 0.37, F + 0.2), 60, False),
    'opt-largeDoor': (LARGE, 'wheels', (0.1, -4.4, 1.9), (0.55, -HY, F + 1.0), 45, False),
    'opt-solar': (ELITE, 'wheels', (2.4, -1.5, 3.9), (0.1, 0.2, F + 2.0), 45, False),
    'opt-nestSlider': (SLIDER, 'wheels', (0.70, 0.25, 1.50), (-0.45, -0.70, F + 0.55), 26, True),
}


def run(out_dir, samples=64, res=(640, 480), only=None):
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
    sc.render.image_settings.file_format = 'WEBP'
    sc.render.image_settings.quality = 80

    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam

    for name, (names, running, loc, target, lens, inside) in CARDS.items():
        if only and name not in only:
            continue
        shown = list(names)
        shown += ['wheels', 'drawbar'] if running == 'wheels' else ['drawbar_stowed']
        lift = parts.LIFT if running == 'wheels' else 0.0
        for o in parts.collection().objects:
            o.location.z = lift
        parts.show(shown)
        for o in parts.collection().objects:
            o.hide_render = o.hide_get()

        fill.hide_render = not inside
        cam.data.lens = lens
        render_views._aim(cam, loc, target)
        path = os.path.join(out_dir, name + '.webp')
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
        print('card', os.path.basename(path), os.path.getsize(path), 'bytes')
