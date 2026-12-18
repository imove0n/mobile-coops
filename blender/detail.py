"""Manufacturing detail: the fittings, built as fittings.

Phase 01 of the photorealism programme. `parts.py` stays the engineering
source of truth. Every dimension, origin, hinge axis and clearance used in
here is read FROM it and never written back: nothing in this file decides
where anything is. What lives here is the second millimetre - the shapes a
real one is assembled from and a primitive is not.

WHY A SEPARATE MODULE. The brief asks that cosmetic geometry be kept apart
from collision-critical geometry. It cannot be kept apart in the OUTPUT: one
glTF node per part is the manifest contract, so a hinge has to be joined into
the part it hangs on. It can be kept apart in the SOURCE, and that is what
matters when somebody has to decide, a year from now, whether a thing is
load-bearing or decoration. Everything in this file is decoration.

Every builder returns a list of objects for the caller to join, and every one
of them is cited against a photograph in COMPONENT_REFERENCE_MATRIX.md.
"""
import math

from mathutils import Vector

import parts        # circular on purpose: only attributes, only at call time


# ------------------------------------------------------------- stock --

def prism(name, p0, p1, r, material, segs=6, caps=True):
    """A round bar between two points, as an n-sided prism with n-gon caps.

    Six sides, not twelve, and n-gon caps rather than a triangle fan. A 4 mm
    wire at product distance is three pixels across: what the eye reads is
    that the highlight runs round it instead of breaking at an arris, and six
    sides is enough for that. The cheap version costs 8 faces against a box's
    6; a revolved one would cost 24.

    The winding is worked out rather than fixed up afterwards. With
    s = d x up and t = s x d the basis (s, t, d) is LEFT handed, so the
    obvious face order comes out facing inwards - which is invisible in
    Blender's viewport and a black hole in the browser.
    """
    a, b = Vector(p0), Vector(p1)
    d = (b - a)
    if d.length < 1e-9:
        return None
    d.normalize()
    up = Vector((0.0, 0.0, 1.0))
    if abs(d.dot(up)) > 0.99:
        up = Vector((1.0, 0.0, 0.0))
    s = d.cross(up).normalized()
    t = s.cross(d).normalized()

    verts = []
    for p in (a, b):
        for k in range(segs):
            ang = 2 * math.pi * k / segs
            verts.append(tuple(p + s * (r * math.cos(ang)) + t * (r * math.sin(ang))))
    faces = []
    for k in range(segs):
        j = (k + 1) % segs
        faces.append((k, segs + k, segs + j, j))
    if caps:
        faces.append(tuple(range(segs)))
        faces.append(tuple(range(2 * segs - 1, segs - 1, -1)))
    return parts.mesh_obj(name, verts, faces, material)


def screw(name, centre, normal, material, r=0.0048, h=0.0030):
    """One zinc-plated pan head.

    Four pixels across in the hero shot, and you can count every one of them
    down the corner posts. They are the reason galvanised trim reads as
    screwed-on sheet rather than as a painted stripe.
    """
    n = Vector(normal).normalized()
    c = Vector(centre)
    return prism(name, tuple(c - n * 0.0015), tuple(c + n * h), r, material, segs=6)


def screw_run(name, p0, p1, normal, material, pitch=0.30, r=0.0048):
    """The line of them down a trim, at the spacing the photographs show."""
    a, b = Vector(p0), Vector(p1)
    n = max(2, int(round((b - a).length / pitch)))
    return [screw('%s_%d' % (name, i), tuple(a + (b - a) * ((i + 0.5) / n)),
                  normal, material, r=r)
            for i in range(n)]


def hex_head(name, centre, normal, material, r=0.011, h=0.009):
    """An M10-ish bolt head, for the places a frame is bolted not welded."""
    n = Vector(normal).normalized()
    c = Vector(centre)
    return prism(name, tuple(c), tuple(c + n * h), r, material, segs=6)


