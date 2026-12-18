/**
 * The canvas: sky, light, camera, and the coop.
 *
 * Lighting is built in code rather than fetched. drei's <Environment preset>
 * pulls an HDRI off a CDN; this has to work on a corporate network and offline
 * in a demo, so the sky is generated on a canvas (environment.ts) and turned
 * into a PMREM here.
 *
 * WHY A GRADIENT AND NOT A FLAT COLOUR. Phase 03 found this in Blender and it
 * is just as true in the browser: a uniform environment gives a metal nothing
 * to reflect, so roughness stops changing anything and galvanising renders as
 * painted aluminium whatever its values say. Half this product is hot-dip
 * galvanised steel. A horizon in the environment is what makes it read as
 * metal - see qa/materials/MATERIAL_ENHANCEMENT.md section 6.
 *
 * AXES. Blender is Z-up and the kit is exported with +Y up, so Blender's
 * -Y (the door wall) becomes three.js +Z. That is why "front" looks down
 * -Z onto the doors, and "side" looks along -X at the drawbar wall.
 */
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import {
  AgXToneMapping,
  VSMShadowMap,
  Box3,
  MathUtils,
  PMREMGenerator,
  Vector3,
  type DirectionalLight,
  type HemisphereLight,
  type PerspectiveCamera,
} from 'three'
import { anchorStore } from './anchors'
import { Coop } from './Coop'
import { STUDIO, studioBackdrop, studioTexture } from './environment'

/**
 * The studio, in four numbers - calibrated, not chosen.
 *
 * The loop is the same one blender/studio.py went through, run against a
 * BROWSER screenshot instead of a Cycles render: shoot the three-quarter
 * view, sample the lit door wall and the shaded side wall, compare with the
 * same patches on 26-Q0040-SP-01-hauptbild.jpg. See
 * qa/photorealism/calibrate_browser.mjs, which prints the comparison.
 *
 * three.js will not reproduce Blender's numbers from Blender's settings - it
 * rasterises against a prefiltered environment map where Cycles path-traces
 * a room - so the SETTINGS differ and the MEASUREMENT is what matches.
 */
// Where these land, measured on a 1280 x 860 browser screenshot against
// the same patches on the hero photograph:
//
//     lit    0.1845 0.2195 0.1845   want 0.1248 0.2159 0.1470
//     shade  0.0369 0.0561 0.0296   want 0.0331 0.0561 0.0409
//     contrast 3.91                 want 3.85
//
// Green lands within 2% and the shaded green exactly; the contrast within
// 2%. Red runs about 1.5x and blue 1.25x the photograph's, where Blender
// ran 1.37 and 1.02 - three.js's AgX is a little less saturated than
// Blender's, and the neutral environment adds desaturated light on top.
// Reported rather than chased: the three reference photographs disagree
// with each other about R/G by more than the gap between any two of these.
const STUDIO_EXPOSURE = 1.75
const STUDIO_KEY = 9.6
const STUDIO_FILL = 0.5
const STUDIO_RIM = 1.0
const STUDIO_AMBIENT = 0.26
import { useKit } from './useKit'
import { Walk, type Heading } from './Walk'
import type { Hinges } from '../logic/openings'
import { useConfigStore, type ViewPreset } from '../store/useConfigStore'

/**
 * Where the camera looks FROM, as a direction. Not a position any more: how
 * far away it has to stand depends on what is on the coop - the deployed
 * drawbar makes the object 1.42 m longer on one side - and on how much of the
 * canvas the interface is covering, which on a phone is most of it.
 */
const DIR: Record<ViewPreset, [number, number, number]> = {
  // Low enough to keep sky behind the coop. Looking down at 25 degrees fills
  // the frame with pasture and the product sits in a field of green.
  iso: [0.74, 0.34, 0.78],
  front: [0, 0.13, 1],
  side: [1, 0.13, 0],
  top: [0.02, 1, 0.08],
  // High and close, looking down into an open box - the angle the product's
  // own CAD cutaway is drawn from.
  inside: [0.62, 0.72, 0.66],
}

