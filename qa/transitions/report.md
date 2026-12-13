# View transitions - validation

PASS  three modes offered: 3
PASS  exterior is named: Exterior
PASS  cutaway is named: Cutaway
PASS  walk is named: Step inside
PASS  the current mode says so: true
PASS  a mode button takes keyboard focus: true
PASS  and operates with the keyboard: true
PASS  going in from the cutaway is a cut, because the roof has to come back: fade-in:cutaway-shell
PASS  the curtain was raised: 1 (wanted 0.9..1)
PASS  and lowered again: true
PASS  no markers while the curtain is up: 0
PASS  a shut door is not a way in: true
PASS  an open door is: glide-in
PASS  and the curtain stays down for it: true
PASS  the glide is inside the brief's 600-1000 ms: 829 (wanted 600..1000)
PASS  and it ends at the measured standing place: 0.458,0.752
PASS  the camera stayed on the path that was tested: 0.001 (wanted 0..0.01)
PASS  no markers at any point of the glide: 0
PASS  and you can walk back out of it: glide-out
PASS  with the curtain down: true
PASS  markers come back outside: true
PASS  the share link is untouched by a tour of the modes: ?c=pro.wheels.autoPopHole
PASS  and so is the price: 1 EQUIPMENT PACK Starter Pack €7,499 Base equipment Pro Pack €8,999€7,999 Adds: 230 V inlet + 24 V converter · Interior + exterior PIR light Elite Pack on request Adds: Automatic pop hole · 24 V photovoltaics 2 RUNNING GEAR Skids Standard · Moved by forklift or front loader Wheels + drawbar on request Raises the coop by 17 cm 3 OPTIONS Predator skirt on request Galvanised panels along the frame, closing the gap under the floor. Automatic pop hole on request 24 V drive on the drawbar wall, as well as the manual flap. Included in the Elite Pack. Large door on request A wider leaf, for getting in and out when mucking out. 24 V photovoltaics on request Roof panel plus distribution box. Included in the Elite Pack. Nest slider on request interior Automatic nest ejector instead of the hand lever. Inside the nest; shown in the interior view. SUBTOTAL from€7,999 plus 2 item(s) on request Summary
PASS  the instruction is the one the brief asked for: true
PASS  a reset is offered: 1
PASS  and it puts the view back: true
PASS  exterior in German: Außenansicht
PASS  cutaway in German: Schnittansicht
PASS  walk in German: Innenrundgang
PASS  the German instruction: true
PASS  no camera glide when motion is not wanted: fade-in:reduced-motion
PASS  and the fade is shortened: 0 (wanted 0..145)
PASS  but the customer still gets inside: true
PASS  the selector is reachable on a phone: true
PASS  and gets the customer inside: 1
PASS  and back out: 0
PASS  no console errors: 0

## Notes
- from the cutaway: fade-in:cutaway-shell
- fade out took 205 ms
- door shut: fade-in:door_leaf_3
- door open: glide-in
- the glide ran 829 ms over 162 distinct positions
- furthest the camera strayed from the tested path: 0.0010 m
- markers back 2 after it
- leaving: glide-out
- look before reset 24.1,-0.2,70.0, after 0.0,-8.0,70.0
- reduced motion: fade-in:reduced-motion
- reduced-motion fade out measured 0 ms over 0 intermediate frames, against 205 ms normally (configured 90 ms against 240 ms). It completed inside one sampled frame, which the brief allows.

