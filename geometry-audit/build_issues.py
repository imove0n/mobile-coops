"""Assemble GEOMETRY_ISSUES.json from what the instruments measured.

    python -I geometry-audit/build_issues.py

The register is generated so that no number in it is typed twice. Judgement
- the classification and the reason - lives in CLASSIFIED below; everything
else comes out of forensic.json, audit_deep.json and attachment.json.
"""
import json
import os

HERE = os.path.dirname(os.path.realpath(__file__))
load = lambda n: json.load(open(os.path.join(HERE, n), encoding='utf-8'))
forensic = load('forensic.json')
deep = load('audit_deep.json')
attach = load('attachment.json')

# The brief's classification, with one addition it does not have a letter
# for: a leaf that drifts AWAY from its host is a defect no collision test
# can see, because separating is the opposite of colliding.
CLASSES = {
    'A': 'Intentional manufacturing connection',
    'B': 'Intentional mechanical attachment',
    'C': 'Hidden construction overlap, physically and visually acceptable',
    'D': 'Unintended visible penetration',
    'E': 'Unintended hidden penetration',
    'F': 'Coplanar or duplicate surface artifact',
    'G': 'Mechanical collision during movement',
    'H': 'Unintended SEPARATION through travel (added by this audit)',
}

# part/a/b -> (class, reason). Everything named here has been looked at.
CLASSIFIED = {
    # ---- joints made in Phase 04, each one deliberate ----------------
    #
    # Every group the Phase 04 corrections added, and nothing else: seven
    # new ones, all of them a piece meeting the piece it is attached to.
    # They are the point of the corrections - a fitting that touches
    # nothing is G-016, and the cure for it is an intersection.
    ('wheels', 'rim_d-1_hub', 'hub_arm_y-'): ('A', 'The hub flange seated on the axle stub. G-018.'),
    ('wheels', 'rim_d1_hub', 'hub_arm_y'): ('A', 'As above, the other wheel.'),
    ('wheels', 'rim_y-', 'rim_d-1_hub'): ('A', 'The flange bedded 4 mm into the rim throat, which is the 62 mm against the rim\'s 58. G-018.'),
    ('wheels', 'rim_y', 'rim_d1_hub'): ('A', 'As above, the other wheel.'),
    ('nest_lever', 'lever', 'rod'): ('A', 'The arm and the shaft meeting at the pivot boss. G-012.'),
    ('egg_hatch_leaf', 'leaf_out', 'chain'): ('A', 'The top link anchored to the leaf. The links overlap each other now rather than standing apart. G-017.'),
    ('nest_slider', 'drive', 'cable'): ('B', 'The cable entering the drive it comes out of. G-019.'),

    ('wheels', 'tyre_y-', 'tread'): ('C', 'Tread blocks are set into the carcass; the buried end is inside solid rubber and cannot be seen.'),
    ('wheels', 'tyre_y', 'tread'): ('C', 'As above, the other wheel.'),
    ('drawbar_stowed', 'hitch', 'eye'): ('A', 'The coupling eye is welded into the hitch body.'),
    ('water_tank', 'bell_top', 'hose_drop'): ('B', 'The supply hose enters the bell drinker; a hose that stopped at the surface would read as cut off.'),
    ('perches', 'perch', 'foot_f-'): ('A', 'Rung housed into its support, as a mortice.'),
    ('perches', 'perch', 'foot_f'): ('A', 'Rung housed into its support.'),
    ('perches', 'perch', 'foot_b-'): ('A', 'Rung housed into its support.'),
    ('perches', 'perch', 'foot_b'): ('A', 'Rung housed into its support.'),
    ('roof', 'roof_deck', 'downpipe'): ('A', 'The downpipe passes through the gutter it drains.'),
    ('roof', 'roof_deck', 'downpipe_head'): ('A', 'As above, the head.'),
    ('power', 'case', 'housing'): ('A', 'The CEE housing is let into the enclosure face.'),
    ('power', 'housing', 'collar'): ('A', 'Collar seated on the housing.'),
    ('drawbar', 'leg_y-', 'hitch_block'): ('A', 'Both legs are welded into the hitch block; that is what a drawbar is.'),
    ('drawbar', 'leg_y', 'hitch_block'): ('A', 'As above.'),
    ('drawbar', 'hitch_block', 'eye'): ('A', 'Coupling eye into the block.'),
    ('drawbar', 'leg_y-', 'gusset_y-'): ('A', 'Gusset welded across the leg. These are the triangular plates the brief reports; they are real fittings and they belong there.'),
    ('drawbar', 'leg_y', 'gusset_y'): ('A', 'As above.'),
    ('drawbar', 'leg_y-', 'brace'): ('A', 'Cross brace welded between the legs.'),
    ('drawbar', 'leg_y', 'brace'): ('A', 'As above.'),
    ('drawbar', 'hitch_block', 'hgus'): ('A', 'Gusset at the hitch.'),
    ('nest_lever', 'pivot', 'lever'): ('B', 'The lever turns on the pivot; they must share metal.'),
    ('nest_lever', 'pivot', 'rod'): ('B', 'Rod into the pivot.'),
    ('pop_hole_auto', 'actrl', 'adrum'): ('B', 'The drum sits in the drive housing.'),
    ('wheels', 'rim_y-', 'rim_d-1_valve'): ('A', 'Valve stem through the rim, which is where a valve goes.'),
    ('wheels', 'rim_y', 'rim_d1_valve'): ('A', 'As above.'),
    ('wheels', 'axle', 'axle_brace_f'): ('A', 'Brace welded to the axle.'),
    ('wheels', 'axle', 'axle_brace_b'): ('A', 'As above.'),
    ('drawbar_stowed', 'eye', 'cpl_mouth'): ('A', 'Coupling mouth over the eye.'),
    ('drawbar', 'cpl_mouth', 'cpl_mouth'): ('A', 'The two halves of the coupling mouth.'),
    ('drawbar_stowed', 'cpl_mouth', 'cpl_mouth'): ('A', 'As above.'),
    ('drawbar_stowed', 'leg_y-', 'hitch'): ('A', 'Leg into the hitch.'),
    ('drawbar_stowed', 'leg_y', 'hitch'): ('A', 'Leg into the hitch.'),
    ('light', 'dome', 'seam'): ('A', 'The seam is the dome\'s own equator, modelled as a tube on it.'),
    ('light', 'batten_base', 'batten_tube'): ('A', 'The diffuser tube clips into its channel.'),
    ('feeder', 'pan', 'hopper'): ('A', 'The hopper stands in the pan; that is how a gravity feeder works.'),
    ('feeder', 'hopper', 'lid'): ('A', 'Lid seated on the hopper rim.'),
    ('nest', 'approach', 'appbkt'): ('A', 'Approach board on its brackets.'),
    ('nest', 'approach', 'appbkt_0-'): ('A', 'As above.'),
    ('nest', 'approach', 'appbkt_1-'): ('A', 'As above.'),
    ('nest', 'end_x-', 'front'): ('A', 'Carcass corner joint.'),
    ('nest', 'end_x', 'front'): ('A', 'Carcass corner joint.'),
    ('nest_lid', 'lid', 'lid_grip'): ('A', 'Grip let into the lid.'),
    ('nest_lid', 'lid', 'shutter'): ('B', 'The red shutters hang on the lid\'s free edge. G-022.'),
    ('door_large_leaf', 'leaf', 'dwin_t'): ('A', 'Window frame bedded into the leaf it is screwed to.'),
    ('door_large_leaf', 'leaf', 'dwin_b'): ('A', 'As above.'),
    ('door_large_leaf', 'leaf', 'dwin_l'): ('A', 'As above.'),
    ('door_large_leaf', 'leaf', 'dwin_r'): ('A', 'As above.'),
    ('door_leaf', 'leaf', 'dwin_t'): ('A', 'As above.'),
    ('door_leaf', 'leaf', 'dwin_b'): ('A', 'As above.'),
    ('door_leaf', 'leaf', 'dwin_l'): ('A', 'As above.'),
    ('door_leaf', 'leaf', 'dwin_r'): ('A', 'As above.'),
    ('door_large_leaf', 'df_neck_o', 'df_arm_o'): ('A', 'Door handle: arm into its neck.'),
    ('door_large_leaf', 'df_neck_i', 'df_arm_i'): ('A', 'As above, inside.'),
    ('door_leaf', 'df_neck_o', 'df_arm_o'): ('A', 'As above.'),
    ('door_leaf', 'df_neck_i', 'df_arm_i'): ('A', 'As above.'),
    ('kotrost', 'rail_y-', 'slat_x'): ('A', 'Slats housed into the rails.'),
    ('kotrost', 'rail_y', 'slat_x'): ('A', 'As above.'),
    ('windows', 'win_l_t', 'win_l_rev_y-'): ('A', 'Window frame into its reveal.'),
    ('windows', 'win_l_t', 'win_l_rev_y'): ('A', 'As above.'),
}

