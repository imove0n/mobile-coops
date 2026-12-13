"""The thirteen reference renders the Phase 04 brief asks for.

Longer lenses than the evidence rig uses. Industrial product photography is
shot at 70-135 mm from a distance, not at 35 mm up close: a short lens puts
convergence into the corner posts and makes a 2.4 m box look like a shed
seen from the garden. The two exceptions are the interior cutaway, which is
inside a 2.3 m room and has nowhere to stand, and the fully-equipped shot,
which has to fit a drawbar reaching 2.79 m past the body.
"""
import os

import bpy

import parts
import studio
from render_views import _aim

F = parts.FLOOR_Z
L = parts.LIFT

# name: (camera, target, lens, running, extras, mode)
#   mode: '' exterior · 'cutaway' lid off, interior fill on
VIEWS = {
    's01-three-quarter':  ((8.2, -8.8, 4.0), (0.35, 0.0, 1.20 + L), 85, 'wheels', ('skirt',), ''),
    's02-three-quarter-opposite': ((-7.6, 8.2, 3.9), (-0.25, 0.0, 1.20 + L), 85, 'wheels', ('skirt',), ''),
    's03-front':          ((0.0, -10.4, 1.95), (0.0, 0.0, 1.30 + L), 85, 'wheels', ('skirt',), ''),
    's04-rear':           ((0.0, 10.4, 1.95), (0.0, 0.0, 1.30 + L), 85, 'wheels', ('skirt',), ''),
    's05-left':           ((-11.0, 0.0, 1.95), (0.0, 0.0, 1.30 + L), 85, 'wheels', ('skirt',), ''),
    's06-right':          ((12.0, 0.0, 1.95), (0.55, 0.0, 1.30 + L), 85, 'wheels', ('skirt',), ''),
    's07-roof':           ((2.1, -2.3, 11.6), (0.25, 0.0, 1.50 + L), 85, 'wheels', ('skirt',), ''),
    's08-chassis':        ((4.3, -5.1, 0.85), (-0.30, -0.40, 0.42 + L), 95, 'wheels', ('skirt',), ''),
    's09-wheel':          ((-2.45, -3.30, 0.95), (-0.45, -1.47, 0.30), 110, 'wheels', ('skirt',), ''),
    's10-door':           ((1.15, -4.30, 1.95), (0.76, -1.15, 1.18 + L), 105, 'wheels', ('skirt',), ''),
    's11-window':         ((4.00, -1.10, 2.35), (1.20, -0.15, 1.57 + L), 100, 'wheels', ('skirt',), ''),
    # From the BACK, so the roll-away nest is across the room rather than
    # behind the near wall: it stands against the door wall, and a cutaway
    # that hides the nest shows the one fitting customers ask about least.
    's12-interior-cutaway': ((2.35, 5.10, 5.45), (-0.30, -0.35, 0.90 + L), 55, 'wheels', ('skirt',), 'cutaway'),
    # Everything, and the drawbar is out: the hitch reaches x = 2.79, so the
    # frame has to be 4.2 m wide before anything else is considered.
    's13-fully-equipped': ((8.6, -8.8, 4.1), (0.75, 0.0, 1.20 + L), 70, 'wheels',
                           ('skirt', 'solar', 'light', 'power'), ''),
}

CUTAWAY_HIDE = ('roof', 'solar')


def open_the_lid():
    """Take the CEILING off as well as the roof - presentation only.

    Hiding `roof` does not open this coop. The shell carries its own white
    ceiling, because the panels really do, so a camera above a roofless coop
    looks straight down at a blank white lid. The evidence rig side-steps
    this by standing the camera inside; a cutaway cannot.

    NOT a boolean. The first version cut the ceiling out with an EXACT
    difference and the result was a green box twice the height of the coop:
    `shell` is forty-odd separate pieces joined into one mesh - four panels,
    four linings, a floor, a ceiling, trims and a hundred loose screw heads -
    and an exact solver has no defensible answer on geometry like that.
    part_shell's own cuts work because they happen BEFORE the join, on single
    closed walls.

    So the faces are simply deleted. A face whose centre is above the
    ceiling's lowest point and inside the line of the linings is ceiling, and
    nothing else in this part is. The clearance is 30 mm, which both keeps
    the white inner skin on the walls - the first attempt took it off, and
    the cutaway looked into a green box, which is exactly what the inside of
    this coop is not - and leaves a rim of ceiling, as a cutaway drawing has.

    Presentation only: export_kit() builds its own scene from parts.py, and
    this is redone from scratch on every run.
    """
    import bmesh
    shell = parts.collection().objects.get('shell')
    if shell is None:
        return 0
    ix = parts.BODY_X / 2 - parts.PANEL_T - 0.030
    iy = parts.BODY_Y / 2 - parts.PANEL_T - 0.030
    z0 = parts.roof_u(parts.BODY_Y / 2) - 0.030

    bm = bmesh.new()
    bm.from_mesh(shell.data)
    doomed = []
    for f in bm.faces:
        c = f.calc_center_median()
        if c.z > z0 and abs(c.x) < ix and abs(c.y) < iy:
            doomed.append(f)
    bmesh.ops.delete(bm, geom=doomed, context='FACES')
    bm.to_mesh(shell.data)
    bm.free()
    shell.data.update()
    return len(doomed)


def run(out_dir, tag, samples=160, res=(1600, 1200), only=None, transform=None,
        exposure=None, rig='studio'):
    """Render the set. rig='studio' is Phase 04; rig='evidence' is the old
    lighting, kept so the before/after pair isolates the LIGHT and nothing
    else."""
    os.makedirs(out_dir, exist_ok=True)
    parts.build_all()
    if rig == 'studio':
        studio.build()
        if transform is not None or exposure is not None:
            studio.look(exposure=exposure, transform=transform)
        fill = studio.inside_fill()
    else:
        import render_views
        render_views.studio()
        render_views.ground()
        fill = render_views.inside_fill()
        bpy.context.scene.view_settings.view_transform = 'Filmic'
        bpy.context.scene.view_settings.exposure = 0.0

    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.film_transparent = False
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True

    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam

    cut_done = False
    for name, (loc, target, lens, running, extras, mode) in VIEWS.items():
        if only and name not in only:
            continue
        parts.stage(running, extras)
        for o in parts.collection().objects:
            o.hide_render = o.hide_get()
        if mode == 'cutaway':
            for p in CUTAWAY_HIDE:
                o = parts.collection().objects.get(p)
                if o:
                    o.hide_render = True
            if not cut_done:
                print('  lid off:', open_the_lid(), 'faces')
                cut_done = True
        fill.hide_render = mode != 'cutaway'
        cam.data.lens = lens
        _aim(cam, loc, target)
        sc.render.filepath = os.path.join(out_dir, '%s-%s.png' % (name, tag))
        bpy.ops.render.render(write_still=True)
        print('rendered', name)
