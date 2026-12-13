"""A reusable product-photography scene: cyclorama, three lights, one look.

Phase 04 of the photorealism programme.

WHY THIS IS A NEW FILE AND NOT AN EDIT TO render_views.studio().
`render_views` carries EVIDENCE lighting. It is identical for every run on
purpose, so that a difference between two render sets is a difference in the
model and nothing else - that is the whole basis on which Phases 01, 02 and
03 compared a before against an after. Changing it would make every one of
those comparisons unreproducible. So the studio lives here, beside it, and
the evidence rig is left exactly as it was.

WHAT A STUDIO IS, PHYSICALLY. Hühnerbaron photograph this coop on white with
soft, broad light. That is three things and a room:

    a large soft KEY, high and to one side, big enough that its shadow edge
    is soft at four metres;
    a broad FILL on the opposite side, about a quarter of the key, which is
    what keeps the shaded wall readable instead of black;
    a narrow RIM behind, which separates the far corner post from the
    background and is the only hard edge in the picture;
    and a CYCLORAMA - a seamless sweep from floor to back wall - which is
    what makes a product look photographed rather than composited.

The light sizes here are the real ones. A 4 x 3 m softbox at 4.5 m from a
2.4 m product is an ordinary studio setup, and it is the SIZE, not the
energy, that decides whether the shadow under the chassis reads as contact
or as a smear.

WHAT THE WORLD IS FOR. A uniform grey world gives metal nothing to reflect:
every galvanised surface mirrors the same value from every angle, roughness
stops changing anything, and the chassis reads as painted aluminium whatever
its values say. That was measured in Phase 03 of the enhancement work. So
even a neutral studio world is a GRADIENT here - bright above, darker below -
which is also what a real studio is, because the ceiling is lit and the floor
is not.
"""
import math

import bpy
from mathutils import Vector

# Sampled off the manufacturer's own studio shot and used as the calibration
# target: the lit door wall and the shaded side wall, as linear display
# values after the view transform. 26-Q0040-SP-01-hauptbild.jpg, which has a
# clipped pure-white backdrop and is therefore neutrally balanced.
TARGET_LIT = (0.1248, 0.2159, 0.1470)
TARGET_SHADE = (0.0331, 0.0561, 0.0409)

# Tuned by rendering and MEASURING, not by eye. The loop is: render the
# three-quarter view, sample the lit door wall and the shaded side wall, and
# compare them with the same patches on the manufacturer's studio shot -
# qa/photorealism/tools/calibrate.py prints the comparison.
#
# Where these settings land, against TARGET_LIT and TARGET_SHADE:
#
#     lit    0.1714 0.2195 0.1500   want 0.1248 0.2159 0.1470
#     shade  0.0423 0.0545 0.0382   want 0.0331 0.0561 0.0409
#     lit/shade contrast 4.03       want 3.85
#
# Green and blue land within a few per cent. RED runs about 1.3x the hero
# photograph's - and that is reported rather than chased, because the three
# reference photographs disagree with each other about R/G by far more than
# that (0.58 studio, 0.66 sunlit, 0.83 overcast) and this render's 0.78 sits
# inside their spread. Tuning red to one of them would be fitting noise.
KEY_W = 5800.0
FILL_W = 540.0
RIM_W = 1100.0
WORLD_STRENGTH = 0.13
EXPOSURE = -1.00
VIEW_TRANSFORM = 'AgX'
LOOK = 'AgX - Base Contrast'


def _clear():
    for o in [o for o in bpy.data.objects if o.type in {'LIGHT', 'CAMERA'}]:
        bpy.data.objects.remove(o, do_unlink=True)
    for name in ('cyc', 'evidence_ground'):
        o = bpy.data.objects.get(name)
        if o:
            bpy.data.objects.remove(o, do_unlink=True)


def _area(name, size, size_y, loc, aim, energy, spread=math.radians(180)):
    li = bpy.data.lights.new(name, 'AREA')
    li.shape = 'RECTANGLE'
    li.size, li.size_y = size, size_y
    li.energy = energy
    li.spread = spread
    o = bpy.data.objects.new(name, li)
    o.location = Vector(loc)
    o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def cyclorama(radius=5.0, back=11.0, run=34.0, half=34.0, rise=18.0, segs=16):
    """A seamless sweep: floor, a fillet, then the back wall.

    Big. The first size - 22 m half-width - showed its own left edge in the
    corner of the 70 mm fully-equipped frame as a dark wedge, because that
    is the widest shot in the set and the one that has to hold a drawbar
    reaching 2.79 m past the body. A sweep you can see the end of is a wall.

    The fillet is what removes the horizon line. Without it the coop stands
    in front of a visible corner and the picture reads as a room; with it
    there is nowhere for the eye to find the join, which is the entire point
    of a cyc wall and the reason product shots look like they float.
    """
    prof = [(-run, 0.0), (back, 0.0)]
    for i in range(1, segs + 1):
        a = math.pi / 2 * i / segs
        prof.append((back + radius * math.sin(a), radius * (1.0 - math.cos(a))))
    prof.append((back + radius, rise))

    verts, faces = [], []
    for y, z in prof:
        verts += [(-half, y, z), (half, y, z)]
    for i in range(len(prof) - 1):
        a = i * 2
        faces.append((a, a + 1, a + 3, a + 2))

    me = bpy.data.meshes.new('cyc')
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new('cyc', me)

    m = bpy.data.materials.get('cyc') or bpy.data.materials.new('cyc')
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    # Grey, not white, and NEUTRAL rather than warm. A white sweep blows out
    # beside a dark olive product and takes the roof edge with it. A warm
    # one was the first choice and it bounced warm light back onto the
    # walls: measured, it pushed the green's red up by 2% and its blue down
    # by 4%, on a product whose colour is the thing being judged. The sweep
    # is a fraction cooler than neutral, which cancels it.
    b.inputs['Base Color'].default_value = (0.420, 0.421, 0.428, 1.0)
    b.inputs['Roughness'].default_value = 0.62
    b.inputs['Specular IOR Level'].default_value = 0.35
    o.data.materials.append(m)
    bpy.context.scene.collection.objects.link(o)
    return o