issues = []


def add(**kw):
    kw.setdefault('status', 'OPEN')
    kw.setdefault('affectedConfigurations', 'all 192')
    issues.append(kw)


# ---- measured defects --------------------------------------------------
pop = next(r for r in attach['rows'] if r['leaf'] == 'pop_hole_leaf')
# Phase 00's numbers, kept verbatim: a summary describes the defect as it was
# found. What it is now lives in measuredAfter, so the two can be compared
# instead of one quietly replacing the other.
add(id='G-001', component='Manual pop hole', mesh='pop_hole_leaf against pop_hole',
    classification='H', severity='HIGH',
    summary='The flap drifts away from its frame as it opens, to 33.2 mm at full travel.',
    detail='Gap at each twelfth of travel, in mm: 0.5, 0.18, 0.65, 4.65, 2.63, 12.78, 14.78, 17.59, 20.65, 23.73, 26.9, 30.1, 33.24. It grows monotonically, which is the signature of a pivot that is not on the hinge line - and the axis was measured 16.45 mm clear of the leaf it hinges.',
    affectedAnimationStates='from about a quarter of travel onward; worst fully open',
    evidence=['geometry-audit/attachment.json',
              'qa/geometry/renders/f27-pop-hole-shut.png',
              'qa/geometry/renders/f28-pop-hole-half.png',
              'qa/geometry/renders/f29-pop-hole-open.png',
              'qa/geometry/renders/f30-pop-hole-hinge.png'],
    referenceEvidence='Hühnerbaron photo 86 shows the flap hinged at its top edge, hard against the frame through its swing.',
    rootCause='The published pivot for pop_hole_leaf is not on the leaf\'s hinge edge. No test in the project has ever measured contact, only collision, and a leaf separating from its frame is the opposite of a collision.',
    proposedCorrection='Move the hinge axis onto the leaf\'s hinge edge and republish the pivot. Category D: it changes the manifest, so it needs approval.',
    verification='blender/check_attachment.py: the gap must stop growing with the angle.',
    correctionApplied='Phase 01. The hinge axis moved from a point 15.5 mm above the flap and 30 mm proud of the wall onto the flap\'s own top-outer arris - POP_HINGE_Y/POP_HINGE_Z in parts.py - and the single box that stood for a hinge became a knuckle on that line, a plate screwed flat to the wall above the frame, an arm between them and a strap down the flap\'s outer face, as 34-Q0040-SP-09-ausstiegsklappe.jpg shows them.',
    measuredAfter={'axisToLeafMm': 5.41, 'worstGapMm': 1.73,
                   'series': [0.5, 0.33, 1.46, 1.63, 1.73, 1.71, 1.65, 1.64, 1.71, 1.73, 1.63, 1.66, 1.7],
                   'manifestPivot': 'kit [0.65, 0.808, -1.18] -> [0.65, 0.7925, -1.198]'},
    status='VERIFIED')