/** Air around the coop, as a fraction of its own size. */
const MARGIN: Record<ViewPreset, number> = {
  iso: 1.07,
  front: 1.06,
  side: 1.06,
  top: 1.15,
  // Deliberately tight: the interior view exists to look INTO the box.
  inside: 0.86,
}

/**
 * How much of the canvas the interface is sitting on, in CSS pixels.
 *
 * This is the fix for the worst finding of the Phase 01 audit: the camera
 * framed the coop identically at every viewport, so on a 390px phone the
 * product was cropped on all four sides and simply could not be read. The
 * numbers match the panel in App.tsx - 19.5rem wide from md up, a 45dvh
 * bottom sheet below it.
 */
function useInsets() {
  const sheetOpen = useConfigStore((s) => s.sheetOpen)
  const [insets, setInsets] = useState({ top: 0, right: 0, bottom: 0 })
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const read = () =>
      setInsets(
        mq.matches
          ? // 16 header + 22rem rail, as laid out in App.tsx.
            { top: 64, right: 352, bottom: 0 }
          : {
              top: 56,
              right: 0,
              // Collapsed, the sheet is the price rail and its handle; open,
              // it takes 72dvh. The camera re-frames either way.
              bottom: sheetOpen
                ? Math.round(window.innerHeight * 0.72)
                : 124,
            },
      )
    read()
    mq.addEventListener('change', read)
    window.addEventListener('resize', read)
    return () => {
      mq.removeEventListener('change', read)
      window.removeEventListener('resize', read)
    }
  }, [sheetOpen])
  return insets
}

/** Cuts instead of gliding, for anybody who asked the system for that. */
function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/** A part the customer has just added or removed, and which way to look. */
export interface Focus {
  parts: readonly string[]
  /** Changes on every change, so the same part twice still moves the camera. */
  nonce: number
}

interface RigProps {
  view: ViewPreset
  /** Changes whenever the configuration changes what is on the coop. */
  signature: string
  focus: Focus | null
  presenting: boolean
  /** Bumped by "reset view": re-frame where we stand. */
  reframe: number
  /** True while the first-person view owns the camera. */
  walk: boolean
  controls: React.RefObject<OrbitControlsImpl | null>
}

/**
 * Frame whatever is actually on the coop, in whatever space is actually free.
 *
 * Measures the rendered group rather than trusting a table of numbers: the
 * parts on screen depend on the configuration, and a fixed eye position cannot
 * know that the drawbar is folded out or that a phone has covered the bottom
 * half of the canvas.
 */
