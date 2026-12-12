"""
Exporting the coop parts to glTF for the web.

Lifted from the ErnteMAXX planner's exporter, with two differences:

1. There is no bake step. Every surface here is painted steel, galvanising
   or rubber, which glTF carries as plain base colour / roughness / metalness.
   The ErnteMAXX kit has to bake because its boards carry wood grain; baking
   flat colours would only ship megabytes of single-colour images.

2. One kit file, not one file per part. The configurator shows and hides
   parts of a single product, so it always wants all of them, and a single
   fetch beats seventeen.

The option-filtering below is kept verbatim because the reason for it still
holds: the glTF add-on renames and drops options between Blender versions,
and an unknown keyword is a hard error.
"""
import json
import os

import bpy

import parts as parts_mod


def _exporter_options():
    """The names this Blender's glTF exporter actually accepts.

    NOT bl_rna.properties: the exporter is a Python operator and its options
    live as annotations spread across its MRO, so bl_rna lists only the base
    Operator fields. Filtering against bl_rna silently drops EVERY real
    option and the export runs on defaults.
    """
    import importlib
    cls = importlib.import_module('io_scene_gltf2').ExportGLTF2
    names = set()
    for base in cls.__mro__:
        names |= set(getattr(base, '__annotations__', {}).keys())
    return names


def _supported(options):
    known_names = _exporter_options()
    known, unknown = {}, []
    for k, v in options.items():
        (known.__setitem__(k, v) if k in known_names else unknown.append(k))
    return known, unknown


def _options(draco):
    return {
        'export_format': 'GLB',
        'export_apply': True,
        'export_yup': True,
        'export_materials': 'EXPORT',
        # WebP, not PNG. The twelve tileable maps are 925 KB as PNG and a
        # fraction of that as WebP, which is the difference between fitting
        # the 400 KB budget and not. It needs EXT_texture_webp, which
        # three.js reads - verified by loading the exported file in the
        # browser harness, not by reading the changelog.
        'export_image_format': 'WEBP',
        'export_image_quality': 82,
        'export_cameras': False,
        'export_lights': False,
        'export_extras': False,
        'export_animations': False,
        'export_skins': False,
        'export_morph': False,
        'export_tangents': False,
        'export_draco_mesh_compression_enable': bool(draco),
        'export_draco_mesh_compression_level': 6,
        'export_draco_position_quantization': 14,
        'export_draco_normal_quantization': 10,
        # 10 bits, not 12. The UV range spans about 3.1 m, so 10 bits is
        # 3 mm of world - a shift of 5% of the smallest tile at the one
        # vertex it lands on, in maps that are all tileable noise. It is
        # worth 14 KB and nothing can be seen to move.
        'export_draco_texcoord_quantization': 10,
    }


def _export(filepath, draco):
    opts, unknown = _supported(_options(draco))
    if unknown:
        # Loud, not silent: a dropped option means the file on disk is not
        # the file that was asked for.
        raise RuntimeError('glTF exporter did not accept: %s' % ', '.join(unknown))
    bpy.ops.export_scene.gltf(filepath=filepath, use_selection=True, **opts)
    return os.path.getsize(filepath)


def _three(p):
    """Blender (x, y, z) to three.js, exactly as export_yup=True writes it.

    A quarter turn about X: -Y becomes +Z. It is a proper rotation, so a
    hinge AXIS converts the same way a point does and the rotation sense
    comes through unchanged - which is why parts.openings() can state its
    angles in plain Blender terms.
    """
    return [round(p[0], 5), round(p[2], 5), round(-p[1], 5)]


def _opening(o):
    """A hinge or a slide, with its vectors turned into three.js space.

    A pivot is a point and a travel is a displacement, but the change of
    basis here is a pure rotation, so both convert exactly the same way -
    and so does the hinge axis. Hence one loop and no special cases.
    """
    o = dict(o)
    for k in ('pivot', 'axis', 'travel'):
        if k in o:
            o[k] = _three(o[k])
    return o


def export_kit(out_dir, draco=True):
    """Every part into one GLB, plus the manifest the app reads."""
    os.makedirs(out_dir, exist_ok=True)
    col = parts_mod.collection()

    # Hidden objects cannot be selected, and preview() leaves most of them
    # hidden. Everything must be visible and selected or the kit ships with
    # whatever happened to be on screen.
    for o in col.objects:
        o.hide_set(False)
        o.hide_render = False
        # stage() lifts the whole coop to look at it on its wheels. That is a
        # viewing transform; exporting it would bake the lift into the kit
        # and the app would then apply it a second time.
        o.location = (0.0, 0.0, 0.0)
    objects = sorted(col.objects, key=lambda o: o.name)

    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    size = _export(os.path.join(out_dir, 'coop_kit.glb'), draco)
    bpy.ops.object.select_all(action='DESELECT')

    manifest = {
        'model': 'huehnermobil-q40',
        'parts': [o.name for o in objects],
        'base': list(parts_mod.BASE),
        'lift': parts_mod.LIFT,
        'openings': [_opening(o) for o in parts_mod.openings()],
        'body': {'x': parts_mod.BODY_X, 'y': parts_mod.BODY_Y},
        'footprint': {'x': parts_mod.SKID_LEN, 'y': parts_mod.FRAME_Y},
        'clear': {'front': parts_mod.CLEAR_FRONT, 'back': parts_mod.CLEAR_BACK},
        'drawbarReach': parts_mod.DRAWBAR_REACH,
        'kitBytes': size,
    }
    with open(os.path.join(out_dir, 'coop_kit.json'), 'w', encoding='utf-8') as fh:
        json.dump(manifest, fh, indent=2)

    return {'coop_kit.glb': size, 'parts': len(objects)}


def build_and_export(out_dir, draco=True):
    parts_mod.build_all()
    return export_kit(out_dir, draco=draco)
