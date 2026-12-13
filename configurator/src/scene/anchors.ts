/**
 * Where the markers live, and how the DOM finds them.
 *
 * The markers used to be drei's <Html>, which mounts a React root per marker
 * and portals it into the page. Under React 19 that throws on teardown -
 * "Attempted to synchronously unmount a root while React was already
 * rendering" in development, and a harder `removeChild` NotFoundError in the
 * production build, every time the set of markers changed. The interior view
 * changes it on every visit.
 *
 * So the markers are ordinary DOM, rendered once by SceneOverlay and
 * positioned by projecting their anchor points. No extra roots, no portals,
 * no per-marker React tree, and the positions update by writing one transform
 * per element rather than by re-rendering.
 *
 * The anchor points are measured in the kit's own space, which is the space
 * the parts are modelled in; the lift is added at projection time, exactly as
 * the scene group applies it.
 *
 * ---------------------------------------------------------------------------
 * WHY `onFrame` EXISTS, AND WHY IT IS NOT A rAF LOOP
 *
 * The overlay used to drive itself with its own requestAnimationFrame. Two
 * independent rAF loops have no ordering guarantee between them, and the one
 * that matters here runs in a fixed place: drei's OrbitControls applies
 * damping in a useFrame at priority -1, and three renders after every
 * priority-0 callback. An overlay loop that happens to be scheduled first
 * reads `camera.matrixWorldInverse` from the PREVIOUS frame, so every marker
 * is drawn where its component was one frame ago - which during a fast drag
 * is a visible distance.
 *
 * So the overlay registers its work here, and a component inside the Canvas
 * calls it from a priority-0 useFrame: after damping, before the render,
 * with the matrices it refreshes itself. One frame, one answer.
 */
import type { Object3D, PerspectiveCamera, Vector3 } from 'three'

export interface Anchor {
  /** Part name. One anchor per component on the coop. */
  id: string
  /** i18n key for the human name. */
  label: string
  /** The leaf this component opens, where it has one. */
  opens?: string
  /** Position in kit space, before the lift. */
  at: Vector3
}

interface AnchorStore {
  camera: PerspectiveCamera | null
  canvas: HTMLCanvasElement | null
  /** The coop group, for working out which markers are round the back. */
  root: Object3D | null
  lift: number
  /**
   * What the interface is covering, in CSS pixels from each edge.
   *
   * The canvas runs the full width of the viewer and the configuration panel
   * sits on top of it, so a marker on the far side of the coop can project
   * to a point that is underneath the panel - half of it showing past the
   * panel's edge, and that half still clickable. The camera rig already
   * works this out to frame the coop into the free space; the markers use
   * the same numbers to stay inside it.
   */
  insets: { top: number; right: number; bottom: number }
  /** Set when the marker set changes, so occlusion is re-tested once. */
  dirty: boolean
  anchors: Anchor[]
  /**
   * True from the instant a pointer goes down on the canvas until the camera
   * has actually stopped - which is later than the pointer going up, because
   * damping keeps it drifting. See Projector in Scene.tsx.
   */
  moving: boolean
  /** The overlay's per-frame work, called from inside the render loop. */
  onFrame: (() => void) | null
  subscribe: (fn: () => void) => () => void
  publish: (anchors: Anchor[]) => void
}

const listeners = new Set<() => void>()

export const anchorStore: AnchorStore = {
  camera: null,
  canvas: null,
  root: null,
  lift: 0,
  insets: { top: 0, right: 0, bottom: 0 },
  dirty: true,
  anchors: [],
  moving: false,
  onFrame: null,
  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  publish(anchors) {
    anchorStore.anchors = anchors
    anchorStore.dirty = true
    for (const fn of listeners) fn()
  },
}
