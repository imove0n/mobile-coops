/**
 * The cutaway as a cut, not as glass.
 *
 * It used to be glass. Every wall, every lining, the ceiling, the floor,
 * the door, the glazing, the hatches and the skirt went to 0.13 opacity
 * together, and a ray from the camera to the middle of the coop crossed
 * eight or nine of them. Transparency multiplies: eight veils at 0.13
 * leave the fittings behind a haze that is most of the picture, the green
 * reads as off-white, and the running gear shows THROUGH the floor - you
 * could see a wheel from inside the coop. qa/cutaway/before/ has it.
 *
 * So the near walls are taken away instead. A clipping plane set at a
 * wall's inner face removes that wall, its lining and everything bolted
 * through it, and leaves the far walls their own colour and their own
 * shadows. Nothing is made see-through, so nothing stacks.
 *
 * Three facts make this safe to do in the renderer rather than the model:
 *
 *   - A clipping plane is a presentation effect. No vertex moves, the
 *     manifest is untouched, and every part is still in the scene for the
 *     configuration logic, the collision audit and the share link.
 *   - useKit clones each part's materials, so a plane on the shell's white
 *     lining is not a plane on anything else that happens to be white.
 *   - The planes are attached ALWAYS and parked when idle. three.js keys
 *     its shader on the number of clipping planes, so attaching them on
 *     entry would recompile every material mid-transition - the same half
 *     second the interior lights cost before they were mounted at zero.
 */
import { Plane, Vector3 } from 'three'

/**
 * Half a millimetre, and it is not a fudge.
 *
 * The lining's innermost surface is at exactly PANEL_T + LINING_T + RIB_D
 * in from the body line, and a plane laid exactly there is a coin toss per
 * vertex: `1.2 - 0.04 - 0.008 - 0.005` is not the same float as the one
 * Blender wrote, and three.js keeps what is ON the plane. The rib tips
 * came through as a sheet of zero-thickness slivers, which rendered as a
 * white picket fence across the opening - qa/cutaway/after-48mm/ has it,
 * at both thicknesses tried before this one was measured.
 *
 * Nothing inside the coop is within half a millimetre of the lining that
 * is not touching it, so this takes the wall and no part of anything else.
 */
export const CUT_MARGIN = 0.0005

/**
 * Wall thickness: the 40 mm sandwich panel, the 8 mm inner lining, the
 * 5 mm the lining's RIBS stand proud of it into the room, and the margin
 * above.
 *
 * The ribs are the reason this is not 48 mm. parts.py builds the lining
 * from the same ribbed section as the outer panel, turned round, so its
 * deepest surface is not its nominal inner face: it is one rib further in.
 * Measured on the built mesh - `lin_right` runs x 1.1470..1.1600 against a
 * body half-width of 1.2000 - rather than read off the constants, because
 * reading them off the constants is what produced the fence twice.
 * cut.test.ts adds the four numbers up out of parts.py so it cannot come
 * back quietly.
 */
export const WALL_T = 0.0535

/**
 * The one material in the box that the cut must leave alone.
 *
 * parts.py builds the 18 mm Siebdruck floor as a piece of `shell`, with
 * the walls, the linings, the ceiling and the trim, so a cut applied to
 * the part would take the near half of the floor with the near wall - and
 * the customer would be looking down at the chassis through the gap, which
 * is the fault the glass cutaway had. It is the only thing in the box made
 * of this material; cut.test.ts holds parts.py to that.
 */
export const FLOOR_MATERIAL = 'siebdruck'

/**
 * The lid of the box, which comes off with the roof.
 *
 * The ceiling spans the INSIDE of the coop, so the vertical planes that
 * take the near walls barely graze it: taking the roof off and leaving
 * this behind left a white slab over the whole interior, and from any
 * raised angle that is the picture. It is a piece of `shell`, so parts.py
 * gives it a material of its own - identical white, identical texturing -
 * purely so there is a handle on it here that does not also take the
 * linings. See blender/materials.py.
 */
export const CEILING_MATERIAL = 'ceiling_white'

/**
 * How far into the transition the ceiling is gone.
 *
 * Early, and that is deliberate. A lid 8 mm thick cannot be wiped away
 * gradually - there is nothing to wipe - so it goes while the roof above
 * it is still three quarters opaque and hiding the event. By the time the
 * roof has faded there is nothing underneath it to notice.
 */
export const LID_BY = 0.25

/**
 * How far round a wall the camera must come before that wall is taken
 * away, and how far back before it returns - as the cosine of the angle
 * between the viewing direction and the wall's outward normal.
 *
 * 0.40 is 66 degrees off the normal, so a wall goes when the camera is
 * within 24 degrees of its corner; 0.26 is 75 degrees. The gap between
 * them is the hysteresis, and it is 9 degrees of camera travel - wide
 * enough that the hand-held wobble at the end of a drag cannot sit on the
 * boundary and flick a wall in and out, which is the one thing a
 * camera-aware cutaway must never do.
 */
export const CUT_ENTER = 0.4
export const CUT_EXIT = 0.26

/** How briskly a wall wipes away once the camera has asked for it. */
export const WIPE = 4.5

/** Parked: a plane so far out that it keeps the whole scene. */
const PARKED = 1e4

export type WallId = 'x+' | 'x-' | 'z+' | 'z-'

/**
 * The four walls, by the outward normal of each in kit space.
 *
 * Blender is Z-up with the door wall at -Y and the kit is Y-up, so the
 * body's 2.40 m spans kit x and its 2.30 m spans kit z.
 */
export const WALLS: { id: WallId; axis: 'x' | 'z'; sign: 1 | -1 }[] = [
  { id: 'x+', axis: 'x', sign: 1 },
  { id: 'x-', axis: 'x', sign: -1 },
  { id: 'z+', axis: 'z', sign: 1 },
  { id: 'z-', axis: 'z', sign: -1 },
]

