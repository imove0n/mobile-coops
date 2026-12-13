"""Tileable PBR maps, generated rather than downloaded.

Phase 02 of the photorealism programme.

WHY GENERATED. Every map here has to be ours to ship: the brief allows
original or authorised textures only, and the one thing we must never do is
project the manufacturer's photographs onto the model. Procedural generation
also gives the one property a downloaded tile rarely has - it is exactly
tileable, so a 0.5 m square repeats across a 2.4 m wall with no seam.

WHY SO FEW. Six families cover the whole coop, because the maps are applied
at WORLD SCALE through one UV layer and each material scales the tile to
suit itself. A per-part atlas would be truer and would cost ten times the
bytes for detail nobody can resolve at product distance.

HOW THE SCALE SURVIVES EXPORT. parts.py gives every part a cube projection at
cube_size 1.0, so one UV unit is one metre. Each material then puts a Mapping
node in front of its texture with scale 1/tile. The glTF exporter turns that
into KHR_texture_transform, which three.js reads - verified by parsing the
exported GLB, not assumed.

HOW THE ROUGHNESS VALUES SURVIVE. A roughness map would otherwise throw away
the four galvanising grades Phase 03 measured. Each material keeps its own
number as a Math MULTIPLY in front of the Roughness input, and the exporter
writes that as roughnessFactor with the map in the metallicRoughnessTexture -
also verified against the exported file.

COLOUR MANAGEMENT. Normal, roughness and metallic maps are DATA: they are
created and saved as Non-Color. Only base-colour maps are sRGB. Getting this
backwards is invisible in the viewport and wrong in the browser.
"""
import math
import os

import bpy
import numpy as np

# Every map is square and tiles. `tile` is the real-world size in metres that
# one repeat covers, and it is the number that decides whether a surface
# reads as steel or as wallpaper.
FAMILIES = {
    # name        res   tile(m)
    'paint':    (512,  0.40),
    'zinc':     (512,  0.50),
    'rubber':   (256,  0.16),
    'ply':      (512,  0.30),
    'turf':     (128,  0.10),      # a nest tray, seen from above, indoors
    'pv':       (512,  0.156),
}

# Filled in by ensure(): the MEASURED mean of each roughness map.
#
# These were hand-written constants in the first cut and every one of them
# was wrong, which the exported file said out loud - coop_green came out at
# roughnessFactor 0.83 where Phase 03 had measured 0.38, and panel_white hit
# the clamp at 1.00. A roughness map is a MODULATION here, hovering just
# under white, and the factor has to carry the material's own number; if the
# divisor is not the map's actual mean the two do not cancel. Measuring it
# is one line and cannot drift when a map is redrawn.
MEANS = {}

_SEED = 20261213


# ------------------------------------------------------------- noise --

def _lattice(n, cells, seed):
    """Tileable value noise: the lattice wraps, so the image does too."""
    rng = np.random.default_rng(seed)
    g = rng.random((cells, cells))
    ys, xs = np.meshgrid(np.arange(n), np.arange(n), indexing='ij')
    fx, fy = xs * cells / n, ys * cells / n
    x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = fx - x0, fy - y0
    sx, sy = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    x0, y0 = x0 % cells, y0 % cells
    x1, y1 = (x0 + 1) % cells, (y0 + 1) % cells
    a = g[y0, x0] * (1 - sx) + g[y0, x1] * sx
    b = g[y1, x0] * (1 - sx) + g[y1, x1] * sx
    return a * (1 - sy) + b * sy


def _fbm(n, cells, seed, octaves=4, gain=0.5):
    out, amp, tot = np.zeros((n, n)), 1.0, 0.0
    for o in range(octaves):
        out += amp * _lattice(n, cells * 2 ** o, seed + o * 977)
        tot += amp
        amp *= gain
    return out / tot


