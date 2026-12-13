# Hotspot validation - before

PASS  markers visible when the camera is still: true
PASS  chase between drawn and computed position, mid-drag (px): 264.5 (limit 9999)
FAIL  markers out of the way while dragging: 7 (wanted 0)
PASS  markers come back once the camera stops: true
PASS  and are clickable again: true
SKIP  no two markers closer than 36 px: no overlap resolution in this build
SKIP  separation holds all the way round: no overlap resolution in this build
PASS  and they return after the zoom settles: true
SKIP  component toggle: not in this build
PASS  no wheel marker on skids: false
PASS  no drawbar marker on skids: false
PASS  no driven pop hole without the option: false
PASS  the skids themselves are there to point at: true
PASS  the nest is reachable from inside: true
PASS  the feeder is reachable from inside: true
PASS  the name appears on hover: true
PASS  a marker takes keyboard focus: true
PASS  selecting opens the component panel: true
SKIP  selection dropped on a change of view: not in this build
SKIP  German toggle label: not in this build
PASS  no console errors: 0

## Notes
- idle markers: door_large, egg_hatch, pop_hole_auto, wheels, drawbar, skids, light, power
- marker size: 30 px
- chase per sample: 25px 88.4px 155px 264.5px
- before: 7 markers up 60 ms after the pointer lifted
- closest pair, settled: 49 px across 7 markers
- closest pair over a full turn: 19 px
- wheel zoom: markers cleared after -1 ms
- before: markers never cleared during a wheel zoom (-1)
- interior markers: door, egg_hatch, pop_hole, pop_hole_auto, windows, wheels, drawbar, skids, skirt, light, power, nest, kotrost, perches, feeder, water_tank, nest_lever
- before: exterior view offers nest=true perches=true
- before: interior view offers wheels=true solar=false
- phone markers: 9, size 30 px
- before: phone marker 30 px, closest pair 27 px
- phone drag: markers cleared after -1 ms
- before: 16 markers still clickable mid-drag