def gusset(name, corner, a, b, t, material):
    """A triangular plate welded into a corner - corner+a, corner+b."""
    c, va, vb = Vector(corner), Vector(a), Vector(b)
    n = va.cross(vb).normalized() * (t / 2)
    tri = [c, c + va, c + vb]
    verts = [tuple(p - n) for p in tri] + [tuple(p + n) for p in tri]
    faces = [(2, 1, 0), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)]
    return parts.mesh_obj(name, verts, faces, material)


# ---------------------------------------------------------- the door --

def butt_hinge_z(name, ax, ay, z, m, leaf_x=-1, h=0.092, r=0.0115):
    """A galvanised butt hinge on a VERTICAL axis. PR-011.

    Returns (fixed, leaf). The barrel sits exactly on the pivot the manifest
    publishes, so the leaf turns about the hinge instead of about a point
    near it - and the plate that is screwed to the LEAF is returned on its
    own, because on a real door that plate swings. A hinge whose two halves
    both stay put is a hinge you notice the moment the door opens.
    """
    barrel = prism(name + '_barrel', (ax, ay, z - h / 2), (ax, ay, z + h / 2),
                   r, m['zinc'], segs=8)
    # Onto the leaf's own face, reaching back to the barrel.
    plate = parts.box(name + '_plate', (0.050, 0.006, h - 0.016),
                      (ax + leaf_x * 0.034, ay + 0.009, z), m['zinc'])
    # And the bracket the other way, out from the wall to the pin line.
    bracket = parts.box(name + '_bkt', (0.044, 0.046, h - 0.020),
                        (ax - leaf_x * 0.030, ay + 0.021, z), m['zinc'])
    return [barrel, bracket], [plate]


def butt_hinge_x(name, x, ay, az, m, span=0.075, r=0.010, leaf_z=-1):
    """The same fitting on a HORIZONTAL axis - the egg hatch, bottom hung."""
    barrel = prism(name + '_barrel', (x - span / 2, ay, az), (x + span / 2, ay, az),
                   r, m['zinc'], segs=8)
    plate = parts.box(name + '_plate', (span - 0.014, 0.006, 0.042),
                      (x, ay + 0.009, az - leaf_z * 0.025), m['zinc'])
    bracket = parts.box(name + '_bkt', (span - 0.018, 0.040, 0.038),
                        (x, ay + 0.018, az + leaf_z * 0.024), m['zinc'])
    return [barrel, bracket], [plate]


def door_furniture(name, m, xh, x_edge, y_face, y_in, z):
    """Lever pair, long backplate, key barrel and the lock forend. PR-010.

    Read straight off 17-Q40-grosse-Tuer.jpg, which is a close-up of this
    exact fitting: a GREEN moulded lever on a long green backplate, one each
    side of the leaf, the brass key barrel below it on the same plate, and
    the brass lock forend down the leaf's free edge with the latch tongue
    and the deadbolt showing through it.

    What was here before was a 260 mm green bar - the backplate alone, with
    no lever on it. From three metres it read as a stripe.
    """
    out = []
    for tag, yf, sgn in (('o', y_face, -1), ('i', y_in, 1)):
        # Backplate (Langschild): long, narrow, slightly proud.
        out.append(parts.box('%s_plate_%s' % (name, tag), (0.046, 0.011, 0.250),
                             (xh, yf + sgn * 0.0055, z), m['handle']))
        # Rose and neck: the lever stands off the plate before it turns.
        out.append(prism('%s_neck_%s' % (name, tag), (xh, yf, z),
                         (xh, yf + sgn * 0.040, z), 0.0135, m['handle'], segs=10))
        # The arm, running towards the hinge, as a lever does.
        out.append(parts.box('%s_arm_%s' % (name, tag), (0.100, 0.026, 0.028),
                             (xh + 0.050, yf + sgn * 0.043, z), m['handle']))
        # and the downturned tip, which is the whole silhouette of a lever.
        out.append(parts.box('%s_tip_%s' % (name, tag), (0.026, 0.026, 0.034),
                             (xh + 0.087, yf + sgn * 0.043, z - 0.022), m['handle']))
        # Key barrel, brass, 85 mm below the spindle.
        out.append(prism('%s_cyl_%s' % (name, tag), (xh, yf, z - 0.085),
                         (xh, yf + sgn * 0.019, z - 0.085), 0.0105, m['brass'], segs=10))
    # The forend down the free edge, with the latch and the deadbolt.
    out.append(parts.box('%s_forend' % name, (0.0035, 0.026, 0.245),
                         (x_edge, (y_face + y_in) / 2, z), m['brass']))
    out.append(parts.box('%s_latch' % name, (0.013, 0.015, 0.030),
                         (x_edge - 0.008, (y_face + y_in) / 2, z), m['zinc']))
    out.append(parts.box('%s_dead' % name, (0.010, 0.016, 0.022),
                         (x_edge - 0.006, (y_face + y_in) / 2, z - 0.062), m['zinc']))
    return out


