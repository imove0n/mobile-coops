"""
Huehnerbaron Huehnermobil Q0040 - the kit of parts.

Each entry in BUILDERS is one joined object, exported as one glTF node, and
the configurator shows or hides it. Nothing is placed by the app: every part
is modelled where it belongs, so the runtime never does assembly maths.

    import parts; parts.build_all()        everything, for a look
    parts.preview('wheels')                one configuration, staged

ORIENTATION, settled from the photographs rather than assumed:

    -Y   the FRONT: the tall wall, the door and the egg hatch
    +Y   the BACK:  the low wall, the gutter, the downpipe, the MANUAL flap
                   - which is on EVERY coop, driven door or not
    +X   the DRAWBAR wall; the inlet, and the DRIVEN pop-hole door when it
         is ordered; otherwise auto_blank fills its hole
    -X   the far side; the axle sits towards this end

13-Q40-Deichsel.jpg settles the towing axis. The drawbar stows flat against
a TRAPEZOID wall, and the two ski tips show at that wall's bottom corners -
so the runners point at the camera, across the slope. Towing is along X and
the roof falls across it. An earlier pass had the runners 90 degrees out.

Sources: reference/spec-huehnerbaron-40.md for every stated dimension,
reference/images/ for everything else. A figure read off a photo says so.
"""
import math

import bpy

import materials
import detail
import textures

# ------------------------------------------------------------ the body --

BODY_X = 2.40          # the door elevation, side to side
BODY_Y = 2.30          # front to back - the direction the roof falls
PANEL_T = 0.040        # 40 mm sandwich panel

# "Masse Boden (aussen) 2,73 x 2,74" is the chassis, and the two numbers are
# reached by different things: the runners are 2.74 long along X, and the
# base frame spans 2.73 across Y, wider than the body, which is why the
# galvanised platform shows under the green in every photo.
FRAME_X = 2.50
FRAME_Y = 2.73
SKID_LEN = 2.74
FRAME_H = 0.12
STEEL_T = 0.05

FLOOR_Z = 0.25
FLOOR_T = 0.018        # 18 mm Siebdruckplatte
WALL_FOOT = 0.15       # panels run down past the floor to the frame

# Clear heights are stated exactly. The stated outside heights (2.42 / 1.98)
# would put the floor at 0.28 front and 0.22 back, so the two sets disagree
# by a few cm. Clear height decides whether you can stand up inside, so it
# wins; outside lands at 2.40 / 2.02.
CLEAR_FRONT = 2.10
CLEAR_BACK = 1.72

RIB_PITCH, RIB_W, RIB_D = 0.100, 0.022, 0.005
SEAM_W, SEAM_D = 0.018, 0.005      # the joint between two panel courses

OVER_FRONT, OVER_BACK, OVER_SIDE = 0.16, 0.10, 0.05
ROOF_T = 0.05
GUTTER_R = 0.045

# Openings on the door wall, measured off 26-Q0040-SP-01-hauptbild.jpg.
#
# Not by eye this time. The galvanised trim is bright and desaturated where
# the green is neither, so the jambs can be found by scanning a row of
# pixels; the two corner posts and the panel joint at the half-way mark give
# three correspondences, which is enough to fit the perspective along the
# wall and read the rest off in metres. That fit returns the door opening as
# 0.801 m - DOOR_W, arrived at independently - so it can be trusted for the
# two things it says were wrong:
#
#   door opening   1.561 -> 2.362 m from the left corner, i.e. hard against
#                  the right-hand corner post, not 0.34 m in from it
#   egg hatch      0.037 -> 1.082 m, a 1.045 m frame, not 0.84 m
#
# The hatch width is its own corroboration: at 1.045 m it spans the whole
# roll-away nest behind it (1.07 m), which is what a family nest needs if a
# hand is to reach the length of the trough.
DOOR_W, DOOR_H = 0.80, 1.95
# 1.10, not 1.26. On 86 the door runs from about 50% of the wall to the
# corner post, which is 1.10 wide; 1.26 was a guess at "a wider leaf" and
# it put the leaf's edge hard against the egg hatch - the audit has been
# carrying that contact as expected for days. Moving the hatch to where the
# nest says it goes would have driven the two through each other.
DOOR_LARGE_W = 1.10                 # the "grosse Tuer" option
DOOR_X1 = 1.16                      # right edge of the opening, off the corner
DOOR_WIN = (0.40, 0.44, 1.46)
# The top corners of the door surround are cut off at 45 degrees. It is the
# one thing about this coop you could sketch from memory.
DOOR_CHAMFER = 0.105
# The egg hatch sits further along the wall than this had it. Two things
# say so and they agree.
#
# 86, the hero shot: the hatch runs from about 10% to 48% of the door wall,
# and this had it at 3% to 44% - the whole thing a wall-thickness too far
# into the corner, which is what you can see as a bare strip of green down
# the left side that is not there on the real one.
#
# And the NEST, which is the reason the hatch exists: it spans 1.7% to 48.3%
# of the same wall. A hatch you reach the eggs through should finish where
# the nest finishes, and the photograph's 48% is the nest's 48.3%. It did
# not - it stopped 0.11 short, so the far end of the roll-away was behind
# panel. Lining its right edge up with the end of the nest puts its left
# edge at 9.6%, which is the photograph's 10%.
HATCH_W, HATCH_H, HATCH_Z, HATCH_X = 0.98, 0.22, 1.15, -0.52


def door_cx(width):
    """Centre of a door leaf of this width.

    Both leaves hang from the SAME hinge, hard by the corner post, so a
    wider one grows inboard rather than sliding across. Centring each on a
    fixed DOOR_X instead would push the 1.26 m leaf 0.19 m past the corner.
    """
    return DOOR_X1 - width / 2
WIN_W, WIN_H, WIN_Z, WIN_Y = 1.37, 0.58, 1.32, -0.15
# The Ausstiegsklappe sits further forward than an earlier pass had it, and
# its sill is on the floor: 34-...-ausstiegsklappe.jpg looks straight through
# the opening at the floor and the red bell drinker standing on it.
#
# The height is off 08-Q40--Tuer.jpg, which is this flap standing open: the
# opening is plainly taller than it is wide, not the near-square an earlier
# pass had. No figure is published, so it is read against the known 0.35
# width and rounded.
POP_W, POP_H, POP_X = 0.35, 0.50, 0.65
# The flap overhangs its frame by 42.5 mm all round - 34-Q0040-SP-09-
# ausstiegsklappe.jpg shows exactly that, a panel noticeably larger than the
# hole it covers - so the strap hinge's knuckle sits on the flap's own
# top-outer arris, which is where that photograph puts it: a plate screwed
# to the wall above the frame with the knuckle at the frame's head.
#
# It used to be 30 mm proud of the wall and 15.5 mm ABOVE the flap's top
# edge, so the flap swung on an invisible arm and walked 33 mm away from its
# frame on the way open. G-001; measured by blender/check_attachment.py.
POP_FLAP_OH = POP_H + 0.085          # the flap's height, frame included
POP_HINGE_Y = 0.048                  # proud of the wall: the flap's outer face
POP_HINGE_Z = POP_H / 2 + POP_FLAP_OH / 2    # above FLOOR_Z: the flap's top edge

# The two pop holes are NOT the same hole, and they are not even on the same
# wall. The manual flap is on the BACK wall beside the downpipe (76); the
# DRIVEN door is on the DRAWBAR wall, and the small dark fitting that used
# to be modelled there was it all along - foreshortened, at distance, in a
# photograph of the other wall. Measuring that as a separate 0.18 x 0.14
# vent was an invention; its 40 x 80 px is a ratio of 0.50, and the driven
# door in 78 is 145 x 300, a ratio of 0.48.
#
# So the driven opening is its own size: taller and narrower than the flap's,
# read off 78 against an assumed 0.50 height.
AUTO_W, AUTO_H, AUTO_Y = 0.26, 0.36, 0.37
AUTO_DOOR_W, AUTO_DOOR_H = AUTO_W + 0.025, AUTO_H + 0.040
AUTO_CTRL_H = AUTO_W * 0.65

# How far it lifts: enough to uncover the hole, with a little over. At this
# height the window no longer caps it - raised, the door reaches 1.05 and
# the window frame starts at 1.245.
AUTO_LIFT = AUTO_H + 0.040



# How far the white inner skin stands off the panel it lines. The walls are
# green outside and WHITE RIBBED INSIDE (17-Q40-grosse-Tuer.jpg, and the spec
# says so in as many words) - and once a door can be opened, the lining is
# what you look at through the hole, so it has to be cut like the panel.
LINING_T = 0.008

# The exterior lamp. Measured on the same fitted perspective as the door and
# the hatch, it spans 1.08 -> 1.44 m from the left corner. But that
# photograph is of a STANDARD-door coop, and the LARGE door's opening starts
# at 1.10 m from the same corner - so on a large-door coop the lamp would be
# buried 90 mm inside the leaf, which the audit duly found.
#
# It cannot go up: 150 mm of wall between the door head and the wall top,
# and the lamp is 162 mm tall. So it moves along to 0.88 m from the corner,
# clear of either door. BioGreen to confirm where it really goes on a
# large-door build; the measured 1.26 m demonstrably cannot be it.
#
# The width comes out at 0.36 m and the height at 0.17, but both are read
# through the studio shot's bloom, which adds about the same amount all
# round. Discounting it leaves a flatter oval than the first attempt: this
# is a 300 x 160 fitting, not 255 x 175.
LAMP_W, LAMP_H, LAMP_D = 0.300, 0.162, 0.105
LAMP_C = (-0.32, FLOOR_Z + 1.93)    # x along the door wall, and height

# The 230 V inlet on the drawbar wall: a stock IP65 four-module enclosure,
# about 150 x 215 mm, with the blue CEE connector slung under it. Hard by the
# corner post and the downpipe, as 13-Q40-Deichsel.jpg has it.
POWER_W, POWER_H, POWER_D = 0.150, 0.215, 0.100
POWER_C = (1.00, FLOOR_Z + 1.56)    # y along the wall, and height

# Running gear. The wheels lower to lift the runners clear, so choosing them
# raises the whole coop; the app reads LIFT out of the manifest.
WHEEL_R, WHEEL_W = 0.285, 0.190
AXLE_X = -0.45
LIFT = 0.17
DRAWBAR_REACH = 1.42                # stated

# The colours moved to materials.py in Phase 03, and they are NOT repeated
# here. Two copies of the same figure is how a model and its documentation
# part company - the same reason the hinges live in openings() and nowhere
# else. The dark olive, which the hero render boosts and the site photographs
# do not, is materials.GREEN.
GREEN = materials.GREEN
ROOF_GREEN = materials.ROOF_GREEN
ZINC = materials.ZINC
WHITE = materials.WHITE
PLY = materials.PLY
RUBBER = materials.RUBBER

COLLECTION = 'coop_parts'


# ------------------------------------------------------------- helpers --

def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes):
        if m.users == 0:
            bpy.data.meshes.remove(m)
    c = bpy.data.collections.get(COLLECTION)
    if c:
        bpy.data.collections.remove(c)


def collection():
    c = bpy.data.collections.get(COLLECTION)
    if c is None:
        c = bpy.data.collections.new(COLLECTION)
        bpy.context.scene.collection.children.link(c)
    return c


def mat(name, rgb, rough=0.6, metal=0.0):
    """Kept as a thin alias: materials live in materials.py since Phase 03."""
    return materials.mat(name, rgb, rough=rough, metal=metal)


def M():
    """PBR with tileable maps, generated here and shipped in the GLB.

    The definitions moved to materials.py in Phase 03 so the material work
    could be reviewed and reverted without a line of geometry moving. The
    keys are unchanged.

    Until Phase 02 of the photorealism programme this returned flat values
    and said so: "every surface here is painted steel or galvanising, which
    glTF carries as plain base colour, roughness and metalness". That was
    true and it was also the limit of it. What a value cannot do is VARY
    across a surface, and the three things that most say "manufactured" -
    zinc spangle, the orange peel in a powder coat, and the mesh pressed
    into a Siebdruck floor - are all variation. textures.py generates them
    as tileable maps; nothing is downloaded and no photograph is projected.
    """
    return materials.build(textures.ensure())


