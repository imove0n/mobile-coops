/**
 * Standing inside the coop.
 *
 * A third way of looking, beside the exterior and the cutaway. The camera is
 * put where a person could actually stand - one place, measured; see
 * scene/viewpoints.ts - and from there it only turns. It never travels.
 *
 * That is a decision, not a shortcut. A Q0040 is 2.40 x 2.30 m with a
 * nesting block, a droppings grid, a feeder and a 100 l tank in it, and the
 * floor a body fits on comes to 0.07 m2 in one patch by the door. A walking
 * simulator over that is a collision system nobody can test and a customer
 * who ends up outside through a wall. A camera that cannot move cannot
 * escape, cannot clip a wall and cannot end up inside the feeder - not
 * because something stops it, but because there is nothing to stop.
 *
 * Zoom changes the field of view, which also moves nothing. The near plane
 * is left at the scene's 0.1 m: the nearest thing to the eye is the feeder
 * at 0.29 m, so there is nothing to gain by shortening it and depth
 * precision is not worth spending for nothing.
 *
 * The one exception to "never travels" is the way in and the way out, and it
 * is an exception the geometry has to agree to: see scene/path.ts. The
 * camera glides through the doorway when there is a doorway to glide
 * through, and the view cross-fades when there is not. It is never animated
 * through a wall.
 */
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef } from 'react'
import {
  Euler,
  MathUtils,
  Quaternion,
  Vector3,
  type HemisphereLight,
  type PerspectiveCamera,
  type PointLight,
} from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { anchorStore } from './anchors'
import { ENTRY, LAMP, WALK } from './viewpoints'

/** Comfortable for a room this size; the brief's range is 65-75. */
export const WALK_FOV = 70
const FOV_MIN = 48
const FOV_MAX = 78
/** Far enough to see the floor and the ceiling, never far enough to flip. */
const PITCH_LIMIT = MathUtils.degToRad(72)
/** How quickly the view catches up with the pointer. */
const EASE = 14
/** The way in, and the way out. The brief's range is 600-1000 ms. */
export const GLIDE_MS = 850
/** Facing into the room. The viewpoint is by the door, so -Z is the way in. */
const HOME = { yaw: 0, pitch: MathUtils.degToRad(-8) }

export interface Heading {
  yaw: number
  pitch: number
  nonce: number
}

interface Props {
  on: boolean
  /** Asked to leave: glide out first, then say so. */
  leaving: boolean
  /** Whether the way in and the way out are a move or a cut. */
  intro: 'glide' | 'snap'
  exit: 'glide' | 'snap'
  /** The coop group's own lift, so the floor is where the floor is. */
  lift: number
  /** True when the configuration carries the interior batten. */
  lamp: boolean
  /** A heading the customer asked for, in degrees. */
  heading: Heading | null
  /** Bumped by "reset view" while inside. */
  reset: number
  controls: React.RefObject<OrbitControlsImpl | null>
  onArrived: () => void
  onLeft: () => void
}

interface Pose {
  pos: Vector3
  quat: Quaternion
  fov: number
}