# --------------------------------------------------------- the glass --

def wire_mesh(name, w, h, centre, material, pitch, r=0.0021, axis='x'):
    """Welded predator guard as ROUND wire. PR-014.

    15-Q-Fenster.jpg is a close-up of this guard, and it settles two things
    the distant shots could not. The wire is round, bright and welded, not
    square bar. And the aperture is COARSE - about nine squares over the
    580 mm opening, so roughly 60 mm, where this was built at 26 mm. The
    finer grid cost more geometry AND looked less like the photograph.

    Caller passes the pitch so the figure stays in parts.py with the rest of
    the dimensions, rather than hiding in a default down here.
    """
    cx, cy, cz = centre
    out = []
    nv = max(2, int(round(w / pitch)))
    nh = max(2, int(round(h / pitch)))
    for i in range(nv + 1):
        y = cy - w / 2 + w * i / nv
        p0, p1 = (cx, y, cz - h / 2), (cx, y, cz + h / 2)
        out.append(prism('%s_v%d' % (name, i), p0, p1, r, material))
    for i in range(nh + 1):
        z = cz - h / 2 + h * i / nh
        p0, p1 = (cx, cy - w / 2, z), (cx, cy + w / 2, z)
        # The cross wires lie ON the uprights, as welded mesh does; the
        # offset is what puts a shadow line under every one of them.
        out.append(prism('%s_h%d' % (name, i),
                         (p0[0] + (0.0022 if cx > 0 else -0.0022), p0[1], p0[2]),
                         (p1[0] + (0.0022 if cx > 0 else -0.0022), p1[1], p1[2]),
                         r, material))
    return out


def window_hood(name, sx, hx, y0, y1, z, material, proj=0.075, t=0.010,
                tilt=math.radians(13)):
    """The drip hood over the window. PR-033.

    Absent from the model and prominent in every photograph of this wall:
    a galvanised canopy on the head of the frame, projecting about 75 mm and
    falling outwards, with its own screw line. 15-Q-Fenster.jpg shows it
    end-on; 13 and 35 show the shadow it throws across the glass.
    """
    x = sx * (hx + 0.006 + proj / 2 * math.cos(tilt))
    up = (sx * math.sin(tilt), 0.0, math.cos(tilt))
    return [parts.bar_between(name, (x, y0, z), (x, y1, z), proj, t, material, up=up)]


# -------------------------------------------------- running gear --

def tread(name, cx, y, zc, radius, crown, material, rows=2, per_row=22,
          block=0.010):
    """Two staggered rows of tread blocks. PR-016.

    Fourteen flat slabs in one ring round the crown is a toy tyre. Two rows,
    half a pitch apart, is what the eye reads as tread - the stagger matters
    more than the count, because it is what breaks the ring of highlights
    into something that turns.

    Two numbers decide whether this reads as tread or as a paddle wheel, and
    the first pass got both wrong. The blocks have to stay INSIDE the crown,
    or they stand out past the shoulder on the silhouette; and only about a
    third of each one may stand proud, or they read as lugs bolted on. So
    `crown` is the half-width of the flat the tyre actually runs on, and the
    blocks are sunk until 3 mm of them shows.
    """
    out = []
    bw = (crown * 2 - 0.012) / rows
    seat = radius - block * 0.2
    for row in range(rows):
        yr = y + (row - (rows - 1) / 2) * (bw + 0.012)
        for k in range(per_row):
            a = 2 * math.pi * (k + 0.5 * row) / per_row
            c, s = math.cos(a), math.sin(a)
            out.append(parts.bar_between(
                '%s_%d_%d' % (name, row, k),
                (cx + c * seat, yr - bw / 2, zc + s * seat),
                (cx + c * seat, yr + bw / 2, zc + s * seat),
                0.052, block, material))
    return out