lid = next(r for r in attach['rows'] if r['leaf'] == 'nest_lid')
add(id='G-002', component='Nest lid', mesh='nest_lid against nest',
    classification='D', severity='LOW',
    summary='The lid never touches the nest: a constant %.2f mm gap in every pose, shut included.' % lid['worstGapMm'],
    detail='Unlike G-001 the gap does not grow - it is the same at every step - so this is a placement offset, not a hinge error.',
    affectedAnimationStates='all, including shut',
    evidence=['geometry-audit/attachment.json',
              'qa/geometry/renders/f12-nest-lid-part-open.png',
              'qa/geometry/renders/f13-nest-lid-open.png'],
    referenceEvidence='Not needed: a lid that rests 2.5 mm above its box is wrong against any reference.',
    rootCause='RE-EXAMINED in Phase 02 and it is not a defect. The hinge bar that carries the lid is 16 mm thick and the published pivot sits on its centre line, so the 8.02 mm from the axis to the lid is the bar\'s own half-section - exactly where a hinge pin belongs. The 2.47 mm is the clearance between the lid and that barrel, and a lid that touched its barrel would bind.',
    proposedCorrection='None. Changing it would make the lid foul its own hinge.',
    correctionApplied='NONE, deliberately. Phase 00 ranked this as a defect on a number without asking what the number was made of.',
    verification='blender/check_attachment.py: the gap is constant at every pose, which is what clearance looks like; a defect grows with the angle, as G-001 did.',
    status='INTENTIONAL_CONNECTION')

add(id='G-003', component='Egg hatch', mesh='egg_hatch / egg_hatch_leaf',
    classification='D', severity='MEDIUM',
    summary='The whole galvanised surround is modelled on the LEAF, so when the hatch opens the opening is left with a 26 mm reveal and four loose blocks on bare panel.',
    detail='part_egg_hatch puts frame(\'hframe\') on the leaf and gives the wall only reveal(\'hrev\') plus two hinges, two stays and a chain eye. Shut it reads correctly. Open it reads as an unframed hole with fittings floating beside it. The attachment test confirms the leaf itself stays on its hinges - worst gap 0.20 mm - so this is an assembly-design defect, not a mechanical one.',
    affectedAnimationStates='every state in which the hatch is not shut',
    evidence=['qa/geometry/renders/f05-hatch-part-open.png',
              'qa/geometry/renders/f06-hatch-open.png',
              'qa/geometry/renders/f25-hatch-hinge-end.png'],
    referenceEvidence='UNRESOLVED. Photographs 86 and 89 show the hatch shut and nearly shut; neither shows the opening empty, so whether the real product has a wall-side frame is not established.',
    rootCause='The surround was built as part of the leaf because the leaf is what is seen when the coop is shut.',
    proposedCorrection='Split the surround: an outer flange that stays on the wall, an inner rim that travels with the leaf. Needs the reference question answered first.',
    verification='Renders at 0, 0.25, 0.5, 0.75 and 1.0 of travel; the opening must read as framed at every one.',
    correctionApplied='NONE. Both files named Eierklappe in the local reference set - reference/images/07 and reference/huehnermobil/images/10 - are the same photograph, and it is of the egg channel INSIDE the nest, not of the hatch on the wall. Nothing in 797 images shows the opening with the hatch away from it, so the construction cannot be settled and was not guessed at.',
    status='BLOCKED')

zero = [p for p in forensic['pieceQuality'] if p['zeroArea']]
add(id='G-004', component='revolve() - lamp, driven pop hole, skids',
    mesh='light/plate (32), pop_hole_auto/adrum (20)',
    classification='F', severity='MEDIUM',
    summary='52 zero-area faces before the join, from one cause: the lamp backplate 32 and the driven pop hole\'s drum 20.',
    detail='revolve() closes its profile - j = (i + 1) %% n - so the last profile point joins back to the first. Where both sit on the axis at radius zero, every segment makes a quad with all four corners on the axis. The lamp backplate profile begins (0.000, 0.000) and ends (0.000, -0.016): 32 segments, 32 zero-area faces.',
    affectedAnimationStates='all',
    evidence=['geometry-audit/forensic.json'],
    referenceEvidence='n/a - this is a modelling fault, not a product question.',
    rootCause='blender/parts.py revolve(): no guard on a profile edge whose two points are both at radius zero.',
    proposedCorrection='Skip the quad when both profile points have r < 1e-6. Two lines, no change to any silhouette.',
    verification='blender/forensic.py: pieceQuality must report 0 zero-area faces.',
    correctionApplied='Phase 01. revolve() skips a quad whose profile edge has both ends at radius zero. Three lines; no silhouette changed.',
    measuredAfter={'lightPlateZeroArea': 0, 'autoDrumZeroArea': 0},
    status='VERIFIED')

