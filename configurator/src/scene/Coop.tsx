/**
 * The coop itself: whichever parts the configuration resolves to.
 *
 * Every part is modelled in world position in Blender, so there is nothing
 * to place - the group's only transform is the lift. The wheels and the
 * deployed drawbar are modelled LOW by that same lift, so raising the whole
 * group puts the tyres on the ground and the runners clear of it, in one
 * move and with no per-part special case.
 */
import { useEffect, useMemo } from 'react'
import { Color, DoubleSide, FrontSide, Mesh, MeshStandardMaterial } from 'three'
import { useKit } from './useKit'

interface Props {
  parts: readonly string[]
  lift: number
  /** Parts to pick out while the customer hovers the option that adds them. */
  highlight?: readonly string[]
  /** Parts to show see-through, so the fittings behind them read. */
  ghost?: readonly string[]
}

const HIGHLIGHT = new Color('#e8a33d')
const OFF = new Color('#000000')

/** Faint enough to see the fittings through, solid enough to read as a wall. */
const GHOST = 0.13

export function Coop({ parts, lift, highlight = [], ghost = [] }: Props) {
  const kit = useKit()

  const visible = useMemo(
    () => parts.map((name) => kit.nodes.get(name)).filter((n) => n !== undefined),
    [parts, kit],
  )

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
  useEffect(() => {
    const ghosted = new Set(ghost)
    for (const [name, node] of kit.nodes) {
      const on = ghosted.has(name)
      node.traverse((o) => {
        if (!(o instanceof Mesh)) return
        o.renderOrder = on ? 2 : 0
        o.castShadow = !on
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        for (const m of mats) {
          if (!(m instanceof MeshStandardMaterial)) continue
          if (!m.transparent && !on) continue
          m.transparent = on
          m.opacity = on ? GHOST : 1
          m.depthWrite = !on
          m.side = on ? DoubleSide : FrontSide
          m.needsUpdate = true
        }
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

  return (
    <group position={[0, lift, 0]}>
      {visible.map((node) => (
        <primitive key={node.name} object={node} />
      ))}
    </group>
  )
}
