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
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import {
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type Object3D,
} from 'three'
import { NO_HINGES, slides, type Hinges, type Slide, type Swing } from '../logic/openings'
import { baseStateOf } from './materials'
import { useKit } from './useKit'

interface Props {
  parts: readonly string[]
  lift: number
  /** Parts to pick out while the customer hovers the option that adds them. */
  highlight?: readonly string[]
  /** Parts to show see-through, so the fittings behind them read. */
  ghost?: readonly string[]
  /** Every hinge the kit knows about. */
  hinges?: Hinges
  /** Leaves that should be swung open. */
  open?: readonly string[]
  onToggleOpen?: (leaf: string) => void
  onPoint?: (part: string | null) => void
}

const HIGHLIGHT = new Color('#e8a33d')
const OFF = new Color('#000000')

/** Faint enough to see the fittings through, solid enough to read as a wall. */
const GHOST = 0.13

/** How briskly a leaf swings: the fraction of what is left, per second. */
const SWING = 7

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
 * Ghosted parts are the deliberate exception: in the interior view the
 * walls are glass, so they should let a click through as well as a look.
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
  ghost = [],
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

  // The pointer leaving the canvas fires no onPointerOut, so without this
  // the cursor would stay a hand over the whole page once it had been one.
  useEffect(() => () => {
    document.body.style.cursor = ''
  }, [])

  // Emissive rather than a colour swap: it reads on the dark green and the
  // galvanising alike, and it restores exactly, with no copy of the original
  // colour to keep in step.
  useEffect(() => {
    const lit = new Set(highlight)
    for (const [name, node] of kit.nodes) {
      const on = lit.has(name)
      node.traverse((o) => {
        if (!(o instanceof Mesh)) return
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        for (const m of mats) {
          if (m instanceof MeshStandardMaterial) {
            m.emissive.copy(on ? HIGHLIGHT : OFF)
            m.emissiveIntensity = on ? 0.22 : 0
          }
        }
      })
    }
  }, [highlight, kit])

  // Ghosting, for the interior view. Four properties have to move together:
  // opacity alone leaves the walls writing depth, so the fittings behind
  // them are culled and the inside looks empty; and a single-sided wall seen
  // from within is invisible, so the far walls would vanish rather than
  // turn to glass.
  //
  // Leaving the view RESTORES each material to what it was, which is not the
  // same as making it opaque. The old code set transparent = false on the way
  // out, so any material that shipped transparent - the window glazing, now
  // that the kit has real glass - came back solid and stayed solid. See
  // qa/materials/MATERIAL_ENHANCEMENT.md, finding M-01. materials.ts records
  // the original state when the kit is cloned; this puts it back.
  useEffect(() => {
    const ghosted = new Set(ghost)
    for (const [name, node] of kit.nodes) {
      const on = ghosted.has(name)
      node.traverse((o) => {
        if (!(o instanceof Mesh)) return
        o.renderOrder = on ? 2 : 0
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        let anyTransparent = false
        for (const m of mats) {
          if (!(m instanceof MeshStandardMaterial)) continue
          const base = baseStateOf(m)
          m.transparent = on || base.transparent
          m.opacity = on ? GHOST : base.opacity
          m.depthWrite = on ? false : base.depthWrite
          m.side = on ? DoubleSide : base.side
          m.needsUpdate = true
          anyTransparent = anyTransparent || m.transparent
        }
        // Glass casting a solid shadow is worse than glass casting none.
        o.castShadow = !anyTransparent
      })
    }
  }, [ghost, kit])

  if (import.meta.env.DEV) {
    const missing = kit.missing(parts)
    if (missing.length) {
      // A part the configuration asks for and the kit does not have means
      // parts.py and the app have drifted. Silent in production, loud here.
      console.warn('[coop] kit is missing parts:', missing.join(', '))
    }
  }

  const shown = useMemo(() => new Set(parts), [parts])
  const swung = useMemo(() => new Set(open), [open])
  const ghosted = useMemo(() => new Set(ghost), [ghost])

  const handlers = {
    onToggle: (leaf: string) => onToggleOpen?.(leaf),
    onPoint: (part: string | null) => onPoint?.(part),
  }

  return (
    // Named, because the camera rig measures this group's bounds to frame
    // the coop: what is on the screen depends on the configuration, and the
    // deployed drawbar makes the object 1.42 m longer on one side.
    <group name="coop" position={[0, lift, 0]}>
      {visible.map((node) => {
        const opening = hinges.byLeaf.get(node.name)
        if (opening) {
          const props = {
            node,
            open: swung.has(node.name),
            leaf: node.name,
            ...handlers,
          }
          return slides(opening) ? (
            <Sliding key={node.name} opening={opening} {...props} />
          ) : (
            <Hinged key={node.name} opening={opening} {...props} />
          )
        }

        // A surround whose leaf is on the coop opens it too. People aim at
        // the door, and on a shut one the leaf and its frame are the same
        // thing to look at: missing by 2 cm should not do nothing.
        const host = hinges.byHost.get(node.name)
        const leaf = host && shown.has(host.part) ? host.part : null

        // Glass lets a click through as well as a look.
        if (!leaf && ghosted.has(node.name)) {
          return <primitive key={node.name} object={node} />
        }

        return (
          <Pickable key={node.name} leaf={leaf} {...handlers}>
            <primitive object={node} />
          </Pickable>
        )
      })}
    </group>
  )
}
