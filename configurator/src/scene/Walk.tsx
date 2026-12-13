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
 */
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Euler, MathUtils, Quaternion, Vector3, type PerspectiveCamera } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { LAMP, WALK } from './viewpoints'

/** Comfortable for a room this size; the brief's range is 65-75. */
export const WALK_FOV = 70
const FOV_MIN = 48
const FOV_MAX = 78
/** Far enough to see the floor and the ceiling, never far enough to flip. */
const PITCH_LIMIT = MathUtils.degToRad(72)
/** How quickly the view catches up with the pointer. */
const EASE = 14

export interface Heading {
  yaw: number
  pitch: number
  nonce: number
}

interface Props {
  on: boolean
  /** The coop group's own lift, so the floor is where the floor is. */
  lift: number
  /** True when the configuration carries the interior batten. */
  lamp: boolean
  /** A heading the customer asked for, in degrees. */
  heading: Heading | null
  controls: React.RefObject<OrbitControlsImpl | null>
}

export function Walk({ on, lift, lamp, heading, controls }: Props) {
  const { camera, gl } = useThree()
  const look = useRef({ yaw: 0, pitch: 0, toYaw: 0, toPitch: 0 })
  const saved = useRef<{
    pos: Vector3
    quat: Quaternion
    fov: number
    target: Vector3
  } | null>(null)

  // ---------------------------------------------------------- entering --
  useEffect(() => {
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
    if (c) c.enabled = false

    // Facing into the room: the viewpoint is by the door, so -Z is the way
    // in. A few degrees down, because the fittings are below the eye.
    look.current = { yaw: 0, pitch: MathUtils.degToRad(-8), toYaw: 0, toPitch: MathUtils.degToRad(-8) }
    cam.fov = WALK_FOV
    cam.updateProjectionMatrix()

    return () => {
      delete gl.domElement.dataset.eye
      delete gl.domElement.dataset.look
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
  }, [on, camera, gl, controls])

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

  // ------------------------------------------------------- the pointer --
  useEffect(() => {
    if (!on) return
    const el = gl.domElement
    const cam = camera as PerspectiveCamera
    let id: number | null = null
    let px = 0
    let py = 0

    const down = (e: PointerEvent) => {
      // Only the canvas. The markers are DOM on top of it and handle their
      // own clicks; they never reach here.
      id = e.pointerId
      px = e.clientX
      py = e.clientY
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (id !== e.pointerId) return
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
  const euler = useRef(new Euler(0, 0, 0, 'YXZ'))
  useFrame((_, dt) => {
    if (!on) return
    const cam = camera as PerspectiveCamera
    const l = look.current
    const k = 1 - Math.exp(-EASE * Math.min(dt, 0.1))
    l.yaw += (l.toYaw - l.yaw) * k
    l.pitch += (l.toPitch - l.pitch) * k
    // The camera stands at the measured point; the only thing that changes
    // is which way it faces.
    cam.position.set(WALK.x, lift + WALK.floor + WALK.eye, WALK.z)
    euler.current.set(l.pitch, l.yaw, 0)
    cam.quaternion.setFromEuler(euler.current)
    // A test hook, and the only one in the application.
    //
    // "The camera cannot escape the interior" is a requirement that is
    // satisfied by there being no code that moves it - which is an argument,
    // not a measurement, and arguments are what this project writes down
    // when it has nothing better. Publishing where the eye actually is lets
    // the harness drag for four thousand pixels in every direction and then
    // read the position, so the claim is checked rather than asserted.
    gl.domElement.dataset.eye = `${cam.position.x.toFixed(3)},${cam.position.y.toFixed(3)},${cam.position.z.toFixed(3)}`
    gl.domElement.dataset.look = `${MathUtils.radToDeg(l.yaw).toFixed(1)},${MathUtils.radToDeg(l.pitch).toFixed(1)},${cam.fov.toFixed(1)}`
  })

  if (!on) return null

  return (
    <>
      {/*
        Inside a closed box the exterior rig is wrong in a way that shows.
        The fill and the rim do not cast shadows, so they shine straight
        through 40 mm of sandwich panel; the environment map cannot know the
        walls are there at all. Both are hidden here and the environment is
        turned down by <WalkEnvironment>, which is the honest direction to
        move: less light arriving through solid walls, not more.

        What is left is the key, which DOES cast a shadow, so it comes in
        through the windows and the door like daylight - and these two, which
        are presentation only and say so.
      */}
      <ambientLight intensity={0.10} color="#dfe3e8" />
      <hemisphereLight args={['#e8eaec', '#8a8c8e', 0.12]} />
      {/* A soft lift at head height, so the lining reads rather than going
          to mud. Not a fitting, not in the configuration, and deliberately
          weak enough that the lamp below still changes the room. */}
      <pointLight
        position={[WALK.x, lift + WALK.floor + WALK.eye, WALK.z]}
        intensity={0.28}
        distance={4}
        decay={1.4}
        color="#eef1f4"
      />
      {/* THE INTERIOR BATTEN. Only when the configuration carries it - Pro
          and up. A Starter coop is dimmer inside because it has no lamp.
          Position measured off the part; see scene/viewpoints.ts. */}
      {lamp && (
        <pointLight
          position={[LAMP.x, lift + LAMP.y - 0.03, LAMP.z]}
          intensity={3.0}
          distance={5}
          decay={1.7}
          color="#fff4e2"
        />
      )}
    </>
  )
}
