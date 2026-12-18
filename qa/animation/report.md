# mechanical animation regression

noise floor, two frames of an untouched scene: 0.0000
threshold, four times the floor: 0.0500

PASS  five open-and-shut cycles come back to the opening frame: 0.0000  (limit 0.0500)
PASS  the coop actually opened (this must NOT match): 5.6525  (limit 0.0500)
PASS  leaving the cutaway restores the exterior: 0.0000  (limit 0.0500)

PASS  parts whose click moved something: 3 (door_large, egg_hatch, pop_hole_auto)
PASS  and a close-all brings every one back exactly: 3 of 3
PASS  the cutaway closes back to its own frame: 0.0000 (limit 0.0500)
PASS  console errors: 0
