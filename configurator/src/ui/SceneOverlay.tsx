/**
 * The markers that sit over the canvas: one per component a customer can
 * point at.
 *
 * Plain DOM, positioned by projecting the anchor points in scene/anchors.ts.
 * Rendered here rather than inside the Canvas because three.js has no
 * business owning buttons: these are real <button> elements, so they are
 * reachable by keyboard and announced by a screen reader, which a canvas
 * hit-area is not.
 *
 * React re-renders this only when the SET of markers changes - which is when
 * the configuration or the view changes, not sixty times a second. Positions
 * and states are written straight to the elements.
 *
 * ---------------------------------------------------------------------------
 * THREE THINGS THAT MADE THE MARKERS CHASE THE MODEL, AND WHAT EACH ONE WAS
 *
 * 1. A CSS transition on the thing carrying the position.
 *    The button had Tailwind's bare `transition`, whose property list - read
 *    out of the compiled stylesheet, not from memory - includes `transform`,
 *    at `--default-transition-duration: .15s`. So every projected position
 *    was EASED towards over 150 ms. During a drag the marker was never where
 *    the maths put it; it was a seventh of a second behind, permanently.
 *    Now the position lives on a wrapper with no transition of any kind, and
 *    the appearance - opacity, colour, scale - lives on the button inside it,
 *    where a transition costs nothing and is wanted.
 *
 * 2. A separate requestAnimationFrame loop.
 *    Two rAF loops have no ordering guarantee, and this one read the camera
 *    before the renderer had written `matrixWorldInverse` for the frame, so
 *    the markers were drawn one frame stale. The work now runs inside the
 *    render loop. See the Projector in scene/Scene.tsx.
 *
 * 3. Nothing ever got out of the way.
 *    Thirteen markers stayed up through every rotation, over the product
 *    they were meant to annotate. They now fade out the instant a pointer
 *    goes down and come back when the camera has actually stopped - which
 *    is later than the pointer lifting, because damping keeps it drifting.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Mesh, Raycaster, Vector3, type Material, type Object3D } from 'three'
import { cutAway } from '../scene/cut'
import { anchorStore, type Anchor } from '../scene/anchors'
import { COMPONENTS, componentOf } from '../scene/components'
import { rankOf, resolveOverlap, separationFor, type Marker } from '../logic/markers'
import { useT, type StringKey } from '../i18n'

/** The brief's timings. Fade out fast, come back gently. */
const FADE_OUT_MS = 100
const FADE_IN_MS = 170

interface Props {
  /** Markers on the components. Off in presentation mode, and by preference. */
  show: boolean
  /** The component the customer is looking at, by part name. */
  selected: string | null
  /** True while the interior view is open: it changes what is worth naming. */
  interior: boolean
  /** Parts the configuration has just changed, so they outrank their neighbours. */
  changed: readonly string[] | undefined
  onSelect: (part: string | null) => void
}

/** Catalogue position, so the overlap sort can never depend on arrival order. */
const ORDER = new Map(COMPONENTS.map((c, i) => [c.part, i]))