def _voronoi(n, cells, seed):
    """Nearest-feature index on a wrapping grid - zinc spangle, in one pass.

    One jittered point per lattice cell and a search over the 3x3
    neighbourhood: exact for jitter under half a cell, which it is, and it
    stays O(n^2) instead of O(n^2 * cells^2).
    """
    rng = np.random.default_rng(seed)
    px = (np.arange(cells)[None, :] + rng.random((cells, cells)) * 0.9 + 0.05)
    py = (np.arange(cells)[:, None] + rng.random((cells, cells)) * 0.9 + 0.05)
    ys, xs = np.meshgrid(np.arange(n), np.arange(n), indexing='ij')
    fx, fy = xs * cells / n, ys * cells / n
    best = np.full((n, n), 1e9)
    idx = np.zeros((n, n), dtype=int)
    cx, cy = np.floor(fx).astype(int), np.floor(fy).astype(int)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            jx, jy = (cx + dx) % cells, (cy + dy) % cells
            # Unwrap the neighbour back next to this pixel, so the metric is
            # toroidal and the tile has no seam down its edges.
            ox, oy = px[jy, jx] + (cx + dx - jx), py[jy, jx] + (cy + dy - jy)
            d = (fx - ox) ** 2 + (fy - oy) ** 2
            hit = d < best
            best = np.where(hit, d, best)
            idx = np.where(hit, jy * cells + jx, idx)
    return idx, np.sqrt(best) * n / cells


def _normal_from_height(h, strength):
    """Gradients by np.roll, so the normal map tiles with the height."""
    dx = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)) * 0.5 * strength
    nz = np.ones_like(h)
    ln = np.sqrt(dx * dx + dy * dy + nz * nz)
    return np.stack([(-dx / ln) * 0.5 + 0.5,
                     (-dy / ln) * 0.5 + 0.5,
                     (nz / ln) * 0.5 + 0.5], axis=-1)


# ------------------------------------------------------------ writing --

def _save(name, arr, directory, data=True):
    """arr is HxWx3 (colour/normal) or HxW (single channel), 0..1 floats."""
    if arr.ndim == 2:
        arr = np.stack([arr, arr, arr], axis=-1)
    h, w, _ = arr.shape
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(arr, 0.0, 1.0)
    img = bpy.data.images.get(name)
    if img:
        bpy.data.images.remove(img)
    img = bpy.data.images.new(name, w, h, alpha=False)
    # Colour space BEFORE the pixels. Setting it afterwards makes Blender
    # re-read the image from its source, and a generated image's source is
    # the flat fill - which silently throws the map away and leaves a
    # plausible-looking 3.7 KB PNG of nothing. Every map in the first run of
    # this file was blank, and all twelve were byte-identical in size, which
    # is the tell.
    img.colorspace_settings.name = 'Non-Color' if data else 'sRGB'
    img.pixels.foreach_set(rgba.reshape(-1))
    img.update()
    img.file_format = 'PNG'
    img.filepath_raw = os.path.join(directory, name + '.png')
    img.save()
    img.pack()
    return img


# ----------------------------------------------------------- families --

def _paint(n):
    """Powder coat: orange peel, and nothing else.

    A coated panel has no grain, no scratches and no dirt. What it does have
    is a shallow, slow undulation left by the spray - which is why a real one
    shows a soft wobble in the highlight running down it and a CG one shows a
    straight band. The amplitude is deliberately at the edge of visible.
    """
    h = _fbm(n, 6, _SEED, octaves=4)
    nrm = _normal_from_height(h, strength=2.2)
    rough = 0.90 + 0.10 * _fbm(n, 4, _SEED + 51, octaves=3)
    return nrm, rough


