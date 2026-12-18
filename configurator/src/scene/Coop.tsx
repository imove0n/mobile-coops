/**
 * The coop itself: whichever parts the configuration resolves to.
 *
 * Every part is modelled in world position in Blender, so there is nothing
 * to place - the group's only transform is the lift. The wheels and the
 * deployed drawbar are modelled LOW by that same lift, so raising the whole
 * group puts the tyres on the ground and the runners clear of it, in one
 * move and with no per-part special case.
 *
 * The exception is anything that OPENS. A leaf is modelled shut like the
 * rest, and how it moves comes out of the manifest - so the only transforms
 * this app applies to a part it did not place are a rotation about a line
 * Blender measured, and a slide along a vector Blender measured. See
 * logic/openings.ts.
 */
import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import {
  Box3,
  BoxGeometry,
  EdgesGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type Object3D,
} from 'three'
import { NO_HINGES, slides, type Hinges, type Slide, type Swing } from '../logic/openings'
import { CUTAWAY_CUT } from '../logic/resolve'
import { anchorStore, type Anchor } from './anchors'
import { COMPONENTS, type Face } from './components'
import { CEILING_MATERIAL, FLOOR_MATERIAL, WallCutter, innerFaces } from './cut'
import { baseStateOf } from './materials'
import { useKit } from './useKit'

interface Props {
  parts: readonly string[]
  lift: number
  /** Parts to pick out while the customer hovers the option that adds them. */
  highlight?: readonly string[]
  /** The box: the parts the cutaway may take away. See scene/cut.ts. */
  cut?: readonly string[]
  /** The coop's body, from the manifest. Without it nothing is cut. */
  body?: { x: number; y: number } | null
  /** Parts the interior view takes off - the roof, and the panel on it. */
  fade?: readonly string[]
  /** True while the interior view is on, which is what drives the fade. */
  interior?: boolean
  /** Illustrative only: 0 assembled, 1 pulled apart. */
  explode?: number
  /** Every hinge the kit knows about. */
  hinges?: Hinges
  /** Leaves that should be swung open. */
  open?: readonly string[]
  onToggleOpen?: (leaf: string) => void
  onPoint?: (part: string | null) => void
}

/**
 * A point on the named face of a box, a few centimetres proud of it.
 *
 * The 0.03 stand-off keeps the marker off the surface it names, so the
 * occlusion test does not count the part's own skin against it.
 */
function faceOf(box: Box3, face: Face = 'centre'): Vector3 {
  const at = box.getCenter(new Vector3())
  if (face === 'x-') at.x = box.min.x - 0.03
  else if (face === 'x+') at.x = box.max.x + 0.03
  else if (face === 'y+') at.y = box.max.y + 0.03
  else if (face === 'z-') at.z = box.min.z - 0.03
  else if (face === 'z+') at.z = box.max.z + 0.03
  return at
}

/** How briskly a leaf swings: the fraction of what is left, per second. */
const SWING = 7

/** How far the exploded view pulls a part from the body, in metres. */
const EXPLODE = 0.55

interface Picked {
  /** The leaf this part opens, or null if it only gets in the way. */
  leaf: string | null
  onToggle: (leaf: string) => void
  onPoint: (part: string | null) => void
}

/**
 * Click and hover for one part.
 *
 * Solid parts that open nothing are wrapped too, and that is the point.
 * R3F raycasts only against objects that carry a handler, so a wall with
 * none is not merely unclickable - it is INVISIBLE to the pointer, and the
 * nest lid a metre behind it answers a hover aimed at the wall. Wrapping
 * every solid part puts them all in the same depth-sorted list, and the
 * stopPropagation below means the nearest one wins.
 *
 * The box is the deliberate exception. In the cutaway the near walls have
 * been taken out of the picture, and a Raycaster does not honour a
 * clipping plane - a wall nobody can see would still catch every click
 * aimed at the nest behind it. The far walls give up their clicks too, and
 * that costs nothing: there is never anything to point at behind them.
 */
function Pickable({ leaf, onToggle, onPoint, children }: Picked & { children: ReactNode }) {
  return (
    <group
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        if (leaf) onToggle(leaf)
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        document.body.style.cursor = leaf ? 'pointer' : ''
        onPoint(leaf)
      }}
      onPointerOut={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        document.body.style.cursor = ''
        onPoint(null)
      }}
    >
      {children}
    </group>
  )
}