/** Where each wall's inner face is, in metres from the middle of the coop. */
export function innerFaces(body: { x: number; y: number }): { x: number; z: number } {
  return { x: body.x / 2 - WALL_T, z: body.y / 2 - WALL_T }
}

/**
 * Which walls are in the way, with hysteresis.
 *
 * Takes the horizontal direction from the middle of the coop to the
 * camera. Returns at most two: a wall is in the way when the camera is on
 * its outside, and only two of four can be that at once - the pair facing
 * the corner you are standing at. The opposite of a wall that is in the
 * way never is, so the two thresholds cannot let a third in.
 */
export function wallsInTheWay(x: number, z: number, held: ReadonlySet<WallId>): Set<WallId> {
  const len = Math.hypot(x, z)
  if (len < 1e-6) return new Set(held)
  const vx = x / len
  const vz = z / len
  const out = new Set<WallId>()
  for (const w of WALLS) {
    const d = w.sign * (w.axis === 'x' ? vx : vz)
    const was = held.has(w.id)
    if (was ? d > CUT_EXIT : d > CUT_ENTER) out.add(w.id)
  }
  return out
}

/**
 * Two plane slots, each wiping its own wall in and out.
 *
 * Two, because at most two walls can face the camera. Each slot keeps its
 * own progress so that a wall taken by the orbit wipes away over a few
 * frames rather than blinking out the moment a threshold is crossed -
 * which, at 66 degrees off the normal, is a whole wall disappearing in one
 * frame while the customer is still dragging.
 *
 * `park` is not an optimisation. A slot holding no wall must keep the
 * whole scene, and it must do so WITHOUT changing the number of planes on
 * the material, or three.js rebuilds the shader.
 */
export class WallCutter {
  readonly planes: [Plane, Plane] = [
    new Plane(new Vector3(-1, 0, 0), PARKED),
    new Plane(new Vector3(0, 0, -1), PARKED),
  ]

  /**
   * The ceiling's own plane: keep what is BELOW it.
   *
   * Its own, and alone on its material, so taking the lid off cannot take
   * anything else with it. A plane rather than an opacity because `shell`
   * is one object: fading the ceiling would make the shell transparent,
   * and a transparent object casts no shadow - the far walls would lose
   * theirs the moment the lid came off.
   */
  readonly ceiling = new Plane(new Vector3(0, -1, 0), PARKED)

  private slots: { wall: WallId | null; t: number }[] = [
    { wall: null, t: 0 },
    { wall: null, t: 0 },
  ]
  private held = new Set<WallId>()

  /** Which walls are cut right now, for the overlay and the harness. */
  get cutting(): WallId[] {
    return this.slots.filter((s) => s.wall && s.t > 0.01).map((s) => s.wall as WallId)
  }

  /**
   * One frame.
   *
   * `open` is how far into the cutaway the viewer is, 0 outside and 1 in,
   * so leaving the view brings every wall back by the same easing that
   * takes them away. `x`/`z` are the camera's offset from the middle of
   * the coop; `inner` the inner faces from innerFaces().
   */
  step(
    dt: number,
    open: number,
    x: number,
    z: number,
    inner: { x: number; z: number },
    lid: { min: number; max: number } | null,
  ): void {
    if (lid) {
      const k = Math.min(1, Math.max(0, open / LID_BY))
      const top = lid.max + 0.02
      const under = lid.min - 0.001
      this.ceiling.constant = k <= 0.001 ? PARKED : top + (under - top) * k
    }

    const want = open > 0.01 ? wallsInTheWay(x, z, this.held) : new Set<WallId>()
    this.held = want

    // Let go of a slot whose wall is no longer wanted and has finished
    // coming back, so the other wall of a corner can take it.
    for (const s of this.slots) {
      if (s.wall && !want.has(s.wall) && s.t <= 0.001) s.wall = null
    }
    for (const id of want) {
      if (this.slots.some((s) => s.wall === id)) continue
      const free = this.slots.find((s) => s.wall === null)
      if (free) free.wall = id
    }

    const ease = Math.min(1, dt * WIPE)
    for (let i = 0; i < 2; i++) {
      const s = this.slots[i]
      const target = s.wall && want.has(s.wall) ? 1 : 0
      s.t += (target - s.t) * ease
      if (Math.abs(s.t - target) < 0.002) s.t = target

      const plane = this.planes[i]
      const k = s.t * open
      if (!s.wall || k <= 0.001) {
        plane.constant = PARKED
        continue
      }
      const w = WALLS.find((v) => v.id === s.wall)!
      // Keep what is BEHIND the wall: the plane's normal points inward.
      plane.normal.set(w.axis === 'x' ? -w.sign : 0, 0, w.axis === 'z' ? -w.sign : 0)
      const face = w.axis === 'x' ? inner.x : inner.z
      // Wipe from just outside the coop to the wall's inner face. Starting
      // outside the body means the first frame of the transition removes
      // nothing, so entering the view never flashes.
      const outside = face + WALL_T + 0.6
      plane.constant = outside + (face - outside) * k
    }
  }
}

/**
 * Has this point been cut away?
 *
 * The renderer honours a clipping plane; a Raycaster does not. The hotspot
 * overlay raycasts to find what is hiding a marker, so without this it
 * would find the near wall - gone from the picture, still in the scene -
 * standing in front of everything inside, and hide every interior marker
 * the cutaway exists to show.
 */
export function cutAway(point: Vector3, planes: readonly Plane[] | null | undefined): boolean {
  if (!planes) return false
  for (const p of planes) if (p.distanceToPoint(point) < 0) return true
  return false
}
