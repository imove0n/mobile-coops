"""What the browser is actually given, read out of the GLB itself.

    python -I geometry-audit/glb_forensic.py configurator/public/models/coop_kit.glb

The other instruments in this audit read Blender. This one reads the file
that ships, because a defect can be introduced by the export and not exist
in the source: a node transform that was supposed to be baked, a mesh that
got split or merged, a material assigned to the wrong primitive, a normal
flipped by a coordinate conversion.

Draco-compressed primitives keep their accessors' min/max, so bounds,
counts and attribute presence can all be read without decompressing.
"""
import json
import os
import struct
import sys

path = sys.argv[-1]
raw = open(path, 'rb').read()
ln = struct.unpack('<I', raw[12:16])[0]
j = json.loads(raw[20:20 + ln])

manifest = json.load(open(os.path.join(os.path.dirname(path), 'coop_kit.json'),
                          encoding='utf-8'))

nodes = j.get('nodes', [])
meshes = j.get('meshes', [])
mats = j.get('materials', [])
acc = j.get('accessors', [])

print('GLB            %d B, glTF %s' % (len(raw), j['asset'].get('version')))
print('extensions     %s' % j.get('extensionsUsed'))
print('nodes %d  meshes %d  materials %d  accessors %d'
      % (len(nodes), len(meshes), len(mats), len(acc)))

# ---- node list against the manifest's part list ------------------------
named = [n.get('name') for n in nodes]
want = set(manifest['parts'])
have = set(named)
print('\nPARTS')
print('  manifest %d, nodes %d' % (len(want), len(named)))
print('  in the manifest and not in the file: %s' % sorted(want - have) or 'none')
print('  in the file and not in the manifest: %s' % sorted(have - want) or 'none')
dupes = sorted({n for n in named if named.count(n) > 1})
print('  duplicated node names: %s' % (dupes or 'none'))

# ---- transforms --------------------------------------------------------
# Every part is modelled in world coordinates, so a node that carries a
# transform is one whose geometry does NOT sit where the app thinks it does.
moved = []
for n in nodes:
    t = n.get('translation')
    r = n.get('rotation')
    s = n.get('scale')
    m = n.get('matrix')
    if m and m != [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]:
        moved.append((n.get('name'), 'matrix', m))
    if t and any(abs(v) > 1e-6 for v in t):
        moved.append((n.get('name'), 'translation', t))
    if r and abs(r[3] - 1.0) > 1e-6:
        moved.append((n.get('name'), 'rotation', r))
    if s and any(abs(v - 1.0) > 1e-6 for v in s):
        moved.append((n.get('name'), 'scale', s))
print('\nNODE TRANSFORMS (every part is modelled in place; any of these is a surprise)')
if moved:
    for name, kind, v in moved:
        print('  %-20s %-12s %s' % (name, kind, v))
else:
    print('  none - every node is identity')

# ---- primitives, attributes, materials ---------------------------------
print('\nPRIMITIVES')
print('  %-20s %5s %5s %9s %9s  %s' % ('node', 'prim', 'mode', 'verts', 'idx', 'attrs'))
total_prims = 0
no_normal = []
no_uv = []
for n in nodes:
    mi = n.get('mesh')
    if mi is None:
        continue
    for p_i, p in enumerate(meshes[mi].get('primitives', [])):
        total_prims += 1
        a = p.get('attributes', {})
        draco = p.get('extensions', {}).get('KHR_draco_mesh_compression')
        attrs = ','.join(sorted(a.keys()))
        nverts = acc[a['POSITION']]['count'] if 'POSITION' in a else -1
        nidx = acc[p['indices']]['count'] if 'indices' in p else -1
        mode = p.get('mode', 4)
        if 'NORMAL' not in a:
            no_normal.append(n.get('name'))
        if not any(k.startswith('TEXCOORD') for k in a):
            no_uv.append(n.get('name'))
        if mode != 4 or p_i == 0:
            print('  %-20s %5d %5d %9d %9d  %s%s'
                  % (n.get('name'), p_i, mode, nverts, nidx, attrs,
                     '  draco' if draco else ''))
print('  primitives total %d' % total_prims)
print('  primitives with no NORMAL: %s' % (sorted(set(no_normal)) or 'none'))
print('  primitives with no TEXCOORD: %s' % (sorted(set(no_uv)) or 'none'))

# ---- bounds, against what the manifest claims --------------------------
print('\nBOUNDS PER PART (from the POSITION accessor min/max, metres)')
print('  %-20s %22s %22s' % ('node', 'min', 'max'))
spans = {}
for n in nodes:
    mi = n.get('mesh')
    if mi is None:
        continue
    lo = [1e9] * 3
    hi = [-1e9] * 3
    for p in meshes[mi].get('primitives', []):
        a = acc[p['attributes']['POSITION']]
        for i in range(3):
            lo[i] = min(lo[i], a['min'][i])
            hi[i] = max(hi[i], a['max'][i])
    spans[n.get('name')] = (lo, hi)
    print('  %-20s %22s %22s'
          % (n.get('name'),
             '[%6.3f %6.3f %6.3f]' % tuple(lo),
             '[%6.3f %6.3f %6.3f]' % tuple(hi)))

# ---- the manifest's own numbers, checked against the geometry ----------
print('\nMANIFEST CHECKS')
body = manifest['body']
shell = spans.get('shell')
if shell:
    print('  body %.2f x %.2f stated; shell spans %.3f x %.3f'
          % (body['x'], body['y'], shell[1][0] - shell[0][0], shell[1][2] - shell[0][2]))
for op in manifest['openings']:
    s = spans.get(op['part'])
    if not s:
        print('  %-22s NOT IN THE FILE' % op['part'])
        continue
    if 'pivot' in op:
        piv = op['pivot']
        outside = [i for i in range(3)
                   if not (s[0][i] - 0.08 <= piv[i] <= s[1][i] + 0.08)]
        print('  %-22s pivot %s %s' % (op['part'], piv,
              'OUTSIDE the leaf on axis %s' % outside if outside else 'inside the leaf bounds'))
    else:
        print('  %-22s travel %s' % (op['part'], op.get('travel')))
print('  kitBytes stated %d, file is %d  %s'
      % (manifest['kitBytes'], len(raw),
         'match' if manifest['kitBytes'] == len(raw) else '<-- MISMATCH'))
