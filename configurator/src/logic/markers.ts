/**
 * Which markers survive, when two of them land on the same patch of screen.
 *
 * Pure screen-space arithmetic, kept out of the overlay so it can be tested
 * without a browser, a canvas or a camera. The overlay projects; this decides.
 *
 * The rule the whole file exists to enforce is **stability**. A marker that
 * blinks out and back as the camera drifts a pixel is worse than one that
 * overlaps: the eye forgives clutter and does not forgive flicker. So every
 * comparison here is between values that do not change between two settled
 * frames - a fixed rank, a depth sampled once on settle, and the component's
 * position in the catalogue - and never between values the renderer computes
 * fresh each frame.
 */

/** A projected marker, in CSS pixels from the top-left of the canvas. */
export interface Marker {
  /** Part name. Stable across frames, and the final tiebreak. */
  id: string
  x: number
  y: number
  /** Metres from the camera. Nearer wins among equals. */
  depth: number
  /** Lower is more important. See `rankOf`. */
  rank: number
  /** Position in the catalogue: the last tiebreak, and never a frame value. */
  order: number
}

/**
 * The priority order, straight from the brief:
 *
 *   0  the component the customer has selected
 *   1  components that belong to the view they are in
 *   2  components the configuration has just changed
 *   3  everything else, nearest first
 *
 * Depth is deliberately NOT part of the rank. It is the tiebreak inside a
 * rank, which keeps a wheel from outranking the nest simply by being closer
 * to the camera at that moment.
 */
export function rankOf(opts: {
  selected: boolean
  /** True for a fitting inside the coop while the interior view is open, and
      for kit on the outside while it is not. */
  inMode: boolean
  /** Named by the configuration change that is being shown right now. */
  changed: boolean
}): number {
  if (opts.selected) return 0
  if (opts.inMode) return 1
  if (opts.changed) return 2
  return 3
}

/** Fixed order, so the sort can never depend on the order they arrived in. */
const compare = (a: Marker, b: Marker) =>
  a.rank - b.rank || a.depth - b.depth || a.order - b.order || (a.id < b.id ? -1 : 1)

/**
 * Keep the markers that are at least `minSep` pixels apart, most important
 * first.
 *
 * Greedy, which is the right shape here: the alternative - solving for the
 * largest set that fits - can drop a high-priority marker to keep two low ones,
 * and a customer who clicks a wheel does not care that the arrangement was
 * optimal. Twenty markers makes this 400 comparisons at worst, once per
 * settle, which is nothing.
 *
 * Markers are compared centre to centre, so `minSep` is the distance between
 * the middles of two buttons, not the gap between their edges.
 */
export function resolveOverlap(markers: readonly Marker[], minSep: number): Set<string> {
  const keep: Marker[] = []
  const min2 = minSep * minSep
  for (const m of [...markers].sort(compare)) {
    let clear = true
    for (const k of keep) {
      const dx = m.x - k.x
      const dy = m.y - k.y
      if (dx * dx + dy * dy < min2) {
        clear = false
        break
      }
    }
    if (clear) keep.push(m)
  }
  return new Set(keep.map((m) => m.id))
}

/**
 * How far apart two markers have to be.
 *
 * The brief suggests 32-48 px to start from. A marker is 26 px across, so 40
 * leaves half a marker of clear space between two of them on a desktop;
 * touch targets are 44 px and have to clear each other outright, so a narrow
 * screen gets 48.
 *
 * Why 40 and not the 36 the floor is asserted at: the resolution runs when
 * the camera stops, and the camera does not stop all at once. Damping leaves
 * a tail, and a pair of markers measured over eight settled orbits moved by
 * up to 5.8 px AFTER the resolution had run. The overlay re-resolves through
 * that tail, and the extra 4 px covers what is left - which is how a pair
 * that resolved at 36 was later found 31 px apart.
 */
export const separationFor = (viewportWidth: number) => (viewportWidth < 640 ? 48 : 40)
