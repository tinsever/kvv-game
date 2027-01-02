"""Portals of road tunnels at the end of an open ramp (cutting=yes in OSM).

    python scripts/build-tunnel-ramps.py raw-data/kriegsstrasse.osm

build-ground.py takes over the tunnels it knows with their whole length. The
Karoline-Luise-Tunnel in Kriegsstraße is newer. Only the first metres behind
its portals can be seen, so the tunnel is cut off there. Coordinates, width and
tags come unchanged from OSM.
"""
import json
import math
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

from pyproj import Transformer

OUTPUT = Path(__file__).parents[1] / 'src/data/tunnel-ramps.json'
VISIBLE = 36
STEP = 1.5
ROADS = {'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'residential'}
project = Transformer.from_crs(4326, 25832, always_xy=True).transform

root = ET.parse(sys.argv[1]).getroot()
nodes = {}
for node in root.iter('node'):
    x, y = project(float(node.get('lon')), float(node.get('lat')))
    nodes[node.get('id')] = (x - 456000, 5428000 - y)
ways = []
for way in root.iter('way'):
    tags = {t.get('k'): t.get('v') for t in way.iter('tag')}
    if tags.get('highway') in ROADS:
        ways.append((int(way.get('id')), tags, [n.get('ref') for n in way.iter('nd')]))
open_ends = {ref for _, tags, refs in ways if tags.get('cutting') == 'yes' and 'tunnel' not in tags
             for ref in (refs[0], refs[-1])}

tunnels = []
for ident, tags, refs in sorted(ways):
    if tags.get('tunnel') != 'yes':
        continue
    for path in (refs, refs[::-1]):
        if path[0] not in open_ends:
            continue
        line = [nodes[ref] for ref in path]
        points, left = [line[0]], VISIBLE
        for (x, z), (u, v) in zip(line, line[1:]):
            length = min(left, math.hypot(u - x, v - z))
            dx, dz = ((u - x), (v - z))
            full = math.hypot(dx, dz)
            n = math.ceil(length / STEP)
            points += [(x + dx / full * length * i / n, z + dz / full * length * i / n) for i in range(1, n + 1)]
            left -= length
            if left < .01:
                break
        lanes = int(tags.get('lanes', 1))
        # The road tiles take 3.6 m for a lane without a width.
        tunnels.append({
            'way': ident, 'width': float(tags.get('width', 3.6 * lanes)), 'lanes': lanes,
            'kind': tags['highway'], 'surface': tags.get('surface', ''),
            'lit': {'yes': 1, 'no': -1}.get(tags.get('lit'), 0),
            'points': [[round(x * 16) / 16, round(z * 16) / 16] for x, z in points]})

text = ',\n'.join('  ' + json.dumps(t, separators=(',', ':')) for t in tunnels)
OUTPUT.write_text('{"source":"© OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright","tunnels":[\n'
                  + text + '\n]}\n', encoding='utf-8', newline='\n')
print(len(tunnels), 'portals', [t['way'] for t in tunnels])