/**
 * The highlight: an outline, not a tint.
 *
 * It used to be an amber emissive at 0.22 on the part's own materials, and the
 * Phase 01 audit caught what that does to galvanised steel - the predator
 * skirt and the solar panel washed out to a pale beige that reads as the wrong
 * material rather than as a highlight. Two of the five options are
 * galvanised-or-dark parts, so the cue was weakest exactly where it was needed.
 *
 * A box around the part's bounds works on any colour, touches no material, and
 * needs nothing to restore. depthTest is off on purpose: a highlight that
 * hides behind the chassis is not pointing at anything.
 */
function Outline({ node }: { node: Object3D }) {
  const { geometry, centre } = useMemo(() => {
    const box = new Box3().setFromObject(node)
    const size = box.getSize(new Vector3())
    const pad = 0.05
    const g = new EdgesGeometry(
      new BoxGeometry(size.x + pad, size.y + pad, size.z + pad),
    )
    return { geometry: g, centre: box.getCenter(new Vector3()) }
  }, [node])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <lineSegments geometry={geometry} position={centre} renderOrder={3}>
      <lineBasicMaterial color="#ffffff" transparent opacity={0.92} depthTest={false} />
    </lineSegments>
  )
}

/**
 * One leaf, on its hinge.
 *
 * The node's geometry is in world coordinates and its own transform is
 * identity, so there is no origin to turn it about: putting it at -pivot
 * inside a group at +pivot makes the group's rotation happen about the
 * hinge line rather than about the world origin. Same trap as bar_between
 * in parts.py, from the other end.
 *
 * The angle is driven in useFrame, not through React state. A swing is
 * sixty frames of one number changing, and re-rendering the whole scene
 * sixty times to carry it would be sixty renders wasted.
 */
function Hinged({
  node,
  opening,
  open,
  ...picked
}: { node: Object3D; opening: Swing; open: boolean } & Picked) {
  const ref = useRef<Group>(null)
  const angle = useRef(0)
  const axis = useMemo(() => new Vector3(...opening.axis).normalize(), [opening])
  const back = useMemo(() => new Vector3(...opening.pivot).multiplyScalar(-1), [opening])

  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const target = open ? opening.angle : 0
    const gap = target - angle.current
    if (Math.abs(gap) < 1e-4) {
      if (angle.current !== target) {
        angle.current = target
        g.quaternion.setFromAxisAngle(axis, target)
      }
      return
    }
    // Capped at 1, so a dropped frame cannot carry the leaf past its target
    // and leave it swinging back the other way.
    angle.current += gap * Math.min(1, dt * SWING)
    g.quaternion.setFromAxisAngle(axis, angle.current)
  })

  return (
    <group ref={ref} position={opening.pivot}>
      <Pickable {...picked}>
        <primitive object={node} position={back} />
      </Pickable>
    </group>
  )
}

/**
 * One leaf that is LIFTED rather than swung.
 *
 * Simpler than Hinged, and deliberately so: a translation does not care
 * where the object's origin is, so none of the -pivot/+pivot business
 * above is needed. The geometry stays exactly where Blender put it and the
 * group carries it up.
 */
function Sliding({
  node,
  opening,
  open,
  ...picked
}: { node: Object3D; opening: Slide; open: boolean } & Picked) {
  const ref = useRef<Group>(null)
  const at = useRef(0)
  const travel = useMemo(() => new Vector3(...opening.travel), [opening])

  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const target = open ? 1 : 0
    const gap = target - at.current
    if (Math.abs(gap) < 1e-4) {
      if (at.current !== target) {
        at.current = target
        g.position.copy(travel).multiplyScalar(target)
      }
      return
    }
    at.current += gap * Math.min(1, dt * SWING)
    g.position.copy(travel).multiplyScalar(at.current)
  })

  return (
    <group ref={ref}>
      <Pickable {...picked}>
        <primitive object={node} />
      </Pickable>
    </group>
  )
}