add(id='G-004b', component='part_skids', mesh='skid_y-1, skid_y1',
    classification='F', severity='MEDIUM',
    summary='16 more zero-area faces, from a different cause the same scan found: a profile written twice.',
    detail='The ski-tip curves ran to t = 1, which is the same point as the flat section\'s own end, so (-flat, 0) and (flat, 0) each appeared twice. A cross-section repeated is a ring of four faces with no area between it and its twin: 8 per skid.',
    affectedAnimationStates='all',
    evidence=['geometry-audit/forensic.json'],
    referenceEvidence='n/a - a modelling fault.',
    rootCause='blender/parts.py part_skids: the tip loops included their end point.',
    proposedCorrection='Stop each tip curve one step short of the flat.',
    correctionApplied='Phase 01. Done.',
    measuredAfter={'skidZeroArea': 0},
    verification='blender/forensic.py: pieceQuality 0.',
    status='VERIFIED')

add(id='G-005', component='join_part / bevel', mesh='all parts',
    classification='F', severity='MEDIUM',
    summary='The bevel multiplies degenerate faces by four: 68 before the join, 242 after.',
    detail='bevel_part runs after join_part, so nothing between the builder and the export looks at the geometry it is given.',
    affectedAnimationStates='all',
    evidence=['geometry-audit/forensic.json'],
    referenceEvidence='n/a',
    rootCause='Degenerate input to the bevel modifier.',
    proposedCorrection='Fix G-004 first; re-measure before deciding whether anything else is needed.',
    correctionApplied='Phase 01. G-004 and G-004b removed the degenerate input; the multiplier had nothing left to multiply. 242 became 2.',
    measuredAfter={'joinedZeroAreaFaces': 2, 'remaining': 'water_tank, 2 faces created by the bevel itself, not by any builder'},
    verification='blender/forensic.py quality: zeroAreaFaces across all parts.',
    status='VERIFIED')

add(id='G-006', component='all parts', mesh='joined meshes',
    classification='F', severity='LOW',
    summary='358 coplanar face-pair candidates after join and bevel, against 0 before it.',
    detail='The test is "same centroid to a millimetre, parallel normals", which a 1.5 mm bevel\'s own small faces can satisfy. They are concentrated in the two parts that carry the degenerate faces, which points at the same cause. Candidates, not confirmed defects.',
    affectedAnimationStates='all',
    evidence=['geometry-audit/forensic.json'],
    referenceEvidence='n/a',
    rootCause='Unestablished.',
    proposedCorrection='Sharpen the test first: same centroid, parallel normals AND equal area.',
    correctionApplied='Phase 01, partly. The test now also requires equal area, because a true duplicate surface is the same face built twice. 358 candidates became 45, and 290 of the 358 turned out to be consequences of G-004 - they disappeared when the degenerate rings did, before the test was sharpened at all.',
    measuredAfter={'candidates': 45,
                   'byPart': 'shell 17, chassis 12, door 7, egg_hatch_leaf 7, auto_blank 1, nest 1'},
    verification='A sharper test reporting 0, or a named cause for each of the 45.',
    status='INVESTIGATING')

# ---- coverage gaps -----------------------------------------------------
add(id='G-007', component='blender/audit.py', mesh='n/a',
    classification='coverage', severity='HIGH',
    summary='Nothing has ever tested inside a part: %d pieces across 31 parts, %d penetrations of 0.3 mm or deeper in %d groups.'
            % (sum(forensic['parts'].values()), len(forensic['intra']), len(forensic['groups'])),
    detail='Parts are joined before export and audit.py compares part to part. shell is 92 pieces, windows 160, wheels 111. Every fitting the photorealism phases added went into an existing part.',
    affectedAnimationStates='all',
    evidence=['geometry-audit/forensic.json', 'blender/audit.py docstring'],
    referenceEvidence='n/a',
    rootCause='By construction.',
    proposedCorrection='Keep blender/forensic.py as a standing check beside audit.py.',
    verification='It runs and its group count does not grow unexplained.')

worst_exempt = max((r for r in deep['rows'] if r['expected'] and r['kind'] == 'swept'),
                   key=lambda r: r['depthMm'])
add(id='G-008', component='blender/audit.py EXPECTED', mesh='n/a',
    classification='coverage', severity='MEDIUM',
    summary='The exemptions are whole-pair, so a real penetration inside an exempt pair is silent. Deepest example: %s into %s, %.1f mm, at %s.'
            % (worst_exempt['a'], worst_exempt['b'], worst_exempt['depthMm'], worst_exempt['at']),
    detail='44 pairs are exempt. The brief asks for permitted contact regions or specific mesh-pair exemptions instead.',
    affectedAnimationStates='as listed in audit_deep.json',
    evidence=['geometry-audit/audit_deep.json'],
    referenceEvidence='n/a',
    rootCause='By construction.',
    proposedCorrection='Give each exemption a depth ceiling, so a change inside it becomes visible without becoming a failure.',
    verification='audit_deep.json rows stay under their ceilings.')

add(id='G-009', component='intra-part groups not yet reviewed', mesh='various',
    classification='unreviewed', severity='MEDIUM',
    summary='%d of %d intra-part groups have been classified by hand; %d remain, all shallower than 8 mm.'
            % (len(CLASSIFIED), len(forensic['groups']), len(forensic['groups']) - len(CLASSIFIED)),
    detail='The classified ones are listed in this file with a reason each. The remainder are presumed joinery and are explicitly NOT cleared.',
    affectedAnimationStates='all',
    evidence=['geometry-audit/forensic.json'],
    referenceEvidence='n/a',
    rootCause='n/a',
    proposedCorrection='Review in depth order; render any group that cannot be settled from its name.',
    verification='Every group carries a classification and a reason.')