def mesh_obj(name, verts, faces, material=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if material:
        o.data.materials.append(material)
    return o


def box(name, size, centre, material=None):
    sx, sy, sz = size
    cx, cy, cz = centre
    v = [(cx - sx / 2, cy - sy / 2, cz - sz / 2), (cx + sx / 2, cy - sy / 2, cz - sz / 2),
         (cx + sx / 2, cy + sy / 2, cz - sz / 2), (cx - sx / 2, cy + sy / 2, cz - sz / 2),
         (cx - sx / 2, cy - sy / 2, cz + sz / 2), (cx + sx / 2, cy - sy / 2, cz + sz / 2),
         (cx + sx / 2, cy + sy / 2, cz + sz / 2), (cx - sx / 2, cy + sy / 2, cz + sz / 2)]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4),
         (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return mesh_obj(name, v, f, material)


def plate_x(name, profile, x, t, material=None):
    """A flat plate of thickness t facing along x, cut to a (y, z) profile.

    The profile runs anticlockwise seen from +x - that is, +y before +z -
    so the two caps and the rim all come out wound outward. box() builds
    its faces in exactly this pattern, bottom reversed and top forward.

    Handedness here is invisible in the outline, which is what makes it
    dangerous: 163 pieces sat in precisely the right place with their
    normals pointing into the solid until audit_mount.py measured the
    signed volume of every closed piece in the kit.
    """
    n = len(profile)
    verts = ([(x - t / 2, y, z) for y, z in profile] +
             [(x + t / 2, y, z) for y, z in profile])
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    return mesh_obj(name, verts, faces, material)


def bar_between(name, p0, p1, w, h, material=None, up=(0.0, 0.0, 1.0)):
    """A box spanning p0..p1, built already oriented.

    Setting rotation_euler on an object made by mesh_obj would swing it about
    the world origin, not its own centre: the vertices carry the position and
    the origin stays at (0, 0, 0). So the angle goes into the vertices.
    """
    from mathutils import Vector
    a, b = Vector(p0), Vector(p1)
    d = (b - a).normalized()
    u = Vector(up)
    if abs(d.dot(u)) > 0.99:
        u = Vector((1.0, 0.0, 0.0))
    s = d.cross(u).normalized()
    # d.cross(s), NOT s.cross(d). The frame (s, t, d) has to be right
    # handed or every face built from it comes out wound inside out, and
    # for a symmetric w x h section that is invisible in the outline: the
    # box sits in exactly the same place with its normals pointing in.
    # 163 pieces were built that way - every chain link, chamfer, drawbar
    # leg, brace and coupling lever in the kit - until audit_mount.py
    # measured the signed volume of each closed piece and found them all
    # negative. Flipping t mirrors a section that is symmetric about it,
    # so NO vertex moves; only the winding changes.
    t = d.cross(s).normalized()
    verts = []
    for p in (a, b):
        for su, tu in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            verts.append(tuple(p + s * (su * w / 2) + t * (tu * h / 2)))
    faces = [(3, 2, 1, 0), (4, 5, 6, 7)]
    for i in range(4):
        j = (i + 1) % 4
        faces.append((i, j, 4 + j, 4 + i))
    return mesh_obj(name, verts, faces, material)


def recalc(o):
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    o.select_set(False)


def revolve(name, profile, centre, axis='y', segs=24, material=None, smooth=True):
    """Spin a closed (radius, offset-along-axis) profile - tyres, pipes, hubs."""
    cx, cy, cz = centre
    n = len(profile)
    verts = []
    for s in range(segs):
        a = 2 * math.pi * s / segs
        c, si = math.cos(a), math.sin(a)
        for r, t in profile:
            if axis == 'y':
                verts.append((cx + r * c, cy + t, cz + r * si))
            elif axis == 'x':
                verts.append((cx + t, cy + r * c, cz + r * si))
            else:
                verts.append((cx + r * c, cy + r * si, cz + t))
    faces = []
    for s in range(segs):
        s2 = (s + 1) % segs
        for i in range(n):
            j = (i + 1) % n
            # A profile edge with BOTH ends on the axis sweeps nothing: all
            # four corners of the quad land on the centre line and the face
            # has no area. The lamp's backplate profile begins (0.000,
            # 0.000) and ends (0.000, -0.016), so the closing edge joined
            # two points at radius zero and every one of its 32 segments
            # made one - 32 degenerate faces, which the bevel then turned
            # into 128. Found by blender/forensic.py; G-004.
            if profile[i][0] < 1e-6 and profile[j][0] < 1e-6:
                continue
            faces.append((s * n + i, s * n + j, s2 * n + j, s2 * n + i))
    o = mesh_obj(name, verts, faces, material)
    recalc(o)
    if smooth:
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.shade_smooth()
        o.select_set(False)
    return o


def sweep(name, path, r_out, r_in=None, segs=16, material=None, smooth=True):
    """A pipe swept along a centreline, for the ones that bend.

    revolve() gives a straight pipe or a whole torus, and a bend that leaves
    one and runs into the other is neither. The cross-section frame is
    carried ALONG the path rather than rebuilt at each station, so the tube
    cannot flip where the path turns through vertical - which is exactly
    where a downpipe bend does its turning.

    r_in makes it hollow, so the mouth reads as an open pipe end.
    """
    from mathutils import Matrix, Vector
    pts = [Vector(p) for p in path]
    n = len(pts)
    tan = []
    for i in range(n):
        d = pts[1] - pts[0] if i == 0 else (
            pts[-1] - pts[-2] if i == n - 1 else pts[i + 1] - pts[i - 1])
        tan.append(d.normalized())

    up = Vector((0.0, 0.0, 1.0))
    if abs(tan[0].dot(up)) > 0.99:
        up = Vector((1.0, 0.0, 0.0))
    nrm = [tan[0].cross(up).normalized()]
    for i in range(1, n):
        ax = tan[i - 1].cross(tan[i])
        v = nrm[-1]
        if ax.length > 1e-9:
            v = Matrix.Rotation(tan[i - 1].angle(tan[i]), 4, ax.normalized()) @ v
        nrm.append((v - tan[i] * v.dot(tan[i])).normalized())

    radii = (r_out,) if r_in is None else (r_out, r_in)
    ring = len(radii) * segs
    verts = []
    for p, t, u in zip(pts, tan, nrm):
        b = t.cross(u).normalized()
        for r in radii:
            for s in range(segs):
                a = 2 * math.pi * s / segs
                verts.append(tuple(p + u * (r * math.cos(a)) + b * (r * math.sin(a))))

    faces = []
    for i in range(n - 1):
        for w in range(len(radii)):
            a0, a1 = i * ring + w * segs, (i + 1) * ring + w * segs
            for s in range(segs):
                s2 = (s + 1) % segs
                faces.append((a0 + s, a0 + s2, a1 + s2, a1 + s))
    if len(radii) == 2:                      # annulus across each open end
        for i in (0, n - 1):
            a0, a1 = i * ring, i * ring + segs
            for s in range(segs):
                s2 = (s + 1) % segs
                faces.append((a0 + s, a0 + s2, a1 + s2, a1 + s))
    else:
        faces.append(tuple(range(segs)))
        faces.append(tuple(range((n - 1) * ring, (n - 1) * ring + segs)))

    o = mesh_obj(name, verts, faces, material)
    recalc(o)                                 # sorts the winding out for us
    if smooth:
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.shade_smooth()
        o.select_set(False)
    return o


def squash(o, about, sx=1.0, sy=1.0, sz=1.0):
    """Scale a finished mesh about a point, in place.

    Setting o.scale would scale about the WORLD origin, because mesh_obj and
    revolve both leave the object's origin at (0, 0, 0) and carry the
    position in the vertices. Same trap as rotation - see bar_between.

    This is how an oval dome gets built: a dome IS a surface of revolution,
    and an oval one is that same dome squashed.
    """
    ax, ay, az = about
    for v in o.data.vertices:
        v.co.x = ax + (v.co.x - ax) * sx
        v.co.y = ay + (v.co.y - ay) * sy
        v.co.z = az + (v.co.z - az) * sz
    o.data.update()
    return o


def spin(o, about, axis, angle):
    """Rotate a finished mesh about a point, in place.

    o.rotation_euler would swing it about the WORLD origin, for the same
    reason squash() exists: the origin stays at (0, 0, 0) and the position
    lives in the vertices. This is also exactly what the app does to a
    hinged leaf - see openings() - just baked in instead of animated.
    """
    from mathutils import Matrix, Vector
    piv = Vector(about)
    rot = Matrix.Rotation(angle, 4, Vector(axis).normalized())
    for v in o.data.vertices:
        v.co = piv + rot @ (v.co - piv)
    o.data.update()
    return o


def cut(obj, cutter):
    bpy.context.view_layer.objects.active = obj
    m = obj.modifiers.new('cut', 'BOOLEAN')
    m.object = cutter
    m.operation = 'DIFFERENCE'
    m.solver = 'EXACT'
    bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


# ------------------------------------------------------------- the arris --
# Real folded sheet steel does not have a mathematically sharp edge. Every
# arris carries a small radius, and that radius catches a thin highlight line
# down its whole length. It is the first thing the eye reads as metal, and its
# absence is the single strongest "this is CG" tell in the close-up renders -
# stronger than the placeholder door handle or the untextured surfaces.
#
# ONE segment, not two or three. A 1.5 mm chamfer seen at product distance
# reads the same as a rounded edge and costs a third of the geometry; this
# model has to stay inside a 400 KB kit budget.
#
# Clamping matters more than the width. The skirt is 8 mm sheet, the window
# guard is 4 mm wire and the panel ribs are 5 mm deep: an unclamped 1.5 mm
# bevel eats straight through them. use_clamp_overlap caps the width at what
# the geometry can take, and the overrides below start smaller still.
#
# An angle limit of 35 degrees means only real corners are touched. The
# revolved parts - tyres, hopper, downpipe - are smooth-shaded with facet
# angles well under that, so their barrels are left alone and only their
# cut ends get an edge.
BEVEL_W = 0.0015
BEVEL_SEGMENTS = 1
BEVEL_ANGLE = math.radians(35)

# Parts whose geometry is finer than the default width can survive.
BEVEL_OVERRIDE = {
    # Zero means skip, and these two are skipped on a cost argument rather
    # than a visual one. The window guard is a lattice of 4 mm wire and the
    # droppings grid a lattice of 16 mm slats: between them they were buying
    # 4,100 faces - a sixth of the whole model - for a chamfer nobody can
    # resolve at any distance the coop is ever seen from.
    'windows': 0.0,             # 4 mm welded mesh
    'kotrost': 0.0,             # 16 mm slats
    'skirt': 0.0008,            # 8 mm galvanised sheet
    'light': 0.0008,            # moulded lamp, already small
    'power': 0.0008,            # enclosure, RCD, MCB
    'nest': 0.0010,             # trays and the slitted curtain
    'feeder': 0.0010,
    'nest_slider': 0.0010,
    'nest_lever': 0.0010,
}


# A one-segment chamfer is a FACET until something tells the renderer it is
# meant to be a radius. Flat-shaded, the 1.5 mm band reads as a third face
# with a hard line each side of it - in the close-ups it looked like a
# bevelled cut, which is what it is, rather than like folded sheet.
#
# Fifty degrees is chosen, not default. A chamfer on a right angle leaves two
# 45 degree transitions: above 45 they soften and the band carries a gradient
# instead of a line. A real corner that was never bevelled - the window
# guard, the droppings grid - is still 90 and stays sharp. Panel ribs come in
# at 48.7 degrees, so they soften too, which is correct: rolled sandwich
# panel ribs have no arris either.
#
# WEIGHTED_NORMAL is what keeps the flats flat. Averaging a 1.5 mm band's
# normal equally with a 2 m panel's would tilt the panel; weighting by face
# area leaves the panel alone and puts the whole gradient in the band, which
# is what a radius does.
SMOOTH_ANGLE = math.radians(50)


def smooth_part(o, angle=SMOOTH_ANGLE):
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        e.smooth = (len(e.link_faces) == 2 and e.calc_face_angle(3.15) < angle)
    bm.to_mesh(o.data)
    bm.free()
    try:
        md = o.modifiers.new('weighted', 'WEIGHTED_NORMAL')
        md.keep_sharp = True
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=md.name)
    except Exception as exc:                      # pragma: no cover
        print('  weighted normals unavailable on %s: %s' % (o.name, exc))
    return o


def bevel_part(o, width=None, segments=BEVEL_SEGMENTS):
    """Put a radius on the corners, then bake it in.

    Applied rather than left as a modifier: the exporter writes evaluated
    meshes, but the audit reads o.data directly, and a bevel the collision
    test cannot see is a bevel that is not really there.
    """
    w = BEVEL_W if width is None else width
    if w <= 0:
        return o
    m = o.modifiers.new('arris', 'BEVEL')
    m.width = w
    m.segments = segments
    m.limit_method = 'ANGLE'
    m.angle_limit = BEVEL_ANGLE
    m.use_clamp_overlap = True
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)
    return o


def uv_world(o):
    """A box projection in METRES, chosen per VERTEX so nothing splits.

    One UV unit is one metre everywhere, which is what lets each material
    pick its own tile size through a Mapping node instead of every part
    needing its own unwrap.

    The axis is taken from the VERTEX normal, not the face normal, and every
    loop on a vertex gets the same pair. That one choice is worth about
    140 KB in the shipped kit. A per-face box projection is the textbook
    answer and it is discontinuous at every edge where the dominant axis
    changes - which, on a model assembled from several thousand small boxes,
    is nearly every edge. glTF cannot store a discontinuity except by
    duplicating the vertex, so the exporter splits, and the split costs the
    POSITION and the NORMAL again as well as the UV. Measured: 220,640 bytes
    for the per-face version against 215,332 for the entire geometry.

    What it costs instead is a little skew. Where three faces meet at a
    corner the vertices there may project on different axes, so the mapping
    inside those faces is no longer affine and the texture warps slightly.
    Every map here is tileable noise with no horizon and no lettering, so
    there is nothing in them for a warp to spoil - and the one map that does
    have structure, the PV cell grid, sits on a flat slab whose vertices all
    agree.

    Written out rather than run through bpy.ops.uv.cube_project: the
    operator wants an edit-mode context a --background run does not reliably
    have, and it cannot be told to decide per vertex anyway.
    """
    me = o.data
    uv = me.uv_layers.get('world') or me.uv_layers.new(name='world')
    coords = []
    for v in me.vertices:
        nx, ny, nz = abs(v.normal[0]), abs(v.normal[1]), abs(v.normal[2])
        ax = 0 if nx >= ny and nx >= nz else (1 if ny >= nz else 2)
        c = v.co
        coords.append((c.y, c.z) if ax == 0 else
                      (c.x, c.z) if ax == 1 else (c.x, c.y))
    for li, loop in enumerate(me.loops):
        uv.data[li].uv = coords[loop.vertex_index]
    return o


def join_part(name, objs):
    """One object per part, which is one glTF node the app can toggle."""
    objs = [o for o in objs if o is not None]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = o.data.name = name
    bpy.ops.object.select_all(action='DESELECT')
    col = collection()
    for c in list(o.users_collection):
        c.objects.unlink(o)
    col.objects.link(o)
    bevel_part(o, BEVEL_OVERRIDE.get(name))
    smooth_part(o)
    uv_world(o)
    return o


def roof_u(y):
    """Underside of the roof at depth y. One plane; the front (-Y) is tall."""
    t = (y + BODY_Y / 2) / BODY_Y
    return FLOOR_Z + CLEAR_FRONT + t * (CLEAR_BACK - CLEAR_FRONT)


def rib_section(length, seam=True):
    """(u, v) across a panel: shallow ribs, and the joint between courses.

    The ribs stand proud; the seam is a groove the other way. Panels come
    about 1.15 m wide, so a 2.30 m wall is two of them and the joint shows
    as a vertical line down the middle in every photograph.
    """
    n = max(1, int(round(length / RIB_PITCH)))
    p = length / n
    feats = [(i * p + p / 2, RIB_W / 2, RIB_D) for i in range(n)]

    if seam and length > 0.6:
        c = length / 2
        # Drop any rib the seam would land on, rather than cutting one in half.
        feats = [f for f in feats if abs(f[0] - c) > SEAM_W / 2 + RIB_W / 2]
        feats.append((c, SEAM_W / 2, -SEAM_D))
    feats.sort()

    pts = [(0.0, 0.0)]
    for c, hw, d in feats:
        chamfer = min(abs(d), hw * 0.4)
        pts += [(c - hw, 0.0), (c - hw + chamfer, d),
                (c + hw - chamfer, d), (c + hw, 0.0)]
    pts.append((length, 0.0))
    return pts


def wall(name, origin, along, outward, length, z_bot, z0, z1, material, thick=None):
    """A ribbed panel: `thick` deep in the `outward` direction, ribs outward.

    The inner linings are the same shape as the panels they face, just
    thinner and turned round, so they share this rather than being flat
    slabs - the inside of a real one is ribbed too.
    """
    ax, ay = along
    ox, oy = outward
    t = PANEL_T if thick is None else thick
    loop = [(u, t + v) for u, v in rib_section(length)] + [(length, 0.0), (0.0, 0.0)]
    verts, n = [], len(loop)
    for top in (False, True):
        for u, v in loop:
            x = origin[0] + ax * u + ox * v
            y = origin[1] + ay * u + oy * v
            verts.append((x, y, z0 + (z1 - z0) * (u / length) if top else z_bot))
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    return mesh_obj(name, verts, faces, material)


def frame(name, w, h, centre, axis, material, t=0.035, d=0.030):
    cx, cy, cz = centre
    if axis == 'y':
        return [box(name + '_t', (w + 2 * t, d, t), (cx, cy, cz + h / 2 + t / 2), material),
                box(name + '_b', (w + 2 * t, d, t), (cx, cy, cz - h / 2 - t / 2), material),
                box(name + '_l', (t, d, h), (cx - w / 2 - t / 2, cy, cz), material),
                box(name + '_r', (t, d, h), (cx + w / 2 + t / 2, cy, cz), material)]
    return [box(name + '_t', (d, w + 2 * t, t), (cx, cy, cz + h / 2 + t / 2), material),
            box(name + '_b', (d, w + 2 * t, t), (cx, cy, cz - h / 2 - t / 2), material),
            box(name + '_l', (d, t, h), (cx, cy - w / 2 - t / 2, cz), material),
            box(name + '_r', (d, t, h), (cx, cy + w / 2 + t / 2, cz), material)]


# The predator guard's aperture, read off 15-Q-Fenster.jpg: about nine
# squares across the 580 mm opening. This was built at 26 mm, which is a
# finer mesh than the photograph shows AND more geometry than the coarse one
# costs. Both arguments point the same way for once.
MESH_PITCH = 0.058
MESH_WIRE_R = 0.0021                # 4 mm wire


def grid_mesh(name, w, h, centre, material, pitch=MESH_PITCH, bar=None):
    """Welded mesh as real ROUND wire - a textured plane never reads right."""
    return detail.wire_mesh(name, w, h, centre, material, pitch,
                            r=MESH_WIRE_R if bar is None else bar / 2)


# --------------------------------------------------------------- parts --

