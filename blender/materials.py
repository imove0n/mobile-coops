"""The kit's materials, in one place.

Split out of parts.py in Phase 03 so the material work can be read, reviewed
and reverted on its own, without a single line of geometry moving. parts.M()
delegates here; nothing else changed hands.

WHAT GLTF ACTUALLY CARRIES, and therefore what is worth setting here:

    base colour, roughness, metalness          exported, and all the web needs
    procedural node textures                   NOT exported unless baked
    image textures                             exported, and cost bytes + UVs

Every mesh in this kit is untextured and unwrapped only incidentally, so a
procedural noise plugged into roughness would look right in Blender and ship
nothing. That is why this file sets VALUES, not node graphs: what Blender
renders here is what the browser gets.

The one thing values cannot do is vary ACROSS a surface. Spangle on galvanising
and grain on the ply need a texture and a UV layer, which is a mesh change and
needs approval - see MATERIAL_ENHANCEMENT.md, proposal M-02.

Sources for every figure: reference/spec-huehnerbaron-40.md, the photographs
cited beside each entry, and the sampled values in
enhancement-notes/DESIGN_BLUEPRINT.md section 2.2. Base colours that were
already verified are NOT touched - the Phase 02 finding was that the albedos
are right and the lighting was wrong, and nothing here contradicts it.
"""
import bpy

import textures

# ---------------------------------------------------------------- the body --
# Unchanged, both of them: read off 35-...-versetzbar.jpg in Phase 01 and
# confirmed by sampling in Phase 02 (#444942 lit, #2b2d2a shaded).
GREEN = (0.030, 0.052, 0.022)
ROOF_GREEN = (0.022, 0.038, 0.018)

# Galvanising, sampled at #b4bfc3 sRGB on 12-Q-Raubtierschutz-Boden.jpg, which
# is linear ~(0.46, 0.53, 0.56). The old single value was a little brighter and
# a little warmer than the photograph.
ZINC = (0.455, 0.500, 0.535)
WHITE = (0.760, 0.770, 0.755)
# Film-faced ply is dark BROWN, not black. The old value rendered as a hole in
# the floor; 17-Q40-grosse-Tuer.jpg shows a brown semi-gloss film.
PLY = (0.085, 0.062, 0.042)
# Charcoal, not black. A tyre photographs as a very dark grey and never as
# zero: at 0.014 the sidewall had no shading left to read and the tread
# blocks vanished into it. The brief asks for this one by name.
RUBBER = (0.021, 0.021, 0.023)


def glass(name, rgb, rough=0.06, alpha=0.3):
    """Glazing, as alpha rather than transmission.

    Transmission in three.js means re-rendering the scene into a buffer for
    one 0.4 x 0.44 m pane seen against a dark interior. Alpha costs nothing
    and is within a hair of it at this size, which is why the renderer has
    shipped the glass as alpha since Block B. What changes here is that the
    KIT now agrees with the renderer instead of carrying an opaque stand-in
    that only Cycles ever saw - so a Blender render and the browser show the
    same window.

    This is the PHYSICAL glazing. The milky material the interior view puts
    on the walls is not a material at all: Coop.tsx fades the real ones and
    restores them from a saved base state, so the two never meet.
    """
    m = mat(name, rgb, rough=rough)
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Alpha'].default_value = alpha
    b.inputs['IOR'].default_value = 1.52
    for attr, val in (('blend_method', 'BLEND'), ('surface_render_method', 'BLENDED')):
        try:
            setattr(m, attr, val)
        except (AttributeError, TypeError):
            pass
    return m


def mat(name, rgb, rough=0.6, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*rgb, 1.0)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


# Which family of maps each material wears, and at what tile. A tile of
# None means the family's own default, which is the size the map was drawn
# for; the overrides are where a surface is smaller than the thing the tile
# was designed around.
#
# `paint` does double duty on the mouldings. A powder coat and an injection
# moulding both show the same shallow, slow undulation, and at a 120 mm tile
# it reads as plastic rather than as painted steel. It costs nothing: the
# maps are already in the file.
SKIN = {
    'coop_green': ('paint', None, 1.0),
    'roof_green': ('paint', None, 0.9),
    'panel_white': ('paint', None, 0.8),
    'ceiling_white': ('paint', None, 0.8),
    'handle_green': ('paint', 0.10, 0.6),

    'galvanised': ('zinc', None, 1.0),
    'galvanised_sheet': ('zinc', 0.42, 0.9),
    'galvanised_mesh': ('zinc', 0.18, 0.5),
    'galvanised_rim': ('zinc', 0.30, 1.0),

    'tyre': ('rubber', None, 1.0),
    'siebdruck': ('ply', None, 0.7),
    'nest_turf': ('turf', None, 1.0),
    'pv_panel': ('pv', None, 1.0),

    'kotrost': ('paint', 0.14, 0.7),
    'water_tank': ('paint', 0.16, 0.6),
    'door_abs': ('paint', 0.09, 0.7),
    'lamp_white': ('paint', 0.09, 0.4),
    'drinker_red': ('paint', 0.10, 0.6),
    'nest_curtain': ('paint', 0.12, 0.8),
    'steel_white': ('paint', 0.20, 0.7),
    'nest_board': ('ply', 0.26, 0.5),
    'lid_board': ('ply', 0.30, 0.5),
    'nest_mesh': ('turf', None, 0.9),
    'fitting_yellow': ('paint', 0.07, 0.6),
    'window_poly': ('paint', 0.06, 0.5),
}


