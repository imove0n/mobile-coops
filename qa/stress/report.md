# Independent interaction QA

Target: http://localhost:4175

PASS  no marker lag or chasing through 36 abrupt reversals (px): 0 (wanted 0..1)
PASS  they clear within the fade: 60 (wanted 0..220)
PASS  and none comes back while the drag continues: 0
PASS  none visible while damping runs on after the pointer lifts: 0
PASS  no rotation or skew on a marker (identity error): 0 (wanted 0..0.001)
PASS  the frame captured mid-rotation has no markers in it: 0
PASS  no flicker while the camera is still: 0
PASS  the markers come back within a second and a half of letting go: 1110 (wanted 0..1500)
PASS  the overlap check had something to measure: 18 of 18 stops
PASS  no two markers ever overlap: 54 px apart, markers 26 px wide
PASS  and the working separation holds: 54 px
PASS  a wheel zoom clears them: 63 (wanted 0..400)
PASS  and they return: true
PASS  no interior fitting is reachable from outside: false
PASS  no hidden marker is clickable: 0
PASS  markers restore exactly when the camera is reset: 
PASS  the eye has not moved after six extreme sweeps: 0.458,2.020,0.752
PASS  pitch is still inside its limit: 71.2 (wanted 0..72.5)
PASS  zoom stays inside its stops: 70 (wanted 48..78)
PASS  and moves nothing: 0.458,2.020,0.752
PASS  the measurement can tell inside from out: 31.7% through the open door against at most 7.6% in the solid directions
PASS  the roof is solid: 0.4 (wanted 0..8)
PASS  the floor is solid: 7.6 (wanted 0..8)
PASS  and so is a blank wall: 1.7 (wanted 0..8)
PASS  changing pack from inside leaves the camera where it was: 0.458,2.020,0.752
PASS  and the tour is still running: 1
PASS  the eye follows the floor when the running gear changes: 0.17 (wanted 0.165..0.175)
PASS  and is still standing in the same place in plan: 0.458,0.752
PASS  still inside after twenty mode changes: 1
PASS  and still standing in the measured place: 0.458
PASS  walked in through the open door: glide-in
PASS  and back out of it: glide-out
PASS  the test hooks are gone when the tour is: null
PASS  either way the customer gets inside: 1
PASS  and it was one of the two branches, not a third: true
PASS  the markers can be put away entirely: 0
PASS  a pinch leaves the markers settled, not stuck away: true
PASS  the tour opens on a phone: 1
PASS  and a hard touch drag moves nothing: 0.458,2.020,0.752
PASS  touch targets stay at 44 px: 46 (wanted 44..60)
PASS  no console errors or failed requests anywhere: 0

## Notes
- six rounds of six abrupt reversals; worst chase 0 px; slowest clearance 60 ms
- 469 settled frames watched
- markers at each of the 18 stops: 7 5 2 3 4 4 4 8 6 3 2 3 5 5 6 6 5 2
- time from releasing a 120 px drag to the markers being back: 1052-1110 ms (180 of it is the deliberate settle delay; the rest is the camera still moving)
- 18 of 18 settled stops had two markers or more; closest pair 54 px, marker 26 px wide
- wheel zoom cleared the markers in 63 ms
- visible from this angle: pop_hole, windows
- seat on wheels: 0.458,2.020,0.752
- field of view after eight zoom sweeps: 70
- outdoor fraction: floor 7.6%, ceiling 0.4%, blank wall 1.7%, through the OPEN DOOR 31.7%
- markers inside before the pack change: kotrost,perches,water_tank; after: kotrost,perches,water_tank
- eye on wheels 2.02, on skids 1.85, difference 0.170 m
- large door, open, from the default framing: glide-in