def _zinc(n):
    """Hot-dip galvanising: spangle.

    Spangle is crystal, so it is not a bump - each grain is a FACET with its
    own tilt and its own gloss, and that is why galvanising flashes as you
    walk past it. Modelled as a wrapping Voronoi where every cell gets a flat
    random tilt, with the cell boundaries darkened slightly in roughness
    because the grain edges are where the surface is actually rough.

    42 cells over a 0.5 m tile is a 12 mm grain, which is what
    12-Q-Raubtierschutz-Boden.jpg shows at the scale of a hand.
    """
    idx, dist = _voronoi(n, 42, _SEED + 7)
    rng = np.random.default_rng(_SEED + 8)
    tilt = rng.normal(0.0, 1.0, (42 * 42, 2)) * 0.020
    nx = tilt[idx, 0]
    ny = tilt[idx, 1]
    # A little rolling on top, so the facets sit on sheet and not on glass.
    h = _fbm(n, 10, _SEED + 9, octaves=3)
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5 * 1.1 + nx
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5 * 1.1 + ny
    nz = np.ones_like(h)
    ln = np.sqrt(dx * dx + dy * dy + nz * nz)
    nrm = np.stack([(-dx / ln) * .5 + .5, (-dy / ln) * .5 + .5, (nz / ln) * .5 + .5], -1)

    gloss = rng.random(42 * 42)[idx]
    edge = np.clip(dist / (n / 42.0) * 6.0, 0.0, 1.0)      # 0 at a boundary
    rough = 0.80 + 0.20 * gloss
    rough = rough * (0.86 + 0.14 * edge)
    return nrm, rough


def _rubber(n):
    """Moulded rubber: a fine, even pebbling with no direction to it."""
    h = _fbm(n, 36, _SEED + 21, octaves=3, gain=0.55)
    nrm = _normal_from_height(h, strength=1.6)
    rough = 0.94 + 0.06 * _fbm(n, 20, _SEED + 22, octaves=2)
    return nrm, rough


def _ply(n):
    """Film-faced plywood - Siebdruckplatte.

    The name is the reference: a Siebdruck board is screen-printed with a
    fine anti-slip mesh pressed into the phenolic film. It is the one wood
    product whose surface is a GRID and not a grain, and putting plank grain
    on this floor would be the error the brief names.
    """
    k = 10.0                                   # ~3 mm cells over a 0.30 m tile
    u = np.linspace(0, 2 * math.pi * k, n, endpoint=False)
    gx = np.sin(u)[None, :] * np.ones((n, 1))
    gy = np.sin(u)[:, None] * np.ones((1, n))
    h = (gx * gy) * 0.5 + 0.5
    h = h * 0.65 + 0.35 * _fbm(n, 8, _SEED + 31, octaves=3)
    nrm = _normal_from_height(h, strength=1.5)
    rough = 0.88 + 0.12 * _fbm(n, 12, _SEED + 32, octaves=2)
    return nrm, rough


def _turf(n):
    """The nest's artificial grass: short dense pile, no two blades alike."""
    h = _fbm(n, 64, _SEED + 41, octaves=2, gain=0.65)
    nrm = _normal_from_height(h, strength=3.0)
    rough = 0.92 + 0.08 * _fbm(n, 32, _SEED + 42, octaves=2)
    return nrm, rough


def _pv(n):
    """One photovoltaic cell, with its gap and its busbars.

    The tile IS a cell - 156 mm, the standard - so box projection lays a real
    cell grid across the panel without the module needing its own unwrap.
    Monocrystalline, so the corners are chamfered; three busbars, because
    that is what the module in the photograph has.
    """
    u = np.linspace(0, 1, n, endpoint=False)
    X, Y = np.meshgrid(u, u)
    gap = 0.030
    cell = ((X > gap) & (X < 1 - gap) & (Y > gap) & (Y < 1 - gap)).astype(float)
    # Chamfered corners - pseudo-square, as a mono wafer is cut.
    r = np.sqrt((X - 0.5) ** 2 + (Y - 0.5) ** 2)
    cell = cell * (r < 0.62).astype(float)
    bus = np.zeros_like(X)
    for bx in (0.25, 0.5, 0.75):
        bus = np.maximum(bus, (np.abs(X - bx) < 0.008).astype(float) * cell)
    fingers = ((np.sin(Y * 2 * math.pi * 44) > 0.86).astype(float)) * cell * 0.5

    dark = np.array([0.012, 0.014, 0.030])        # cell silicon, near black
    backsheet = np.array([0.055, 0.058, 0.064])   # the gap between cells
    silver = np.array([0.52, 0.53, 0.55])
    col = backsheet[None, None, :] * (1 - cell)[..., None] + dark[None, None, :] * cell[..., None]
    col = col * (1 - np.maximum(bus, fingers))[..., None] \
        + silver[None, None, :] * np.maximum(bus, fingers)[..., None]
    rough = 0.10 + 0.55 * np.maximum(bus, fingers) + 0.25 * (1 - cell)
    return col, rough


