"""What you actually see from the one place you can stand in a Q0040.

    blender --background --factory-startup --python blender/render_inside.py

A check on the viewpoint before any of it reaches the browser: the position
comes from viewpoints.json, the eye height from the clear height, and the
headings are the four things there are to look at. If the lining has a hole
in it, or the ceiling is missing, or a shoulder is inside the feeder, this
is where it shows.
"""
import json
import math
import os
import sys
import time

import bpy

HERE = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, HERE)
import parts      # noqa: E402
import studio     # noqa: E402

OUT = os.path.normpath(os.path.join(HERE, '..', 'qa', 'walkthrough', 'blender'))
os.makedirs(OUT, exist_ok=True)

with open(os.path.join(HERE, 'viewpoints.json'), encoding='utf-8') as f:
    VP = json.load(f)
V = VP['views'][0]

# The same headings the application offers, read from the same file, plus
# the two the application does not: the way in, and the ceiling.
#
# Blender's yaw and the kit's agree here. The kit is exported by mapping
# Blender (x, y, z) to (x, z, -y), and a camera at yaw b looks along
# (-sin b, cos b) in Blender and (-sin b, -cos b) in the kit - which is the
# same direction once -y has become z. Worth checking rather than assuming:
# the first pass of this file had its own hand-written angles and pointed
# the one labelled "perches" at a window.
HEADINGS = [('a-default', 0.0, -8.0)] + [
    (chr(ord('b') + i) + '-' + l['key'][4:].lower(), l['yaw'], l['pitch'])
    for i, l in enumerate(VP['looks'])
] + [('z-ceiling', 0.0, 55.0)]


def camera(name, yaw, pitch, fov):
    cam = bpy.data.cameras.new(name)
    cam.lens_unit = 'FOV'
    cam.angle_y = math.radians(fov)
    cam.sensor_fit = 'VERTICAL'
    cam.clip_start = 0.02
    ob = bpy.data.objects.new(name, cam)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = (V['x'], V['y'], VP['floor'] + V['eye'])
    # Blender's camera looks down -Z with +Y up; yaw about Z from -Y.
    ob.rotation_euler = (math.radians(90 + pitch), 0.0, math.radians(yaw))
    return ob


def main():
    t0 = time.time()
    parts.build_all()
    studio.build()
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 1280, 800
    sc.cycles.samples = 96
    print('VIEWPOINT (%.3f, %.3f) eye %.2f floor %.3f headroom %.2f clear r %.3f'
          % (V['x'], V['y'], V['eye'], VP['floor'], V['headroom'], V['clear']))
    for name, yaw, pitch in HEADINGS:
        cam = camera(name, yaw, pitch, 70.0)
        sc.camera = cam
        sc.render.filepath = os.path.join(OUT, name + '.png')
        bpy.ops.render.render(write_still=True)
        print('rendered', name)
    print('TOTAL %.0f s' % (time.time() - t0))


main()