def rim_detail(name, cx, y, zc, m, sy=1, pcd=0.098, bolts=5):
    """Bolt circle, centre cap and valve stem. PR-017.

    A cone with a slot in it was the single worst-looking thing in the
    close-ups. What a steel trailer rim actually shows is five bolt heads on
    a circle, a cap in the middle and a stem sticking out near the flange.
    """
    out = []
    face = y + sy * 0.044
    n = (0.0, float(sy), 0.0)
    # The hub flange, added in Phase 04.
    #
    # The rim is a dish with a 58 mm hole through its middle, and nothing
    # filled it: the bolt circle and the centre cap stood in mid-air over a
    # dark annulus, with the square silhouette of the axle stub showing
    # through the gap. qa/geometry/renders/f28-hub-cap.png is the wheel
    # before this, and it is the first thing the eye lands on at close
    # range. audit_mount.py had both of them as pieces attached to nothing.
    #
    # 62 mm so the bolt heads (outer edge 59.5 mm) sit on metal rather than
    # overhang it, which also beds the flange 4 mm into the rim's throat -
    # a joint, in the same sense as every frame bedded into its panel.
    out.append(prism('%s_hub' % name, (cx, face, zc), (cx, face - sy * 0.070, zc),
                     0.062, m['zinc_rim'], segs=24))
    for k in range(bolts):
        a = 2 * math.pi * k / bolts + math.pi / 7
        out.append(hex_head('%s_bolt%d' % (name, k),
                            (cx + math.cos(a) * pcd / 2, face,
                             zc + math.sin(a) * pcd / 2),
                            n, m['zinc_rim'], r=0.0105, h=0.008))
    out.append(prism('%s_cap' % name, (cx, face, zc), (cx, face + sy * 0.012, zc),
                     0.030, m['zinc_rim'], segs=12))
    # The stem, leaning out of the rim well the way a rubber one does.
    a = math.radians(205)
    sx_, sz = math.cos(a) * 0.118, math.sin(a) * 0.118
    # Rubber, not generic dark: a valve stem IS rubber, and `rubber` is
    # already a material slot on this part, so the truer answer is also the
    # one that does not cost a draw call.
    out.append(prism('%s_valve' % name, (cx + sx_, face - sy * 0.004, zc + sz),
                     (cx + sx_ * 1.12, face + sy * 0.028, zc + sz * 1.12),
                     0.0075, m['rubber'], segs=6))
    return out


def coupling(name, apex, forward, m, scale=1.0):
    """The ball coupling at the head of the drawbar. PR-019.

    13-Q40-Deichsel.jpg and 35-...-versetzbar.jpg both show it clearly on the
    stowed A-frame: a cast body with the release lever standing up off it,
    not the plain ring this had. The ring stays - it is the body's collar -
    and the mouth and the lever go on it.
    """
    a = Vector(apex)
    f = Vector(forward).normalized()
    up = Vector((0.0, 0.0, 1.0))
    if abs(f.dot(up)) > 0.9:
        up = Vector((1.0, 0.0, 0.0))
    side = f.cross(up).normalized()
    u = side.cross(f).normalized()
    out = []
    # The socket MOUTH, which is a cup and not a plug: the first pass put a
    # solid stub on the nose and it read as a bung. A ring with a wall is
    # what you see looking into a ball coupling.
    for r, seg in ((0.036 * scale, 14), (0.026 * scale, 14)):
        out.append(prism('%s_mouth%d' % (name, int(r * 1000)),
                         tuple(a + f * 0.010 * scale),
                         tuple(a + f * (0.058 if r > 0.030 * scale else 0.030) * scale),
                         r, m['zinc'] if r > 0.030 * scale else m['dark'], segs=seg))
    # The handle: up and back over the body, with a knob on the end.
    h0 = a + u * 0.030 * scale - f * 0.020 * scale
    h1 = a + u * 0.105 * scale - f * 0.080 * scale
    out.append(parts.bar_between(name + '_lever', tuple(h0), tuple(h1),
                                 0.018 * scale, 0.026 * scale, m['zinc'], up=tuple(side)))
    out.append(prism(name + '_knob', tuple(h1), tuple(h1 + (h1 - h0).normalized() * 0.030 * scale),
                     0.018 * scale, m['dark'], segs=8))
    return out


