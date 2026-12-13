# Interior tour - validation

PASS  the tour panel is up: true
PASS  the camera is standing inside: true
PASS  the view is not the exterior any more (% of frame changed): 64 (wanted 60..100)
PASS  the interior is not dark: 0.725 (wanted 0.25..0.95)
PASS  the floor is not crushed either: 0.484 (wanted 0.12..0.85)
PASS  and it is not washed out: 1 (wanted 0..3)
PASS  the lining is shaded rather than flat-lit: 0.776 against 0.725
PASS  the eye has not moved after 32,000 px of drag and a full zoom sweep: 0.458,2.020,0.752
PASS  the field of view stayed inside its limits: 70 (wanted 48..78)
PASS  looking down stops short of straight down: 72 (wanted 60..76)
PASS  looking up stops short of straight up: 72 (wanted 60..76)
PASS  the view never flipped (roll stays out of it): true
PASS  a drag turns the view by about the field of view: 96.5 (wanted 60..130)
PASS  four headings offered: 4
PASS  markers are offered inside: true
PASS  no wheels marker inside: false
PASS  no drawbar marker inside: false
PASS  no skids marker inside: false
PASS  no skirt marker inside: false
PASS  no solar marker inside: false
PASS  no power marker inside: false
PASS  no light marker inside: false
PASS  markers clear out while looking around: 0
PASS  and come back when the view settles: true
PASS  selecting a fitting opens its panel: true
PASS  a leaf visibly moves when worked from inside: true
PASS  and the interior comes back to where it was (% changed): 0 (wanted 0..2)
PASS  the tour panel is gone: 0
PASS  the test hook is gone with it: null
PASS  the exterior view came back where it was (% changed): 0 (wanted 0..4)
PASS  exterior markers are back: true
PASS  the cutaway still works: true
PASS  and offers the way in: true
PASS  the shell is whole again inside (% different from the cutaway): 59 (wanted 50..100)
PASS  and the cutaway comes back unchanged (% changed): 0 (wanted 0..3)
PASS  three round trips change nothing (% changed): 0 (wanted 0..3)
PASS  a Starter coop says it has no interior lamp: 1
PASS  and is visibly dimmer for it: ceiling 0.478 against 0.741
PASS  but still readable: 0.491 (wanted 0.2..0.95)
PASS  and no nest slider marker without the option: false
PASS  an Elite coop does not: 0
PASS  changing equipment from inside leaves the camera where it was: 0.458,2.020,0.752
PASS  the cutaway is called Schnittansicht in German: Schnittansicht
PASS  the way out is named in German: Innenrundgang verlassen
PASS  the tour works on a phone: true
PASS  a touch drag turns the view (% changed): 38 (wanted 15..100)
PASS  and does not move the camera: 0.458,2.020,0.752
PASS  no console errors: 0

## Notes
- eye published at 0.458,2.020,0.752
- Pro, with the lamp: ceiling 0.741, walls 0.776/0.725, floor 0.484, clipped 1%
- field of view after the zoom sweep: 70 deg
- pitch limits reached: -72 looking down, 72 looking up
- a full-width drag turned the view by 97 deg
- markers inside: kotrost, feeder, water_tank
- Starter, no lamp: ceiling 0.478, walls 0.598/0.491, floor 0.306, clipped 0.4%
- starter markers inside: perches, water_tank

