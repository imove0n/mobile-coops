"""Nine fixed views of the coop, for before/after material evidence.

    "/d/blender.exe" --background --factory-startup --python-expr "
    import sys; sys.path.insert(0, '<repo>/blender')
    import render_views; render_views.run('<repo>/qa/materials', 'before')"

The lighting here is FIXED and lives in this file, not in parts.py. It is
evidence lighting: identical for every run, so a difference between two render
sets is a difference in the MATERIALS and nothing else. It is deliberately not
the app's lighting - three.js rasterises against an environment map and Cycles
path-traces, so these renders show what the material definitions say, not what
the browser will draw. Browser evidence is shot separately with Playwright.

Nothing here is exported. The ground plane and the lights live in the scene
collection; export_kit() only ever selects the 'coop_parts' collection.
"""
import math
import os

import bpy
from mathutils import Vector

import parts

# (location, target, lens). Metres, Blender axes: -Y is the door wall,
# +Y the gutter wall, +X the drawbar wall, Z up.
VIEWS = {
    '1-front':        ((0.0, -7.2, 1.70), (0.0, 0.0, 1.30), 50),
    '2-rear':         ((0.0, 7.2, 1.70), (0.0, 0.0, 1.30), 50),
    '3-left':         ((-7.6, 0.0, 1.70), (0.0, 0.0, 1.30), 50),
    '4-right':        ((8.6, 0.0, 1.70), (0.6, 0.0, 1.30), 50),
    '5-three-quarter': ((5.0, -5.4, 3.00), (0.35, 0.0, 1.20), 55),
    '6-roof':         ((1.1, -1.1, 8.20), (0.30, 0.0, 1.45), 50),
    # Taken from INSIDE the box. Hiding the roof does not open this coop:
    # the shell carries its own white ceiling, which is what the panels
    # actually have. So the camera stands in the back corner and looks at
    # the nest wall, and a soft fill stands in for the interior lamp.
    '7-interior':     ((0.95, 0.80, 1.60), (-0.40, -0.70, 0.75), 20),
    # The axle is at x = -0.45 and the wheels are OUTBOARD of the frame, at
    # y = +-(FRAME_Y/2 + WHEEL_W/2 + 0.016). Aim at the tyre, not under it.
    '8-running-gear': ((-2.70, -3.70, 1.05), (-0.50, -1.45, 0.35), 70),
    '9-mechanical':   ((-1.95, -3.40, 2.05), (-0.52, -1.15, 1.42), 85),
}

# The interior view is the only one that changes what is shown, and it does
# exactly what the app's cutaway does: the roof comes off, and the panel it
# carries comes with it.
INTERIOR_HIDE = ('roof', 'solar')
INSIDE_VIEWS = {'7-interior'}


def studio():
    """Fixed evidence lighting. Overcast daylight with a little direction."""
    for o in [o for o in bpy.data.objects if o.type in {'LIGHT', 'CAMERA'}]:
        bpy.data.objects.remove(o, do_unlink=True)

    sun = bpy.data.lights.new('key', 'SUN')
    sun.energy, sun.angle = 3.0, math.radians(3.0)
    o = bpy.data.objects.new('key', sun)
    o.rotation_euler = (math.radians(52), 0.0, math.radians(38))
    bpy.context.scene.collection.objects.link(o)

    fill = bpy.data.lights.new('fill', 'AREA')
    fill.energy, fill.size = 400.0, 6.0
    f = bpy.data.objects.new('fill', fill)
    f.location = (-6.0, 4.0, 4.0)
    f.rotation_euler = (math.radians(58), 0.0, math.radians(-130))
    bpy.context.scene.collection.objects.link(f)

    _world()