def wing_knob(name, centre, axis, m, r=0.013, h=0.026, wings=3):
    """The black plastic wing nut on the predator skirt. PR-009.

    12-Q-Raubtierschutz-Boden.jpg has a hand on one of them: a moulded hub
    with three lobes standing off a stud. They were cubes.
    """
    n = Vector(axis).normalized()
    c = Vector(centre)
    up = Vector((0.0, 0.0, 1.0))
    if abs(n.dot(up)) > 0.9:
        up = Vector((1.0, 0.0, 0.0))
    s = n.cross(up).normalized()
    t = s.cross(n).normalized()
    out = [prism(name + '_hub', tuple(c), tuple(c + n * h), r, m['dark'], segs=8)]
    for k in range(wings):
        a = 2 * math.pi * k / wings
        d = s * math.cos(a) + t * math.sin(a)
        out.append(parts.bar_between('%s_w%d' % (name, k), tuple(c + n * h * 0.45),
                                     tuple(c + n * h * 0.45 + d * 0.026),
                                     0.007, h * 0.78, m['dark'], up=tuple(n)))
    return out


# ------------------------------------------------------------ inside --

def batten(name, centre, length, m, axis='x'):
    """The sealed interior lamp. PR-022.

    21-q40--wasser.jpg shows an IP65 fluorescent batten on the ceiling:
    a channel base, a clear tubular diffuser under it, a clipped cap at each
    end. Phase 07 recorded this fitting as UNMODELLED and declined to invent
    one, which was right at the time - there was no reference for it. There
    is now, so it is built rather than imagined.

    Along X, across the coop, is where the photograph puts it: parallel to
    a wall rather than down the middle. The run is a reading of a single
    oblique photograph, so the LENGTH and the POSITION carry medium
    confidence while the fitting itself carries high.
    """
    cx, cy, cz = centre
    half = length / 2
    out = [parts.box(name + '_base', (length, 0.082, 0.024), (cx, cy, cz - 0.012), m['lamp'])]
    if axis == 'x':
        out.append(prism(name + '_tube', (cx - half + 0.030, cy, cz - 0.046),
                         (cx + half - 0.030, cy, cz - 0.046), 0.037, m['diffuser'], segs=12))
        for sx in (-1, 1):
            out.append(parts.box('%s_cap%d' % (name, sx), (0.034, 0.090, 0.078),
                                 (cx + sx * (half - 0.015), cy, cz - 0.040), m['lamp']))
    return out


def feeder_mouths(name, cx, cy, cz, r, m, n=6, w=0.062, h=0.045):
    """The six feed openings round the CLUCK-O-MATIC pan. PR-026.

    28-...-lieferumfang.jpg: the pan is not a plain dish, it is a ring of
    moulded openings with a divider between each. Cut nothing - these are
    the dividers, standing proud of the pan, which is what casts the
    shadows that make the openings read.
    """
    out = []
    for k in range(n):
        a = 2 * math.pi * k / n
        c, s = math.cos(a), math.sin(a)
        out.append(parts.bar_between('%s_%d' % (name, k),
                                     (cx + c * (r - 0.030), cy + s * (r - 0.030), cz),
                                     (cx + c * (r + 0.012), cy + s * (r + 0.012), cz),
                                     0.010, h, m['zinc_sheet']))
    return out
