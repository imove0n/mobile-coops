/**
 * Where the labels and hotspots live, and how the DOM finds them.
 *
 * The markers used to be drei's <Html>, which mounts a React root per marker
 * and portals it into the page. Under React 19 that throws on teardown -
 * "Attempted to synchronously unmount a root while React was already
 * rendering" in development, and a harder `removeChild` NotFoundError in the
 * production build, every time the set of markers changed. The interior view
 * changes it on every visit.
 *
 * So the markers are ordinary DOM now, rendered once by SceneOverlay and
 * positioned by projecting their anchor points each frame. No extra roots, no
 * portals, no per-marker React tree, and the positions update by writing one
 * transform per element rather than by re-rendering.
 *
 * The anchor points are measured in the kit's own space, which is the space
 * the parts are modelled in; the lift is added at projection time, exactly as
 * the scene group applies it.
 */
import type { Object3D, PerspectiveCamera, Vector3 } from 'three'

export type AnchorKind = 'hotspot' | 'label'

export interface Anchor {
  /** Part name: the leaf that opens, or the fitting being named. */
  id: string
  kind: AnchorKind
  /** i18n key for the human name. */
  label: string
  /** Position in kit space, before the lift. */
  at: Vector3
}

interface AnchorStore {
  camera: PerspectiveCamera | null
  canvas: HTMLCanvasElement | null
  /** The coop group, for working out which markers are round the back. */
  root: Object3D | null
  lift: number
  /** Set when the marker set changes, so occlusion is re-tested once. */
  dirty: boolean
  anchors: Anchor[]
  subscribe: (fn: () => void) => () => void
  publish: (anchors: Anchor[]) => void
}

const listeners = new Set<() => void>()

export const anchorStore: AnchorStore = {
  camera: null,
  canvas: null,
  root: null,
  lift: 0,
  dirty: true,
  anchors: [],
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