export function Coop({
  parts,
  lift,
  highlight = [],
  cut = [],
  body = null,
  fade = [],
  interior = false,
  explode = 0,
  hinges = NO_HINGES,
  open = [],
  onToggleOpen,
  onPoint,
}: Props) {
  const kit = useKit()

  const visible = useMemo(
    () => parts.map((name) => kit.nodes.get(name)).filter((n) => n !== undefined),
    [parts, kit],
  )

  // Where the hotspots and the fitting labels go. Measured in kit space and
  // published for SceneOverlay to project; the lift is added there, the same
  // way the group applies it here. Recomputed only when the configuration
  // changes what is on the coop - not per frame.
  useEffect(() => {
    const on = new Set(parts)
    const gone = new Set(fade)
    const out: Anchor[] = []
    for (const c of COMPONENTS) {
      // A part the interior view has taken off has no marker: the roof is
      // not there to point at, and neither is the panel bolted to it.
      if (!on.has(c.part) || gone.has(c.part)) continue
      const node = kit.nodes.get(c.part)
      if (!node) continue

      // Measured from the GEOMETRY, not from matrixWorld.
      //
      // Two reasons, and both bit. A leaf lives inside a group at its hinge
      // with its own position at -pivot, so its world matrix is only right
      // once R3F has walked the tree - and this effect runs before that, so
      // setFromObject returned a box in the wrong place and every marker was
      // promptly hidden as "behind something". And once the leaf swings, that
      // box moves with it, while the hotspot should stay on the opening.
      //
      // Every part is modelled in world coordinates and exported with no node
      // transform, so the vertices ARE kit space. That is what we want.
      const box = new Box3()
      node.traverse((o) => {
        if (!(o instanceof Mesh)) return
        o.geometry.computeBoundingBox()
        if (o.geometry.boundingBox) box.union(o.geometry.boundingBox)
      })
      if (box.isEmpty()) continue
      out.push({
        id: c.part,
        label: c.name,
        // Open/close is offered only where the MANIFEST has a hinge, and only
        // when that leaf is on the coop in this configuration. A component
        // whose leaf an option has swapped away must not advertise a motion
        // it no longer has.
        opens: c.opens && on.has(c.opens) && hinges.byLeaf.has(c.opens) ? c.opens : undefined,
        at: faceOf(box, c.face),
      })
    }
    anchorStore.publish(out)
  }, [parts, kit, hinges, fade])

  useEffect(() => {
    anchorStore.lift = lift
  }, [lift])

  // A leaf swinging changes what is behind what, and the camera may not have
  // moved at all - so the overlay would keep whatever answer it had. Opening
  // the door hid the egg hatch's marker, and shutting it again did not bring
  // the marker back.
  useEffect(() => {
    anchorStore.dirty = true
  }, [open])

  const root = useRef<Group>(null)
  useEffect(() => {
    anchorStore.root = root.current
    return () => {
      anchorStore.root = null
    }
  })

  // The pointer leaving the canvas fires no onPointerOut, so without this
  // the cursor would stay a hand over the whole page once it had been one.
  useEffect(() => () => {
    document.body.style.cursor = ''
  }, [])

  // The interior view, as a transition rather than a cut.
  //
  // Only the roof fades now. The walls used to fade with it, to 0.13, and
  // that is what made the cutaway read as an X-ray: eight see-through
  // surfaces on one line of sight, the green washed out, the running gear
  // showing through the floor. They are taken away instead - see cut.ts and
  // qa/cutaway/before/ - which leaves this doing one job.
  //
  // Leaving the view RESTORES each material to what it was, which is not the
  // same as making it opaque - see qa/materials/MATERIAL_ENHANCEMENT.md M-01.
  // materials.ts records the original state when the kit is cloned.
  const isCut = useMemo(() => new Set(cut), [cut])
  const cutter = useMemo(() => new WallCutter(), [])
  // No manifest yet means no body dimensions, and a cut guessed from a
  // bounding box would be 4 mm out: the corner trims stand proud of the
  // panel. Until it arrives, nothing is cut.
  const faces = useMemo(() => (body ? innerFaces(body) : null), [body])
  const faded = useMemo(() => new Set(fade), [fade])
  const inside = useRef(0)

  const applyInterior = useCallback(
    (k: number) => {
      for (const [name, node] of kit.nodes) {
        const isFade = faded.has(name)
        node.traverse((o) => {
          if (!(o instanceof Mesh)) return
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          let anyTransparent = false
          for (const m of mats) {
            if (!(m instanceof MeshStandardMaterial)) continue
            const base = baseStateOf(m)
            if (isFade) {
              // The roof lifts away rather than blinking out.
              m.transparent = k > 0.01 || base.transparent
              m.opacity = base.opacity * (1 - k)
              m.depthWrite = k > 0.01 ? false : base.depthWrite
              m.side = base.side
            } else {
              m.transparent = base.transparent
              m.opacity = base.opacity
              m.depthWrite = base.depthWrite
              m.side = base.side
            }
            m.needsUpdate = true
            anyTransparent = anyTransparent || m.transparent
          }
          o.renderOrder = 0
          // Glass casting a solid shadow is worse than glass casting none.
          o.castShadow = !anyTransparent
          // Fully faded: stop drawing it at all.
          o.visible = !(isFade && k > 0.985)
        })
      }
    },
    [kit, faded],
  )

  // Apply the current state whenever the sets change - a configuration can
  // change while the interior view is open.
  useEffect(() => {
    applyInterior(inside.current)
  }, [applyInterior])

  /**
   * The cutaway's two clipping planes, and who carries them.
   *
   * Attached to the BOX parts and to nothing else, once, when the kit
   * loads - not when the view opens. three.js keys a shader on the number
   * of clipping planes its material has, so attaching them on entry would
   * rebuild fourteen parts' materials in the first frame of the
   * transition, which is the half second the interior lights cost before
   * they were mounted at zero instead. Parked planes cost a compare.
   *
   * The floor is the exception, and it is the whole reason this is done
   * per material rather than per part: `floor` is a piece of `shell`, so a
   * part-wide cut would take the near half of the floor with the near wall
   * and leave the customer looking at the chassis through the gap. It is
   * the only thing in the box built from the Siebdruck material, which is
   * what cut.test.ts pins.
   */
  const lid = useRef<{ min: number; max: number } | null>(null)
  useEffect(() => {
    const box = new Set(CUTAWAY_CUT)
    const ceiling = new Box3()
    for (const [name, node] of kit.nodes) {
      node.traverse((o) => {
        if (!(o instanceof Mesh)) return
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        for (const m of mats) {
          if (!(m instanceof MeshStandardMaterial)) continue
          if (!box.has(name) || m.name === FLOOR_MATERIAL) {
            m.clippingPlanes = null
            m.clipShadows = false
            m.needsUpdate = true
            continue
          }
          if (m.name === CEILING_MATERIAL) {
            m.clippingPlanes = [cutter.ceiling]
            o.geometry.computeBoundingBox()
            if (o.geometry.boundingBox) ceiling.union(o.geometry.boundingBox)
          } else {
            m.clippingPlanes = cutter.planes
          }
          // Without this the wall is gone from the picture and its shadow
          // is not: a removed wall goes on throwing a dark band across the
          // floor it used to stand on.
          m.clipShadows = true
          m.needsUpdate = true
        }
      })
    }
    // Measured off the ceiling's own geometry rather than written down.
    // The roofline is not in the manifest, and the one number this needs
    // is the one parts.py would change if the roof pitch ever did.
    lid.current = ceiling.isEmpty() ? null : { min: ceiling.min.y, max: ceiling.max.y }
  }, [kit, cutter])

  useFrame((state, dt) => {
    const target = interior ? 1 : 0
    if (Math.abs(inside.current - target) < 0.002) {
      if (inside.current !== target) {
        inside.current = target
        applyInterior(target)
      }
    } else {
      inside.current += (target - inside.current) * Math.min(1, dt * 5)
      applyInterior(inside.current)
    }

    // The walls, every frame, whether or not the view is changing: the
    // customer turning the coop changes which wall is in the way without
    // touching `inside` at all.
    if (!faces) return
    const cam = state.camera.position
    // The planes are world space and the kit hangs off a group lifted by
    // the running gear, so the lid's height has to carry that lift. The
    // wall planes are vertical and do not care.
    const up = lid.current
    cutter.step(dt, inside.current, cam.x, cam.z, faces, up && {
      min: up.min + lift,
      max: up.max + lift,
    })
    const now = cutter.cutting.join(' ')
    if (now !== anchorStore.cut) anchorStore.cut = now
  })

  if (import.meta.env.DEV) {
    const missing = kit.missing(parts)
    if (missing.length) {
      // A part the configuration asks for and the kit does not have means
      // parts.py and the app have drifted. Silent in production, loud here.
      console.warn('[coop] kit is missing parts:', missing.join(', '))
    }
  }

  const lit = useMemo(
    () =>
      highlight
        .map((name) => kit.nodes.get(name))
        .filter((n): n is Object3D => n !== undefined),
    [highlight, kit],
  )

  const shown = useMemo(() => new Set(parts), [parts])
  const swung = useMemo(() => new Set(open), [open])

  const handlers = {
    onToggle: (leaf: string) => onToggleOpen?.(leaf),
    onPoint: (part: string | null) => onPoint?.(part),
  }

  /**
   * The exploded view.
   *
   * Illustrative, and presentation only: the offset is applied to a WRAPPER
   * group, never to the part, so every component keeps the position Blender
   * modelled it at. Coming back sets the wrapper to zero, which restores the
   * scene exactly rather than approximately.
   *
   * The direction is the part's own centre away from the body's, so the
   * fittings open outwards and the roof lifts. Measured from geometry, like
   * the hotspot anchors, and cached because it only changes with the
   * configuration.
   */
  const directions = useMemo(() => {
    const body = new Box3()
    const boxes = new Map<string, Box3>()
    for (const name of parts) {
      const node = kit.nodes.get(name)
      if (!node) continue
      const box = new Box3()
      node.traverse((o) => {
        if (!(o instanceof Mesh)) return
        o.geometry.computeBoundingBox()
        if (o.geometry.boundingBox) box.union(o.geometry.boundingBox)
      })
      if (box.isEmpty()) continue
      boxes.set(name, box)
      body.union(box)
    }
    const centre = body.getCenter(new Vector3())
    const out = new Map<string, Vector3>()
    for (const [name, box] of boxes) {
      const d = box.getCenter(new Vector3()).sub(centre)
      // A part sitting on the axis would otherwise go nowhere; lift it.
      if (d.lengthSq() < 1e-4) d.set(0, 1, 0)
      out.set(name, d.normalize())
    }
    return out
  }, [parts, kit])

  const wrappers = useRef(new Map<string, Group>())
  const spread = useRef(0)
  useFrame((_, dt) => {
    const target = explode
    const gap = target - spread.current
    if (Math.abs(gap) > 0.002) {
      spread.current += gap * Math.min(1, dt * 4)
    } else if (spread.current !== target) {
      spread.current = target
    } else {
      return
    }
    for (const [name, group] of wrappers.current) {
      const dir = directions.get(name)
      if (!dir) continue
      group.position.copy(dir).multiplyScalar(spread.current * EXPLODE)
    }
  })

  const hold = (name: string) => (el: Group | null) => {
    if (el) wrappers.current.set(name, el)
    else wrappers.current.delete(name)
  }

  return (
    // Named, because the camera rig measures this group's bounds to frame
    // the coop: what is on the screen depends on the configuration, and the
    // deployed drawbar makes the object 1.42 m longer on one side.
    <group ref={root} name="coop" position={[0, lift, 0]}>
      {visible.map((node) => {
        const opening = hinges.byLeaf.get(node.name)
        if (opening) {
          const props = {
            node,
            open: swung.has(node.name),
            leaf: node.name,
            ...handlers,
          }
          return (
            <group key={node.name} ref={hold(node.name)}>
              {slides(opening) ? (
                <Sliding opening={opening} {...props} />
              ) : (
                <Hinged opening={opening} {...props} />
              )}
            </group>
          )
        }

        // A surround whose leaf is on the coop opens it too. People aim at
        // the door, and on a shut one the leaf and its frame are the same
        // thing to look at: missing by 2 cm should not do nothing.
        const host = hinges.byHost.get(node.name)
        const leaf = host && shown.has(host.part) ? host.part : null

        // A wall that has been cut away must let a click through too.
        if (!leaf && isCut.has(node.name)) {
          return (
            <group key={node.name} ref={hold(node.name)}>
              <primitive object={node} />
            </group>
          )
        }

        return (
          <group key={node.name} ref={hold(node.name)}>
            <Pickable leaf={leaf} {...handlers}>
              <primitive object={node} />
            </Pickable>
          </group>
        )
      })}

      {lit.map((node) => (
        <Outline key={`outline:${node.name}`} node={node} />
      ))}
    </group>
  )
}