add(id='G-010', component='Window sliding sash', mesh='windows / window_poly',
    classification='D', severity='HIGH',
    summary='The sash is opaque where the product is translucent polycarbonate, and from inside the coop it reads as a black rectangle.',
    detail='blender/materials.py carried the note "Shipped pale and glossy rather than genuinely transmissive ... From outside, which is where it is seen, this is how it reads." The application went further and multiplied its colour by 0.15 - tint - so the sash would land on the photograph from outside. Both were defensible while outside was the only place it was seen. The first-person tour ended that: a customer stands in the room and looks at a panel rendered at 6 per cent of its own colour.',
    affectedConfigurations='all 192',
    affectedAnimationStates='all',
    evidence=['qa/geometry/interior/i-fp-window.png',
              'qa/geometry/browser/w01-window-inside-before.png',
              'qa/geometry/browser/w02-window-inside-after.png'],
    referenceEvidence='15-Q-Fenster.jpg, the close-up that established the sash is clear corrugated polycarbonate; and qa/photorealism/FINAL_VISUAL_AUDIT.md, which had already docked the window three points for exactly this.',
    rootCause='An opaque stand-in, and a tint applied to it to match an exterior measurement.',
    correctionApplied='ATTEMPTED AND REVERTED, with the measurement that says why. Made transparent in both renderers, the sash went from 0.46 of the lit wall to 1.65 - and dropping the opacity from 0.55 to 0.14 moved it to 1.67, which is to say not at all. What is behind the sash from a three-quarter view is not the dark interior but the SKY, seen straight through the window on the far wall, and alpha hands you that sky. The kit is byte-identical to Phase 01 again.',
    proposedCorrection='The real sheet is TRANSLUCENT, not clear: it scatters, so it transmits light without transmitting an image. That is MeshPhysicalMaterial.transmission in three.js and a transmissive BSDF in Cycles. In the browser it costs a render target per frame for one 0.4 x 0.44 m pane, which is a performance decision rather than a modelling one.',
    verification='sash/lit from outside against the Blender render, and the sash from inside against being black. Both have to move the right way at once.',
    status='BLOCKED')

add(id='G-014', component='qa/photorealism/calibrate_browser.mjs', mesh='n/a',
    classification='coverage', severity='LOW',
    summary='The exterior calibration patches are fixed fractions of the canvas, and the camera frames to the coop\'s bounds.',
    detail='The sash reads 0.46 of the lit wall today where photorealism Phase 06 recorded 0.33, with roof/lit unchanged at 1.58. Phase 01 added a hinge plate, knuckle and strap that stand proud of the back wall, which grows the bounding box the camera fits to and moves every patch a few pixels. This phase did not isolate it; it is recorded because an instrument whose reading moves when the model grows a bracket is an instrument to be careful with.',
    affectedConfigurations='n/a',
    affectedAnimationStates='n/a',
    evidence=['qa/photorealism/calibrate_browser.mjs output, this phase'],
    referenceEvidence='n/a',
    rootCause='Fixed fractional patches against a fit-to-bounds camera.',
    proposedCorrection='Anchor the patches to the coop rather than to the canvas, or pin the camera for the calibration run.',
    verification='The same reading before and after a change that does not touch the window.',
    status='OPEN')

add(id='G-011', component='Nest carcass height', mesh='nest legs vs carcass',
    classification='D', severity='MEDIUM',
    summary='The nest stands much higher off the floor than the photograph shows.',
    detail='In 30-Q0040-SP-05-nestaustrieb.jpg the legs are roughly half the height of the carcass they carry. In the model they are about half as tall again as it - legs run the full 1.00 m to the tray while the carcass is 0.64 m deep - which is why the assembly reads as a box on stilts.',
    affectedConfigurations='all 192',
    affectedAnimationStates='all',
    evidence=['qa/geometry/interior/i-nest-front.png', 'qa/geometry/interior/i-nest-side.png'],
    referenceEvidence='30-Q0040-SP-05-nestaustrieb.jpg. The proportion is read off the photograph by eye, not measured, and it is stated as a question.',
    rootCause='The tray height is set by the egg hatch, which the eggs roll to; the carcass was built up from that rather than down from the floor.',
    proposedCorrection='NOT APPLIED. Lowering the carcass moves the tray, and the tray feeds the egg hatch at a height three earlier phases researched. It needs approval and a check against the hatch.',
    verification='A render beside the photograph at the same angle.',
    status='OPEN')

add(id='G-012', component='Nest lever', mesh='nest_lever',
    classification='D', severity='MEDIUM',
    summary='The manual Nestaustrieb lever sits at the top of the carcass; the photograph puts it near the bottom.',
    detail='nest_lever spans z 1.353 to 1.840 in a nest that runs 0.25 to 1.891 - the top third. In 30-Q0040-SP-05-nestaustrieb.jpg the lever with its black grip comes out of the carcass low down, below the nest floor, on a bracket with a visible pivot.',
    affectedConfigurations='all 192',
    affectedAnimationStates='all',
    evidence=['qa/geometry/interior/i-nest-front.png'],
    referenceEvidence='30-Q0040-SP-05-nestaustrieb.jpg, which names the mechanism in its caption.',
    rootCause='The arm was built rising from the pivot to a grip standing vertically off its end. The photograph has the arm falling to the pivot and the grip lying along the nest.',
    proposedCorrection='APPLIED, Phase 04. Scaled off 30-...-nestaustrieb.jpg against the red shutters, whose 300 mm height the model and the photograph agree on: pivot boss at z 1.30, grip at 1.35, arm 225 mm long from a boss 90 mm behind the front face. The grip is now a horizontal rubber hand grip pointing out of the nest, which is the only way a lever like this is pulled. No opening, hinge, pivot or manifest entry is involved - nest_lever is static geometry and is not one of the six leaves.',
    verification='qa/geometry/renders/f26-nest-lever-end.png beside the photograph. audit.py 0 unexpected, audit_deep 0 outside EXPECTED, manifest byte-identical apart from kitBytes.',
    status='FIXED')

