/**
 * What opens, and where its hinge is.
 *
 * Four things on this coop move: the door, the egg hatch, the pop hole and
 * one half of the nest lid. A customer looking at a shut green box cannot
 * tell that any of them do, which is most of why this exists.
 *
 * Three of them swing. The driven pop hole does NOT - it is a door on
 * guides and goes straight up - so an opening is a hinge OR a slide, and
 * the manifest says which by what it carries.
 *
 * None of the numbers are here. Every hinge is written into the kit manifest
 * by the same Blender run that produced the geometry - the same rule as
 * `lift`. Repeating a pivot in TypeScript would be a second copy of a figure
 * that belongs to parts.py, and the two would part company the first time a
 * dimension moved. So this file is only the plumbing.
 */
import type { Manifest } from '../scene/useKit'

interface Moving {
  /** The part that moves. */
  part: string
  /** The fixed surround it belongs to; clicking that opens it too. */
  host: string
  /** i18n key for the name shown while the pointer is over it. */
  label: string
}

/** A leaf on a hinge: the door, the egg hatch, the flap, the nest lid. */
export interface Swing extends Moving {
  /** Hinge point, metres, in the kit's own space (before the lift). */
  pivot: [number, number, number]
  /** Unit vector along the hinge. Not always an axis: the nest lid falls. */
  axis: [number, number, number]
  /** Radians when fully open. Right-hand rule about `axis`. */
  angle: number
}

/**
 * A leaf that is lifted instead: the driven pop hole runs up in guides.
 *
 * It has no pivot and no angle, because there is no hinge to describe. A
 * `travel` of three numbers is the whole of it.
 */
export interface Slide extends Moving {
  /** Displacement, metres, from shut to fully open. */
  travel: [number, number, number]
}

export type Opening = Swing | Slide

/** Which of the two an opening is. Narrows, so callers need no casts. */
export function slides(o: Opening): o is Slide {
  return 'travel' in o
}

export interface Hinges {
  /** Keyed by the leaf that moves. */
  byLeaf: Map<string, Opening>
  /** The same openings keyed by their fixed surround. */
  byHost: Map<string, Opening>
}

export const NO_HINGES: Hinges = { byLeaf: new Map(), byHost: new Map() }

export function hinges(manifest: Manifest | null): Hinges {
  if (!manifest?.openings?.length) return NO_HINGES
  const byLeaf = new Map<string, Opening>()
  const byHost = new Map<string, Opening>()
  for (const o of manifest.openings) {
    byLeaf.set(o.part, o)
    byHost.set(o.host, o)
  }
  return { byLeaf, byHost }
}

/**
 * The leaves that are actually on the coop right now.
 *
 * Not every opening is: choosing the large door swaps `door_leaf` for
 * `door_large_leaf`, and the Elite pack swaps the pop hole for the driven
 * one. "Open everything" has to mean the ones you can see, or it would
 * leave a leaf swung on a part that is no longer shown.
 */
export function openable(parts: readonly string[], h: Hinges): string[] {
  return parts.filter((p) => h.byLeaf.has(p))
}

/** Clicking a surround opens its leaf; clicking the leaf closes it again. */
export function leafFor(part: string, h: Hinges): string | null {
  if (h.byLeaf.has(part)) return part
  return h.byHost.get(part)?.part ?? null
}