def world(strength=None):
    """Neutral, and still a gradient - see the module docstring."""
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
    mapr.inputs['From Min'].default_value = 0.32
    mapr.inputs['From Max'].default_value = 0.72
    nt.links.new(mapr.outputs['Result'], ramp.inputs['Fac'])

    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.00, (0.150, 0.148, 0.144, 1.0)    # under
    e[1].position, e[1].color = 1.00, (0.880, 0.885, 0.900, 1.0)    # over
    mid = ramp.color_ramp.elements.new(0.48)
    mid.color = (0.520, 0.520, 0.522, 1.0)

    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = (WORLD_STRENGTH if strength is None
                                           else strength)
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
    return w


def lights(key=None, fill=None, rim=None):
    """Key, fill, rim - at sizes a real studio would use for a 2.4 m product."""
    aim = (0.1, 0.0, 1.15)
    # 4 x 3 m softbox, front-left and HIGH - 58 degrees up. High enough that
    # the shadow it throws goes back and under the chassis instead of
    # sideways across the sweep, which is what makes a product look placed
    # on the floor rather than pasted onto it.
    k = _area('key', 4.0, 3.0, (-4.2, -4.6, 6.6), aim, KEY_W if key is None else key)
    # Broad and low-powered, opposite side. About a sixth of the key: enough
    # to keep the shaded wall readable, not enough to erase the shadow the
    # key just made. The first setting was a quarter and it flattened both.
    f = _area('fill', 6.0, 4.0, (7.4, -4.2, 3.0), aim, FILL_W if fill is None else fill)
    # A strip behind and high, to lift the far corner post off the sweep.
    r = _area('rim', 3.0, 0.7, (2.0, 6.0, 4.6), (0.0, 0.3, 1.6),
              RIM_W if rim is None else rim)
    return k, f, r


def look(exposure=None, transform=None):
    """The view transform, and why AgX.

    Filmic was the project's default. It is fine on the green and it is NOT
    fine on this coop's galvanising: the trim is the brightest thing in frame
    by a wide margin and Filmic desaturates and flattens it on the way up, so
    spangle - the whole of Phase 02 - stops reading at exactly the exposures
    product photography uses. AgX holds its highlight roll-off far better and
    keeps the zinc's slight coolness instead of bleaching it.

    MEASURED, at the same light energies and the same exposure:

        AgX  - Base Contrast   lit G 0.2159   contrast 4.08
        Filmic                 lit G 0.2582   contrast 3.30
        target (the photo)     lit G 0.2159   contrast 3.85

    AgX lands the green exactly and holds the contrast; Filmic is 20% hot
    and flattens it. 'AgX - Punchy' was also tried and is far too dark here
    - lit G 0.1221, contrast 5.28 - because a punchy look on a product that
    is already dark olive crushes the shaded wall.

    Both are rendered and kept, under qa/photorealism/studio/, so the choice
    can be looked at rather than taken on trust.
    """
    sc = bpy.context.scene
    sc.view_settings.view_transform = VIEW_TRANSFORM if transform is None else transform
    try:
        sc.view_settings.look = LOOK if sc.view_settings.view_transform == 'AgX' else 'None'
    except TypeError:
        sc.view_settings.look = 'None'
    sc.view_settings.exposure = EXPOSURE if exposure is None else exposure
    sc.view_settings.gamma = 1.0


def build(**kw):
    """The whole scene, ready for a camera."""
    _clear()
    cyclorama()
    world()
    lights(**kw)
    look()


def inside_fill(energy=16.0):
    """One soft source for the cutaway, standing in for the interior batten."""
    o = bpy.data.objects.get('studio_inside_fill')
    if o is None:
        li = bpy.data.lights.new('studio_inside_fill', 'AREA')
        li.size, li.size_y, li.shape = 1.8, 1.4, 'RECTANGLE'
        li.energy = energy
        o = bpy.data.objects.new('studio_inside_fill', li)
        o.location = (0.0, 0.25, 2.02)
        o.rotation_euler = (math.radians(10), 0.0, 0.0)
        bpy.context.scene.collection.objects.link(o)
    return o
