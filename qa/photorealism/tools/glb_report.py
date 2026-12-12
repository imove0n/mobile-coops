"""What is actually inside the exported kit, read from the file."""
import json
import struct
import sys

path = sys.argv[-1]
raw = open(path, 'rb').read()
ln = struct.unpack('<I', raw[12:16])[0]
j = json.loads(raw[20:20 + ln])

print('file            %8d B' % len(raw))
print('extensionsUsed  %s' % j.get('extensionsUsed'))
print('meshes %d  materials %d  images %d  textures %d'
      % (len(j.get('meshes', [])), len(j.get('materials', [])),
         len(j.get('images', [])), len(j.get('textures', []))))

views = j.get('bufferViews', [])
tot = 0
print('\nimages')
for i, im in enumerate(j.get('images', [])):
    bv = views[im['bufferView']]
    tot += bv['byteLength']
    print('  %-10s %-12s %7d B' % (im.get('name'), im.get('mimeType'), bv['byteLength']))
print('  %-23s %7d B  (%.0f%% of the file)' % ('TOTAL IMAGES', tot, 100.0 * tot / len(raw)))

print('\nmaterials')
for m in j.get('materials', []):
    p = m.get('pbrMetallicRoughness', {})
    bits = []
    if 'metallicRoughnessTexture' in p:
        bits.append('mr')
    if 'baseColorTexture' in p:
        bits.append('base')
    if 'normalTexture' in m:
        bits.append('nrm')
    ext = ','.join(sorted(m.get('extensions', {})))
    print('  %-20s rough %.2f  metal %.2f  %-12s %s'
          % (m.get('name'), p.get('roughnessFactor', 1.0), p.get('metallicFactor', 1.0),
             '+'.join(bits) or '-', ext))