_BUILD = {'paint': _paint, 'zinc': _zinc, 'rubber': _rubber,
          'ply': _ply, 'turf': _turf, 'pv': _pv}


def ensure(directory=None):
    """Build every map, save it beside the scripts, and return the images."""
    directory = directory or os.path.join(os.path.dirname(__file__), 'tex')
    os.makedirs(directory, exist_ok=True)
    out = {}
    for fam, (res, _tile) in FAMILIES.items():
        a, rough = _BUILD[fam](res)
        colour = (fam == 'pv')
        out[fam + ('_c' if colour else '_n')] = _save(
            fam + ('_c' if colour else '_n'), a, directory, data=not colour)
        out[fam + '_r'] = _save(fam + '_r', rough, directory, data=True)
        # The PV map is an ABSOLUTE roughness - bright silver busbars on a
        # dark cell - so it is not a modulation and must not be rescaled.
        MEANS[fam] = 1.0 if fam == 'pv' else float(np.clip(rough, 0, 1).mean())
    return out


def wire(mat, family, images, rough, tile=None, normal_strength=1.0):
    """Hang a family's maps on a material, at its own tile scale.

    Returns the material. The node layout is deliberately the narrow one the
    glTF exporter understands - UV Map, Mapping, Image Texture, then either
    Normal Map or a Math MULTIPLY into Roughness. Anything more expressive
    renders in Blender and ships nothing.
    """
    res, fam_tile = FAMILIES[family]
    centre = MEANS.get(family, 1.0)
    tile = fam_tile if tile is None else tile
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    uv = nt.nodes.new('ShaderNodeUVMap')
    uv.uv_map = 'world'
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0 / tile, 1.0 / tile, 1.0)
    nt.links.new(uv.outputs[0], mp.inputs[0])

    key_n = family + ('_c' if family == 'pv' else '_n')
    img = images.get(key_n)
    if img is not None:
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = img
        nt.links.new(mp.outputs[0], tex.inputs[0])
        if family == 'pv':
            nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
        else:
            nm = nt.nodes.new('ShaderNodeNormalMap')
            nm.inputs['Strength'].default_value = normal_strength
            nt.links.new(tex.outputs['Color'], nm.inputs['Color'])
            nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])

    rimg = images.get(family + '_r')
    if rimg is not None:
        rtex = nt.nodes.new('ShaderNodeTexImage')
        rtex.image = rimg
        nt.links.new(mp.outputs[0], rtex.inputs[0])
        mul = nt.nodes.new('ShaderNodeMath')
        mul.operation = 'MULTIPLY'
        # The map is centred on `centre`, so the factor carries this
        # material's own roughness and the map only ever varies around it.
        # Clamped at 1, because a factor above 1 is not expressible in glTF
        # and would silently become 1 in the browser while looking right here.
        mul.inputs[1].default_value = min(1.0, rough / centre)
        nt.links.new(rtex.outputs['Color'], mul.inputs[0])
        nt.links.new(mul.outputs[0], bsdf.inputs['Roughness'])
    return mat