function CameraRig({ view, signature, focus, presenting, reframe, walk, controls }: RigProps) {
  const { camera, scene, size } = useThree()
  const panel = useInsets()
  // In presentation mode the interface has stepped back, so the coop gets the
  // whole canvas rather than the strip beside a panel that is no longer there.
  const insets = presenting ? { top: 0, right: 0, bottom: 0 } : panel
  // The kit arrives asynchronously, so the first few attempts find an empty
  // group. Keep asking until there is something to measure.
  const pending = useRef(true)
  const focused = useRef<readonly string[] | null>(null)
  // The glide. `from` is where the camera was, `to` where the fit says it
  // should be, `t` how far along. Nothing is tweened on the first fit: the
  // coop should be framed the moment it appears, not fly in.
  const move = useRef<{
    from: { eye: Vector3; target: Vector3 }
    to: { eye: Vector3; target: Vector3 }
    t: number
    dur: number
  } | null>(null)
  const settled = useRef(false)

  // The markers need the same free area the camera is framing into.
  useEffect(() => {
    anchorStore.insets = insets
    anchorStore.dirty = true
  }, [insets])

  useEffect(() => {
    pending.current = true
  }, [
    view,
    signature,
    walk,
    presenting,
    reframe,
    size.width,
    size.height,
    insets.top,
    insets.right,
    insets.bottom,
  ])

  useEffect(() => {
    if (!focus) return
    focused.current = focus.parts
    pending.current = true
  }, [focus])

  // A drag is the customer taking over. Whatever the camera was doing, stop.
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const stop = () => {
      move.current = null
      pending.current = false
    }
    c.addEventListener('start', stop)
    return () => c.removeEventListener('start', stop)
  }, [controls])

  useFrame((_, dt) => {
    // Inside, the camera belongs to Walk. Framing it to the bounds of a
    // coop you are standing in would throw you out of it.
    if (walk) {
      move.current = null
      return
    }
    // The glide, if one is running.
    const m = move.current
    if (m) {
      m.t = Math.min(1, m.t + dt / m.dur)
      const k = easeInOutCubic(m.t)
      camera.position.lerpVectors(m.from.eye, m.to.eye, k)
      const target = new Vector3().lerpVectors(m.from.target, m.to.target, k)
      camera.lookAt(target)
      const c = controls.current
      if (c) {
        c.target.copy(target)
        c.update()
      }
      if (m.t >= 1) move.current = null
    }

    if (!pending.current) return
    const group = scene.getObjectByName('coop')
    if (!group || group.children.length === 0) return

    const box = new Box3().setFromObject(group)
    if (box.isEmpty()) return
    const centre = box.getCenter(new Vector3())
    if (!(box.getSize(new Vector3()).length() > 0)) return
    pending.current = false

    // Fit to the area the interface is NOT covering.
    //
    // Careful here: the camera's frustum is set by the CANVAS aspect, not by
    // the free area. Fitting against the free area's own aspect looks right
    // on a desktop and fails badly on a phone, where the canvas is tall and
    // narrow and the free strip is wide and short - the first attempt put the
    // camera 2 m from a 4 m object. So take the canvas frustum as given and
    // keep only the FRACTION of it that the interface leaves visible.
    const freeW = Math.max(120, size.width - insets.right)
    const freeH = Math.max(120, size.height - insets.top - insets.bottom)
    const vFov = MathUtils.degToRad('fov' in camera ? camera.fov : 38)
    const tanVCanvas = Math.tan(vFov / 2)
    const tanHCanvas = tanVCanvas * (size.width / size.height)
    const tanVFree = tanVCanvas * (freeH / size.height)
    const tanHFree = tanHCanvas * (freeW / size.width)

    const dir = new Vector3(...DIR[view]).normalize()

    // If an option has just added or removed something, make sure the thing
    // it changed is facing the camera. Three of the five options change
    // something you cannot see from where you happen to be standing - the
    // driven pop hole is on the far wall, the nest slider is inside a closed
    // box - and a configurator that changes nothing you can see has lied.
    const wanted = focused.current
    focused.current = null
    if (wanted && wanted.length && view !== 'inside' && view !== 'top') {
      const parts = wanted
        .map((n) => group.getObjectByName(n))
        .filter((o): o is NonNullable<typeof o> => !!o)
      if (parts.length) {
        const where = new Box3()
        for (const o of parts) where.union(new Box3().setFromObject(o))
        const away = where.getCenter(new Vector3()).sub(centre)
        away.y = 0
        if (away.lengthSq() > 1e-4) {
          away.normalize()
          const facing = new Vector3(dir.x, 0, dir.z).normalize().dot(away)
          // Only turn if it is actually hidden round the back. Swinging the
          // camera for something already on screen is just motion sickness.
          if (facing < 0.15) {
            dir.set(away.x, DIR[view][1], away.z).normalize()
          }
        }
      }
    }

    // Straight down has no natural roll, so lookAt picks one at random and the
    // coop lands on the diagonal. Give the top view an up-vector of its own.
    camera.up.set(0, 1, 0)
    if (view === 'top') camera.up.set(0, 0, -1)

    const target = centre.clone()
    // The camera basis is built from the direction the camera LOOKS, which is
    // the opposite of the direction it sits in. Using `dir` here gives a
    // left-handed basis whose "right" is screen-left, and the frame then
    // slides the coop under the options panel instead of away from it.
    const forward = dir.clone().negate()
    const right = new Vector3().crossVectors(forward, camera.up).normalize()
    const up = new Vector3().crossVectors(right, forward).normalize()

    // Fit the eight corners of the box, not a sphere around it. A sphere that
    // contains a 2.7 x 4.2 x 2.4 m object with the drawbar out is far bigger
    // than the object, and fitting it leaves the coop small and marooned in
    // the middle of the canvas.
    const tanH = tanHFree / MARGIN[view]
    const tanV = tanVFree / MARGIN[view]
    let need = 0
    for (let i = 0; i < 8; i++) {
      const corner = new Vector3(
        i & 1 ? box.max.x : box.min.x,
        i & 2 ? box.max.y : box.min.y,
        i & 4 ? box.max.z : box.min.z,
      ).sub(target)
      const depth = corner.dot(dir)
      need = Math.max(
        need,
        depth + Math.abs(corner.dot(right)) / tanH,
        depth + Math.abs(corner.dot(up)) / tanV,
      )
    }
    const dist = MathUtils.clamp(need, 2.4, 18)
    const eye = target.clone().addScaledVector(dir, dist)

    // Zoom limits that follow the object rather than two fixed numbers. A
    // coop on skids and a coop with the drawbar folded out are framed from
    // very different distances, and a constant 2.4 m floor means one of them
    // can be zoomed into its own wall while the other barely moves.
    const c0 = controls.current
    if (c0) {
      c0.minDistance = Math.max(1.1, dist * 0.34)
      c0.maxDistance = Math.min(40, dist * 2.4)
    }

    // Slide the whole frame so the coop sits in the middle of the free area
    // rather than the middle of the canvas. One world unit is this many
    // pixels at this distance, so the shift is half the hidden strip.
    const worldPerPixel = (2 * dist * tanVCanvas) / size.height
    const shift = right
      .clone()
      .multiplyScalar((insets.right / 2) * worldPerPixel)
      .addScaledVector(up, ((insets.top - insets.bottom) / 2) * worldPerPixel)
    eye.add(shift)
    target.add(shift)

    camera.updateProjectionMatrix()
    const c = controls.current

    // First framing is a cut; every later one glides. Dragging cancels it,
    // and so does asking the system for reduced motion.
    // Presentation mode is already turning the camera; a tween on top of it
    // fights the orbit and reads as a stutter.
    if (!settled.current || presenting || prefersReducedMotion()) {
      settled.current = true
      move.current = null
      camera.position.copy(eye)
      camera.lookAt(target)
      if (c) {
        c.target.copy(target)
        c.update()
      }
      return
    }

    move.current = {
      from: { eye: camera.position.clone(), target: c ? c.target.clone() : target.clone() },
      to: { eye, target },
      t: 0,
      dur: 0.6,
    }
  })

  return null
}

