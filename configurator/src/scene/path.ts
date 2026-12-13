/**
 * Is there a way through?
 *
 * The brief for the interior tour allows the camera to fly in, but only if
 * the path it would take is physically valid - and forbids animating it
 * through solid geometry. Both halves matter: a camera that slides through
 * a wall tells the customer the walls are not real, which is the one thing
 * a product visualisation must never say.
 *
 * So the path is tested rather than assumed. A bundle of rays is cast from
 * where the camera is to where it is going: one down the centre line and
 * four offset by the width of a body, because a camera is not a point and
 * the doorway it has to pass through is 0.66 m wide. If every ray reaches
 * the far end, the move is a glide. If any of them hits something first,
 * it is a cross-fade.
 *
 * In practice this means the glide happens when the customer is standing in
 * front of an open door and nowhere else, which is exactly right: that is
 * the only time walking in is what would really happen.
 */
import { Raycaster, Vector3, Mesh, type Object3D } from 'three'
import { anchorStore } from './anchors'

const ray = new Raycaster()
const dir = new Vector3()
const from = new Vector3()
const to = new Vector3()
const side = new Vector3()
const up = new Vector3(0, 1, 0)
const UP_HINT = new Vector3(0, 1, 0)

/** Half the width of the thing being moved. A shoulder, not a pinhole. */
const CLEARANCE = 0.18

export interface PathResult {
  clear: boolean
  /** What stopped it, for the record. */
  blockedBy: string | null
}

export function pathClear(a: Vector3, b: Vector3): PathResult {
  const root = anchorStore.root
  if (!root) return { clear: false, blockedBy: 'no scene' }

  from.copy(a)
  to.copy(b)
  dir.copy(to).sub(from)
  const span = dir.length()
  if (span < 0.01) return { clear: true, blockedBy: null }
  dir.normalize()

  // A frame around the centre line: left, right, up, down.
  side.copy(dir).cross(UP_HINT)
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0)
  side.normalize()
  up.copy(side).cross(dir).normalize()

  const offsets = [
    new Vector3(),
    side.clone().multiplyScalar(CLEARANCE),
    side.clone().multiplyScalar(-CLEARANCE),
    up.clone().multiplyScalar(CLEARANCE),
    up.clone().multiplyScalar(-CLEARANCE),
  ]

  for (const off of offsets) {
    ray.set(from.clone().add(off), dir)
    ray.far = span
    for (const hit of ray.intersectObject(root as Object3D, true)) {
      // Only solid geometry blocks. The highlight outline is a lineSegments
      // box and three's raycaster matches a line within one world unit, so
      // without this the thing being looked at would block the way to it.
      if (!(hit.object instanceof Mesh)) continue
      if (hit.distance < span - 0.02) {
        return { clear: false, blockedBy: hit.object.name || hit.object.parent?.name || 'geometry' }
      }
      break
    }
  }
  return { clear: true, blockedBy: null }
}