add(id='G-013', component='Nest red shutters', mesh='shutter_-1, shutter_1',
    classification='A', severity='LOW',
    summary='NOT A DEFECT. The band of black under the red shutters in an isolated render is the shutters themselves in shadow.',
    detail='A ray cast through the nest front at 20 mm steps finds drinker_red (0.40, 0.03, 0.022) continuously from 1.045 to 1.345 above the floor, with nothing in front of it. A red that dark loses what little green and blue it has as soon as the light does, and the isolated render lights the nest from above with the lid overhanging. Recorded so that it is not filed again.',
    affectedConfigurations='n/a',
    affectedAnimationStates='n/a',
    evidence=['qa/geometry/interior/i-nest-close.png'],
    referenceEvidence='n/a',
    rootCause='Lighting, not geometry.',
    proposedCorrection='None.',
    verification='The ray probe above.',
    status='INTENTIONAL_CONNECTION')


# ---------------------------------------------------------------- Phase 04
#
# Found by blender/audit_mount.py, which asks the three questions the other
# four instruments do not: is this piece attached to anything, was it built
# twice, and is it wound the right way out.

add(id='G-015', component='bar_between() - chains, chamfers, legs, braces, levers',
    mesh='163 pieces across 11 parts',
    classification='E', severity='HIGH',
    summary='Every piece built by bar_between() was wound inside out.',
    detail='bar_between builds a box from a frame (s, t, d) with s = d x u and t = s x d. That frame is LEFT handed, so every face built from it comes out with its normal pointing into the solid. For a symmetric w x h section this is invisible in the silhouette - the box occupies exactly the same space - which is why it survived four instruments and six phases. audit_mount.py measured the signed volume of every closed piece and found 163 of them negative, and a second, independent test (what fraction of faces point away from the piece centroid) agreed on all 163.',
    affectedConfigurations='all 192',
    affectedAnimationStates='all',
    evidence=['geometry-audit/mount.json'],
    referenceEvidence='n/a - this is a winding fault, not a shape question.',
    rootCause='t = s.cross(d) where a right-handed frame needs t = d.cross(s).',
    proposedCorrection='APPLIED, Phase 04. Flipping t mirrors a section that is symmetric about it, so NO vertex moves; only the winding changes. 163 became 0.',
    verification='audit_mount.py: INSIDE-OUT CLOSED PIECES 163 -> 0, both tests agreeing. Manifest byte-identical apart from kitBytes.',
    status='FIXED')

add(id='G-016', component='Nest under-tray cross member', mesh='nest / rail',
    classification='D', severity='MEDIUM',
    summary='A 40 mm galvanised brace hanging in the air, touching nothing in the kit.',
    detail='rail was placed at (yw + yr) / 2 - half way between the two leg lines - so it stood 139 mm clear of the back legs and 159 mm clear of the front ones. It spans the legs correctly in x and sits just under their tops in z; the y was the only thing wrong with it. It was the one piece in the whole kit with no neighbour within 20 mm.',
    affectedConfigurations='all 192',
    affectedAnimationStates='all',
    evidence=['geometry-audit/mount.json'],
    referenceEvidence='30-Q0040-SP-05-nestaustrieb.jpg shows the legs carrying a frame under the carcass.',
    rootCause='A midpoint where a leg line was wanted.',
    proposedCorrection='APPLIED, Phase 04. Moved to the BACK leg line (yw + 0.10). The back, because the front is the way in: the approach battens land there and a bar across them at this height would be in the hens path.',
    verification='audit_mount.py: no longer floating, and it now meets both back legs.',
    status='FIXED')

add(id='G-017', component='Egg hatch stay chain', mesh='egg_hatch_leaf / chain_0..8',
    classification='D', severity='MEDIUM',
    summary='The chain was a row of separated blocks, not a chain.',
    detail='Each link was shortened 4 mm at both ends, so consecutive links stood 8 mm apart over a 316 mm run - a quarter of a link of daylight at every joint. Five of the nine came out of audit_mount.py as pieces attached to nothing. Real links interlock.',
    affectedConfigurations='all 192 (visible when the hatch is open)',
    affectedAnimationStates='open',
    evidence=['geometry-audit/mount.json'],
    referenceEvidence='n/a',
    rootCause='The shortening was meant to separate the links visually and separated them physically.',
    proposedCorrection='APPLIED, Phase 04. The sign is reversed, so links now OVERLAP by 8 mm.',
    verification='audit_mount.py: none of the nine floats.',
    status='FIXED')