/**
 * Something for the metal to reflect, and a wash behind the product.
 *
 * Still not drei's <Environment preset>: both textures are drawn on a canvas
 * in environment.ts, so they ship inside the bundle and work offline.
 */
/**
 * Draw at a lower pixel ratio while the customer is dragging.
 *
 * A still product shot wants every pixel; a coop being spun does not, and
 * nobody has ever noticed the difference mid-drag. This keeps the heaviest
 * frames - the ones during interaction - cheap on a laptop, without touching
 * the quality of the frame anybody actually looks at.
 */
function AdaptiveQuality({
  controls,
}: {
  controls: React.RefObject<OrbitControlsImpl | null>
}) {
  const setDpr = useThree((s) => s.setDpr)
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const full = Math.min(2, typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1)
    const down = () => setDpr(Math.min(1, full))
    const up = () => setDpr(full)
    c.addEventListener('start', down)
    c.addEventListener('end', up)
    return () => {
      c.removeEventListener('start', down)
      c.removeEventListener('end', up)
    }
  }, [controls, setDpr])
  return null
}

/**
 * How still the camera has to be before the markers are allowed back.
 *
 * Measured in pixels of apparent movement per frame, not in metres or
 * radians: a tenth of a degree is nothing when the coop fills the screen and
 * a lot when it is a thumbnail, and what the customer sees move is pixels.
 * 0.3 px/frame is about 18 px a second - slower than the eye reads as motion,
 * and comfortably below the drift that damping leaves behind.
 */