def part_shell(m):
    """Walls, floor, linings and all the galvanised trim: always present."""
    hx, hy = BODY_X / 2, BODY_Y / 2
    zf, zb = roof_u(-hy), roof_u(hy)
    wz = FLOOR_Z - WALL_FOOT
    out = []

    w_front = wall('wall_front', (-hx, -hy + PANEL_T), (1, 0), (0, -1), BODY_X, wz, zf, zf, m['green'])
    w_back = wall('wall_back', (hx, hy - PANEL_T), (-1, 0), (0, 1), BODY_X, wz, zb, zb, m['green'])
    w_left = wall('wall_left', (-hx + PANEL_T, -hy), (0, 1), (-1, 0), BODY_Y, wz, zf, zb, m['green'])
    w_right = wall('wall_right', (hx - PANEL_T, hy), (0, -1), (1, 0), BODY_Y, wz, zb, zf, m['green'])

    # The inner skin. Same panels turned round: ribbed, WHITE, standing off
    # the green by LINING_T. The handedness (along x outward) is kept the
    # same as the panel each one faces, or the normals come out inverted and
    # the lining reads as a hole.
    ix, iy = hx - PANEL_T, hy - PANEL_T
    lw = BODY_X - 2 * PANEL_T
    l_front = wall('lin_front', (ix, -hy + PANEL_T), (-1, 0), (0, 1), lw, FLOOR_Z, zf, zf,
                   m['white'], thick=LINING_T)
    l_back = wall('lin_back', (-ix, hy - PANEL_T), (1, 0), (0, -1), lw, FLOOR_Z, zb, zb,
                  m['white'], thick=LINING_T)
    l_left = wall('lin_left', (-hx + PANEL_T, iy), (0, -1), (1, 0), BODY_Y - 2 * PANEL_T,
                  FLOOR_Z, zb, zf, m['white'], thick=LINING_T)
    l_right = wall('lin_right', (hx - PANEL_T, -iy), (0, 1), (-1, 0), BODY_Y - 2 * PANEL_T,
                   FLOOR_Z, zf, zb, m['white'], thick=LINING_T)

    # Every opening is cut through the panel AND its lining. Missing the
    # lining used to be invisible, because nothing opened; now the door
    # swings and an uncut lining would be a blank wall behind it.
    def pierce(targets, size, centre):
        for i, w in enumerate(targets):
            cut(w, box('c%d' % i, size, centre))

    # The widest door variant is cut, so either leaf drops into the hole.
    pierce((w_front, l_front), (DOOR_LARGE_W, 0.4, DOOR_H),
           (door_cx(DOOR_LARGE_W), -hy, FLOOR_Z + DOOR_H / 2))
    pierce((w_front, l_front), (HATCH_W, 0.4, HATCH_H), (HATCH_X, -hy, FLOOR_Z + HATCH_Z))
    for w, l, sx in ((w_left, l_left, -1), (w_right, l_right, 1)):
        pierce((w, l), (0.4, WIN_W, WIN_H), (sx * hx, WIN_Y, FLOOR_Z + WIN_Z))
    pierce((w_back, l_back), (POP_W, 0.4, POP_H), (POP_X, hy, FLOOR_Z + POP_H / 2))
    # The driven door is a different hole in a different wall, so the shell
    # carries both. Whichever variant is not chosen brings a blanking panel
    # with it - see part_pop_hole and part_pop_hole_auto - because a shell
    # cannot be cut per configuration.
    pierce((w_right, l_right), (0.4, AUTO_W, AUTO_H), (hx, AUTO_Y, FLOOR_Z + AUTO_H / 2))
    out += [w_front, w_back, w_left, w_right, l_front, l_back, l_left, l_right]

    out.append(box('floor', (BODY_X, BODY_Y, FLOOR_T), (0, 0, FLOOR_Z - FLOOR_T / 2), m['ply']))

    # The ceiling. The roof is a sandwich panel like the walls, so its inner
    # skin is white too - and through an open door you look straight along
    # it. Without this the top of the doorway is a black band.
    cz0, cz1 = roof_u(-iy) - 0.001, roof_u(iy) - 0.001
    cv = [(-ix, -iy, cz0 - LINING_T), (ix, -iy, cz0 - LINING_T),
          (ix, iy, cz1 - LINING_T), (-ix, iy, cz1 - LINING_T),
          (-ix, -iy, cz0), (ix, -iy, cz0), (ix, iy, cz1), (-ix, iy, cz1)]
    out.append(mesh_obj('ceiling', cv,
                        [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4),
                         (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m['ceiling']))

    for sx in (-1, 1):
        for sy in (-1, 1):
            h = roof_u(sy * hy) - wz
            tag = ('r' if sx > 0 else 'l') + ('b' if sy > 0 else 'f')
            out.append(box('corner_%s_a' % tag, (0.085, 0.012, h),
                           (sx * (hx - 0.042), sy * (hy + 0.004), wz + h / 2), m['zinc']))
            out.append(box('corner_%s_b' % tag, (0.012, 0.085, h),
                           (sx * (hx + 0.004), sy * (hy - 0.042), wz + h / 2), m['zinc']))
    for sy in (-1, 1):
        out.append(box('base_trim_y%d' % sy, (BODY_X + 0.03, 0.022, 0.085),
                       (0, sy * (hy + 0.009), wz + 0.042), m['zinc']))
    for sx in (-1, 1):
        out.append(box('base_trim_x%d' % sx, (0.022, BODY_Y + 0.03, 0.085),
                       (sx * (hx + 0.009), 0, wz + 0.042), m['zinc']))

    # The screws. PR-003: in 26-...-hauptbild.jpg you can count every one of
    # them down the corner posts, and in 12-Q-Raubtierschutz-Boden.jpg they
    # are the brightest thing in the frame. They are what makes galvanised
    # trim read as screwed-on sheet rather than a painted stripe - and this
    # is the ONLY place they are added. The brief warns against bolts put
    # on to raise the detail count, so there are none anywhere a photograph
    # does not show them.
    for sx in (-1, 1):
        for sy in (-1, 1):
            h = roof_u(sy * hy) - wz
            tag = ('r' if sx > 0 else 'l') + ('b' if sy > 0 else 'f')
            out += detail.screw_run('cs_%s_a' % tag,
                                    (sx * (hx - 0.042), sy * (hy + 0.011), wz + 0.06),
                                    (sx * (hx - 0.042), sy * (hy + 0.011), wz + h - 0.06),
                                    (0, sy, 0), m['zinc'], pitch=0.33)
            out += detail.screw_run('cs_%s_b' % tag,
                                    (sx * (hx + 0.011), sy * (hy - 0.042), wz + 0.06),
                                    (sx * (hx + 0.011), sy * (hy - 0.042), wz + h - 0.06),
                                    (sx, 0, 0), m['zinc'], pitch=0.33)
        out += detail.screw_run('bs_x%d' % sx,
                                (sx * (hx + 0.021), -hy + 0.10, wz + 0.052),
                                (sx * (hx + 0.021), hy - 0.10, wz + 0.052),
                                (sx, 0, 0), m['zinc'], pitch=0.33)
    for sy in (-1, 1):
        out += detail.screw_run('bs_y%d' % sy,
                                (-hx + 0.10, sy * (hy + 0.021), wz + 0.052),
                                (hx - 0.10, sy * (hy + 0.021), wz + 0.052),
                                (0, sy, 0), m['zinc'], pitch=0.33)

    return join_part('shell', out)


def part_roof(m):
    hx, hy = BODY_X / 2, BODY_Y / 2
    y0, y1 = -hy - OVER_FRONT, hy + OVER_BACK
    rx = hx + OVER_SIDE
    z0, z1 = roof_u(y0), roof_u(y1)
    v = [(-rx, y0, z0), (rx, y0, z0), (rx, y1, z1), (-rx, y1, z1),
         (-rx, y0, z0 + ROOF_T), (rx, y0, z0 + ROOF_T),
         (rx, y1, z1 + ROOF_T), (-rx, y1, z1 + ROOF_T)]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    out = [mesh_obj('roof_deck', v, f, m['roof'])]
    out.append(box('roof_drip_f', (2 * rx + 0.02, 0.016, 0.030), (0, y0 + 0.008, z0 + 0.015), m['zinc']))
    for sx in (-1, 1):
        out.append(bar_between('roof_drip_x%d' % sx,
                               (sx * (rx - 0.008), y0, z0 + 0.015),
                               (sx * (rx - 0.008), y1, z1 + 0.015), 0.016, 0.030, m['zinc']))

    ring = [(GUTTER_R, -0.5), (GUTTER_R, 0.5), (GUTTER_R - 0.006, 0.5), (GUTTER_R - 0.006, -0.5)]
    out.append(revolve('gutter', [(r, t * 2 * rx) for r, t in ring],
                       (0, y1 + GUTTER_R, z1 - 0.01), axis='x', material=m['roof']))
    # The rolled lip along the front of the gutter, and the brackets that
    # carry it - PR-006. A half-round with a cut edge is a drawing of a
    # gutter; the lip is the part that catches the light along its length.
    out.append(detail.prism('gutter_lip', (-rx, y1 + 2 * GUTTER_R - 0.004, z1 - 0.012),
                            (rx, y1 + 2 * GUTTER_R - 0.004, z1 - 0.012),
                            0.0075, m['roof'], segs=8))
    for k in (-1, 0, 1):
        out.append(box('gutter_bkt%d' % (k + 1), (0.028, 2 * GUTTER_R + 0.014, 0.008),
                       (k * (rx - 0.22), y1 + GUTTER_R, z1 - 0.046), m['zinc']))
    # Screws down the front fascia, as the hero shot has them.
    out += detail.screw_run('fascia_s', (-rx + 0.09, y0 + 0.004, z0 + 0.026),
                            (rx - 0.09, y0 + 0.004, z0 + 0.026), (0, -1, 0),
                            m['zinc'], pitch=0.33)
    # The downpipe stays on the BACK wall, hard by the drawbar corner, which
    # is where the gutter ends and the only place it can be. What faced the
    # wrong way was the SHOE. It is not a stub poking out of the side of the
    # pipe. A close-up BioGreen sent over (not in reference/, so it is cited
    # nowhere else) shows a swept bend that leaves the drop and SLOPES down
    # and out, throwing the water clear of the panel instead of dribbling it
    # down the ribs. Sixty degrees of turn, which puts the mouth thirty
    # degrees below horizontal and 0.07 past the side wall.
    #
    # Drop and shoe are ONE sweep. Butting a separate elbow onto the bottom
    # of a revolved pipe leaves two skins over the overlap fighting for the
    # same pixels, and the join shows as a ragged ring.
    dp_x, dp_y = hx - 0.09, hy + 0.055
    foot = 1.00                        # where the drop stops and the bend starts
    bend_r, turn, lip = 0.085, math.radians(60), 0.14
    bx = dp_x + bend_r                 # the bend's centre of curvature
    path = [(dp_x, dp_y, z1 + 0.02), (dp_x, dp_y, foot + 0.12)]
    path += [(bx - bend_r * math.cos(a), dp_y, foot - bend_r * math.sin(a))
             for a in (turn * k / 8 for k in range(9))]
    path.append((path[-1][0] + lip * math.sin(turn), dp_y,
                 path[-1][2] - lip * math.cos(turn)))
    out.append(sweep('downpipe', path, 0.032, 0.026, segs=16, material=m['roof']))
    # The swan neck back under the gutter, a few centimetres behind it.
    pipe = [(0.032, -0.5), (0.032, 0.5), (0.026, 0.5), (0.026, -0.5)]
    run = GUTTER_R + 0.09
    out.append(revolve('downpipe_head', [(r, t * run) for r, t in pipe],
                       (dp_x, dp_y + run / 2, z1 - 0.01), axis='y', material=m['roof']))
    return join_part('roof', out)


def reveal(name, w, h, centre, axis, material, depth, t=0.010):
    """Lining round the inside of a cut opening.

    Nothing needed one while nothing opened: a shut door hid the raw edge of
    the boolean. Open it and you are looking straight at that edge, so each
    opening gets a jamb, a head and a sill, as the photographs show.
    """
    cx, cy, cz = centre
    out = []
    if axis == 'y':
        for sx in (-1, 1):
            out.append(box('%s_x%d' % (name, sx), (t, depth, h + 2 * t),
                           (cx + sx * (w / 2 + t / 2), cy, cz), material))
        for sz in (-1, 1):
            out.append(box('%s_z%d' % (name, sz), (w, depth, t),
                           (cx, cy, cz + sz * (h / 2 + t / 2)), material))
    else:
        for sy in (-1, 1):
            out.append(box('%s_y%d' % (name, sy), (depth, t, h + 2 * t),
                           (cx, cy + sy * (w / 2 + t / 2), cz), material))
        for sz in (-1, 1):
            out.append(box('%s_z%d' % (name, sz), (depth, w, t),
                           (cx, cy, cz + sz * (h / 2 + t / 2)), material))
    return out


def _door(m, name, width):
    """The door, as TWO parts: a fixed surround and a leaf that swings.

    Split because the configurator opens it. Everything that turns on the
    hinge goes in `<name>_leaf`; everything bolted to the wall stays in
    `<name>`. The axis the two share is in OPENINGS, at the foot of the
    file, so the app is never guessing where the hinge is.
    """
    hy = BODY_Y / 2
    z = FLOOR_Z + DOOR_H / 2
    dw, dh, dz = DOOR_WIN
    cx = door_cx(width)
    x0, x1 = cx - width / 2, cx + width / 2
    rd = PANEL_T + LINING_T

    leaf_slab = box('leaf', (width - 0.01, 0.045, DOOR_H - 0.01), (cx, -hy - 0.012, z), m['green'])
    leaf = [leaf_slab]
    leaf += frame('dframe', width, DOOR_H, (cx, -hy - 0.012, z), 'y', m['zinc'])
    leaf.append(box('glass', (dw, 0.006, dh), (cx, -hy - 0.030, FLOOR_Z + dz), m['glass']))
    leaf += frame('dwin', dw, dh, (cx, -hy - 0.034, FLOOR_Z + dz), 'y', m['zinc'], t=0.025, d=0.020)
    # White inside, like the panel it is cut from - and now something you
    # actually see, because the leaf turns its back to you when it opens.
    leaf_lin = box('leaf_lining', (width - 0.03, 0.006, DOOR_H - 0.03),
                   (cx, -hy + 0.013, z), m['white'])
    leaf.append(leaf_lin)
    # CUT THE WINDOW. The pane and both its frames have been here since the
    # door was built, and the leaf behind them never had a hole in it - so
    # the glass was embedded in 45 mm of green steel and what a customer saw
    # through that galvanised surround was the door. It took a material
    # close-up aimed straight at the glazing to notice, because at any
    # ordinary distance a green rectangle inside a frame reads as a window
    # with something dark behind it.
    #
    # A cut only ever removes material, so no clearance can get worse; the
    # audit is re-run anyway.
    for host in (leaf_slab, leaf_lin):
        cut(host, box('win_cut', (dw, 0.4, dh), (cx, -hy, FLOOR_Z + dz)))
    # Lever pair, long backplate, key barrel and the brass forend down the
    # free edge - 17-Q40-grosse-Tuer.jpg, which is a close-up of this exact
    # fitting. What was here was the backplate on its own with no lever on
    # it, which from three metres read as a green stripe.
    leaf += detail.door_furniture('df', m, x0 + 0.10, x0 + 0.004,
                                  -hy - 0.035, -hy + 0.011, FLOOR_Z + 1.02)

    fixed = []
    # Butt hinges on the axis OPENINGS publishes, not near it: the barrel is
    # the pivot. The plate that is screwed to the leaf goes with the leaf,
    # because on a real door it swings - and a hinge that stays whole while
    # the door leaves it behind is the kind of thing nobody can name and
    # everybody sees.
    for k in (-1, 0, 1):
        fix, lf = detail.butt_hinge_z('hinge_%d' % (k + 1), DOOR_X1 + 0.020,
                                      -hy - 0.040, z + k * 0.72, m)
        fixed += fix
        leaf += lf
    # The shell is cut to the LARGE door, and both leaves hang from the same
    # hinge at the corner, so a standard leaf leaves its slot entirely on the
    # INBOARD side - one infill, not one each side. An unfilled slot is
    # daylight now that the inner lining is cut too.
    if width < DOOR_LARGE_W:
        gap = DOOR_LARGE_W - width
        gx = x0 - gap / 2
        fixed.append(box('infill', (gap, PANEL_T, DOOR_H + 0.02),
                         (gx, -hy + PANEL_T / 2, z), m['green']))
        fixed.append(box('infill_lin', (gap, LINING_T, DOOR_H + 0.02),
                         (gx, -hy + PANEL_T + LINING_T / 2, z), m['white']))
    fixed += reveal('rev', width, DOOR_H, (cx, -hy + rd / 2, z), 'y', m['zinc'], rd)
    # The weatherstrip. 17-Q40-grosse-Tuer.jpg shows a black seal running
    # down the jamb and across the head, which is the dark line that reads
    # round every closed door and was simply missing.
    for sx in (-1, 1):
        fixed.append(box('seal_x%d' % sx, (0.012, 0.014, DOOR_H + 0.012),
                         (cx + sx * (width / 2 + 0.004), -hy + 0.008, z), m['dark']))
    fixed.append(box('seal_z', (width + 0.012, 0.014, 0.012),
                     (cx, -hy + 0.008, z + DOOR_H / 2 + 0.004), m['dark']))
    # The threshold runs a little further into the room than the rest of the
    # reveal: it is a galvanised sill you step over, not just an edge.
    fixed.append(box('sill', (width + 0.02, rd + 0.055, 0.012),
                     (cx, -hy + (rd + 0.055) / 2, FLOOR_Z + 0.006), m['zinc']))
    # The cut-off top corners. The surround carries them, so they read on an
    # open door as well as a shut one; the leaf behind stays square, and the
    # triangle they cover is door-green against wall-green, which at this
    # size is a joint you could not see if it were there.
    ct = DOOR_CHAMFER
    for sx in (-1, 1):
        fixed.append(bar_between('chamfer_%d' % sx,
                                 (cx + sx * (width / 2 + 0.012), -hy - 0.016,
                                  FLOOR_Z + DOOR_H - ct),
                                 (cx + sx * (width / 2 - ct), -hy - 0.016,
                                  FLOOR_Z + DOOR_H + 0.012),
                                 0.030, 0.030, m['zinc']))
    return {name: join_part(name, fixed),
            name + '_leaf': join_part(name + '_leaf', leaf)}


def part_door(m):
    return _door(m, 'door', DOOR_W)


def part_door_large(m):
    return _door(m, 'door_large', DOOR_LARGE_W)


def part_egg_hatch(m):
    """BOTTOM-hinged: it falls forward into a tray, it does not lift.

    88 is this hatch open and it is a different mechanism from the awning
    that used to be here. The leaf drops to horizontal and becomes a
    galvanised shelf you can set eggs on while you work - a rim standing up
    along the front, cheeks at both ends, chain stays taking the weight.
    Hinged at the head it swung up out of the way and left you nowhere to
    put an egg, which is the one thing this fitting is for.

    So the face that is INSIDE the coop while the hatch is shut is the one
    you look down into once it is open, and it is galvanised, not green.
    The rim is on that same face: shut, it stands into the coop along the
    top of the opening and keeps the eggs off the panel; open, it stands up
    at the front of the tray and keeps them from rolling off.
    """
    from mathutils import Vector
    hy = BODY_Y / 2
    z = FLOOR_Z + HATCH_Z
    rd = PANEL_T + LINING_T
    w, h = HATCH_W - 0.01, HATCH_H - 0.01

    # The leaf sits ON the wall face, not 8 mm into the opening: that 8 mm
    # was the whole reason the rim had to be 26.
    leaf = [box('leaf_out', (w, 0.020, h), (HATCH_X, -hy - 0.030, z), m['green']),
            box('leaf_in', (w, 0.020, h), (HATCH_X, -hy - 0.010, z), m['zinc'])]
    leaf += frame('hframe', HATCH_W, HATCH_H, (HATCH_X, -hy - 0.020, z), 'y',
                  m['zinc'], t=0.030, d=0.026)

    # The pan. Three sides - the hinged edge has none or the leaf could not
    # lie flat. 36 mm is what fits: shut, the rim stands INTO the opening
    # and the nest's board is 40 mm behind the wall face.
    lip = 0.036
    leaf.append(box('lip_front', (w, lip, 0.016),
                    (HATCH_X, -hy + lip / 2, z + h / 2 - 0.008), m['zinc']))
    for sx in (-1, 1):
        leaf.append(box('lip_end_%d' % sx, (0.016, lip, h),
                        (HATCH_X + sx * (w / 2 - 0.008), -hy + lip / 2, z), m['zinc']))

    # The tray's FRONT FACE, which is what gives 89 its depth: a flange
    # turned down off the free edge, 45 mm deep. Shut it is a lip along the
    # top of the hatch; open it is the face the handle is on.
    face = 0.045
    fy = -hy - 0.040 - face / 2
    leaf.append(box('tray_face', (w + 0.020, face, 0.018), (HATCH_X, fy, z + h / 2 - 0.009), m['zinc']))
    # The rolled edge. PR-012: 07-Q40-Eierklappe.jpg shows the free edge of
    # this flange turned back on itself, as folded galvanised sheet always
    # is - you do not leave a cut edge where a hand goes.
    leaf.append(detail.prism('tray_roll',
                             (HATCH_X - (w + 0.020) / 2, fy - face / 2 + 0.006, z + h / 2 - 0.018),
                             (HATCH_X + (w + 0.020) / 2, fy - face / 2 + 0.006, z + h / 2 - 0.018),
                             0.009, m['zinc'], segs=8))
    # D-handle on it, right of centre as 89 has it. It projects forward off
    # that face when the tray is down, which means straight up when shut -
    # that is simply where a handle on this face ends up.
    hxx = HATCH_X + w / 4
    hz = z + h / 2 - 0.009 + 0.018 / 2
    leaf.append(box('dh_bar', (0.100, 0.014, 0.014), (hxx, fy, hz + 0.030), m['zinc']))
    for sx in (-1, 1):
        leaf.append(box('dh_post_%d' % sx, (0.014, 0.014, 0.030),
                        (hxx + sx * 0.043, fy, hz + 0.015), m['zinc']))

    # THE CHAIN, and it has to be on the LEAF or it connects nothing.
    #
    # It is drawn in the position it takes when the hatch is OPEN: from the
    # tray's outer left corner up to the eye at the head of the opening,
    # which is what 92 shows. Worked back through the quarter turn that
    # puts it HERE, lying from the leaf's inner face 0.25 into the coop and
    # 0.19 down - so with the hatch shut the chain is inside the nest.
    #
    # That is a real intersection and audit.py carries it as expected with
    # this reasoning rather than being quietly widened to cover it. A stay
    # is slack shut and taut open; one rigid part cannot be both, and of
    # the two states only the open one is a thing anybody looks at. The
    # shut chain is behind a closed hatch and invisible from outside.
    cx = HATCH_X - HATCH_W / 2 + 0.045
    s = Vector((cx, -hy - 0.020, z + 0.040))
    d = Vector((0.0, 0.790, -0.613))          # the open diagonal, turned back
    n, run = 9, 0.316
    for i in range(n):
        # Links OVERLAP by 8 mm; they used to be shortened 4 mm at each
        # end and so stood 8 mm apart, which is a dotted line rather than a
        # chain - and five of them came out of audit_mount.py as pieces
        # attached to nothing. Real links interlock.
        p0 = s + d * (run * i / n - 0.004)
        p1 = s + d * (run * (i + 1) / n + 0.004)
        w1, h1 = (0.004, 0.015) if i % 2 else (0.015, 0.004)
        leaf.append(bar_between('chain_%d' % i, tuple(p0), tuple(p1), w1, h1, m['zinc']))

    # Grab rail across the outer face, as 86 has it shut.
    leaf.append(box('bar', (HATCH_W - 0.14, 0.022, 0.022), (HATCH_X, -hy - 0.060, z), m['zinc']))
    for sx in (-1, 1):
        leaf.append(box('arm_%d' % sx, (0.020, 0.044, 0.020),
                        (HATCH_X + sx * (HATCH_W / 2 - 0.08), -hy - 0.041, z), m['zinc']))

    fixed = reveal('hrev', HATCH_W, HATCH_H, (HATCH_X, -hy + rd / 2, z), 'y', m['zinc'], rd)
    for sx in (-1, 1):
        # On the published axis, and the leaf plate falls with the tray.
        fix, lf = detail.butt_hinge_x('hhinge_%d' % sx,
                                      HATCH_X + sx * (HATCH_W / 2 - 0.11),
                                      -hy - 0.030, z - HATCH_H / 2 - 0.030, m)
        fixed += fix
        leaf += lf
        fixed.append(box('stay_%d' % sx, (0.030, 0.030, 0.034),
                         (HATCH_X + sx * (HATCH_W / 2 + 0.028), -hy - 0.016,
                          z + HATCH_H / 2 + 0.030), m['zinc']))

    # The chain anchor on the wall, top left of the opening.
    cx = HATCH_X - HATCH_W / 2 + 0.045
    fixed.append(box('chain_eye', (0.024, 0.024, 0.022),
                     (cx, -hy - 0.016, z + HATCH_H / 2 + 0.030), m['zinc']))

    return {'egg_hatch': join_part('egg_hatch', fixed),
            'egg_hatch_leaf': join_part('egg_hatch_leaf', leaf)}


def part_windows(m):
    """Both sliding windows: half welded mesh, half slid-across panel."""
    hx = BODY_X / 2
    out = []
    for sx, side in ((-1, 'l'), (1, 'r')):
        x = sx * hx
        out += frame('win_%s' % side, WIN_W, WIN_H, (x + sx * 0.012, WIN_Y, FLOOR_Z + WIN_Z),
                     'x', m['zinc'], t=0.040, d=0.040)
        # No dark pane behind the mesh any more. It was there to give the
        # mesh something to read against while the inner lining was an uncut
        # slab that hid it; with the lining cut it is a black slab you see
        # from inside, and a real window is simply a hole you look through.
        out += reveal('win_%s_rev' % side, WIN_W, WIN_H,
                      (x - sx * (PANEL_T + LINING_T) / 2, WIN_Y, FLOOR_Z + WIN_Z),
                      'x', m['zinc'], PANEL_T + LINING_T)
        out += grid_mesh('win_%s_mesh' % side, WIN_W / 2 - 0.01, WIN_H,
                         (x + sx * 0.012, WIN_Y - WIN_W / 4, FLOOR_Z + WIN_Z), m['zinc_mesh'])
        sw = WIN_W / 2 - 0.01
        sy = WIN_Y + WIN_W / 4
        # NOT a piece of white steel panel. 15-Q-Fenster.jpg is a close-up
        # of this sash and it is CLEAR corrugated polycarbonate - you can
        # read the yard through it. The earlier note took it for ribbed
        # panel from a distant shot; the close-up supersedes that. The
        # flutes were already right, and they are finer than a wall rib, so
        # the pitch comes down with the material.
        out.append(box('win_%s_slider' % side, (0.020, sw, WIN_H - 0.02),
                       (x + sx * 0.018, sy, FLOOR_Z + WIN_Z), m['poly']))
        # Corrugated sheet, not wall panel: the flutes are SHALLOW and close
        # together. The first pass kept the wall rib's depth and pitch and
        # the sash went on reading as a piece of white steel.
        n = max(2, int(round(sw / 0.021)))
        for i in range(n):
            out.append(box('win_%s_rib%d' % (side, i), (0.0035, 0.009, WIN_H - 0.04),
                           (x + sx * 0.0285, sy - sw / 2 + sw * (i + 0.5) / n,
                            FLOOR_Z + WIN_Z), m['poly']))
        # The sash grip, on its leading edge where the hand in the photo is:
        # a slim pull, not a block.
        out.append(box('win_%s_grip' % side, (0.010, 0.014, 0.145),
                       (x + sx * 0.035, sy - sw / 2 + 0.030, FLOOR_Z + WIN_Z), m['zinc']))

        # The drip hood over the head of the frame, and the jamb straps at
        # each end - both plainly in 15-Q-Fenster.jpg, both absent here.
        # The hood is prominent: it throws a shadow across the glass in
        # every exterior photograph of this wall.
        ztop = FLOOR_Z + WIN_Z + WIN_H / 2 + 0.052
        out += detail.window_hood('win_%s_hood' % side, sx, hx,
                                  WIN_Y - WIN_W / 2 - 0.045, WIN_Y + WIN_W / 2 + 0.045,
                                  ztop, m['zinc'])
        for sj in (-1, 1):
            jy = WIN_Y + sj * (WIN_W / 2 + 0.060)
            out.append(box('win_%s_jamb%d' % (side, sj), (0.014, 0.044, WIN_H + 0.19),
                           (x + sx * 0.008, jy, FLOOR_Z + WIN_Z), m['zinc']))
            out += detail.screw_run('win_%s_js%d' % (side, sj),
                                    (x + sx * 0.015, jy, FLOOR_Z + WIN_Z - WIN_H / 2 - 0.08),
                                    (x + sx * 0.015, jy, FLOOR_Z + WIN_Z + WIN_H / 2 + 0.08),
                                    (sx, 0, 0), m['zinc'], pitch=0.22)
        out += detail.screw_run('win_%s_hs' % side,
                                (x + sx * 0.020, WIN_Y - WIN_W / 2, ztop + 0.012),
                                (x + sx * 0.020, WIN_Y + WIN_W / 2, ztop + 0.012),
                                (sx, 0, 0), m['zinc'], pitch=0.30)
    return join_part('windows', out)


def _pop_surround(m, p):
    """The manual flap's galvanised lining, frame and jambs. BACK wall,
    outward +Y. The driven door is a different hole in a different wall and
    shares none of this - see part_pop_hole_auto."""
    hy = BODY_Y / 2
    z = FLOOR_Z + POP_H / 2
    rd = PANEL_T + LINING_T
    out = frame(p + 'frame', POP_W, POP_H, (POP_X, hy + 0.012, z), 'y',
                m['zinc'], t=0.030, d=0.030)
    out += reveal(p + 'rev', POP_W, POP_H, (POP_X, hy - rd / 2, z), 'y', m['zinc'], rd)
    # Jambs running down to the base rail, as in the close-up.
    for sx in (-1, 1):
        out.append(box(p + 'jamb_%d' % sx, (0.030, 0.016, POP_H / 2 + 0.16),
                       (POP_X + sx * (POP_W / 2 + 0.015), hy + 0.016,
                        z - POP_H / 4 - 0.08), m['zinc']))
    return out


def part_pop_hole(m):
    """The manual Ausstiegsklappe, in two parts, hinged at the head.

    08-Q40--Tuer.jpg is this flap standing open and settles its shape: a
    panel on a galvanised backing plate noticeably WIDER than the hole,
    swinging up and out on a hinge along the top edge.

    It is a sandwich panel like the walls, so it is GREEN outside and WHITE
    inside. Shut, it disappears into the wall; open, it shows white.
    """
    hy = BODY_Y / 2
    z = FLOOR_Z + POP_H / 2
    ow, oh = POP_W + 0.085, POP_FLAP_OH
    pw, ph = ow - 0.070, oh - 0.070
    # Inner skin, galvanised core, outer skin: stacked along y and butted,
    # not overlapping, so the core's rim is what shows all round from either
    # side - which is the edge trim in both photographs.
    leaf = [box('flap_in', (pw, 0.022, ph), (POP_X, hy + 0.001, z), m['white']),
            box('flap_edge', (ow, 0.014, oh), (POP_X, hy + 0.019, z), m['zinc']),
            box('flap_out', (pw, 0.022, ph), (POP_X, hy + 0.037, z), m['green'])]

    # The strap that bolts the flap to the knuckle, down its outer face.
    # Without it the flap has nothing joining it to the hinge, which is the
    # other half of why the assembly read as loose fittings on a wall.
    ky = hy + POP_HINGE_Y
    kz = FLOOR_Z + POP_HINGE_Z
    leaf.append(box('flap_strap', (0.090, 0.005, 0.075),
                    (POP_X, ky + 0.004, kz - 0.042), m['zinc']))

    fixed = _pop_surround(m, 'p')
    # The knuckle, on the flap's top-outer arris, and the plate that carries
    # it screwed flat to the wall above the frame - as 34 shows it.
    fixed.append(detail.prism('hinge_knuckle',
                              (POP_X - 0.050, ky, kz), (POP_X + 0.050, ky, kz),
                              0.011, m['zinc'], segs=10))
    fixed.append(box('hinge_plate', (0.110, 0.005, 0.075),
                     (POP_X, hy + 0.0105, kz + 0.040), m['zinc']))
    fixed.append(box('hinge_arm', (0.090, POP_HINGE_Y - 0.013, 0.022),
                     (POP_X, hy + 0.013 + (POP_HINGE_Y - 0.013) / 2, kz), m['zinc']))
    for sx in (-1, 1):
        fixed += detail.screw_run('hinge_screw_%d' % sx,
                                  (POP_X + sx * 0.040, hy + 0.013, kz + 0.018),
                                  (POP_X + sx * 0.040, hy + 0.013, kz + 0.062),
                                  (0, 1, 0), m['zinc'], pitch=0.044)
    return {'pop_hole': join_part('pop_hole', fixed),
            'pop_hole_leaf': join_part('pop_hole_leaf', leaf)}


def part_pop_hole_auto(m):
    """The driven pop hole - the Elite pack's automatic Huehnerklappe.

    On the DRAWBAR wall, in its own hole, which is taller and narrower than
    the manual flap's. Built from 78, which is the only sharp photograph of
    it, from the wall outwards:

        a flat galvanised plate screwed on, well taller than the opening
        a black guide frame inside that, which the door runs in
        the door: a flat dark panel, sliding straight up
        the controller across the head - display, three buttons, cord drum

    The door passes BEHIND the controller as it rises, which is why the
    controller is the part that stands off the wall and the door is flat.
    Dark moulded plastic both faces, open or shut: the manual flap is a
    piece of wall and changes colour as it swings, this one never does.
    """
    hx, hy = BODY_X / 2, BODY_Y / 2
    z = FLOOR_Z + AUTO_H / 2
    rd = PANEL_T + LINING_T
    # Controller bottom sits where the RAISED door's bottom will, so the two
    # meet instead of leaving a band of door across the head of the opening.
    cz = FLOOR_Z + AUTO_LIFT + AUTO_CTRL_H / 2 - 0.005
    cx = hx + 0.062                      # controller face, clear of the door

    out = reveal('arev', AUTO_W, AUTO_H, (hx - rd / 2, AUTO_Y, z), 'x', m['zinc'], rd)
    # The plate, not a frame: in 78 it is one sheet with screws round it,
    # running from below the sill up behind the controller.
    # Everything round the opening follows 79 by RATIO rather than by fixed
    # offsets. Ratios need no scale, so they cannot be got wrong the way an
    # absolute reading can - and it means the assembly stays in proportion
    # when the opening is resized, which it has been three times now.
    #
    # From 79: the plate is 1.51 x 1.66 the opening and sits 0.16 of the
    # opening's height above its centre; the guide frame 1.23 x 1.45 at
    # +0.18; the controller 1.27 wide; the drum 0.34 of the opening wide.
    out.append(box('aplate', (0.010, AUTO_W * 1.51, AUTO_H * 1.66),
                   (hx + 0.005, AUTO_Y, z + AUTO_H * 0.163), m['zinc']))
    out += frame('aguide', AUTO_W * 1.23 - 0.040, AUTO_H * 1.45 - 0.040,
                 (hx + 0.020, AUTO_Y, z + AUTO_H * 0.175), 'x', m['abs'], t=0.020, d=0.018)

    out.append(box('actrl', (0.052, AUTO_W * 1.27, AUTO_CTRL_H), (cx, AUTO_Y, cz), m['abs']))
    out.append(box('alcd', (0.006, AUTO_W * 0.25, AUTO_CTRL_H * 0.37),
                   (cx + 0.029, AUTO_Y - AUTO_W * 0.19, cz - 0.010), m['grid']))
    for i in range(3):
        out.append(box('abtn%d' % i, (0.008, 0.011, 0.011),
                       (cx + 0.028, AUTO_Y + AUTO_W * 0.05,
                        cz + AUTO_CTRL_H * 0.28 - i * AUTO_CTRL_H * 0.28), m['grid']))
    dr = AUTO_W * 0.17
    drum = [(dr, -0.5), (dr, 0.5), (0.0, 0.5), (0.0, -0.5)]
    out.append(revolve('adrum', [(r, t * 0.055) for r, t in drum],
                       (cx + 0.016, AUTO_Y + AUTO_W * 0.39, cz), axis='x', segs=20,
                       material=m['abs'], smooth=False))

    # The door, and the line of slots punched down the middle of it. They
    # are the dotted line on the raised panel in 79, and 81 is what they
    # look like from INSIDE - daylight through them, so they read pale on a
    # dark panel from either side. Modelled as inserts rather than boolean
    # holes: fourteen cuts through a panel is a lot of geometry for marks
    # three millimetres wide.
    dz = FLOOR_Z + AUTO_DOOR_H / 2
    leaf = [box('adoor', (0.016, AUTO_DOOR_W, AUTO_DOOR_H), (hx + 0.028, AUTO_Y, dz), m['abs'])]
    n = 10
    for i in range(n):
        leaf.append(box('aslot%d' % i, (0.020, 0.006, 0.010),
                        (hx + 0.028, AUTO_Y,
                         dz - AUTO_DOOR_H * 0.34 + i * AUTO_DOOR_H * 0.68 / (n - 1)),
                        m['grid']))
    return {'pop_hole_auto': join_part('pop_hole_auto', out),
            'pop_hole_auto_leaf': join_part('pop_hole_auto_leaf', leaf)}


def part_auto_blank(m):
    """The panel that fills the driven door's hole when it is not ordered.

    The two pop holes are NOT alternatives: the manual flap on the back wall
    is on every coop, driven door or no driven door. Only the DRAWBAR wall's
    hole is optional, so only it needs blanking - and the blank has to be
    its own part, because it comes off when the driven door goes on while
    the flap stays put either way.

    Green outside, white lining inside, like the wall it stands in.
    """
    hx = BODY_X / 2
    z = FLOOR_Z + AUTO_H / 2
    return join_part('auto_blank', [
        box('ab_out', (PANEL_T, AUTO_W, AUTO_H), (hx - PANEL_T / 2, AUTO_Y, z), m['green']),
        box('ab_lin', (LINING_T, AUTO_W, AUTO_H),
            (hx - PANEL_T - LINING_T / 2, AUTO_Y, z), m['white']),
    ])


def part_chassis(m):
    out = []
    fz = 0.055 + FRAME_H / 2
    for sy in (-1, 1):
        out.append(box('rail_y%d' % sy, (FRAME_X, STEEL_T, FRAME_H),
                       (0, sy * (FRAME_Y / 2 - STEEL_T / 2), fz), m['zinc']))
    for sx in (-1, 1):
        out.append(box('side_x%d' % sx, (STEEL_T, FRAME_Y, FRAME_H),
                       (sx * (FRAME_X / 2 - STEEL_T / 2), 0, fz), m['zinc']))
    for k in (-1, 0, 1):
        out.append(box('cross_%d' % (k + 1), (STEEL_T, FRAME_Y, FRAME_H * 0.75),
                       (k * FRAME_X / 4, 0, fz), m['zinc']))
    # Corner gussets and the bolts through them. PR-018: a welded frame has
    # a plate in every corner, and 13-Q40-Deichsel.jpg shows them at the
    # bottom corners of this one. Clean mitres read as a drawing.
    g = 0.16
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = (sx * (FRAME_X / 2 - STEEL_T), sy * (FRAME_Y / 2 - STEEL_T),
                 fz + FRAME_H / 2 - 0.006)
            out.append(detail.gusset('gus_%d%d' % (sx, sy), c,
                                     (-sx * g, 0, 0), (0, -sy * g, 0), 0.006,
                                     m['zinc']))
            out.append(detail.hex_head('cbolt_%d%d' % (sx, sy),
                                       (sx * (FRAME_X / 2 - STEEL_T / 2 - 0.004),
                                        sy * (FRAME_Y / 2 - 0.085), fz),
                                       (sx, 0, 0), m['zinc']))
    return join_part('chassis', out)


def part_skids(m):
    """Runners along X with ski tips, inside the stated 2.74 m footprint."""
    out = []
    half, tip, rise, w, h = SKID_LEN / 2, 0.42, 0.11, 0.09, 0.055
    for sy in (-1, 1):
        y = sy * (FRAME_Y / 2 - 0.09)
        # The tip curves stop one step SHORT of the flat, because the flat's
        # own end point is the next entry. Running them to t = 1 repeated
        # (-flat, 0) and (flat, 0), and a cross-section repeated is a ring of
        # four faces with no area between it and its twin: 8 per skid, 16 in
        # the kit. G-004's sibling, found by the same scan and a different
        # cause - this one is not revolve(), it is a profile written twice.
        pts, n = [], 7
        flat = half - tip
        for i in range(n):
            t = i / n
            pts.append((-half + tip * t, rise * (1 - t) ** 2))
        pts += [(-flat, 0.0), (flat, 0.0)]
        for i in range(1, n + 1):
            t = i / n
            pts.append((flat + tip * t, rise * t ** 2))
        verts, faces = [], []
        for x, z in pts:
            verts += [(x, y - w / 2, z), (x, y + w / 2, z),
                      (x, y + w / 2, z + h), (x, y - w / 2, z + h)]
        for r in range(len(pts) - 1):
            a, b = r * 4, (r + 1) * 4
            for i in range(4):
                j = (i + 1) % 4
                faces.append((a + i, a + j, b + j, b + i))
        faces.append((3, 2, 1, 0))
        L = (len(pts) - 1) * 4
        faces.append((L, L + 1, L + 2, L + 3))
        o = mesh_obj('skid_y%d' % sy, verts, faces, m['zinc'])
        recalc(o)
        out.append(o)
        # The brackets that hold the runner to the frame, and the bolts
        # through them - bright at the bottom corners in 13 and 35.
        for sx in (-1, 1):
            bx = sx * (flat - 0.26)
            out.append(box('skid_bkt_%d%d' % (sy, sx), (0.14, w + 0.026, 0.075),
                           (bx, y, h + 0.030), m['zinc']))
            for k in (-1, 1):
                out.append(detail.hex_head('skid_bolt_%d%d%d' % (sy, sx, k),
                                           (bx + k * 0.045, y - sy * (w / 2 + 0.013), h + 0.030),
                                           (0, -sy, 0), m['zinc'], r=0.009, h=0.007))
    return join_part('skids', out)


def part_wheels(m):
    """Axle and two wheels, drawn where they sit once the coop is on them.

    Modelled LOW by LIFT, so the app raises the whole coop by LIFT when the
    wheels are chosen and the tyres meet the ground with the runners clear.
    """
    out = []
    zc = WHEEL_R - LIFT
    # A shoulder and a bead, not a barrel with two cut ends. The sidewall
    # of a loaded tyre bulges a little below the shoulder and tucks in hard
    # at the rim flange, and those two curves are most of what says rubber.
    w2 = WHEEL_W / 2
    tyre = [(0.170, -w2 + 0.004), (0.205, -w2), (0.248, -w2 + 0.002),
            (0.268, -w2 + 0.012), (WHEEL_R, -w2 + 0.034),
            (WHEEL_R, w2 - 0.034), (0.268, w2 - 0.012), (0.248, w2 - 0.002),
            (0.205, w2), (0.170, w2 - 0.004)]
    # A dished steel rim: well, flange, then the face the bolts sit on.
    rim = [(0.058, -0.056), (0.082, -0.066), (0.116, -0.052), (0.158, -0.046),
           (0.176, -0.040), (0.176, 0.040), (0.158, 0.046), (0.116, 0.052),
           (0.082, 0.066), (0.058, 0.056)]
    for sy in (-1, 1):
        # OUTBOARD of the frame, as on any trailer. They used to straddle it
        # - tyre 1.25..1.44, frame edge 1.365 - so the chassis rail, the
        # predator skirt and the runners all passed through the middle of
        # both wheels. The skirt cut each tyre in half and it went unnoticed
        # for weeks, in the DEFAULT running gear, because no screenshot
        # happened to frame a wheel. blender/audit.py now does.
        y = sy * (FRAME_Y / 2 + WHEEL_W / 2 + 0.016)
        out.append(revolve('tyre_y%d' % sy, tyre, (AXLE_X, y, zc), axis='y',
                           segs=28, material=m['rubber']))
        out.append(revolve('rim_y%d' % sy, rim, (AXLE_X, y, zc), axis='y',
                           segs=24, material=m['zinc_rim']))
        # Tread, in two staggered rows. Fourteen slabs in one ring round the
        # crown was a toy tyre: the stagger is what breaks the ring of
        # highlights into something that turns.
        out += detail.tread('tread_%d' % sy, AXLE_X, y, zc, WHEEL_R,
                            WHEEL_W / 2 - 0.034, m['rubber'])
        out += detail.rim_detail('rim_d%d' % sy, AXLE_X, y, zc, m, sy=sy)
        # Bridges hub to frame and stops there. Running it all the way in
        # to the axle would put it through the predator skirt and then
        # through the wall's foot, which continues below the floor into the
        # chassis depth - two clashes for a stub nobody can see the inboard
        # end of anyway.
        # Clear of the skirt's fixing nuts too, which stand 14 mm proud of
        # the panel and one of which sits right at the axle station.
        out.append(box('hub_arm_y%d' % sy, (0.070, 0.075, 0.070),
                       (AXLE_X, y - sy * 0.0375, zc), m['zinc']))
    # Short of the wall panels: at FRAME_Y - 0.5 its end caps finished
    # inside them, 40 mm of axle buried in each side wall.
    out.append(box('axle', (0.080, FRAME_Y - 0.57, 0.080), (AXLE_X, 0, zc), m['zinc']))
    out.append(bar_between('axle_brace_f', (AXLE_X, -FRAME_Y / 2 + 0.3, zc),
                           (AXLE_X + 0.55, 0, 0.055), 0.055, 0.055, m['zinc']))
    out.append(bar_between('axle_brace_b', (AXLE_X, FRAME_Y / 2 - 0.3, zc),
                           (AXLE_X + 0.55, 0, 0.055), 0.055, 0.055, m['zinc']))
    return join_part('wheels', out)


def part_drawbar_stowed(m):
    """Folded flat against the +X wall, towing eye up - 13-Q40-Deichsel.jpg."""
    hx, hy = BODY_X / 2, BODY_Y / 2
    wz = FLOOR_Z - WALL_FOOT
    # It really does fold across the pop hole - confirmed by BioGreen - but
    # it has to lie OVER the fittings on this wall, not through them. The
    # driven door's controller and cord drum stand 0.10 off the panel, so
    # the frame stands off 0.145 and clears them.
    off = 0.145
    apex = (hx + off + 0.02, 0.0, FLOOR_Z + 1.58)
    out = []
    for sy in (-1, 1):
        out.append(bar_between('leg_y%d' % sy, apex, (hx + off, sy * (hy - 0.18), wz + 0.02),
                               0.055, 0.055, m['zinc']))
    out.append(box('brace', (0.050, 2 * (hy - 0.18) - 0.6, 0.050), (hx + off, 0, wz + 0.62), m['zinc']))
    out.append(box('hitch', (0.075, 0.075, 0.16), (hx + off + 0.02, 0, FLOOR_Z + 1.63), m['zinc']))
    out.append(revolve('eye', [(0.055, -0.022), (0.055, 0.022), (0.030, 0.022), (0.030, -0.022)],
                       (hx + off + 0.03, 0, FLOOR_Z + 1.72), axis='x', material=m['zinc']))
    # The coupling itself. PR-019: both 13 and 35 show a cast ball coupling
    # with its release lever standing up off the apex, and this had a bare
    # ring. Stowed, the head points UP, so the lever leans back over the
    # wall - which is exactly what the photographs show.
    out += detail.coupling('cpl', (hx + off + 0.03, 0, FLOOR_Z + 1.745),
                           (0, 0, 1), m)
    return join_part('drawbar_stowed', out)


def part_drawbar(m):
    """Folded out: an A-frame reaching the stated 1.42 m past the runners.

    Modelled in CHASSIS coordinates, with NO lift offset. The drawbar is
    bolted to the frame, so when the wheels lower and the coop rises, the
    hitch rises with it. An earlier version subtracted LIFT here the way
    part_wheels does - but the wheels have to meet the GROUND, which moves
    the other way, so that left the legs hanging 6.5 cm clear of the frame
    they are supposed to be bolted to.

    No jockey wheel: none of the Huehnerbaron photos has one, and an invented
    one has to be told where the ground is, which is exactly the mistake
    above. 13-Q40-Deichsel.jpg shows a bare A-frame with a brace and an eye.
    """
    fx = FRAME_X / 2
    z_frame = 0.055 + FRAME_H / 2              # the frame's own centreline
    ry = FRAME_Y / 2 - 0.22                    # inboard of the runners
    # "2,73 x 2,74 + Deichsel 1,42" measures from the far end of the runners.
    hitch = (SKID_LEN / 2 + DRAWBAR_REACH, 0.0, 0.30)

    out = []
    roots = []
    for sy in (-1, 1):
        root = (fx - 0.06, sy * ry, z_frame)
        roots.append(root)
        out.append(bar_between('leg_y%d' % sy, root, hitch, 0.060, 0.060, m['zinc']))
        # The plate it bolts through, so the leg does not just stop in mid air.
        out.append(box('gusset_y%d' % sy, (0.16, 0.070, 0.14),
                       (fx - 0.04, sy * ry, z_frame), m['zinc']))

    # The brace meets the legs where they actually are, rather than spanning
    # a guessed width and poking out past them.
    t = 0.42
    span = [tuple(r[i] + t * (hitch[i] - r[i]) for i in range(3)) for r in roots]
    out.append(bar_between('brace', span[0], span[1], 0.045, 0.045, m['zinc']))

    out.append(box('hitch_block', (0.22, 0.090, 0.090),
                   (hitch[0] - 0.07, 0, hitch[2]), m['zinc']))
    out.append(revolve('eye', [(0.058, -0.024), (0.058, 0.024), (0.032, 0.024), (0.032, -0.024)],
                       (hitch[0] + 0.05, 0, hitch[2]), axis='x', material=m['zinc']))
    out += detail.coupling('cpl', (hitch[0] + 0.062, 0, hitch[2]), (1, 0, 0), m)
    # The plate the eye is forged onto, with its weld bead - PR-019.
    out.append(box('eye_plate', (0.012, 0.085, 0.105), (hitch[0] - 0.004, 0, hitch[2]), m['zinc']))
    # Gussets where the legs meet the hitch, as a fabricated A-frame has.
    for sy in (-1, 1):
        out.append(detail.gusset('hgus_%d' % sy, (hitch[0] - 0.09, sy * 0.030, hitch[2] - 0.040),
                                 (-0.19, sy * 0.085, 0), (0, 0, 0.075), 0.005, m['zinc']))
    return join_part('drawbar', out)


def part_skirt(m):
    """Raubtierschutz-Boden: galvanised sheet closing the gap under the floor."""
    out = []
    for sy in (-1, 1):
        out.append(box('skirt_y%d' % sy, (FRAME_X, 0.008, 0.19),
                       (0, sy * FRAME_Y / 2, 0.035), m['zinc_sheet']))
    for sx in (-1, 1):
        out.append(box('skirt_x%d' % sx, (0.008, FRAME_Y, 0.19), (sx * FRAME_X / 2, 0, 0.035),
                       m['zinc_sheet']))
    # Wing knobs, not cubes. 12-Q-Raubtierschutz-Boden.jpg has a hand on
    # one of them: a moulded hub with three lobes, which is how you undo it
    # in a field without a spanner.
    for sy in (-1, 1):
        for k in range(5):
            x = -FRAME_X / 2 + FRAME_X * (k + 0.5) / 5
            out += detail.wing_knob('nut_%d_%d' % (sy, k),
                                    (x, sy * (FRAME_Y / 2 + 0.006), 0.10),
                                    (0, sy, 0), m)
    return join_part('skirt', out)


def part_light(m):
    """Exterior light with motion sensor - Pro pack and up.

    An oval bulkhead lamp, the sort sold as an "Ovalleuchte":

        a flat oval backplate screwed to the panel
        a shallow dome standing proud of it
        a dark seam straight across the middle, where the two shells meet
        the PIR module slung underneath, lens looking down and out

    26-Q0040-SP-01-hauptbild.jpg shows all four. An earlier pass had one
    squashed UV sphere and none of them, which read as a white egg stuck to
    the wall - and the sensor, which is the whole reason this fitting is
    listed in the Pro pack, was simply absent.
    """
    y0 = -BODY_Y / 2
    cx, cz = LAMP_C
    rx, rz = LAMP_W / 2, LAMP_H / 2
    flat = rz / rx                 # squash a round dome by this to get the oval
    # The dome sits well inside the plate: in the photograph the plate's rim
    # shows all the way round as a bright ring, and a dome that nearly
    # reaches the edge swallows it.
    r, d = rx - 0.021, LAMP_D
    nose = -0.015                  # how far the dome starts off the wall
    out = []

    # Backplate, with a rounded edge rather than a cut one.
    plate = [(0.000, 0.000), (rx - 0.006, 0.000), (rx, -0.006),
             (rx, -0.011), (rx - 0.006, -0.016), (0.000, -0.016)]
    out.append(squash(revolve('plate', plate, (cx, y0, cz), axis='y', segs=32,
                              material=m['lamp'], smooth=False),
                      (cx, y0, cz), sz=flat))

    # The dome: a quarter ellipse spun about the wall normal, then flattened.
    arc = [(max(0.004, r * math.cos(k * math.pi / 24)),
            nose - d * math.sin(k * math.pi / 24)) for k in range(13)]
    out.append(squash(revolve('dome', arc + [(0.0, nose)], (cx, y0, cz),
                              axis='y', segs=32, material=m['lamp']),
                      (cx, y0, cz), sz=flat))

    # The seam. It is the one feature that stops this reading as a blob, and
    # it is the dome's own equator - so in plan it follows an ellipse, and a
    # straight bar laid across the face would sink in at both ends. Built as
    # a closed tube swept along that ellipse; the squash does not touch it,
    # because the equator is where the squash has no effect.
    n, sv, sf = 18, [], []
    for k in range(n + 1):
        c, s = math.cos(math.pi * k / n), math.sin(math.pi * k / n)
        for rr, dd in ((r + 0.003, d + 0.003), (r - 0.013, d - 0.013)):
            x, y = cx + rr * c, y0 + nose - dd * s
            sv += [(x, y, cz - 0.005), (x, y, cz + 0.005)]
    for k in range(n):
        b, nb = 4 * k, 4 * (k + 1)
        sf += [(b + 0, b + 1, nb + 1, nb + 0), (b + 1, b + 3, nb + 3, nb + 1),
               (b + 3, b + 2, nb + 2, nb + 3), (b + 2, b + 0, nb + 0, nb + 2)]
    sf += [(0, 1, 3, 2), (4 * n + 2, 4 * n + 3, 4 * n + 1, 4 * n + 0)]
    seam = mesh_obj('seam', sv, sf, m['seam'])
    recalc(seam)
    out.append(seam)

    # The PIR module. Small, but it is what says "motion sensor" rather than
    # "light", and the ribs are the Fresnel segments on its window.
    pw, pd, ph = 0.064, 0.038, 0.054
    px, py, pz = cx, y0 + nose - 0.046, cz - rz - ph / 2 + 0.012
    out.append(box('pir', (pw, pd, ph), (px, py, pz), m['lamp']))
    out.append(box('pir_lens', (pw - 0.012, 0.009, ph - 0.018),
                   (px, py - pd / 2 - 0.003, pz), m['lens']))
    for i in range(3):
        out.append(box('pir_rib%d' % i, (pw - 0.014, 0.004, 0.0025),
                       (px, py - pd / 2 - 0.008, pz - 0.014 + i * 0.014), m['lamp']))

    # THE INTERIOR LAMP. PR-022. Phase 07 recorded it as unmodelled and
    # declined to invent one, which was right then: the spec listed it and
    # nothing showed it. 21-q40--wasser.jpg shows it - a sealed IP65 batten
    # on the ceiling, channel base, clear tubular diffuser, clipped caps -
    # so it is built from a photograph rather than from the word "Lampe".
    #
    # It rides on the SAME part as the exterior lamp, so it arrives and
    # leaves with it and the manifest's part list does not change.
    #
    # The fitting is high confidence; where it runs is MEDIUM. One oblique
    # photograph puts it on the ceiling parallel to a wall, and that is as
    # much as the photograph says.
    by = 0.30
    out += detail.batten('batten', (0.0, by, roof_u(by) - 0.009), 1.10, m)
    return join_part('light', out)


def part_power(m):
    """230 V inlet - Pro pack and up.

    An IP65 enclosure with a clear lid; behind it an RCD and a B6 MCB, both
    legible in the close-up; the quarter-turn latch under the window; and
    the blue CEE connector on a housing angled down, so rain runs off it
    rather than standing in the contacts.

    The lid is modelled as a dark face carrying the gear inside a raised
    frame, NOT as a clear pane. At 150 mm on a 2.4 m coop it reads the same,
    and it costs no transparency - which in this app is never free, because
    a transparent material has to move four properties together and stops
    writing depth (see Coop.tsx).

    An earlier pass was two plain boxes, a white one and a blue one: the
    right silhouette and nothing else in it.
    """
    hx = BODY_X / 2
    cy, cz = POWER_C
    w, h, d = POWER_W, POWER_H, POWER_D
    x0 = hx                       # the panel face; all of this stands proud of it
    out = [box('case', (d, w, h), (x0 + d / 2, cy, cz), m['lamp'])]

    # The window, and the two modules behind it. The RCD is two modules wide
    # and the MCB one, which is why they sit off-centre from each other.
    wz, ww, wh = cz + 0.034, w - 0.036, 0.098
    out.append(box('window', (0.006, ww, wh), (x0 + d + 0.003, cy, wz), m['dark']))
    for name, bw, by in (('rcd', 0.036, cy - 0.009), ('mcb', 0.018, cy + 0.018)):
        out.append(box(name, (0.009, bw - 0.002, 0.070), (x0 + d + 0.009, by, wz), m['white']))
        out.append(box(name + '_toggle', (0.013, bw - 0.009, 0.030),
                       (x0 + d + 0.015, by, wz - 0.009), m['dark']))
    out += frame('lid', ww, wh, (x0 + d + 0.009, cy, wz), 'x', m['lamp'], t=0.013, d=0.018)

    # The quarter-turn latch below the window, slot and all.
    lz = cz - h / 2 + 0.036
    out.append(revolve('latch', [(0.003, 0.000), (0.017, 0.000), (0.017, 0.010), (0.003, 0.010)],
                       (x0 + d, cy, lz), axis='x', segs=16, material=m['lamp']))
    out.append(box('latch_slot', (0.004, 0.004, 0.022), (x0 + d + 0.010, cy, lz), m['dark']))

    # The CEE connector, hung off the bottom of the case on a sloped housing.
    bz = cz - h / 2
    top = (x0 + 0.012, cy, bz - 0.002)
    tip = (x0 + 0.056, cy, bz - 0.068)
    out.append(box('backbox', (0.024, 0.084, 0.058), (x0 + 0.012, cy, bz - 0.022), m['lamp']))
    out.append(bar_between('housing', top, tip, 0.082, 0.066, m['lamp']))
    # Built pointing down, then turned to lie along the housing. Same tilt,
    # 34 degrees off vertical, measured off the photograph.
    #
    # Flat-shaded, not smooth. A CEE connector is a short cylinder with a
    # square rim and a flat end face; smoothing rounds that rim over and the
    # thing comes out looking like a blue egg. At 24 segments and 34 mm
    # across, the faceting that costs is not visible.
    for name, prof, mt in (
        ('collar', [(0.004, 0.014), (0.041, 0.014), (0.041, -0.010), (0.004, -0.010)], m['lamp']),
        ('cee', [(0.004, -0.006), (0.036, -0.010), (0.036, -0.054),
                 (0.031, -0.061), (0.014, -0.063), (0.004, -0.063)], m['cee']),
    ):
        out.append(spin(revolve(name, prof, tip, axis='z', segs=24, material=mt, smooth=False),
                        tip, (0, 1, 0), math.radians(-34)))
    return join_part('power', out)


def part_solar(m):
    """24 V PV on the roof - Elite pack.

    Built straight onto the roof plane. Setting rotation_euler would turn it
    about the world origin, two metres below, which slides it off the roof as
    well as tilting it.
    """
    out = []
    w, d, t, lift = 1.30, 0.70, 0.030, 0.055

    def on_roof(x, y):
        return (x, y, roof_u(y) + ROOF_T + lift)

    cy = -0.10
    c = [(-w / 2, cy - d / 2), (w / 2, cy - d / 2), (w / 2, cy + d / 2), (-w / 2, cy + d / 2)]
    verts = [on_roof(x, y) for x, y in c]
    verts += [(x, y, z + t) for x, y, z in verts]
    faces = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    out.append(mesh_obj('panel', verts, faces, m['pv']))

    for sy in (-1, 1):
        y = cy + sy * (d / 2 - 0.06)
        out.append(bar_between('rail_%d' % sy, on_roof(-w / 2, y), on_roof(w / 2, y),
                               0.040, lift, m['zinc']))
    out.append(box('controller', (0.16, 0.22, 0.09),
                   (-0.80, 0.62, roof_u(0.62) + ROOF_T + 0.045), m['white']))
    return join_part('solar', out)


# --------------------------------------------------------------- inside --
#
# Read off 25-Unbenannt-1_8476eb29.png, the labelled CAD cutaway on the Q40
# product page. Four labels give the layout, and the drawing settles a
# question about the OUTSIDE too: "Eiersammelbehaelter" and "Tuer" sit on the
# same run of wall, between the same two corner brackets, with only a panel
# joint between them. So the egg hatch and the door really are on ONE wall,
# as 26-hauptbild.jpg shows and as part_shell already has them. The drawing
# omits the drawbar and the pop hole - it is an interior drawing, not a
# contradiction.
#
#   Nest            on the door wall behind the egg hatch, so an egg rolls
#                   forward into the trough the hatch opens onto
#   Kotrost         a raised droppings grid over the hatch half of the floor
#   Sitzstangen     poles on a stepped ladder above the grid, rising towards
#                   the low back wall
#   100 L Wassertank on a stand in the back corner, on the door side
#
# The grid resolves a note in the spec that looked like a conflict. The Q40
# floor IS solid Siebdruck throughout, and there IS a perforated platform:
# the grid stands ON the floor on short legs, it does not replace it. Only
# the 120 and 200 have a slatted floor proper.
#
# Two honest simplifications, both because they cost faces and say nothing:
# the drawing's grid is a moulded honeycomb mat and this is a square lattice
# of bars, and the nest is one group nest rather than drawn with dividers
# the cutaway does not show.

IN_X = BODY_X / 2 - PANEL_T
IN_Y = BODY_Y / 2 - PANEL_T

# Nest. The hatch is centred 1.15 m above the floor and is 0.22 deep, so a
# hand reaching in from outside finds the trough just under a metre up -
# which is what fixes the tray height. The tray falls TOWARDS the wall, so
# an egg leaves the hen and rolls out of reach.
NEST_X0, NEST_X1 = -IN_X, -0.04
NEST_Y1 = -IN_Y + 0.56
NEST_TRAY_R, NEST_TRAY_W = 1.07, 1.00   # room side, wall side
NEST_LID_W, NEST_LID_R = 1.62, 1.44


NEST_LID_SEAM = 0.30        # where the seam sits along the roof's run,
                            # scaled off the cheek profile in
                            # 30-Q0040-SP-05-nestaustrieb
NEST_LID_STEP = 0.042       # how much higher the fixed rear panel rides.
                            # 30 mm was not enough: the rear panel SLOPES as
                            # it overhangs, so its front edge dipped 5 mm
                            # into the leaf's top face at the seam.
NEST_LID_SWING = 0.95       # 54.4 deg. Measured on the built mesh: 300 mm
                            # of headroom over the seam and lid_grip, on the
                            # leaf's free edge, reaches the ceiling at 56.6.
                            # Same 2 deg margin the old leaf was given.
                            # The photograph shows it folding back further
                            # than this; that needs the nest to sit lower,
                            # which is G-011 and not settled.


def nest_roof():
    """The roof centre-line's two ends and the seam on it, as (y, z) pairs.

    part_nest() builds the panels from this and openings() hinges the front
    one on it. One source, so the leaf cannot come off its own hinge line.
    """
    yw, yr = -IN_Y, NEST_Y1
    a = (yw + 0.012, FLOOR_Z + NEST_LID_W)
    b = (yr + 0.060, FLOOR_Z + NEST_LID_R)
    return a, b, (a[0] + (b[0] - a[0]) * NEST_LID_SEAM,
                  a[1] + (b[1] - a[1]) * NEST_LID_SEAM)


# Droppings grid: the hatch half of the floor, clear of the door.
GRID_X0, GRID_X1 = -IN_X, 0.26
GRID_Y0, GRID_Y1 = -0.48, IN_Y
GRID_H = 0.30

PERCH_N = 5
PERCH_X0, PERCH_X1 = -1.10, 0.22
PERCH_Y0, PERCH_Y1 = -0.22, 0.90
PERCH_Z0, PERCH_Z1 = 0.60, 1.04
# RECTANGULAR battens, not round poles. 31-...-artgerecht.jpg is a clear
# shot straight down the ladder and every rung is a planed softwood batten
# laid flat, wide face up, with the arrises eased. The CAD cutaway draws
# them as round and it draws a lot of things as round; four photographs do
# not. The centre lines do not move - only the section.
PERCH_R = 0.023                     # kept: the nest's landing rails use it
PERCH_W, PERCH_T = 0.085, 0.038

TANK = (0.80, 0.42, 0.32)               # 107 L: the stated 100 plus freeboard
TANK_C = (0.70, 0.80)
TANK_STAND = 0.55


def pole(name, x0, x1, y, z, r, material):
    """A round perch. Capped, or the ends read as holes from inside."""
    xc, L = (x0 + x1) / 2, x1 - x0
    # Eased ends. PR-028: a sawn pole has a square arris on it for about a
    # day; these are planed and rounded off, and a flat cut end is the one
    # thing in the interior shots that still says "cylinder primitive".
    e = min(0.006, r * 0.45)
    prof = [(0.002, -L / 2), (r - e, -L / 2), (r, -L / 2 + e),
            (r, L / 2 - e), (r - e, L / 2), (0.002, L / 2)]
    return revolve(name, prof, (xc, y, z), axis='x', segs=12, material=material)


def part_nest(m):
    """Roll-away group nest, against the door wall behind the egg hatch."""
    F = FLOOR_Z
    xc, w = (NEST_X0 + NEST_X1) / 2, NEST_X1 - NEST_X0
    yw, yr = -IN_Y, NEST_Y1
    out = []

    out.append(bar_between('tray', (xc, yr, F + NEST_TRAY_R), (xc, yw + 0.16, F + NEST_TRAY_W),
                           w, 0.022, m['white']))
    # The tray is matted with dark artificial grass - it is most of what
    # 07-Q40-Eierklappe.jpg shows, and a bare white slope read as a chute.
    out.append(bar_between('tray_turf', (xc, yr, F + NEST_TRAY_R + 0.016),
                           (xc, yw + 0.16, F + NEST_TRAY_W + 0.016),
                           w - 0.006, 0.009, m['turf']))
    # And the floor the hen actually sits on is GREEN MESH, not matting.
    # 30 shows it through the gap between the red shutters; 29-Q0040-SP-04
    # shows it straight on through the open egg hatch, with the eggs on it.
    # A lattice over the dark tray, because a green rectangle is not a mesh.
    ma = (yr, F + NEST_TRAY_R + 0.019)
    mb = (yw + 0.16, F + NEST_TRAY_W + 0.019)
    mrun = math.hypot(mb[0] - ma[0], mb[1] - ma[1])
    na = max(2, int(round(mrun / 0.042)))
    for i in range(na + 1):
        t = i / na
        out.append(box('mesh_a%d' % i, (w - 0.012, 0.006, 0.004),
                       (xc, ma[0] + (mb[0] - ma[0]) * t,
                        ma[1] + (mb[1] - ma[1]) * t), m['nest_mesh']))
    nb = max(2, int(round((w - 0.012) / 0.042)))
    for i in range(nb + 1):
        mx = NEST_X0 + 0.006 + (w - 0.012) * i / nb
        out.append(bar_between('mesh_b%d' % i, (mx, ma[0], ma[1] + 0.004),
                               (mx, mb[0], mb[1] + 0.004), 0.006, 0.004,
                               m['nest_mesh']))

    # The trough, and a lip each side of it so the egg stops where the hand
    # reaching through the hatch will be.
    out.append(box('trough', (w, 0.16, 0.018), (xc, yw + 0.08, F + 0.941), m['white']))
    out.append(box('trough_wall', (w, 0.018, 0.110), (xc, yw + 0.009, F + 1.005), m['white']))
    # Above the trough, the board you actually see through the egg hatch:
    # brown phenolic ply, not a view into the nest. 89 is unambiguous about
    # it - the opening is filled, not open, and the eggs are in front of it.
    out.append(box('back_board', (w, 0.018, 0.230), (xc, yw + 0.009, F + 1.175), m['ply']))
    out.append(box('trough_lip', (w, 0.018, 0.050), (xc, yw + 0.160, F + 0.975), m['white']))

    # THE ROOF IS TWO PANELS, and the seam between them is the hinge line.
    #
    # 30-Q0040-SP-05-nestaustrieb at full size shows it plainly: an upper
    # REAR panel whose front edge overhangs a lower FRONT panel, with a
    # shadow gap between them and a light tan plywood edge on both. The
    # owner's open-state photograph has the FRONT one standing up and back
    # with the red shutters carried over on it; the rear one never moves.
    #
    # So "Nest roof half-opens inside for cleaning" was RIGHT, and D-118 was
    # wrong to treat it as a paraphrase that misled. It says half, and half
    # of it opens. What was misread was WHICH half: the split is front to
    # back, not left to right. See D-119.
    LA, LB, (seam_y, seam_z) = nest_roof()
    STEP = NEST_LID_STEP
    CLEAR = 0.0236                         # cheek top below the panel centre-line

    def roof(y, up=0.0):
        return LA[1] + (LB[1] - LA[1]) * (y - LA[0]) / (LB[0] - LA[0]) + up

    # Dark film-faced PLYWOOD cheeks, not white steel. 30-...-nestaustrieb
    # is a close-up of this box: the sides are the same brown phenolic board
    # as the back panel behind the egg hatch, bolted at the corners, and the
    # ply edge shows light tan at every cut.
    #
    # And they are TRAPEZOIDS, not rectangles. The lid falls 16.5 degrees
    # from the wall to the room side; a cheek with a flat top stands proud
    # of it. At F + 1.60 the wall end is right - the lid laps 13 mm over
    # the ply - but the room end stood 153 mm ABOVE the lid, so a band of
    # brown board ran along above a sloping grey one and the lid's edge cut
    # diagonally across the cheek's face. 30-...-nestaustrieb shows the
    # cheek cut to the board it carries: 580 mm at the wall, 414 mm at the
    # front, top edge parallel to the lid.
    #
    # Nothing in the audit suite was ever going to find this. A cheek that
    # is 153 mm too tall penetrates nothing, touches the lid correctly at
    # the hinge end, and is a closed, correctly wound solid - so the
    # intersection, attachment, winding and duplicate tests all pass it,
    # and would pass it at any height. It is dimensionally wrong while
    # being topologically perfect, and only looking at it finds that.
    # Its top edge is STEPPED, not a straight slope: it follows the lower
    # panel to the seam, steps up by the thickness the rear panel rides
    # proud, and follows that to the back. The step is visible on the cheek
    # in 30 and is what G-021's straight trapezoid missed.
    cz0 = F + 1.02
    for sx, x in ((-1, NEST_X0), (1, NEST_X1)):
        out.append(plate_x('end_x%d' % sx,
                           ((yw, cz0), (yr, cz0),
                            (yr, roof(yr) - CLEAR),
                            (seam_y, roof(seam_y) - CLEAR),
                            (seam_y, roof(seam_y, STEP) - CLEAR),
                            (yw, roof(yw, STEP) - CLEAR)),
                           x - sx * 0.010, 0.020, m['ply']))
    out.append(box('front', (w, 0.022, 0.160), (xc, yr, F + 1.08), m['nest_board']))
    # A slitted green PVC curtain over the entrance, so the nest is dark
    # enough that a hen will use it. Hangs on the ROOM side: in the photo
    # the eggs roll away from it, towards the trough on the wall side.
    cz0, cz1 = F + 1.175, F + 1.415
    ns = max(2, int(round(w / 0.055)))
    for i in range(ns):
        out.append(box('curtain_%d' % i, (w / ns - 0.009, 0.005, cz1 - cz0),
                       (NEST_X0 + w * (i + 0.5) / ns, yr - 0.014, (cz0 + cz1) / 2),
                       m['curtain']))
    out.append(box('curtain_rail', (w, 0.022, 0.018), (xc, yr - 0.014, cz1 + 0.009), m['zinc']))
    # AND, in front of the fringe, the two RED shutters. This is the
    # "manueller Nestaustrieb" the product page names: rigid flaps you drop
    # at dusk so the hens cannot sleep in the nest. They hang from under the
    # lid's lower edge, two of them with a finger gap between, and they are
    # the only strong colour in the whole interior - 30-...-nestaustrieb.
    #
    # They are ADDED, not swapped for the fringe. The two are different
    # things doing different jobs and 30 shows the green mesh of the nest
    # floor through the gap between the red flaps.
    # They are built with the LID, further down, not here: they are fixed to
    # its free edge and go over with it when it opens.

    # ONE galvanised slab on a hinge along its WALL edge, opening up and
    # over. The barrel is part of the host, as a hinge pin is.
    #
    # This was two leaves of brown ply on a centre hinge until the
    # photograph of the nest OPEN was looked at. That design rested on a
    # single line of spec - "Nest roof half-opens inside for cleaning" -
    # and "half-opens" was read as "splits in half". It is the only entry
    # in that list with NO German original recorded beside it, where every
    # neighbour keeps one: Schiebefenster mit Schutzgitter, Abroll-
    # Familienlegenest, Nestaustrieb, Ausstiegsklappe, Sitzstangenleiter.
    # The photograph shows one slab, grey sheet not brown board, standing
    # up and back off a hinge line along the wall edge, with the red
    # shutters fixed to its free edge and hanging down the far side.
    # The REAR panel. Fixed, and it overhangs the seam by 45 mm so the
    # moving one tucks under its lip exactly as the photograph shows.
    ov = seam_y + 0.040
    out.append(bar_between('roof_rear', (xc, LA[0], roof(LA[0], STEP)),
                           (xc, ov, roof(ov, STEP)), w, 0.022, m['lid_board']))
    # The hinge barrel, on the seam and in the moving panel's own mid-plane,
    # so the pivot IS that panel's rear edge. It belongs to the host, as a
    # hinge pin does.
    out.append(detail.prism('hinge', (NEST_X0, seam_y, seam_z), (NEST_X1, seam_y, seam_z),
                            0.014, m['zinc'], segs=10))

    # Round galvanised TUBE legs, as 30 shows - four of them, not posts.
    for sx in (-1, 1):
        for ly, y in ((-1, yw + 0.10), (1, yr - 0.08)):
            lx = xc + sx * (w / 2 - 0.08)
            out.append(detail.prism('leg_%d%d' % (sx, ly), (lx, y, F),
                                    (lx, y, F + NEST_TRAY_W), 0.021, m['zinc'], segs=8))
    # On the BACK leg line, not half way between the two of them.
    #
    # At (yw + yr) / 2 this cross member sat 139 mm clear of the back legs
    # and 159 mm clear of the front ones: a 40 mm galvanised tube hanging
    # in the air under the tray, touching nothing in the kit. It spans the
    # legs correctly in x and sits just under their tops in z, so the y was
    # the only thing wrong with it. The back line, because the front one is
    # the way in: the approach battens land there and a bar across them at
    # this height would be in the hens' path.
    out.append(box('rail', (w - 0.10, 0.040, 0.040), (xc, yw + 0.10, F + 0.94), m['zinc']))
    # Something to land on: the tray is a metre up. TWO battens - the spec
    # says so, and one is a perch, not a landing area. Rectangular, like the
    # ladder's rungs and for the same reason.
    for i, dy in enumerate((0.08, 0.20)):
        out.append(box('approach_%d' % i, (NEST_X1 - NEST_X0 - 0.12, 0.070, 0.034),
                       (xc, yr + dy, F + 0.90), m['wood']))
        for sx in (-1, 1):
            out.append(box('appbkt_%d%d' % (i, sx), (0.040, 0.030, 0.090),
                           (xc + sx * (w / 2 - 0.10), yr + dy, F + 0.86), m['zinc']))

    # The left window's REVEAL stands 8 mm proud of the wall face the nest is
    # pushed against (x -1.200..-1.152 against IN_X 1.16), so the lid is held
    # 9 mm off that end rather than built through it. The carcass's own share
    # of that overlap - 'front' and 'end_x-1' both run to -1.160 - is older
    # than this change and is what ('nest', 'windows') in EXPECTED covers;
    # it is recorded as G-023 rather than quietly widened to cover the lid
    # too. A moving part sweeping through a window reveal is not something
    # to exempt.
    lx0 = NEST_X0 + 0.009
    lw, lxc = NEST_X1 - lx0, (lx0 + NEST_X1) / 2
    # The FRONT panel - the leaf. It runs from the seam to the front edge,
    # 70 per cent of the roof, and it is grey-faced BOARD: 30 shows a light
    # tan plywood edge at every cut, which metal sheet does not have.
    lid = [bar_between('lid', (lxc, seam_y, seam_z), (lxc, LB[0], LB[1]),
                       lw, 0.022, m['lid_board']),
           box('lid_grip', (0.11, 0.022, 0.030), (lxc, yr + 0.040,
                                                  F + NEST_LID_R + 0.024), m['zinc'])]
    # The two RED shutters, and they REACH the panel now.
    #
    # They hung 98.5 mm below it with nothing in between: rigidly bound to
    # the moving part, so they travelled with it, and visibly detached from
    # it the whole way - which is the brief's issue 3 and MV-001. Their top
    # is now the panel's underside at their own y and the bottom has not
    # moved, so they grew 100 mm rather than sliding up. A folded lip runs
    # along the top, clamped under the panel, as the photograph shows.
    ysh = yr + 0.016
    sh_top = roof(ysh) - 0.011
    sh_bot = F + 1.045
    for sxs in (-1, 1):
        cx = lxc + sxs * (lw + 0.030) / 4
        lid.append(box('shutter_%d' % sxs, ((lw - 0.030) / 2, 0.006, sh_top - sh_bot),
                       (cx, ysh, (sh_top + sh_bot) / 2), m['red']))
        lid.append(box('shutter_fold_%d' % sxs, ((lw - 0.030) / 2, 0.024, 0.010),
                       (cx, ysh - 0.009, sh_top - 0.004), m['red']))
    return {'nest': join_part('nest', out),
            'nest_lid': join_part('nest_lid', lid)}


def part_kotrost(m):
    """The raised droppings grid. Stands ON the solid floor, on short legs."""
    F = FLOOR_Z
    z = F + GRID_H
    x0, x1, y0, y1 = GRID_X0, GRID_X1, GRID_Y0, GRID_Y1
    w, d = x1 - x0, y1 - y0
    xc, yc = (x0 + x1) / 2, (y0 + y1) / 2
    out = []

    for sy, y in ((-1, y0), (1, y1)):
        out.append(box('rail_y%d' % sy, (w, 0.045, 0.060),
                       (xc, y - sy * 0.0225, z - 0.030), m['zinc']))
    for sx, x in ((-1, x0), (1, x1)):
        out.append(box('rail_x%d' % sx, (0.045, d - 0.09, 0.060),
                       (x - sx * 0.0225, yc, z - 0.030), m['zinc']))
    for i, x in enumerate((x0 + 0.08, xc, x1 - 0.08)):
        for j, y in enumerate((y0 + 0.08, y1 - 0.08)):
            out.append(box('leg_%d%d' % (i, j), (0.045, 0.045, GRID_H - 0.060),
                           (x, y, F + (GRID_H - 0.060) / 2), m['zinc']))

    sw, sd = w - 0.09, d - 0.09
    ny = max(2, int(round(sw / 0.048)))
    for i in range(ny + 1):
        out.append(box('slat_y%d' % i, (0.016, sd, 0.014),
                       (x0 + 0.045 + sw * i / ny, yc, z - 0.022), m['grid']))
    nx = max(2, int(round(sd / 0.048)))
    for i in range(nx + 1):
        out.append(box('slat_x%d' % i, (sw, 0.016, 0.014),
                       (xc, y0 + 0.045 + sd * i / nx, z - 0.008), m['grid']))
    return join_part('kotrost', out)


def part_perches(m):
    """Sitzstangenleiter: rungs rising towards the low back wall.

    The rungs rise linearly, so the stringer that carries them is a straight
    line through their centres - which is the whole reason bar_between
    exists, since an axis-aligned box on a sloping line does not touch it.
    """
    F = FLOOR_Z
    out = []
    for i in range(PERCH_N):
        t = i / (PERCH_N - 1)
        y = PERCH_Y0 + t * (PERCH_Y1 - PERCH_Y0)
        z = F + PERCH_Z0 + t * (PERCH_Z1 - PERCH_Z0)
        out.append(box('perch_%d' % i, (PERCH_X1 - PERCH_X0, PERCH_W, PERCH_T),
                       ((PERCH_X0 + PERCH_X1) / 2, y, z), m['wood']))
    # White painted steel, not galvanising - 21, 28, 31 and 32 all show it.
    for sx, x in ((-1, PERCH_X0 + 0.08), (1, PERCH_X1 - 0.08)):
        out.append(bar_between('stringer_x%d' % sx,
                               (x, PERCH_Y0, F + PERCH_Z0), (x, PERCH_Y1, F + PERCH_Z1),
                               0.045, 0.045, m['steel_white']))
        for tag, y, zt in (('f', PERCH_Y0, PERCH_Z0), ('b', PERCH_Y1, PERCH_Z1)):
            out.append(box('foot_%s%d' % (tag, sx), (0.040, 0.040, zt - GRID_H),
                           (x, y, F + (GRID_H + zt) / 2), m['steel_white']))
        # The angle bracket under every rung, which is how the battens are
        # actually carried - visible on each stringer in 31.
        for i in range(PERCH_N):
            t = i / (PERCH_N - 1)
            out.append(box('bkt_%d%d' % (sx, i), (0.030, 0.055, 0.045),
                           (x - sx * 0.030,
                            PERCH_Y0 + t * (PERCH_Y1 - PERCH_Y0),
                            F + PERCH_Z0 + t * (PERCH_Z1 - PERCH_Z0) - 0.040),
                           m['steel_white']))
    return join_part('perches', out)


def part_water_tank(m):
    """100 L tank on a stand, in the back corner on the door side."""
    F = FLOOR_Z
    cx, cy = TANK_C
    w, d, h = TANK
    z0 = F + TANK_STAND
    out = [box('shelf', (w + 0.06, d + 0.06, 0.028), (cx, cy, z0 - 0.014), m['zinc'])]
    for sx in (-1, 1):
        for sy in (-1, 1):
            out.append(box('leg_%d%d' % (sx, sy), (0.040, 0.040, TANK_STAND - 0.028),
                           (cx + sx * (w / 2 - 0.03), cy + sy * (d / 2 - 0.03),
                            F + (TANK_STAND - 0.028) / 2), m['zinc']))
    out.append(box('body', (w, d, h - 0.05), (cx, cy, z0 + (h - 0.05) / 2), m['tank']))
    out.append(box('crown', (w - 0.07, d - 0.07, 0.05), (cx, cy, z0 + h - 0.025), m['tank']))
    out.append(revolve('cap', [(0.001, 0.0), (0.062, 0.0), (0.062, -0.030), (0.001, -0.030)],
                       (cx + 0.24, cy - d / 2, z0 + 0.18), axis='y', material=m['tank']))
    out.append(revolve('outlet', [(0.001, 0.0), (0.018, 0.0), (0.018, -0.090), (0.001, -0.090)],
                       (cx - 0.28, cy - d / 2, z0 + 0.06), axis='y', material=m['zinc']))

    # "100 L water tank + bell drinker, hoses and mounts" is ONE line in the
    # spec, so it is one part here. 34-...-ausstiegsklappe.jpg looks straight
    # through the pop hole at the red bell standing on the floor, which is
    # also what stopped an earlier pass reading that photo as two openings.
    bx, by = BELL_C
    out.append(revolve('bell_pan', [(0.100, 0.000), (0.210, 0.000), (0.210, 0.055),
                                    (0.195, 0.055), (0.195, 0.014), (0.100, 0.014)],
                       (bx, by, F), axis='z', segs=20, material=m['red']))
    out.append(revolve('bell', [(0.004, 0.095), (0.165, 0.095), (0.150, 0.150),
                                (0.082, 0.230), (0.082, 0.430), (0.004, 0.430)],
                       (bx, by, F), axis='z', segs=20, material=m['red']))
    # IT HANGS. 31-...-artgerecht.jpg and the sixth panel of
    # 28-...-lieferumfang.jpg both show the bell suspended from the ceiling
    # on a green cord through a yellow adjuster, with the pan resting just
    # on the litter - which is how you set a drinker's height. The model had
    # it standing on an 80 mm stub, which is why the whole fitting read as
    # an ornament somebody had put down rather than as plumbing.
    #
    # The pan does not move. What is added is everything above it.
    cz = roof_u(by) - 0.012
    out.append(revolve('bell_top', [(0.004, 0.430), (0.052, 0.430), (0.046, 0.500),
                                    (0.026, 0.520), (0.004, 0.520)],
                       (bx, by, F), axis='z', segs=12, material=m['yellow']))
    out.append(detail.prism('bell_cord', (bx, by, F + 0.520), (bx, by, cz),
                            0.0035, m['curtain'], segs=5))
    # The supply hose: translucent, and it runs with the cord rather than
    # cutting a straight line across the room the way the old one did.
    out.append(detail.prism('hose_drop', (bx + 0.030, by, F + 0.470),
                            (bx + 0.030, by, cz - 0.060), 0.006, m['diffuser'], segs=6))
    # Two axis-aligned legs, not one diagonal. A hose strung straight across
    # the middle of the ceiling went through the interior batten - the audit
    # found it, 16 faces - and it was wrong anyway: every photograph runs
    # the hose along the wall and the ring beam, because that is where the
    # clips are. Hugging the wall both fixes the clash and matches 32.
    hy_ = cy - d / 2 - 0.05
    out.append(detail.prism('hose_run', (bx + 0.030, by, cz - 0.060),
                            (bx + 0.030, hy_, cz - 0.060), 0.006, m['diffuser'], segs=6))
    out.append(detail.prism('hose_cross', (bx + 0.030, hy_, cz - 0.060),
                            (cx - 0.28, hy_, cz - 0.060), 0.006, m['diffuser'], segs=6))
    out.append(detail.prism('hose_feed', (cx - 0.28, hy_, cz - 0.060),
                            (cx - 0.28, hy_, z0 + 0.06),
                            0.006, m['diffuser'], segs=6))
    # The yellow valve on the ceiling, which is the first thing you see in
    # 32-...-trinksystem.jpg.
    out.append(revolve('valve', [(0.004, 0.0), (0.020, 0.0), (0.020, -0.055), (0.004, -0.055)],
                       (bx + 0.030, by, cz), axis='z', segs=10, material=m['yellow']))
    return join_part('water_tank', out)


# The spec lists both of these as standard in EVERY pack, and the cutaway
# drawing simply leaves them out - it labels four things, not everything.
# An interior view that showed the nest and the tank but no feed and no
# drinker would misrepresent what is in the box.
FEED_C = (0.80, -0.30)
BELL_C = (0.58, 0.26)


def part_nest_lever(m):
    """Manual Nestaustrieb: the side lever that tilts the nest floor.

    Split out of part_nest for the same reason pop_hole and pop_hole_auto
    are two parts - the Nestschieber option replaces the lever with a drive,
    and a replacement needs something to replace.

    Rebuilt in Phase 04 against 30-Q0040-SP-05-nestaustrieb.jpg, which
    carries a hand's-length close-up of this exact fitting and disagrees
    with what was here on two counts:

      WHERE   it was at the top of the carcass - the grip stood at z 1.75
              to 1.84, above the red shutters (1.595) and up by the lid.
              Scaled off the photograph against the shutters, whose height
              the model and the picture agree on, the pivot boss is at
              z 1.30 and the grip at 1.35: at the TRAY, not the lid. This
              is issue G-012, open since Phase 02.

      WHAT    the grip was a post standing vertically off the end of the
              arm. In the photograph it is a black rubber hand grip lying
              HORIZONTAL, on the end of the arm and pointing out of the
              nest - which is the only way a lever like this is pulled.

    The arm runs back along the end panel and up, 225 mm of it, from a
    round boss 90 mm behind the nest's front face. Both numbers are off
    the photograph at the scale the shutters set.
    """
    F = FLOOR_Z
    x, yw, yr = NEST_X1 + 0.030, -IN_Y, NEST_Y1
    # The boss: a collar through the end panel, at tray height.
    out = [detail.prism('pivot', (NEST_X1 + 0.004, yr - 0.09, F + 1.05),
                        (x + 0.014, yr - 0.09, F + 1.05), 0.028, m['zinc'], segs=12)]
    out.append(bar_between('lever', (x, yr - 0.09, F + 1.05),
                           (x, yr - 0.315, F + 1.128), 0.030, 0.030, m['zinc']))
    # BLACK rubber, not green, and lying along the nest's axis.
    out.append(detail.prism('grip', (x + 0.012, yr - 0.315, F + 1.128),
                            (x + 0.112, yr - 0.315, F + 1.128), 0.019, m['dark'], segs=10))
    # The shaft back to the tray, starting AT the boss rather than 140 mm
    # above it.
    out.append(bar_between('rod', (x, yr - 0.09, F + 1.05), (x, yw + 0.30, F + 0.99),
                           0.020, 0.020, m['zinc']))
    return join_part('nest_lever', out)


def part_nest_slider(m):
    """Nestschieber: the automatic version, in the lever's place."""
    F = FLOOR_Z
    x, yw, yr = NEST_X1 + 0.075, -IN_Y, NEST_Y1
    out = [box('bracket', (0.020, 0.170, 0.150), (NEST_X1 + 0.015, yr - 0.14, F + 1.26), m['zinc'])]
    out.append(box('drive', (0.120, 0.170, 0.130), (x, yr - 0.14, F + 1.26), m['white']))
    out.append(bar_between('rod', (x - 0.03, yr - 0.16, F + 1.19), (x - 0.03, yw + 0.30, F + 1.11),
                           0.020, 0.020, m['zinc']))
    # Against the drive's back face, not 5 mm behind it: the drive spans
    # yr - 0.225 .. yr - 0.055, and at yr - 0.235 the cable hung clear of
    # the box it comes out of.
    out.append(box('cable', (0.010, 0.010, 0.24), (x, yr - 0.228, F + 1.40), m['zinc']))
    return join_part('nest_slider', out)


def part_feeder(m):
    """CLUCK-O-MATIC 6: galvanised hopper over a ring trough, on three legs.

    Standing on the Siebdruck half of the floor, clear of the door swing and
    of the droppings grid - you have to be able to fill it and sweep round it.
    """
    F = FLOOR_Z
    cx, cy = FEED_C
    legs_h = 0.14
    out = []
    for k in range(3):
        a = 2 * math.pi * k / 3 + math.pi / 6
        out.append(box('leg_%d' % k, (0.030, 0.030, legs_h),
                       (cx + 0.170 * math.cos(a), cy + 0.170 * math.sin(a), F + legs_h / 2),
                       m['zinc']))
    # The trough is a ring channel: outer wall, floor, inner wall.
    out.append(revolve('pan', [(0.165, 0.000), (0.230, 0.000), (0.230, 0.080),
                               (0.216, 0.080), (0.216, 0.016), (0.179, 0.016),
                               (0.179, 0.080), (0.165, 0.080)],
                       (cx, cy, F + legs_h), axis='z', segs=20, material=m['zinc_sheet']))
    # The hopper stops short of the trough floor; that gap IS the six feed
    # openings, which the dividers below cut it into.
    out.append(revolve('hopper', [(0.004, 0.060), (0.180, 0.060), (0.130, 0.440), (0.004, 0.440)],
                       (cx, cy, F + legs_h), axis='z', segs=20, material=m['zinc_sheet']))
    out.append(revolve('lid', [(0.004, 0.435), (0.192, 0.425), (0.192, 0.445), (0.004, 0.520)],
                       (cx, cy, F + legs_h), axis='z', segs=20, material=m['zinc_sheet']))
    # The lid handle - PR-026. You lift this to fill it, so there is one.
    lz = F + legs_h + 0.520
    out.append(detail.prism('lid_grip', (cx - 0.075, cy, lz + 0.030),
                            (cx + 0.075, cy, lz + 0.030), 0.010, m['zinc'], segs=8))
    for sx in (-1, 1):
        out.append(box('lid_post_%d' % sx, (0.014, 0.014, 0.034),
                       (cx + sx * 0.072, cy, lz + 0.014), m['zinc']))
    for k in range(6):
        a = 2 * math.pi * k / 6
        out.append(bar_between('div_%d' % k,
                               (cx + 0.170 * math.cos(a), cy + 0.170 * math.sin(a), F + legs_h + 0.012),
                               (cx + 0.228 * math.cos(a), cy + 0.228 * math.sin(a), F + legs_h + 0.012),
                               0.012, 0.070, m['zinc']))
    out.append(box('level', (0.030, 0.012, 0.130), (cx, cy - 0.158, F + legs_h + 0.27), m['white']))
    return join_part('feeder', out)


BUILDERS = {
    'shell': part_shell,
    'roof': part_roof,
    'door': part_door,
    'door_large': part_door_large,
    'egg_hatch': part_egg_hatch,
    'windows': part_windows,
    'pop_hole': part_pop_hole,
    'auto_blank': part_auto_blank,
    'pop_hole_auto': part_pop_hole_auto,
    'chassis': part_chassis,
    'skids': part_skids,
    'wheels': part_wheels,
    'drawbar': part_drawbar,
    'drawbar_stowed': part_drawbar_stowed,
    'skirt': part_skirt,
    'light': part_light,
    'power': part_power,
    'solar': part_solar,
    'nest': part_nest,
    'kotrost': part_kotrost,
    'perches': part_perches,
    'water_tank': part_water_tank,
    'nest_lever': part_nest_lever,
    'nest_slider': part_nest_slider,
    'feeder': part_feeder,
}

# What the configurator shows before anything is ticked. The leaves are
# base parts in their own right: a door with no leaf is a hole.
BASE = ['shell', 'roof', 'door', 'door_leaf', 'egg_hatch', 'egg_hatch_leaf',
        'windows', 'pop_hole', 'pop_hole_leaf', 'chassis', 'skids',
        'auto_blank',
    'nest', 'nest_lid', 'nest_lever', 'kotrost', 'perches', 'feeder',
        'water_tank']


# ----------------------------------------------------------- what opens --
#
# Four things on this coop move, and a customer looking at a shut box cannot
# tell that any of them do. Each entry is the hinge one leaf turns about.
#
# They live HERE, beside the geometry, and export.py writes them into the
# manifest - the same rule as LIFT. A hinge hard-coded in the app would be a
# second copy of numbers that belong to this file, and the two would drift
# the first time one of those numbers changed.
#
# Blender is right-handed, and the glTF export only turns the world a quarter
# turn about X, so rotation sense survives the conversion untouched: every
# angle below is the plain right-hand rule about the Blender axis given.

def _slide(leaf, host, travel, label):
    """Something that is lifted rather than swung.

    The driven pop hole runs straight up in its guides, so a pivot and an
    angle cannot describe it at all - it needs the displacement instead.
    No pivot is needed either way: a translation does not care where the
    origin is, which is the one place in this file that trap does not bite.
    """
    return {'part': leaf, 'host': host, 'label': label,
            'travel': [float(v) for v in travel]}


def _hinge(leaf, host, pivot, axis, angle, label):
    return {'part': leaf, 'host': host, 'label': label,
            'pivot': [float(v) for v in pivot],
            'axis': [float(v) for v in axis], 'angle': float(angle)}


def openings():
    hy = BODY_Y / 2
    out = []
    # Outward is -Y, and the hinge stands off the leaf's outer face, so the
    # leaf clears its own frame on the way round - as a butt hinge does.
    # Both leaves share one hinge line, because both hang off the same corner
    # post - which is why this no longer depends on the width at all.
    for name in ('door', 'door_large'):
        out.append(_hinge(name + '_leaf', name,
                          (DOOR_X1 + 0.020, -hy - 0.040, FLOOR_Z + DOOR_H / 2),
                          (0, 0, 1), 1.75, 'door'))
    # Bottom hinge, and a quarter turn exactly: the leaf finishes level and
    # becomes the tray. Short of 90 it hangs and the eggs roll off; past it
    # the chains would be slack.
    out.append(_hinge('egg_hatch_leaf', 'egg_hatch',
                      (HATCH_X, -hy - 0.030, FLOOR_Z + HATCH_Z - HATCH_H / 2 - 0.030),
                      (1, 0, 0), math.pi / 2, 'eggHatch'))
    # PAST vertical, not up to it. The flap is propped out like an awning,
    # and that is the whole reason it reads white when it is open: short of
    # 90 degrees you are still looking at its green outer face. Outward is
    # +Y now, so the hinge runs along X and the sense flips with it.
    out.append(_hinge('pop_hole_leaf', 'pop_hole',
                      (POP_X, hy + POP_HINGE_Y, FLOOR_Z + POP_HINGE_Z),
                      (1, 0, 0), 1.95, 'popHole'))
    # The driven one does not swing. It lifts, and AUTO_LIFT says how far -
    # set by the window above it, not by the hole below it.
    out.append(_slide('pop_hole_auto_leaf', 'pop_hole_auto',
                      (0.0, 0.0, AUTO_LIFT), 'popHole'))
    # ONE slab, hinged along its WALL edge and opening up and over, so this
    # axis IS a Blender axis: +X. The sense is positive because the free
    # edge lies at +Y of the pivot and a right-handed turn about +X carries
    # +Y towards +Z. It was a tilted front-to-back axis through the middle
    # while the lid was two leaves folding sideways; the photograph of the
    # nest open settled that. See G-022.
    #
    # NEST_LID_SWING, not the 50 degrees the folding leaf had: the roof
    # falls towards this corner and there is only 238 mm of headroom over
    # the lid. Swinging a 608 mm slab up off its back edge spends that fast
    # - the grip on the free edge is the first thing to reach the ceiling.
    _, _, (seam_y, seam_z) = nest_roof()
    out.append(_hinge('nest_lid', 'nest',
                      ((NEST_X0 + NEST_X1) / 2, seam_y, seam_z),
                      (1.0, 0.0, 0.0), NEST_LID_SWING, 'nestLid'))
    return out


def build_all():
    clear()
    m = M()
    made = {}
    for name, fn in BUILDERS.items():
        got = fn(m)
        # A builder for something that opens returns BOTH halves, keyed by
        # part name: the surround that stays put and the leaf that swings.
        made.update(got if isinstance(got, dict) else {name: got})
    print('%d parts: %s' % (len(made), ', '.join(sorted(made))))
    return made


def show(names):
    """Only these parts visible - for previewing one configuration."""
    for o in collection().objects:
        hidden = o.name not in names
        o.hide_set(hidden)
        o.hide_render = hidden


def lighting():
    if bpy.data.objects.get('sun') is None:
        sun = bpy.data.lights.new('sun', 'SUN')
        sun.energy, sun.angle = 3.5, math.radians(2.5)
        o = bpy.data.objects.new('sun', sun)
        o.rotation_euler = (math.radians(55), 0, math.radians(35))
        bpy.context.scene.collection.objects.link(o)
    w = bpy.context.scene.world or bpy.data.worlds.new('World')
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (0.40, 0.48, 0.60, 1.0)
    bg.inputs['Strength'].default_value = 1.1


def stage(running='wheels', extras=()):
    """Show ONE configuration, the way the app would, and lift it if needed.

    build_all() leaves all 17 parts stacked - both doors in one hole, both
    pop holes, and both drawbars at once - which is right for export and
    unreadable to look at. Call this afterwards to see a real coop.

    The lift is a VIEWING transform only. export_kit() zeroes it first, so
    staging a configuration can never leak into the exported kit.
    """
    names = list(BASE) + list(extras)
    names += ['wheels', 'drawbar'] if running == 'wheels' else ['drawbar_stowed']

    lift = LIFT if running == 'wheels' else 0.0
    for o in collection().objects:
        o.location.z = lift
    show(names)
    print('showing %s: %s' % (running, ', '.join(sorted(names))))
    return names


def preview(running='wheels', extras=()):
    """Build everything, then stage one configuration."""
    build_all()
    lighting()
    return stage(running, extras)
