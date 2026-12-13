# Hotspot validation - after

PASS  markers visible when the camera is still: true
PASS  chase between drawn and computed position, mid-drag (px): 0 (limit 0.6)
PASS  markers out of the way while dragging: 0
PASS  still hidden while damping runs on: 0
PASS  markers come back once the camera stops: true
PASS  and are clickable again: true
PASS  no two markers closer than 36 px: 133
PASS  separation holds all the way round: 102 px
PASS  the wheel hides them too, with no pointer event to go on: 59 ms
PASS  and they return after the zoom settles: true
PASS  toggle is labelled in English for an English browser: Hide components
PASS  no markers at all when switched off: 0
PASS  still no markers after rotating with them off: 0
PASS  and back when switched on: true
PASS  no wheel marker on skids: false
PASS  no drawbar marker on skids: false
PASS  no driven pop hole without the option: false
PASS  the skids themselves are there to point at: true
PASS  the nest is reachable from inside: true
PASS  the nest is not offered from outside, through a window: false
PASS  the feeder is reachable from inside: true
PASS  no wheels under the floor in the interior view: false
PASS  no roof solar panel in the interior view: false
PASS  the name appears on hover: true
PASS  a marker takes keyboard focus: true
PASS  selecting opens the component panel: true
PASS  a wheel can be selected from outside: true
PASS  and the panel closes when the view stops offering it: 0
PASS  touch targets are at least 44 px: true
PASS  phone separation at least 48 px: 78
PASS  markers clear out on a phone drag too: 63 ms
PASS  nothing is clickable while the markers are faded out: 0
PASS  and in German for a German browser: Bauteile ausblenden
PASS  the German label turns round when it is off: Bauteile anzeigen
PASS  no console errors: 0

## Notes
- idle markers: door_large, egg_hatch, pop_hole_auto, wheels, drawbar, skids, light, power
- marker size: 26 px
- chase per sample: 0px 0px 0px 0px
- closest pair, settled: 133 px across 6 markers
- closest pair over a full turn: 102 px
- wheel zoom: markers cleared after 59 ms
- interior markers: door, egg_hatch, pop_hole, pop_hole_auto, windows, nest, kotrost, perches, feeder, water_tank, nest_lever
- phone markers: 6, size 46 px
- phone drag: markers cleared after 63 ms