const STILL_PX = 0.3
/** How long it has to stay that still. The brief suggested 150-250 ms. */
const SETTLE_MS = 180

/**
 * Hands the camera and the canvas to the DOM overlay, drives its per-frame
 * work, and decides whether the camera is moving. See scene/anchors.ts.
 *
 * Everything here happens in ONE priority-0 useFrame, which is the point:
 * drei's OrbitControls applies damping at priority -1 and three renders after
 * priority 0, so this sits exactly between them. The matrices are refreshed
 * first, because `project()` reads `matrixWorldInverse` and the renderer has
 * not written it yet this frame.
 *
 * Motion is read from the camera itself rather than from the controls'
 * `end` event, which fires when the pointer lifts and not when the camera
 * stops - with damping on, as drei has it by default, those are a third of a
 * second apart. Reading the camera also catches the cases no event covers:
 * the wheel, a pinch, a preset glide, "reset view", and the move into the
 * interior.
 */
function Projector({ controls }: { controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera, gl } = useThree()

  useEffect(() => {
    anchorStore.camera = camera as PerspectiveCamera
    anchorStore.canvas = gl.domElement
    return () => {
      anchorStore.camera = null
      anchorStore.canvas = null
    }
  }, [camera, gl])

  // A pointer on the canvas means moving, now, before the camera has had a
  // chance to shift a single pixel. Waiting for the movement itself leaves
  // the markers up through the first frames of a drag, which is exactly when
  // they are most in the way.
  const dragging = useRef(false)
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const down = () => {
      dragging.current = true
    }
    const up = () => {
      dragging.current = false
    }
    c.addEventListener('start', down)
    c.addEventListener('end', up)
    return () => {
      c.removeEventListener('start', down)
      c.removeEventListener('end', up)
    }
  }, [controls])

  const probe = useRef({
    ax: 0, ay: 0, bx: 0, by: 0, has: false, lastMotion: 0,
    seat: new Vector3(), reseat: true,
  })
  const a = useRef(new Vector3())
  const b = useRef(new Vector3())

  useFrame(() => {
    const cam = camera as PerspectiveCamera
    // The renderer writes these after every priority-0 callback. We need them
    // now, or every marker is a frame behind its component.
    cam.updateMatrixWorld()
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert()

    // Two points fixed in the world, projected into the screen. Whatever
    // the camera did, if neither of them moved, nothing the customer can
    // see moved either.
    //
    // They used to be the orbit target and a metre above it, which has no
    // meaning inside: there the camera turns on the spot and the orbit
    // target never moves at all, so a view swinging right round would
    // register as perfectly still and the markers would never get out of
    // the way. The probe now seats itself two metres in front of wherever
    // the camera is looking and re-seats when it leaves the frame, so it is
    // a fixed world point in both modes without knowing which one it is in.
    const p = probe.current
    if (p.reseat) {
      p.reseat = false
      cam.getWorldDirection(a.current)
      a.current.multiplyScalar(2).add(cam.position)
      p.seat.copy(a.current)
    }
    a.current.copy(p.seat)
    b.current.copy(a.current)
    b.current.y += 1
    a.current.project(cam)
    b.current.project(cam)
    const { width, height } = gl.domElement
    const ax = a.current.x * width
    const ay = a.current.y * height
    const bx = b.current.x * width
    const by = b.current.y * height
    const shift = p.has
      ? Math.max(Math.hypot(ax - p.ax, ay - p.ay), Math.hypot(bx - p.bx, by - p.by))
      : 0
    // Gone off the edge, or round behind: pick a new point next frame and
    // treat this one as no reading rather than as a jump.
    if (a.current.z > 1 || Math.abs(a.current.x) > 1.4 || Math.abs(a.current.y) > 1.4) {
      p.reseat = true
    }
    p.ax = ax
    p.ay = ay
    p.bx = bx
    p.by = by

    const now = performance.now()
    if (!p.has) {
      p.has = true
      p.lastMotion = now
    } else if (dragging.current || shift > STILL_PX) {
      p.lastMotion = now
      anchorStore.moving = true
    } else if (anchorStore.moving && now - p.lastMotion > SETTLE_MS) {
      anchorStore.moving = false
      // Everything the overlay knows about what is in front of what was
      // worked out from a camera that has since moved. Ask again.
      anchorStore.dirty = true
    }

    anchorStore.onFrame?.()
  })

  return null
}