def build(images=None):
    """Every material the kit uses, keyed as parts.py expects.

    The four `zinc*` entries are the heart of this phase. One galvanised
    material was doing fifteen different jobs - chassis, window mesh, hinges,
    wheel rims, the feeder's hopper - at roughness 0.34 and metalness 0.9,
    which is the response of polished chrome. Hot-dip galvanising is a DIFFUSE
    metal: bright, but it scatters. The feeder came out looking like a
    stainless milk churn and the chassis like painted aluminium.
    """
    out = {
        # -------------------------------------------------- painted steel --
        # Satin powder coat on sandwich panel. Slightly glossier than before:
        # the photographs show a clear sheen running down each rib crown.
        'green': mat('coop_green', GREEN, rough=0.38),
        # The roof weathers first and sits flatter than the walls.
        'roof': mat('roof_green', ROOF_GREEN, rough=0.46),

        # ---------------------------------------------------- galvanising --
        # Structural: corner posts, base trim, chassis, skids, drawbar, frames.
        'zinc': mat('galvanised', ZINC, rough=0.52, metal=0.85),
        # Formed sheet: the predator skirt and the feeder's pan, hopper and
        # lid. Sheet is rolled rather than dipped-and-drained, so it is a
        # touch smoother than the structure but nowhere near a mirror.
        'zinc_sheet': mat('galvanised_sheet', (0.470, 0.515, 0.550), rough=0.46, metal=0.80),
        # Welded mesh: thin wire, seen against daylight, reads much softer -
        # and at metalness 0.9 it was a grid of tiny mirrors.
        'zinc_mesh': mat('galvanised_mesh', (0.420, 0.455, 0.480), rough=0.60, metal=0.72),
        # Wheel rims: painted-and-dipped steel, darker and crisper than trim.
        'zinc_rim': mat('galvanised_rim', (0.360, 0.385, 0.405), rough=0.42, metal=0.90),

        # ------------------------------------------------------- surfaces --
        'white': mat('panel_white', WHITE, rough=0.55),
        # The ceiling, in every way the same white as the linings it meets.
        #
        # Separate ONLY so that the browser can address it: it is the lid of
        # the box, it has to come off with the roof in the cutaway, and it
        # is a piece of `shell` - so without a material of its own there is
        # no handle on it that does not also take the walls. Identical
        # values, identical texturing; nothing about the picture changes
        # outside the cutaway. See configurator/src/scene/cut.ts.
        'ceiling': mat('ceiling_white', WHITE, rough=0.55),
        'ply': mat('siebdruck', PLY, rough=0.38),
        'dark': mat('shadow', (0.010, 0.010, 0.010), rough=0.9),
        'rubber': mat('tyre', RUBBER, rough=0.92),
        'handle': mat('handle_green', (0.045, 0.085, 0.030), rough=0.33),
        'cee': mat('cee_blue', (0.020, 0.055, 0.20), rough=0.35),
        # Deliberately OPAQUE and very glossy, so it reads as glass by what it
        # reflects. Real transmission is not shipped yet: the app's interior
        # ghosting forces transparent=false on every material when the view is
        # left, which would turn working glass opaque. See MATERIAL_ENHANCEMENT
        # finding M-01 - the renderer has to learn about glass first.
        # DARK, and transparent. With alpha blending the pane contributes
        # `alpha` of its own shading on top of what is behind it, so a light
        # base colour is 28% of white haze laid over the view - which is how
        # the first cut of this material rendered, as frosted glass. A real
        # pane contributes almost nothing but its reflection, and that is
        # what a near-black base with a 0.06 roughness gives.
        'glass': glass('glazing', (0.042, 0.048, 0.055), rough=0.06, alpha=0.28),
        # A PV module is glass over cells: the one genuinely glossy panel on
        # the coop.
        'pv': mat('pv_panel', (0.010, 0.013, 0.030), rough=0.10),

        # ------------------------------------------------------ fittings --
        # Planed softwood. The old value rendered as pale cream plastic.
        'wood': mat('perch_pine', (0.260, 0.175, 0.085), rough=0.70),
        # The perch ladder's stringers are WHITE PAINTED STEEL, not
        # galvanising - 21, 28, 31 and 32 all show it, and it is the thing
        # that makes the ladder read as a fitted product rather than as
        # site-welded angle. Glossier than the wall panel it stands against.
        'steel_white': mat('steel_white', (0.620, 0.630, 0.620), rough=0.34),
        # The nest's lid and its sloping roof: film-faced ply in a pale
        # grey-green, with the ply edge showing light tan at every cut.
        # 30-...-nestaustrieb is a close-up of it.
        'nest_board': mat('nest_board', (0.300, 0.318, 0.272), rough=0.44),
        # The nest roof panels. 30-Q0040-SP-05-nestaustrieb shows BOARD with
        # a grey face and a light tan plywood edge at every cut - not metal
        # sheet. Phase 01 of the mechanical work had them as zinc_sheet for
        # a few hours, which was a step AWAY from the photograph.
        'lid_board': mat('lid_board', (0.352, 0.358, 0.338), rough=0.52),
        # The nest floor is a GREEN mesh, seen through the gap between the
        # red shutters in 30 and straight on through the egg hatch in
        # 29-Q0040-SP-04-saubere-eier.
        'nest_mesh': mat('nest_mesh', (0.062, 0.145, 0.058), rough=0.62),
        # The drinker's adjuster and the ceiling valve. Small, and the only
        # yellow in the coop, which is exactly why it reads.
        'yellow': mat('fitting_yellow', (0.620, 0.420, 0.030), rough=0.38),
        # Moulded plastic grid. It is LIGHT - a pale warm grey, brighter
        # than the Siebdruck floor it stands on and close in value to the
        # white wall lining. Four photographs agree and none of them shows
        # anything dark: 30-...-nestaustrieb and 31-...-artgerecht both put
        # it beside the floor, and the contrast runs the other way from the
        # value this kit had. The old comment reasoned that a plastic grid
        # should be darker than the galvanising around it; the product
        # disagrees.
        'grid': mat('kotrost', (0.400, 0.410, 0.395), rough=0.58),
        'tank': mat('water_tank', (0.040, 0.105, 0.300), rough=0.42),
        'red': mat('drinker_red', (0.400, 0.030, 0.022), rough=0.38),
        'turf': mat('nest_turf', (0.055, 0.058, 0.050), rough=0.95),
        'curtain': mat('nest_curtain', (0.075, 0.115, 0.040), rough=0.50),

        # The sliding half of the window is NOT the white steel panel this
        # kit had there. 15-Q-Fenster.jpg is a close-up of it, and it is
        # CLEAR corrugated polycarbonate: you can read the yard through it.
        # The research note recorded "a piece of the same ribbed panel" from
        # a distant shot (13), and the close-up supersedes that reading. The
        # flutes were already right; the material was not.
        #
        # Shipped pale, glossy and OPAQUE. The note here used to say that
        # was fine because outside "is where it is seen"; the first-person
        # tour ended that, and from inside it is a dark rectangle - G-010.
        #
        # Alpha was tried in Phase 02 and measured, and it is the wrong
        # answer: a CLEAR sash shows you whatever is behind it, and from a
        # three-quarter view that is the sky through the window on the far
        # wall, so the sash went five times too bright. The real sheet is
        # TRANSLUCENT - it scatters, transmitting light without an image -
        # which is a transmission material in both renderers and a cost in
        # one of them. Left as it is until that is approved.
        'poly': mat('window_poly', (0.385, 0.425, 0.430), rough=0.11),

        # -------------------------------------------------------- fixtures --
        'lamp': mat('lamp_white', (0.86, 0.87, 0.86), rough=0.22),
        # The interior batten's diffuser - 21-q40--wasser.jpg.
        'diffuser': mat('lamp_diffuser', (0.800, 0.815, 0.810), rough=0.30),
        # The lock case and key barrel on the door are BRASS, and they are
        # the only warm thing on the whole coop - 17-Q40-grosse-Tuer.jpg.
        'brass': mat('lock_brass', (0.430, 0.295, 0.085), rough=0.34, metal=0.88),
        'seam': mat('lamp_seam', (0.26, 0.27, 0.26), rough=0.45),
        'lens': mat('pir_lens', (0.105, 0.108, 0.115), rough=0.32),
        'abs': mat('door_abs', (0.034, 0.035, 0.038), rough=0.42),
    }
    if images:
        for m in out.values():
            skin = SKIN.get(m.name)
            if not skin:
                continue
            family, tile, strength = skin
            bsdf = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
            textures.wire(m, family, images,
                          rough=bsdf.inputs['Roughness'].default_value,
                          tile=tile, normal_strength=strength)
    return out