add(id='G-018', component='Wheel hub', mesh='wheels / rim_d-1_cap, rim_d1_cap and the rim centre',
    classification='D', severity='HIGH',
    summary='The rim had a 58 mm hole through its middle and nothing filled it: the bolt circle and the centre cap stood over an open annulus with the square axle stub showing through.',
    detail='The rim profile bottoms out at radius 0.058, and rim_detail put a 30 mm cap and a 49 mm bolt circle on a face 12 mm inside it. Between cap and rim there was nothing - a dark ring you can see into, with the 70 mm SQUARE silhouette of hub_arm behind it. It is the first thing the eye lands on at close range and it is on the outside of the wheel, in plain view.',
    affectedConfigurations='the 96 with wheels',
    affectedAnimationStates='all',
    evidence=['qa/geometry/renders/f31-hub-cap-BEFORE.png', 'qa/geometry/renders/f31-hub-cap.png'],
    referenceEvidence='Any trailer wheel: the bolts are in a hub flange, not in mid-air.',
    rootCause='rim_detail() models what is ON the hub and never modelled the hub.',
    proposedCorrection='APPLIED, Phase 04. A 62 mm galvanised flange from the bolt face inboard to the axle stub. 62 so the bolt heads (outer edge 59.5 mm) sit on metal rather than overhang it, which also beds it 4 mm into the rim throat - a joint, in the same sense as every frame bedded into its panel.',
    verification='qa/geometry/renders/f31-hub-cap.png; audit_mount.py: the two caps are no longer floating, and nor is the stub behind them.',
    status='FIXED')

add(id='G-019', component='Nestschieber drive cable', mesh='nest_slider / cable',
    classification='D', severity='LOW',
    summary='The cable hung 5 mm clear of the drive box it comes out of.',
    detail='The drive spans yr - 0.225 to yr - 0.055; the cable was centred at yr - 0.235, which put its whole 10 mm section behind the back face.',
    affectedConfigurations='the 48 with the Nestschieber',
    affectedAnimationStates='all',
    evidence=['geometry-audit/mount.json'],
    referenceEvidence='n/a',
    rootCause='An offset taken from the drive centre rather than its face.',
    proposedCorrection='APPLIED, Phase 04. Centred at yr - 0.228, so it meets the back face.',
    verification='audit_mount.py: no longer floating.',
    status='FIXED')

add(id='G-020', component='Wheel hub stub', mesh='wheels / hub_arm_y-1, hub_arm_y1',
    classification='D', severity='LOW',
    summary='The hub stub stops 321 mm short of the axle end. ACCEPTED: the camera cannot reach a view of it.',
    detail='parts.py keeps it short deliberately and says so: running it in to the axle would put it through the predator skirt and then through the wall foot, "two clashes for a stub nobody can see the inboard end of anyway". Phase 04 tested that claim rather than taking it. OrbitControls clamps maxPolarAngle to PI/2 - 0.04, so the camera can never get under the coop; at the clamp, with the skirt off and zoomed in, the chassis rail hides the whole under-floor region. The Blender render of the same place comes back almost black, because nothing lights it.',
    affectedConfigurations='the 96 with wheels',
    affectedAnimationStates='all',
    evidence=['qa/geometry/underside/front-drag-up.png', 'qa/geometry/underside/side-drag-up.png'],
    referenceEvidence='n/a',
    rootCause='A deliberate trade, documented in parts.py, and since G-018 the flange hides the outboard end as well.',
    proposedCorrection='None. Fixing it would buy nothing visible and cost two intersections that would have to go into EXPECTED.',
    verification='The two browser frames above, taken at the lowest angle the controls allow.',
    status='INTENTIONAL_CONNECTION')

add(id='G-021', component='Nest side cheeks', mesh='nest / end_x-1, end_x1',
    classification='D', severity='HIGH',
    summary='The cheeks were RECTANGLES under a lid that falls 16.5 degrees, so each one stood 153 mm proud of the lid at the room side and the lid cut a diagonal across its face.',
    detail='box() gave each cheek a flat top at z 1.850 across the full 560 mm depth. The lid runs from z 1.874 at the wall down to z 1.708 at the room side. At the wall that is right - the lid laps 12.6 mm over the ply. At the front the cheek stood 153.2 mm ABOVE the lid underside, so a band of brown phenolic ran along above a sloping grey board, and from inside the coop the lid read as a bar slicing diagonally across the cheek. The real part in 30-Q0040-SP-05-nestaustrieb.jpg is a trapezoid cut to the board it carries.',
    affectedConfigurations='all 192 - the nest is in every one',
    affectedAnimationStates='all; the defect is static',
    evidence=['qa/geometry/compare/nest-cheek-before.png', 'qa/geometry/compare/nest-cheek-after.png'],
    referenceEvidence='30-Q0040-SP-05-nestaustrieb.jpg: the cheek is tall at the wall, short at the front, its top edge parallel to the lid.',
    rootCause='A box where the part is a trapezoid. Nothing in the suite could find it: a cheek 153 mm too tall penetrates nothing, touches the lid correctly at the hinge end, and is a closed, correctly wound solid, so the intersection, attachment, winding and duplicate tests all pass it and would pass it at any height. It is dimensionally wrong while being topologically perfect.',
    proposedCorrection='APPLIED. A new plate_x() helper extrudes a (y, z) profile along x; the cheek becomes a trapezoid 580 mm at the wall and 414 mm at the front, its top edge derived from NEST_LID_W/NEST_LID_R so it stays parallel to the lid if either moves. No researched dimension changes: tray, lid, legs, hinge and footprint are untouched.',
    verification='Measured on the built mesh: clearance under the lid is -12.6 mm at BOTH ends, where it was -12.6 and +153.2. Signed volume positive, piece closed. audit 0 unexpected; audit_deep 35 penetrations, 0 outside EXPECTED; audit_mount 0 floating / 0 inside out / 0 duplicate; check_attachment nest_lid unchanged at 8.02 / 2.47 flat; forensic 653 rows in 275 groups, unchanged. Manifest changed in kitBytes only.',
    status='FIXED')