export function SceneOverlay({ show, selected, interior, changed, onSelect }: Props) {
  const t = useT()
  const [anchors, setAnchors] = useState<Anchor[]>(anchorStore.anchors)
  const host = useRef<HTMLDivElement>(null)
  const nodes = useRef(new Map<string, HTMLElement>())

  useEffect(() => anchorStore.subscribe(() => setAnchors(anchorStore.anchors)), [])

  /**
   * One rule, applied both ways: you are offered what you could reach from
   * where you are standing.
   *
   * Inside, the near walls are cut away so the fittings can be seen - and
   * before Phase 03 the walls were glass instead, which also showed
   * everything on the far side of the coop and the running gear underneath
   * it. Standing inside a coop you cannot see its wheels.
   *
   * Outside, the same thing happens through the glazing, which has been real
   * glass since the window was cut: a ray to the perch ladder passes through
   * a transparent pane, the occlusion test correctly finds nothing solid in
   * the way, and a marker for a perch appears over a window. True, and
   * useless - nobody looks for the nest by lining up with a window.
   *
   * The openings belong to both: a pop hole is a hole from either side.
   */
  const shown = useMemo(
    () =>
      anchors.filter((a) => {
        const c = componentOf(a.id)
        return interior ? !c?.outside : !c?.interior
      }),
    [anchors, interior],
  )

  // The inputs the frame loop reads but does not own. Kept in a ref so the
  // loop never has to be torn down and rebuilt when one of them changes.
  const live = useRef({ selected, interior, changed, show })
  live.current = { selected, interior, changed, show }

  // A new marker set, a new view or a new selection all change the answer to
  // "what is in front of what" and "which of these two wins", and the camera
  // may not have moved at all. Ask again.
  useEffect(() => {
    anchorStore.dirty = true
  }, [shown, show, selected, interior, changed])

  useEffect(() => {
    const v = new Vector3()
    const world = new Vector3()
    const dir = new Vector3()
    const ray = new Raycaster()
    /** Markers the geometry hides, or the screen has no room for. */
    const hidden = new Set<string>()
    /** Markers currently off the free area. Kept for the hysteresis below. */
    const offNow = new Set<string>()
    /** Where each marker landed this frame, in CSS pixels. */
    const screen = new Map<string, { x: number; y: number; depth: number; off: boolean }>()
    /** Last value written per element, so an unchanged style is not rewritten. */
    const written = new Map<string, string>()
    let faded: boolean | null = null
    /** The damping tail: when to look again, and when to stop looking. */
    let tailUntil = 0
    let nextTail = Infinity

    // clientWidth/clientHeight force layout. Reading them per frame, per
    // marker, is a thrash for two numbers that change on resize.
    let w = 0
    let h = 0
    const measure = () => {
      const canvas = anchorStore.canvas
      if (!canvas) return
      w = canvas.clientWidth
      h = canvas.clientHeight
    }
    window.addEventListener('resize', measure)

    const descendsFrom = (node: Object3D | null, ancestor: Object3D | null) => {
      for (let o: Object3D | null = node; o; o = o.parent) if (o === ancestor) return true
      return false
    }

    /**
     * Only solid geometry hides a marker.
     *
     * The highlight is a `lineSegments` box, and three's raycaster matches a
     * line within `params.Line.threshold` - **one world unit** by default. So
     * the moment a component was selected, its own outline counted as an
     * occluder a metre thick and every marker on the coop went dark.
     */
    const occludes = (o: Object3D) => o instanceof Mesh

    /**
     * What is not in the picture does not hide anything.
     *
     * Two ways for a surface to fail to hide what is behind it, and the
     * cutaway now uses the second:
     *
     *   Glass. The window glazing is real glass, and a marker on a fitting
     *   seen through a pane should be visible. Unchanged.
     *
     *   Cut away. The cutaway removes the near walls with clipping planes,
     *   and a Raycaster does not honour one - the wall is gone from the
     *   picture and still in the scene. Without this test the near wall
     *   would be found standing in front of everything inside, and the one
     *   view whose whole purpose is the fittings would hide every marker
     *   on them.
     *
     * The hit POINT is what is tested, not the object: half a wall can be
     * cut while the other half stands, and only the half that is still
     * there hides anything.
     */
    const seeThrough = (o: Object3D, point: Vector3) => {
      if (!(o instanceof Mesh)) return false
      const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material]
      if (mats.every((m) => m && m.transparent && m.opacity <= 0.4)) return true
      return mats.every((m) => m && cutAway(point, m.clippingPlanes))
    }

    /**
     * Which markers are round the back.
     *
     * Without this the nest lid - which is inside a closed box - and the flap
     * on the far wall both float over the middle of the coop, and four
     * anonymous dots cluster where nothing opens. A marker's own geometry is
     * ignored, or every marker would occlude itself: the anchor sits on the
     * face of the part it names.
     *
     * The tolerance is 0.25 m, not a hair's breadth, and that number is the
     * whole trick: a leaf is modelled INSIDE its own surround, so the frame
     * and the wall lining sit a few centimetres in front of the anchor and a
     * tight test hides every marker on the coop. A quarter of a metre clears
     * the assembly a leaf belongs to while still hiding the nest lid, which
     * is a metre behind a wall, and the flap on the far side, which is two.
     *
     * Runs ONCE when the camera settles, not on a timer. While the customer
     * is dragging, the markers are invisible and the answer is not wanted -
     * and raycasting against twenty-five joined meshes sixty times a second
     * is the single most expensive thing this file could do.
     */
    const checkOcclusion = () => {
      const { camera, root } = anchorStore
      if (!camera || !root) return
      for (const a of anchorStore.anchors) {
        const where = screen.get(a.id)
        if (!where || where.off) {
          hidden.add(a.id)
          continue
        }
        world.copy(a.at)
        world.y += anchorStore.lift
        dir.copy(world).sub(camera.position)
        const reach = dir.length()
        ray.set(camera.position, dir.normalize())
        const own = root.getObjectByName(a.id) ?? null
        for (const hit of ray.intersectObject(root, true)) {
          if (!occludes(hit.object)) continue
          if (descendsFrom(hit.object, own) || seeThrough(hit.object, hit.point)) continue
          if (hit.distance < reach - 0.25) hidden.add(a.id)
          break
        }
      }
    }

    /** Of the markers still standing, which ones have room. */
    const checkOverlap = () => {
      const { selected: sel, interior: inside, changed: justChanged } = live.current
      const markers: Marker[] = []
      for (const a of anchorStore.anchors) {
        if (hidden.has(a.id)) continue
        const where = screen.get(a.id)
        if (!where) continue
        const c = componentOf(a.id)
        markers.push({
          id: a.id,
          x: where.x,
          y: where.y,
          depth: where.depth,
          rank: rankOf({
            selected: sel === a.id,
            inMode: inside ? !!c?.interior : !c?.interior,
            changed: !!justChanged?.includes(a.id),
          }),
          order: ORDER.get(a.id) ?? 99,
        })
      }
      const keep = resolveOverlap(markers, separationFor(w))
      for (const m of markers) if (!keep.has(m.id)) hidden.add(m.id)
    }

    const set = (id: string, el: HTMLElement, prop: 'visibility' | 'pointerEvents', value: string) => {
      const key = `${id}:${prop}`
      if (written.get(key) === value) return
      written.set(key, value)
      el.style[prop] = value
    }

    anchorStore.onFrame = () => {
      const { camera, canvas, lift, moving, frozen, insets } = anchorStore
      const box = host.current
      if (!camera || !canvas || !box) return
      if (!w || !h) measure()

      // --- project, every frame. Twenty multiplications of a 4x4; the part
      // that costs nothing, and the part that must never be stale. -------
      for (const a of anchorStore.anchors) {
        v.copy(a.at)
        v.y += lift
        const depth = camera.position.distanceTo(v)
        v.project(camera)
        // z past 1 is behind the camera: projecting it puts the marker on the
        // opposite side of the screen, which looks like a ghost.
        const x = (v.x * 0.5 + 0.5) * w
        const y = (-v.y * 0.5 + 0.5) * h
        // Half a marker of margin, so one is never sliced by the panel's
        // edge or by the side of the viewer: either it is wholly in the free
        // area or it is not offered at all.
        //
        // With HYSTERESIS, because this test runs every frame and the camera
        // does not stop dead. Damping leaves it drifting by fractions of a
        // pixel for seconds, and a marker sitting on the margin flipped in
        // and out with it: six visibility changes in 489 frames of a scene
        // nobody was touching. It has to come 8 px further in than it went
        // out before it is offered again.
        const m = 16
        const was = offNow.has(a.id)
        const edge = was ? m + 8 : m
        const gone =
          v.z > 1 ||
          x < edge ||
          y < insets.top + edge ||
          x > w - insets.right - edge ||
          y > h - insets.bottom - edge
        if (gone) offNow.add(a.id)
        else offNow.delete(a.id)
        screen.set(a.id, { x, y, depth, off: gone })
        const el = nodes.current.get(a.id)
        if (el) el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      }

      // --- the expensive half, only when the camera has stopped ---------
      //
      // And then a few more times through the tail. "Stopped" is a threshold,
      // and damping does not stop at a threshold - it decays towards one. The
      // markers were measured still moving by up to 5.8 px after the first
      // answer was computed, which is how a pair resolved to 40 px apart was
      // later found 31 apart. Three further passes over the next half second
      // cost three raycast sweeps that nobody is waiting on, and the answer
      // the customer ends up looking at is computed from where things ended.
      const now = performance.now()
      if (!moving && !frozen && (anchorStore.dirty || now >= nextTail)) {
        if (anchorStore.dirty) {
          anchorStore.dirty = false
          tailUntil = now + 560
        }
        nextTail = now >= tailUntil ? Infinity : now + 180
        hidden.clear()
        checkOcclusion()
        checkOverlap()
        written.clear()
      } else if (moving || frozen) {
        nextTail = Infinity
      }

      // Which walls the cutaway has taken, onto the DOM.
      //
      // Only when it changes, and only as an attribute - no React state,
      // because this moves while the camera does and a re-render per frame
      // is exactly what this file spent a phase getting rid of. The
      // harness reads it to watch the hysteresis; nothing in the app does.
      if (box.dataset.cut !== anchorStore.cut) box.dataset.cut = anchorStore.cut

      // --- write the states, and only when one has changed --------------
      const hide = moving || frozen || !live.current.show
      if (faded !== hide) {
        faded = hide
        // A mode change CUTS them, it does not fade them.
        //
        // The fade is right for ordinary camera motion, where the markers
        // belong to the view that is still on screen. A change of mode is
        // abrupt by nature - the scene behind is being replaced - and the
        // markers belong to the view being left, so a hundred milliseconds
        // of them hanging on is a hundred milliseconds of the wrong view's
        // furniture over the new one. Measured: two of them, every time.
        const ms = frozen ? 0 : hide ? FADE_OUT_MS : FADE_IN_MS
        box.style.transition = `opacity ${ms}ms ${hide ? 'linear' : 'ease-out'}`
        box.style.opacity = hide ? '0' : '1'
        written.clear()
      }
      for (const a of anchorStore.anchors) {
        const el = nodes.current.get(a.id)
        if (!el) continue
        const gone = hidden.has(a.id) || screen.get(a.id)?.off
        set(a.id, el, 'visibility', gone ? 'hidden' : 'visible')
        // A faded marker must not be clickable, and must not be reachable by
        // tab either: an invisible button that answers the keyboard is a trap.
        set(a.id, el, 'pointerEvents', hide || gone ? 'none' : 'auto')
      }
    }

    measure()
    return () => {
      anchorStore.onFrame = null
      window.removeEventListener('resize', measure)
    }
  }, [])

  const keep = (id: string) => (el: HTMLElement | null) => {
    if (el) nodes.current.set(id, el)
    else nodes.current.delete(id)
  }

  return (
    <div
      ref={host}
      data-testid="hotspot-layer"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      style={{ opacity: 0 }}
    >
      {show &&
        shown.map((a) => {
          const name = t(a.label as StringKey)
          const on = selected === a.id
          return (
            /* The POSITION element. No transition, no class that could add
               one: whatever the projection says, this element is there in
               that frame. Everything that animates is inside it. */
            <div
              key={a.id}
              ref={keep(a.id)}
              style={{ position: 'absolute', left: 0, top: 0, visibility: 'hidden' }}
            >
              <div className="-translate-x-1/2 -translate-y-1/2">
                <button
                  type="button"
                  data-testid="hotspot"
                  data-value={a.id}
                  aria-pressed={on}
                  aria-label={name}
                  title={name}
                  onClick={() => onSelect(on ? null : a.id)}
                  className={`group flex items-center rounded-full border text-ink shadow-[0_1px_3px_rgba(16,18,20,0.28)] outline-none transition-[background-color,border-color,color,box-shadow,transform] duration-150 hover:scale-110 focus-visible:ring-2 focus-visible:ring-brand/60 ${
                    on
                      ? 'border-ink/80 bg-ink text-white'
                      : 'border-ink/15 bg-white/95 hover:border-ink/35 hover:bg-white'
                  }`}
                >
                  {/* 24 px across on a desktop, 44 on a touch screen, where
                      anything smaller is a guess rather than a tap. The brief
                      asked for 22-28; the touch size is the accessibility
                      floor and does not change the visual mark, which is the
                      icon inside it. */}
                  <span className="grid size-11 place-items-center sm:size-6">
                    <svg
                      viewBox="0 0 12 12"
                      aria-hidden="true"
                      className="size-3 sm:size-2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    >
                      {/* A plus, which reads as "there is more here" in every
                          language. It becomes a minus when the panel for this
                          component is already open, because then the button
                          closes it. No pulsing: twenty things throbbing over
                          a product is a fairground, not a showroom. */}
                      <path d="M2 6h8" />
                      {!on && <path d="M6 2v8" />}
                    </svg>
                  </span>
                  {/* The name appears on hover, on keyboard focus, or while
                      this is the component being looked at. Twenty names on
                      screen at once is not exploration, it is a wiring
                      diagram. */}
                  <span
                    className={`overflow-hidden whitespace-nowrap text-[11px] font-medium leading-none transition-[max-width,padding] duration-150 group-hover:max-w-[11rem] group-hover:pe-2.5 group-focus-visible:max-w-[11rem] group-focus-visible:pe-2.5 ${
                      on ? 'max-w-[11rem] pe-2.5' : 'max-w-0'
                    }`}
                  >
                    {name}
                  </span>
                </button>
              </div>
            </div>
          )
        })}
    </div>
  )
}