function Sky() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const sky = studioTexture(STUDIO)
    const pmrem = new PMREMGenerator(gl)
    const target = pmrem.fromEquirectangular(sky)
    scene.environment = target.texture
    // The materials carry their own envMapIntensity now (scene/materials.ts),
    // so this stays at 1 and each surface decides how much it mirrors.
    // The intensity itself belongs to <Blend>, which ramps it.
    const backdrop = studioBackdrop()
    scene.background = backdrop
    return () => {
      scene.environment = null
      scene.background = null
      target.dispose()
      pmrem.dispose()
      sky.dispose()
      backdrop.dispose()
    }
  }, [gl, scene])

  return null
}

/**
 * Cross-fade the exterior rig into the interior one.
 *
 * Two things make this necessary rather than nice.
 *
 * The fill and the rim do not cast shadows, so inside a closed box they
 * shine straight through 40 mm of sandwich panel. And an environment map
 * cannot know there are walls at all: image-based lighting answers "what
 * sky is above this surface", and nothing in that question involves the
 * panel between the surface and the sky. Outside, that is what makes the
 * galvanising read; inside it floods a closed box with daylight that never
 * got in, and the room loses any sense of being a room.
 *
 * So inside, both come down - less light arriving through solid walls, not
 * more - and the environment is reduced rather than removed, because the
 * only other source of fill would be a lamp the configuration may not have.
 *
 * It is a RAMP because of the glide. Flipping the two rigs while the camera
 * is halfway through the doorway drops the coop into gloom for the rest of
 * the move and then snaps it back. `anchorStore.inside01` is written by
 * Walk every frame, so the change happens over exactly the move the
 * customer can see.
 */
function Blend({
  fill,
  rim,
  hemi,
}: {
  fill: React.RefObject<DirectionalLight | null>
  rim: React.RefObject<DirectionalLight | null>
  hemi: React.RefObject<HemisphereLight | null>
}) {
  const { scene } = useThree()
  useFrame(() => {
    const b = anchorStore.inside01
    if (fill.current) fill.current.intensity = STUDIO_FILL * (1 - b)
    if (rim.current) rim.current.intensity = STUDIO_RIM * (1 - b)
    if (hemi.current) hemi.current.intensity = STUDIO_AMBIENT * (1 - b)
    scene.environmentIntensity = 1 - 0.8 * b
  })
  return null
}