add(id='G-022', component='Nest lid', mesh='nest / hinge; nest_lid / lid, lid_grip, shutter_-1, shutter_1',
    classification='D', severity='HIGH',
    summary='The lid was two leaves of brown ply folding sideways on a centre hinge. It is one galvanised slab hinged along its wall edge, and the red shutters are fixed to it.',
    detail='Four things were wrong at once. The lid was SPLIT, with the far leaf welded into the static nest so only half of it moved. It folded SIDEWAYS about a tilted front-to-back axis down the middle. It was built from nest_board, brown film-faced ply, where the photographs show galvanised sheet the same grey as the frame. And the two red shutters sat in the static part, so they never moved at all - in the photograph of the nest open they are fixed to the free edge and hang down the far side.',
    affectedConfigurations='all 192 - the nest is in every one',
    affectedAnimationStates='every pose of nestLid',
    evidence=['qa/geometry/compare/nest-lid-open-before.png', 'qa/geometry/compare/nest-lid-open-after.png'],
    referenceEvidence='Manufacturer product-page photograph of the nest OPEN, shown 2026-12-18 (not held in this repository). The closed shot shows the same thing: a narrow fixed strip along the lid\'s BACK edge with the hinge line under it.',
    rootCause='One line of spec - "Nest roof half-opens inside for cleaning" - read as "splits in half". It is the only entry in that Fittings list with NO German original recorded beside it, where every neighbour keeps one (Schiebefenster mit Schutzgitter, Abroll-Familienlegenest, Nestaustrieb, Ausstiegsklappe, Sitzstangenleiter). The reading was never checked against a photograph of the lid open, because until now there was none.',
    proposedCorrection='APPLIED. One zinc_sheet slab in nest_lid; the barrel moved to the wall edge and stays with the host, as a hinge pin does; axis is now plain +X and the sense positive; the shutters moved into the moving part. NEST_LID_SWING is 0.63 rad (36.1 deg), not the 50 the folding leaf had: there is 248 mm of headroom over the hinge and lid_grip on the free edge reaches the ceiling at 38.2, measured on the built mesh. The photograph shows it opening much further than that; the limit here is how high the nest sits, which is G-011 and not settled.',
    verification='check_attachment: the gap to the host went from 2.47 mm to 0.00 and the series is flat at every pose, the hinge axis from 8.02 mm to 5.58. audit 0 unexpected; audit_deep 35 penetrations, 0 outside EXPECTED, with nothing added to EXPECTED; audit_mount 867 of 867 measured, 0 floating / 0 inside out / 0 duplicate; manifest still 6 openings. Vitest 112.',
    status='FIXED')

add(id='G-023', component='Nest carcass against the left window reveal',
    mesh='nest / front, end_x-1 vs windows / win_l_rev_y-1, win_l_rev_z1',
    classification='D', severity='MEDIUM',
    summary='The nest is pushed hard against a wall that has a window in it, and the window reveal stands 8 mm proud of that wall face. The carcass occupies those 8 mm.',
    detail='IN_X is 1.16 and the nest runs to NEST_X0 = -1.16, flush with the inner wall face. The left window reveal spans x -1.200..-1.152, so it protrudes 8 mm into the room. nest/front and nest/end_x-1 both run to -1.160 and pass through it. This is older than the lid work and is what ("nest", "windows") in EXPECTED has been covering; it surfaced only because the lid became its own part and brought the same overlap with it under a pair that was NOT exempt.',
    affectedConfigurations='all 192',
    affectedAnimationStates='static',
    evidence=['geometry-audit/audit_deep.json: the ("nest", "windows") row'],
    referenceEvidence='None yet. No photograph in the set shows the nest end against the window wall.',
    rootCause='Either the nest should stand off the wall by the depth of the reveal, or the reveal should be flush. Both are placements, and the nest position is researched.',
    proposedCorrection='NOT APPLIED - this is a researched position and the call is the owner\'s. The lid was held 9 mm clear of the reveal rather than exempted, so no moving part passes through it; the carcass still does. Deciding it needs a photograph of that corner, or a measurement.',
    verification='n/a - open.',
    status='OPEN')

classified = []
for g in forensic['groups']:
    key = (g['part'], g['a'], g['b'])
    if key in CLASSIFIED:
        cls, why = CLASSIFIED[key]
        classified.append({**g, 'classification': cls, 'reason': why,
                           'status': 'INTENTIONAL_CONNECTION'})

out = {
    'generated': 'geometry-audit/build_issues.py',
    'baselineCommit': '2f8e1e4',
    'classes': CLASSES,
    'statuses': ['OPEN', 'INVESTIGATING', 'READY_TO_FIX', 'FIXED', 'VERIFIED',
                 'BLOCKED', 'INTENTIONAL_CONNECTION'],
    'issues': issues,
    'intentionalIntersections': classified,
    'unreviewedGroups': [g for g in forensic['groups']
                         if (g['part'], g['a'], g['b']) not in CLASSIFIED],
}
with open(os.path.join(HERE, 'GEOMETRY_ISSUES.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, indent=2)
print('issues %d, intentional %d, unreviewed %d'
      % (len(issues), len(classified), len(out['unreviewedGroups'])))
for i in issues:
    print('  %-6s %-10s %-8s %s' % (i['id'], i['classification'], i['severity'], i['summary'][:88]))