def _world():
    """Sky over ground, not a flat grey.

    This matters more than it looks. A uniform world gives a metal NOTHING to
    reflect: every galvanised surface mirrors the same grey from every angle,
    so roughness stops changing anything and the chassis reads as painted
    aluminium whatever its values say. The first pass of this rig made exactly
    that mistake and the before/after renders came out nearly identical.

    A gradient - bright sky, a horizon, dark ground - gives the metal a
    structure to break up, which is what makes galvanising look like metal.
    Sampled: sky #cdc5c8, pasture under it, off 35-...-versetzbar.jpg.
    """
    w = bpy.context.scene.world or bpy.data.worlds.new('World')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_WORLD':
            nt.nodes.remove(n)
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD')

    bg = nt.nodes.new('ShaderNodeBackground')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mapr = nt.nodes.new('ShaderNodeMapRange')

    nt.links.new(coord.outputs['Generated'], sep.inputs['Vector'])
    nt.links.new(sep.outputs['Z'], mapr.inputs['Value'])
    mapr.inputs['From Min'].default_value = 0.30
    mapr.inputs['From Max'].default_value = 0.68
    nt.links.new(mapr.outputs['Result'], ramp.inputs['Fac'])

    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.00, (0.085, 0.100, 0.062, 1.0)   # ground
    e[1].position, e[1].color = 1.00, (0.520, 0.555, 0.620, 1.0)   # sky
    mid = ramp.color_ramp.elements.new(0.46)
    mid.color = (0.700, 0.700, 0.710, 1.0)                          # horizon haze

    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 1.05
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])


def ground():
    if bpy.data.objects.get('evidence_ground'):
        return
    me = bpy.data.meshes.new('evidence_ground')
    me.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [], [(0, 1, 2, 3)])
    me.update()
    o = bpy.data.objects.new('evidence_ground', me)
    m = bpy.data.materials.get('evidence_ground') or bpy.data.materials.new('evidence_ground')
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (0.105, 0.125, 0.075, 1.0)
    b.inputs['Roughness'].default_value = 0.95
    o.data.materials.append(m)
    bpy.context.scene.collection.objects.link(o)


def inside_fill():
    """A soft lamp for the interior shot. The box is closed and the real one
    has an interior light from the Pro pack up; without this the render is a
    black rectangle and says nothing about the fittings."""
    o = bpy.data.objects.get('inside_fill')
    if o is None:
        li = bpy.data.lights.new('inside_fill', 'AREA')
        li.energy, li.size = 9.0, 1.6
        o = bpy.data.objects.new('inside_fill', li)
        o.location = (0.0, 0.35, 1.95)
        o.rotation_euler = (math.radians(14), 0.0, 0.0)
        bpy.context.scene.collection.objects.link(o)
    return o


def _aim(cam, loc, target):
    cam.location = Vector(loc)
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def run(out_dir, tag, engine='CYCLES', samples=64, res=(1280, 960), running='wheels',
        extras=('skirt',), only=None):
    """Build, stage one configuration, and render the nine views."""
    os.makedirs(out_dir, exist_ok=True)
    parts.build_all()
    shown = parts.stage(running, extras)
    studio()
    ground()

    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Filmic'
    if engine == 'CYCLES':
        sc.render.engine = 'CYCLES'
        sc.cycles.device = 'CPU'
        sc.cycles.samples = samples
        sc.cycles.use_denoising = True
    else:
        sc.render.engine = 'BLENDER_EEVEE'
        sc.eevee.taa_render_samples = samples

    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam

    fill = inside_fill()
    written = []
    for name, (loc, target, lens) in VIEWS.items():
        if only and name not in only:
            continue
        interior = name in INSIDE_VIEWS
        fill.hide_render = not interior
        for p in INTERIOR_HIDE:
            o = parts.collection().objects.get(p)
            if o:
                o.hide_render = interior or (p not in shown)
        cam.data.lens = lens
        _aim(cam, loc, target)
        path = os.path.join(out_dir, '%s-%s.png' % (name, tag))
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
        written.append(path)
        print('rendered', os.path.basename(path), os.path.getsize(path), 'bytes')

    for p in INTERIOR_HIDE:
        o = parts.collection().objects.get(p)
        if o:
            o.hide_render = False
    return written