export function Walk({
  on,
  leaving,
  intro,
  exit,
  lift,
  lamp,
  heading,
  reset,
  controls,
  onArrived,
  onLeft,
}: Props) {
  const { camera, gl } = useThree()
  const look = useRef({ yaw: 0, pitch: 0, toYaw: 0, toPitch: 0 })
  const saved = useRef<(Pose & { target: Vector3 }) | null>(null)
  const glide = useRef<{
    from: Pose
    to: Pose
    /** Waypoints between the ends, when the move goes through the door. */
    via: Vector3[]
    t: number
    kind: 'in' | 'out'
  } | null>(null)
  const done = useRef({ onArrived, onLeft })
  done.current = { onArrived, onLeft }

  /** Where the eye stands, in world space. */
  const seat = () => new Vector3(WALK.x, lift + WALK.floor + WALK.eye, WALK.z)
  /**
   * The way through the door, in world space: a gate a stride outside and a
   * threshold just inside, both on the opening's own centre line, so the
   * camera crosses the wall square. The step sideways to where a body fits
   * happens in the room.
   */
  const doorway = () => [
    new Vector3(ENTRY.x, lift + WALK.floor + ENTRY.y, ENTRY.z),
    new Vector3(ENTRY.x, lift + WALK.floor + ENTRY.y, ENTRY.inZ),
  ]
  /** The orientation for a yaw and a pitch, in radians. */
  const facing = (yaw: number, pitch: number) =>
    new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'))

  // ---------------------------------------------------------- entering --
  //
  // A LAYOUT effect, and it has to be.
  //
  // useEffect is passive: React schedules it and may run it after the
  // browser has painted. R3F's loop is a requestAnimationFrame, so a frame
  // can be drawn with `on` already true and the effect not yet run - and
  // that frame moves the camera to the seat. The effect then wakes up and
  // dutifully records where the camera is, which is where it has just been
  // put. Every exit afterwards thought it had come from inside the coop:
  // the path test ran from the seat to the seat, found nothing in the way,
  // and offered to glide the camera a distance of zero.
  useLayoutEffect(() => {
    const cam = camera as PerspectiveCamera
    if (!on) return
    const c = controls.current
    // Remember exactly where the customer was, so leaving puts them back
    // there rather than at a preset. They were probably mid-inspection.
    saved.current = {
      pos: cam.position.clone(),
      quat: cam.quaternion.clone(),
      fov: cam.fov,
      target: c ? c.target.clone() : new Vector3(),
    }
    // Published so the way OUT can be tested against the geometry too, by
    // whoever is orchestrating the transition. See scene/path.ts.
    anchorStore.walkReturn = saved.current.pos.clone()
    if (c) c.enabled = false

    look.current = { yaw: HOME.yaw, pitch: HOME.pitch, toYaw: HOME.yaw, toPitch: HOME.pitch }

    if (intro === 'glide') {
      glide.current = {
        from: { pos: cam.position.clone(), quat: cam.quaternion.clone(), fov: cam.fov },
        to: { pos: seat(), quat: facing(HOME.yaw, HOME.pitch), fov: WALK_FOV },
        via: doorway(),
        t: 0,
        kind: 'in',
      }
    } else {
      glide.current = null
      cam.fov = WALK_FOV
      cam.updateProjectionMatrix()
      done.current.onArrived()
    }

    return () => {
      delete gl.domElement.dataset.eye
      delete gl.domElement.dataset.look
      anchorStore.inside01 = 0
      glide.current = null
      anchorStore.walkReturn = null
      const s = saved.current
      if (s) {
        cam.position.copy(s.pos)
        cam.quaternion.copy(s.quat)
        cam.fov = s.fov
        cam.updateProjectionMatrix()
        const back = controls.current
        if (back) {
          back.target.copy(s.target)
          back.enabled = true
          back.update()
        }
      }
      saved.current = null
    }
    // `intro` is read once, on the way in, and must not restart this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, camera, gl, controls])

  // ------------------------------------------------------- the way out --
  useLayoutEffect(() => {
    if (!on || !leaving) return
    const cam = camera as PerspectiveCamera
    const s = saved.current
    if (exit === 'glide' && s) {
      glide.current = {
        from: { pos: cam.position.clone(), quat: cam.quaternion.clone(), fov: cam.fov },
        to: { pos: s.pos.clone(), quat: s.quat.clone(), fov: s.fov },
        via: doorway().reverse(),
        t: 0,
        kind: 'out',
      }
    } else {
      done.current.onLeft()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, leaving, camera])

  // ------------------------------------------------- a heading, on ask --
  useEffect(() => {
    if (!on || !heading) return
    look.current.toYaw = MathUtils.degToRad(heading.yaw)
    look.current.toPitch = MathUtils.clamp(
      MathUtils.degToRad(heading.pitch),
      -PITCH_LIMIT,
      PITCH_LIMIT,
    )
    // Turn the short way round, so asking for the nest never spins the room.
    const d = look.current.toYaw - look.current.yaw
    look.current.yaw += Math.round(d / (Math.PI * 2)) * Math.PI * 2
  }, [on, heading])

  // ------------------------------------------------- reset the view ----
  useEffect(() => {
    if (!on || !reset) return
    const cam = camera as PerspectiveCamera
    look.current.toYaw = HOME.yaw + Math.round(look.current.yaw / (Math.PI * 2)) * Math.PI * 2
    look.current.toPitch = HOME.pitch
    cam.fov = WALK_FOV
    cam.updateProjectionMatrix()
  }, [on, reset, camera])

  // ------------------------------------------------------- the pointer --
  useEffect(() => {
    if (!on) return
    const el = gl.domElement
    const cam = camera as PerspectiveCamera
    let id: number | null = null
    let px = 0
    let py = 0

    const down = (e: PointerEvent) => {
      // Not while the camera is being moved for them. The markers are DOM on
      // top of the canvas and handle their own clicks; they never reach here.
      if (glide.current) return
      id = e.pointerId
      px = e.clientX
      py = e.clientY
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (id !== e.pointerId || glide.current) return
      const dx = e.clientX - px
      const dy = e.clientY - py
      px = e.clientX
      py = e.clientY
      // A pixel of drag turns the view by the angle that pixel subtends, so
      // the room moves with the finger whatever the field of view is. Drag
      // right and the room goes right, which is what the orbit does outside
      // and what every virtual tour does.
      const vFov = MathUtils.degToRad(cam.fov)
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * cam.aspect)
      look.current.toYaw += (dx / el.clientWidth) * hFov
      look.current.toPitch = MathUtils.clamp(
        look.current.toPitch + (dy / el.clientHeight) * vFov,
        -PITCH_LIMIT,
        PITCH_LIMIT,
      )
    }
    const up = (e: PointerEvent) => {
      if (id === e.pointerId) id = null
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      if (glide.current) return
      cam.fov = MathUtils.clamp(cam.fov + e.deltaY * 0.05, FOV_MIN, FOV_MAX)
      cam.updateProjectionMatrix()
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    const touch = el.style.touchAction
    el.style.touchAction = 'none'
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      el.style.touchAction = touch
    }
  }, [on, camera, gl])

  // -------------------------------------------------------- each frame --
  // The interior rig, ramped by the same blend the exterior rig uses, so
  // the two cross-fade over the glide instead of swapping at its end.
  const hemiIn = useRef<HemisphereLight | null>(null)
  const head = useRef<PointLight | null>(null)
  const batten = useRef<PointLight | null>(null)
  const HEMI = 0.30
  const HEAD = 0.28
  const BATTEN = 3.0

  const euler = useRef(new Euler(0, 0, 0, 'YXZ'))
  useFrame((_, dt) => {
    if (!on) {
      // The lights stay MOUNTED when the tour is off, at zero intensity.
      //
      // Adding or removing a light changes every material's program, and
      // three recompiles the lot. Doing that at the moment the customer
      // asks to step inside cost a 500 ms stall - long enough that the
      // glide's first frame carried half a second of delta with it.
      if (hemiIn.current) hemiIn.current.intensity = 0
      if (head.current) head.current.intensity = 0
      if (batten.current) batten.current.intensity = 0
      return
    }
    const cam = camera as PerspectiveCamera
    const g = glide.current

    if (g) {
      // Clamped, because the first frame of a mode change is a long one -
      // the scene has just been rebuilt - and an unclamped delta let that
      // single frame swallow three quarters of the move. The glide then
      // "took" 320 ms of an 850 ms budget and looked like a jump.
      g.t = Math.min(1, g.t + (Math.min(dt, 0.05) * 1000) / GLIDE_MS)
      // Ease in and out. A camera that starts and stops abruptly reads as a
      // cut with extra steps.
      const k = g.t < 0.5 ? 4 * g.t ** 3 : 1 - (-2 * g.t + 2) ** 3 / 2
      // Along the polyline, by length, so the pace is even through the
      // doorway rather than hurrying one leg and dawdling the other.
      const line = [g.from.pos, ...g.via, g.to.pos]
      const legs = line.slice(1).map((p, i) => p.distanceTo(line[i]))
      const total = legs.reduce((a, b) => a + b, 0) || 1
      // Along the polyline by LENGTH, so the pace is even through the
      // doorway rather than hurrying one leg and dawdling the other.
      let want = k * total
      let i = 0
      while (i < legs.length - 1 && want > legs[i]) {
        want -= legs[i]
        i++
      }
      cam.position.lerpVectors(line[i], line[i + 1], legs[i] ? want / legs[i] : 1)
      cam.quaternion.slerpQuaternions(g.from.quat, g.to.quat, k)
      cam.fov = g.from.fov + (g.to.fov - g.from.fov) * k
      cam.updateProjectionMatrix()
      anchorStore.inside01 = g.kind === 'in' ? k : 1 - k
      if (g.t >= 1) {
        const kind = g.kind
        glide.current = null
        if (kind === 'in') done.current.onArrived()
        else done.current.onLeft()
      }
    } else {
      anchorStore.inside01 = 1
      const l = look.current
      const k = 1 - Math.exp(-EASE * Math.min(dt, 0.1))
      l.yaw += (l.toYaw - l.yaw) * k
      l.pitch += (l.toPitch - l.pitch) * k
      // The camera stands at the measured point; the only thing that changes
      // is which way it faces.
      cam.position.copy(seat())
      euler.current.set(l.pitch, l.yaw, 0)
      cam.quaternion.setFromEuler(euler.current)
    }

    const b = anchorStore.inside01
    if (hemiIn.current) hemiIn.current.intensity = HEMI * b
    if (head.current) head.current.intensity = HEAD * b
    if (batten.current) batten.current.intensity = lamp ? BATTEN * b : 0

    // A test hook, and the only one in the application.
    //
    // "The camera cannot escape the interior" is a requirement that is
    // satisfied by there being no code that moves it - which is an argument,
    // not a measurement, and arguments are what this project writes down
    // when it has nothing better. Publishing where the eye actually is lets
    // the harness drag for four thousand pixels in every direction and then
    // read the position, so the claim is checked rather than asserted.
    gl.domElement.dataset.eye = `${cam.position.x.toFixed(3)},${cam.position.y.toFixed(3)},${cam.position.z.toFixed(3)}`
    gl.domElement.dataset.look = `${MathUtils.radToDeg(look.current.yaw).toFixed(1)},${MathUtils.radToDeg(look.current.pitch).toFixed(1)},${cam.fov.toFixed(1)}`
  })

  return (
    <>
      {/*
        Inside a closed box the exterior rig is wrong in a way that shows.
        The fill and the rim do not cast shadows, so they shine straight
        through 40 mm of sandwich panel; the environment map cannot know the
        walls are there at all. Both are hidden here and the environment is
        turned down by <Sky>, which is the honest direction to move: less
        light arriving through solid walls, not more.

        What is left is the key, which DOES cast a shadow, so it comes in
        through the windows and the door like daylight - and these two, which
        are presentation only and say so.
      */}
      {/* One light, not two. An ambient and a hemisphere both add a
          constant term, and every light that exists is evaluated in every
          fragment shader whether it contributes anything or not - which
          these do not, outside. The ground colour carries what the ambient
          used to. */}
      <hemisphereLight ref={hemiIn} args={['#e8eaec', '#c6c9cc', 0]} />
      {/* A soft lift at head height, so the lining reads rather than going
          to mud. Not a fitting, not in the configuration, and deliberately
          weak enough that the lamp below still changes the room. */}
      <pointLight
        ref={head}
        position={[WALK.x, lift + WALK.floor + WALK.eye, WALK.z]}
        intensity={0}
        distance={4}
        decay={1.4}
        color="#eef1f4"
      />
      {/* THE INTERIOR BATTEN. Only when the configuration carries it - Pro
          and up. A Starter coop is dimmer inside because it has no lamp.
          Position measured off the part; see scene/viewpoints.ts. */}
      <pointLight
        ref={batten}
        position={[LAMP.x, lift + LAMP.y - 0.03, LAMP.z]}
        intensity={0}
        distance={5}
        decay={1.7}
        color="#fff4e2"
      />
    </>
  )
}