function Ground() {
  return (
    <>
      {/* The studio floor. Neutral grey, matching the cyclorama in
          blender/studio.py - which is a fraction COOLER than neutral on
          purpose, because a warm sweep measurably tinted the product. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color="#b4b5b8" roughness={0.72} metalness={0} />
      </mesh>
      <ContactShadows
        position={[0, 0.004, 0]}
        scale={11}
        blur={1.7}
        opacity={0.62}
        far={3.2}
        resolution={1024}
      />
    </>
  )
}

/**
 * Nothing renders until the kit has loaded, and Suspense needs something
 * to suspend on. useKit does the suspending; this just gives it a home.
 */
function Loaded({ onReady, ...props }: CoopProps & { onReady: () => void }) {
  useKit()
  // Reached only once the GLB has arrived and been parsed - useKit suspends
  // until then. The manifest is 2.7 KB and lands almost immediately; the kit
  // is 275 KB, and telling the customer the product is ready when only the
  // manifest has arrived is what left them looking at an empty field.
  useEffect(() => {
    onReady()
  }, [onReady])
  return <Coop {...props} />
}

type CoopProps = {
  parts: readonly string[]
  lift: number
  highlight: readonly string[]
  cut: readonly string[]
  body: { x: number; y: number } | null
  fade: readonly string[]
  interior: boolean
  explode: number
  hinges: Hinges
  open: readonly string[]
  onToggleOpen: (leaf: string) => void
  onPoint: (part: string | null) => void
}

type Props = CoopProps & {
  view: ViewPreset
  focus: Focus | null
  presenting: boolean
  reframe: number
  /** The first-person interior: a third way of looking. See scene/Walk.tsx. */
  walk: boolean
  /** Asked to leave: the camera glides out first where it can. */
  leaving: boolean
  /** Whether the way in and the way out are a move or a cut. */
  intro: 'glide' | 'snap'
  exit: 'glide' | 'snap'
  /** A heading the customer asked for while inside. */
  heading: Heading | null
  /** Bumped by "reset view" while inside. */
  walkReset: number
  onArrived: () => void
  onLeft: () => void
  onReady: () => void
}

export function Scene({
  view,
  focus,
  presenting,
  reframe,
  walk,
  leaving,
  intro,
  exit,
  heading,
  walkReset,
  onArrived,
  onLeft,
  onReady,
  ...coop
}: Props) {
  const controls = useRef<OrbitControlsImpl | null>(null)
  const fill = useRef<DirectionalLight | null>(null)
  const rim = useRef<DirectionalLight | null>(null)
  const hemi = useRef<HemisphereLight | null>(null)
  // What is on the coop, and how high it stands. Both change the bounds the
  // camera has to frame.
  const signature = useMemo(
    () => `${coop.parts.join()}|${coop.lift}`,
    [coop.parts, coop.lift],
  )

  return (
    <Canvas
      // Variance shadow maps, so the key's shadow can actually be BLURRED.
      // A 4 x 3 m softbox throws a soft-edged shadow and a directional light
      // throws a hard one; PCF-soft has a fixed kernel and ignores `radius`,
      // so the first cut of this scene put a hard black quadrilateral on a
      // studio floor. VSM takes a blur radius, which is the only way to get
      // a penumbra out of a light that has no area.
      shadows={{ type: VSMShadowMap }}
      dpr={[1, 2]}
      camera={{ position: [5.6, 3.4, 5.9], fov: 38, near: 0.1, far: 200 }}
      gl={{ antialias: true }}
      // AgX, to match the offline renders - and chosen there by measurement,
      // not preference: at the same lights it lands the green exactly on the
      // manufacturer's studio photograph where ACES/Filmic run hot and
      // compress the galvanising on the way up, so the spangle stops reading
      // at the exposures product photography actually uses. three.js has had
      // its own AgX since r160 and it is close enough to Blender's to
      // calibrate against the same patches. See DECISIONS D-074, D-078.
      onCreated={({ gl }) => {
        gl.toneMapping = AgXToneMapping
        gl.toneMappingExposure = STUDIO_EXPOSURE
        // The cutaway takes the near walls away with clipping planes
        // rather than making them see-through - scene/cut.ts. Switched on
        // HERE, once, at creation: turning it on later rebuilds every
        // shader in the scene, and the one frame that costs would land in
        // the middle of the transition that needed it.
        gl.localClippingEnabled = true
      }}
      data-testid="scene"
    >
      {/* The floor runs to 110 m, so everything past 52 m is pure fog
          colour - which means the fog IS the horizon, and it has to be the
          same value as the backdrop behind it or the join draws a hard line
          across the sweep. It did: darkening the backdrop without moving
          this left a black stripe along the top of the canvas.
          #44454a is the backdrop's own value at the row the floor's far
          edge lands on. */}
      <fog attach="fog" args={['#44454a', 18, 46]} />

      {/* KEY. The same direction as the 4 x 3 m softbox in studio.py,
          converted from Blender's Z-up to three's Y-up: (-4.2, -4.6, 6.6)
          becomes (-4.2, 6.6, 4.6). A directional light is not an area
          light, so the shadow it throws is harder than Cycles' - which is
          what ContactShadows below is for. */}
      <directionalLight
        position={[-4.2, 6.6, 4.6]}
        intensity={STUDIO_KEY}
        color="#ffffff"
        castShadow
        // 1024 on a phone: the shadow is a quarter of the pixels and nobody
        // is inspecting its edge on a 390 px screen.
        shadow-mapSize={
          typeof window !== 'undefined' && window.innerWidth < 768
            ? [1024, 1024]
            : [2048, 2048]
        }
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        // VSM blurs in SHADOW-MAP TEXELS, not world units: on a 2048 map
        // across a 12 m camera, a radius of 7 is four centimetres of
        // penumbra and the shadow still had a drawn edge. The softbox it
        // stands in for is 4 x 3 m at 8 m, which throws a penumbra of
        // roughly a third of a metre - about 55 texels.
        shadow-radius={26}
        shadow-blurSamples={28}
      />
      {/* Lit ceiling over an unlit floor - the studio equivalent of sky
          over pasture. The environment map does most of the ambient work;
          this keeps the underside of the chassis from going to black. */}
      <hemisphereLight ref={hemi} args={['#eef0f2', '#8d8e90', STUDIO_AMBIENT]} />
      {/* FILL, from studio.py's (7.4, -4.2, 3.0). A SIXTH of the key, not a
          quarter: a quarter erased the shadow the key had just made, and the
          measured contrast fell to 2.57 against the photograph's 3.85. */}
      <directionalLight
        ref={fill}
        position={[7.4, 3.0, 4.2]}
        intensity={STUDIO_FILL}
        color="#f2f4f7"
      />
      {/* RIM, from studio.py's (2.0, 6.0, 4.6) - behind and high, to lift
          the far corner post off the sweep. */}
      <directionalLight ref={rim} position={[2.0, 4.6, -6.0]} intensity={STUDIO_RIM} color="#ffffff" />

      <Sky />
      <Blend fill={fill} rim={rim} hemi={hemi} />
      <Projector controls={controls} />
      <Ground />

      <Suspense fallback={null}>
        <Loaded {...coop} onReady={onReady} />
      </Suspense>

      <CameraRig
        view={view}
        signature={signature}
        focus={focus}
        presenting={presenting}
        reframe={reframe}
        walk={walk}
        controls={controls}
      />
      <Walk
        on={walk}
        leaving={leaving}
        intro={intro}
        exit={exit}
        lift={coop.lift}
        lamp={coop.parts.includes('light')}
        heading={heading}
        reset={walkReset}
        controls={controls}
        onArrived={onArrived}
        onLeft={onLeft}
      />
      <AdaptiveQuality controls={controls} />
      <OrbitControls
        ref={controls}
        enabled={!walk}
        enablePan={false}
        // Presentation mode: the coop turns slowly and the interface gets out
        // of the way. A way of LOOKING, like the interior view - it changes
        // nothing that was ordered and never reaches the share link.
        autoRotate={presenting && !walk}
        autoRotateSpeed={0.45}
        // Starting values only; CameraRig narrows them to the object once it
        // knows how big it is.
        minDistance={2.4}
        maxDistance={18}
        // Stop short of the horizon: below it you see the underside of the
        // ground plane, which looks like the model has fallen through.
        maxPolarAngle={Math.PI / 2 - 0.04}
        minPolarAngle={0.12}
      />
    </Canvas>
  )
}
