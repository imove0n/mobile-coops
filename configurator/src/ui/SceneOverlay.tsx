/**
 * The markers that sit over the canvas: hotspots on what opens, names on the
 * fittings.
 *
 * Plain DOM, positioned by projecting the anchor points in scene/anchors.ts.
 * Rendered here rather than inside the Canvas because three.js has no business
 * owning buttons: these are real <button> elements, so they are reachable by
 * keyboard and announced by a screen reader, which a canvas hit-area is not.
 *
 * Positions are written straight to the elements' transforms in a frame loop.
 * React re-renders this only when the SET of markers changes - which is when
 * the configuration or the view changes, not sixty times a second.
 */
import { useEffect, useRef, useState } from 'react'
import { Mesh, Raycaster, Vector3, type Material, type Object3D } from 'three'
import { anchorStore, type Anchor } from '../scene/anchors'
import { useT, type StringKey } from '../i18n'

interface Props {
  /** Markers on the components. Off in presentation mode. */
  show: boolean
  /** The component the customer is looking at, by part name. */
  selected: string | null
  onSelect: (part: string | null) => void
}

export function SceneOverlay({ show, selected, onSelect }: Props) {
  const t = useT()
  const [anchors, setAnchors] = useState<Anchor[]>(anchorStore.anchors)
  const host = useRef<HTMLDivElement>(null)
  const nodes = useRef(new Map<string, HTMLElement>())

  useEffect(() => anchorStore.subscribe(() => setAnchors(anchorStore.anchors)), [])

  // A new configuration means new markers, and the camera may not have moved,
  // so nudge the occlusion test into running once.
  useEffect(() => {
    anchorStore.dirty = true
  }, [anchors, show])

  useEffect(() => {
    let frame = 0
    const v = new Vector3()
    const world = new Vector3()
    const dir = new Vector3()
    const ray = new Raycaster()
    const hidden = new Set<string>()
    let nextOcclusionCheck = 0
    // The occlusion answer only changes when the camera does, and raycasting
    // against twenty-five joined meshes is the single most expensive thing in
    // this file: doing it ten times a second regardless halved the frame rate
    // under a 6x CPU throttle. Watch the camera instead and do nothing while
    // it is still, which is most of the time.
    let lastCamera = ''
    // A leaf takes about half a second to swing, so one check at the moment
    // it starts moving answers the wrong question. Keep checking for a while
    // after anything says the scene changed.
    let recheckUntil = 0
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
     * Glass does not hide anything.
     *
     * In the interior view the walls are ghosted to 0.13 opacity so the
     * fittings can be seen through them - and a marker named for a fitting
     * must be visible through the same wall, or the interior view has labels
     * for things nobody can see a label on. The window glazing is transparent
     * for the same reason and gets the same answer.
     */
    /**
     * Only solid geometry hides a marker.
     *
     * The highlight is a `lineSegments` box, and three's raycaster matches a
     * line within `params.Line.threshold` - **one world unit** by default. So
     * the moment a component was selected, its own outline counted as an
     * occluder a metre thick and every marker on the coop went dark.
     */
    const occludes = (o: Object3D) => o instanceof Mesh

    const seeThrough = (o: Object3D) => {
      if (!(o instanceof Mesh)) return false
      const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material]
      return mats.every((m) => m && m.transparent && m.opacity <= 0.4)
    }

    /**
     * Which markers are round the back.
     *
     * Without this the nest lid - which is inside a closed box - and the flap
     * on the far wall both float over the middle of the coop, and four
     * anonymous dots cluster where nothing opens. A marker's own geometry is
     * ignored, or every marker would occlude itself: the anchor sits at the
     * centre of the part it names.
     *
     * The tolerance is 0.25 m, not a hair's breadth, and that number is the
     * whole trick: a leaf is modelled INSIDE its own surround, so the frame
     * and the wall lining sit a few centimetres in front of the anchor and a
     * tight test hides every marker on the coop. A quarter of a metre clears
     * the assembly a leaf belongs to while still hiding the nest lid, which
     * is a metre behind a wall, and the flap on the far side, which is two.
     *
     * Four raycasts against a 25-mesh group, ten times a second rather than
     * sixty. Cheap, and the answer does not change faster than that.
     */
    const checkOcclusion = () => {
      const { camera, root } = anchorStore
      if (!camera || !root) return
      hidden.clear()
      for (const a of anchorStore.anchors) {
        world.copy(a.at)
        world.y += anchorStore.lift
        dir.copy(world).sub(camera.position)
        const reach = dir.length()
        ray.set(camera.position, dir.normalize())
        const own = root.getObjectByName(a.id) ?? null
        for (const hit of ray.intersectObject(root, true)) {
          if (!occludes(hit.object)) continue
          if (descendsFrom(hit.object, own) || seeThrough(hit.object)) continue
          if (hit.distance < reach - 0.25) hidden.add(a.id)
          break
        }
      }
    }

    const tick = () => {
      frame = requestAnimationFrame(tick)
      const { camera, canvas, lift } = anchorStore
      const box = host.current
      if (!camera || !canvas || !box) return
      if (!w || !h) measure()

      const now = performance.now()
      if (now >= nextOcclusionCheck) {
        const e = camera.matrixWorld.elements
        const where = `${e[12].toFixed(2)},${e[13].toFixed(2)},${e[14].toFixed(2)},${e[8].toFixed(3)},${e[9].toFixed(3)},${e[10].toFixed(3)}`
        if (anchorStore.dirty) {
          anchorStore.dirty = false
          recheckUntil = now + 1500
        }
        if (where !== lastCamera || now < recheckUntil) {
          lastCamera = where
          checkOcclusion()
        }
        nextOcclusionCheck = now + 120
      }
      for (const a of anchorStore.anchors) {
        const el = nodes.current.get(a.id)
        if (!el) continue
        v.copy(a.at)
        v.y += lift
        v.project(camera)
        // z past 1 is behind the camera: projecting it puts the marker on the
        // opposite side of the screen, which looks like a ghost.
        if (v.z > 1 || hidden.has(a.id)) {
          el.style.visibility = 'hidden'
          continue
        }
        el.style.visibility = 'visible'
        el.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * w).toFixed(1)}px, ${(
          (-v.y * 0.5 + 0.5) * h
        ).toFixed(1)}px, 0) translate(-50%, -50%)`
      }
    }
    measure()
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
    }
  }, [])

  const keep = (id: string) => (el: HTMLElement | null) => {
    if (el) nodes.current.set(id, el)
    else nodes.current.delete(id)
  }

  return (
    <div ref={host} className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {show &&
        anchors.map((a) => {
          const name = t(a.label as StringKey)
          const on = selected === a.id
          return (
            <button
              key={a.id}
              ref={keep(a.id)}
              type="button"
              data-testid="hotspot"
              data-value={a.id}
              aria-pressed={on}
              aria-label={name}
              title={name}
              onClick={() => onSelect(on ? null : a.id)}
              style={{ position: 'absolute', left: 0, top: 0, visibility: 'hidden' }}
              className={`pointer-events-auto group flex items-center gap-1.5 rounded-full border p-1.5 shadow-sm transition ${
                on
                  ? 'border-brand bg-ink text-white'
                  : 'border-white/90 bg-surface/90 text-ink hover:bg-surface'
              }`}
            >
              <span
                className={`block size-2.5 rounded-full ${on ? 'bg-brand' : 'bg-ink'}`}
              />
              {/* The name appears on hover, on focus, or while the component
                  is the one being looked at. Thirteen names on screen at once
                  is not exploration, it is a wiring diagram. */}
              <span
                className={`overflow-hidden whitespace-nowrap text-[11px] font-medium leading-none transition-all duration-150 group-hover:max-w-[11rem] group-focus-visible:max-w-[11rem] ${
                  on ? 'max-w-[11rem]' : 'max-w-0'
                }`}
              >
                {name}
              </span>
            </button>
          )
        })}
    </div>
  )
}
