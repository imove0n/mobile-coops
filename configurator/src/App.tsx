/**
 * The whole configurator.
 *
 * It opens straight onto the coop - there is no start screen to get past.
 * The configuration lives in the URL so it can be sent to a colleague, and
 * in localStorage so a refresh does not lose it. A shared link wins over the
 * saved copy: otherwise sending somebody a link would show them whatever
 * they last built instead of what was sent.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { optionById, packById, runningById } from './logic/catalogue'
import { hinges as readHinges, openable } from './logic/openings'
import { CUTAWAY_HIDE, cutaway, resolveParts } from './logic/resolve'
import { configFromLocation, encodeConfig, loadLocal, saveLocal } from './logic/share'
import { DEFAULT_CONFIG, type Config } from './logic/types'
import { Scene, type Focus } from './scene/Scene'
import type { Heading } from './scene/Walk'
import { anchorStore } from './scene/anchors'
import { pathClear } from './scene/path'
import { Vector3 } from 'three'
import { ENTRY, LOOKS, WALK, type Look } from './scene/viewpoints'
import { useManifest } from './scene/useKit'
import { useConfigStore, type ViewPreset } from './store/useConfigStore'
import { useLocale, useT, type StringKey } from './i18n'
import { componentOf } from './scene/components'
import { ComponentDetail } from './ui/ComponentDetail'
import { Header } from './ui/Header'
import { OpenControls } from './ui/OpenControls'
import { OptionsPanel } from './ui/OptionsPanel'
import { Presenter } from './ui/Presenter'
import { PriceRail } from './ui/PriceRail'
import { SceneOverlay } from './ui/SceneOverlay'
import { Summary } from './ui/Summary'
import { ViewButtons } from './ui/ViewButtons'

/**
 * Does this customer want less movement?
 *
 * Asked once and watched, because the answer is a system preference that can
 * change while the page is open. A cross-fade is not motion and stays, in a
 * shortened form; the camera glide is motion and does not.
 */
function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true,
  )
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const read = () => setReduced(mq.matches)
    mq.addEventListener('change', read)
    return () => mq.removeEventListener('change', read)
  }, [])
  return reduced
}

export type ViewMode = 'exterior' | 'cutaway' | 'walk'

function usePersistence() {
  const hydrated = useRef(false)

  useEffect(() => {
    if (hydrated.current) return
    hydrated.current = true
    const restored = configFromLocation() ?? loadLocal()
    if (restored) useConfigStore.getState().setConfig(restored)
  }, [])

  useEffect(() => {
    const sync = (config: ReturnType<typeof useConfigStore.getState>['config']) => {
      saveLocal(config)
      try {
        const url = new URL(window.location.href)
        url.searchParams.set('c', encodeConfig(config))
        // replaceState, not pushState: a history entry per click would make
        // Back useless, and Back is how people expect to leave and return.
        history.replaceState(null, '', url.toString())
      } catch {
        /* some embedding contexts forbid it; the config is still in memory */
      }
    }
    sync(useConfigStore.getState().config)
    return useConfigStore.subscribe((state, previous) => {
      if (state.config !== previous.config) sync(state.config)
    })
  }, [])
}

/**
 * Say what just changed, and look at it.
 *
 * The Phase 01 audit found the configurator's central promise failing quietly:
 * three of the five options change something the customer cannot see from
 * where they are standing. The driven pop hole is on the far wall, the nest
 * slider is inside a closed box, and the predator skirt is a 190 mm band under
 * the floor. Ticking the box appeared to do nothing at all.
 *
 * So: work out which parts came and went, hand them to the camera, and put the
 * name of what changed on screen for a moment.
 */
function useChangeFeedback(config: Config) {
  const t = useT()
  const locale = useLocale()
  const previous = useRef(config)
  const nonce = useRef(0)
  // The first change is hydration - a shared link, or the saved copy, landing
  // after mount. Announcing "predator skirt added" and swinging the camera at
  // somebody who has just opened a link is wrong: nothing changed for them,
  // that IS their configuration.
  const hydrating = useRef(true)
  const [focus, setFocus] = useState<Focus | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const before = previous.current
    previous.current = config
    if (before === config) return
    if (hydrating.current) {
      hydrating.current = false
      return
    }

    // The parts themselves, so a pack that brings a part along is treated
    // exactly like an option that does. The lift is irrelevant here.
    const was = new Set(resolveParts(before, 0).parts)
    const now = new Set(resolveParts(config, 0).parts)
    const changed = [
      ...[...now].filter((p) => !was.has(p)),
      ...[...was].filter((p) => !now.has(p)),
    ]

    // A reset is a change like any other, and used to be announced as
    // "Paket: Pro Pack", which is true and unhelpful.
    const isReset =
      config.pack === DEFAULT_CONFIG.pack &&
      config.running === DEFAULT_CONFIG.running &&
      config.options.length === 0 &&
      (before.pack !== config.pack ||
        before.running !== config.running ||
        before.options.length > 0)

    const added = config.options.filter((o) => !before.options.includes(o))
    const removed = before.options.filter((o) => !config.options.includes(o))
    let text: string | null = null
    if (isReset) text = t('resetDone')
    else if (added.length) text = t('optionAdded', { name: optionById(added[0]).name[locale] })
    else if (removed.length)
      text = t('optionRemoved', { name: optionById(removed[0]).name[locale] })
    else if (before.pack !== config.pack)
      text = t('packChanged', { name: packById(config.pack).name[locale] })
    else if (before.running !== config.running)
      text = t('runningChanged', { name: runningById(config.running).name[locale] })

    if (changed.length) setFocus({ parts: changed, nonce: ++nonce.current })
    setMessage(text)
  }, [config, t, locale])

  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => setMessage(null), 2600)
    return () => clearTimeout(id)
  }, [message])

  return { focus, message }
}

export default function App() {
  const t = useT()
  const locale = useLocale()
  const config = useConfigStore((s) => s.config)
  const view = useConfigStore((s) => s.view)
  const hovered = useConfigStore((s) => s.hovered)
  const open = useConfigStore((s) => s.open)
  const toggleOpen = useConfigStore((s) => s.toggleOpen)
  const setPointing = useConfigStore((s) => s.setPointing)
  const manifest = useManifest()
  const presenting = useConfigStore((s) => s.presenting)
  const hotspots = useConfigStore((s) => s.hotspots)
  const walk = useConfigStore((s) => s.walk)
  const setWalk = useConfigStore((s) => s.setWalk)
  const setView = useConfigStore((s) => s.setView)
  const presenterOpen = useConfigStore((s) => s.presenterOpen)
  const exploded = useConfigStore((s) => s.exploded)
  const setExploded = useConfigStore((s) => s.setExploded)
  const reframe = useConfigStore((s) => s.reframe)
  const sheetOpen = useConfigStore((s) => s.sheetOpen)
  const setSheetOpen = useConfigStore((s) => s.setSheetOpen)
  const selected = useConfigStore((s) => s.selected)
  const setSelected = useConfigStore((s) => s.setSelected)
  const setPresenting = useConfigStore((s) => s.setPresenting)
  const [summaryOpen, setSummaryOpen] = useState(false)
  // The KIT, not the manifest. See scene/Scene.tsx.
  const [kitReady, setKitReady] = useState(false)
  const onReady = useCallback(() => setKitReady(true), [])
  const { focus: changeFocus, message } = useChangeFeedback(config)
  const [pick, setPick] = useState<Focus | null>(null)
  const pickNonce = useRef(0)
  useEffect(() => {
    if (!selected) return
    setPick({ parts: [selected], nonce: ++pickNonce.current })
  }, [selected])
  const focus = pick && selected ? pick : changeFocus

  // A heading the customer asked for inside. A nonce, like Focus, so asking
  // for the same one twice still turns the view.
  const [heading, setHeading] = useState<Heading | null>(null)
  const headingNonce = useRef(0)
  const lookAt = useCallback((look: Look) => {
    setHeading({ yaw: look.yaw, pitch: look.pitch, nonce: ++headingNonce.current })
  }, [])
  useEffect(() => {
    if (!walk) setHeading(null)
  }, [walk])
  const [walkReset, setWalkReset] = useState(0)

  /* ------------------------------------------------------------------ *
   * Moving between the three ways of looking.
   *
   * Two kinds of move, and the geometry picks which.
   *
   * A GLIDE is the camera travelling - in through the doorway or back out
   * of it - and it is offered only when a bundle of rays from where the
   * camera is to where it is going reaches the far end without hitting
   * anything solid. In practice that means standing in front of an open
   * door, which is the only time walking in is what would really happen.
   * See scene/path.ts.
   *
   * A CROSS-FADE is everything else: a wall in the way, or a change of
   * mode that has to put the roof back on, which no continuous camera path
   * can do without the roof appearing in shot. The camera changes behind
   * the curtain, so nothing is ever animated through solid geometry.
   *
   * Reduced motion gets the cross-fade, shortened, and never the glide.
   * ------------------------------------------------------------------ */
  const reduced = useReducedMotion()
  const [busy, setBusy] = useState(false)
  const [curtain, setCurtain] = useState(false)
  /**
   * Which kind of move the last mode change was, and what decided it.
   *
   * The second and last test hook in the application. "No camera movement
   * through solid geometry" is an acceptance item, and the only way to check
   * it from outside is to be told which branch was taken and what the rays
   * hit. It is also the quickest way to answer "why did it fade?" when
   * somebody expects to walk in and does not.
   */
  const [why, setWhy] = useState('')
  const [leaving, setLeaving] = useState(false)
  const [intro, setIntro] = useState<'glide' | 'snap'>('snap')
  const [exitKind, setExitKind] = useState<'glide' | 'snap'>('snap')
  /** Where "Exterior" goes back to: the last angle that was not the cutaway. */
  const lastAngle = useRef<ViewPreset>('iso')
  useEffect(() => {
    if (view !== 'inside') lastAngle.current = view
  }, [view])
  /** What to do once the camera has finished gliding out. */
  const afterExit = useRef<(() => void) | null>(null)
  /** Which mode the tour was entered from, so leaving goes back to it. */
  const cameFrom = useRef<ViewMode>('exterior')

  // The markers stay away for the whole move, not just for the part of it
  // that moves the camera. See scene/anchors.ts.
  useEffect(() => {
    anchorStore.frozen = busy
    anchorStore.dirty = true
  }, [busy])

  const FADE_OUT = reduced ? 90 : 240
  const FADE_HOLD = reduced ? 0 : 110
  const FADE_IN = reduced ? 90 : 360

  const mode: ViewMode = walk ? 'walk' : view === 'inside' ? 'cutaway' : 'exterior'

  const onArrived = useCallback(() => {
    // Only the glide reports arrival as the end of the move; a cut is
    // finished by the curtain sequence that raised it.
    setBusy((b) => (intro === 'glide' ? false : b))
  }, [intro])

  const onLeft = useCallback(() => {
    setLeaving(false)
    setWalk(false)
    afterExit.current?.()
    afterExit.current = null
    setBusy(false)
  }, [setWalk])

  const goTo = useCallback(
    (next: ViewMode) => {
      if (busy || next === mode) return
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
      const cam = anchorStore.camera
      // The lift from the store rather than from this render: the same
      // number the coop group is actually using, published by Coop.tsx.
      const seat = new Vector3(WALK.x, anchorStore.lift + WALK.floor + WALK.eye, WALK.z)
      // The way in is two legs: up to the staging point outside the door,
      // then through the doorway. Both are tested. The second one is what
      // makes the glide mean something - it is only clear when the door is
      // actually open, so you can only walk in through a door somebody has
      // opened, which is the whole point of offering the move at all.
      const eyeY = anchorStore.lift + WALK.floor + ENTRY.y
      const gate = new Vector3(ENTRY.x, eyeY, ENTRY.z)
      const threshold = new Vector3(ENTRY.x, eyeY, ENTRY.inZ)
      // Outward, the waypoints come in the other order: threshold first,
      // then the gate. Using one order for both had the way out leaving the
      // seat for a point a stride OUTSIDE the wall before coming back to
      // the threshold, which is a path through the wall and was duly
      // reported as one.
      const viaDoor = (a: Vector3, b: Vector3, outward = false) => {
        const line = outward ? [a, threshold, gate, b] : [a, gate, threshold, b]
        for (let i = 0; i < line.length - 1; i++) {
          const leg = pathClear(line[i], line[i + 1])
          if (!leg.clear) return leg
        }
        return { clear: true, blockedBy: null }
      }

      const curtained = async (apply: () => void) => {
        setBusy(true)
        setCurtain(true)
        await wait(FADE_OUT + FADE_HOLD)
        apply()
        // A frame or two for the new scene to be drawn before it is shown.
        await wait(80)
        setCurtain(false)
        await wait(FADE_IN)
        setBusy(false)
      }

      if (next === 'walk') {
        cameFrom.current = mode
        // The cutaway has to put the roof back on, so it is always a cut.
        const test = !cam ? { clear: false, blockedBy: 'no camera' } : viaDoor(cam.position, seat)
        const canGlide = !reduced && mode === 'exterior' && test.clear
        setWhy(
          canGlide
            ? 'glide-in'
            : reduced ? 'fade-in:reduced-motion'
            : mode !== 'exterior' ? 'fade-in:cutaway-shell'
            : `fade-in:${test.blockedBy ?? 'blocked'}`,
        )
        if (canGlide) {
          setIntro('glide')
          setBusy(true)
          setWalk(true)
        } else {
          setIntro('snap')
          void curtained(() => setWalk(true))
        }
        return
      }

      if (mode === 'walk') {
        const back = anchorStore.walkReturn
        const test =
          !cam || !back ? { clear: false, blockedBy: 'no camera' } : viaDoor(cam.position, back, true)
        const canGlide = !reduced && next === 'exterior' && test.clear
        setWhy(
          canGlide
            ? 'glide-out'
            : reduced ? 'fade-out:reduced-motion'
            : next !== 'exterior' ? 'fade-out:cutaway-shell'
            : `fade-out:${test.blockedBy ?? 'blocked'}`,
        )
        const applyTarget = () => {
          if (next === 'cutaway') setView('inside')
          else setView(lastAngle.current)
        }
        if (canGlide) {
          setExitKind('glide')
          setBusy(true)
          afterExit.current = applyTarget
          setLeaving(true)
        } else {
          setExitKind('snap')
          void curtained(() => {
            setWalk(false)
            applyTarget()
          })
        }
        return
      }

      // Exterior to cutaway and back. No curtain: the roof already lifts
      // away rather than blinking out, and that animation is the point.
      setView(next === 'cutaway' ? 'inside' : lastAngle.current)
    },
    [busy, mode, reduced, setWalk, setView, FADE_OUT, FADE_HOLD, FADE_IN],
  )

  usePersistence()

  /**
   * Escape, once, innermost first.
   *
   * This was three separate listeners, one per thing that can take over the
   * screen, and all three fired together. It did not show until the tour
   * arrived: pressing Escape to close a fitting's panel while standing
   * inside the coop closed the panel AND put the customer back outside,
   * which is not what one press of one key should do.
   */
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (selected) setSelected(null)
      else if (walk) goTo(cameFrom.current)
      else if (presenting) setPresenting(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [selected, walk, presenting, setSelected, goTo, setPresenting])

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  // Until the manifest lands the lift is 0, which shows the coop on its
  // skids: the wrong answer for one frame, never a broken one.
  const { parts, lift } = useMemo(
    () => resolveParts(config, manifest?.lift ?? 0),
    [config, manifest],
  )

  // The interior view is a way of LOOKING, not a configuration: it takes
  // the roof off and cuts away the near walls without changing what was
  // ordered, so it is applied after resolveParts rather than inside it.
  //
  // Everything stays MOUNTED, including the roof. cutaway() still decides
  // which parts are the box and which come off - it is tested and unchanged -
  // but the renderer fades the roof out over a few hundred milliseconds
  // rather than dropping it between one frame and the next.
  // Three ways of looking, and only one at a time. `inside` is the CUTAWAY:
  // the roof off and the near walls cut away, seen from outside. The first-person
  // tour is `walk`, and it needs the shell whole, so the cutaway stands down
  // while it is running rather than the two fighting over the same walls.
  const inside = view === 'inside' && !walk
  const shown = parts
  const cut = useMemo(() => cutaway(parts, inside).cut, [parts, inside])
  const fade = useMemo(
    () => (inside ? parts.filter((p) => CUTAWAY_HIDE.includes(p)) : []),
    [parts, inside],
  )

  // Highlight what the hovered option adds, and only if it is already on the
  // coop - otherwise hovering an unticked option would light up nothing and
  // look broken. A selected component takes precedence: it is the thing the
  // customer asked to look at.
  const highlight = useMemo(() => {
    if (selected && shown.includes(selected)) {
      const leaf = componentOf(selected)?.opens
      return leaf && shown.includes(leaf) ? [selected, leaf] : [selected]
    }
    if (!hovered) return []
    return optionById(hovered).parts.filter((p) => shown.includes(p))
  }, [selected, hovered, shown])

  // The exploded view belongs to the interior: leaving it puts the coop back
  // together, so nobody can wander the exterior with a model in pieces.
  useEffect(() => {
    if (!inside && exploded) setExploded(false)
  }, [inside, exploded, setExploded])

  // A component that an option has just swapped away cannot stay selected,
  // or the detail panel would describe something no longer on the coop.
  //
  // Nor can one the view has stopped offering. Going inside puts away the
  // markers for everything bolted to the outside, and coming out puts away
  // the markers for the fittings - a panel left open about a wheel you
  // cannot point at, with its outline drawn through a cut wall, is the
  // same broken state by a different route.
  useEffect(() => {
    if (!selected) return
    const c = componentOf(selected)
    // The SAME predicate the markers use. It was `inside` alone, which is
    // the CUTAWAY, so standing in the coop and clicking the feeder selected
    // it and then immediately deselected it - the panel flickered, and the
    // Escape that was meant to close it fell through to the tour and put
    // the customer back outside. Two readings of "indoors" in one file.
    const reachable = inside || walk ? !c?.outside : !c?.interior
    if (!shown.includes(selected) || !reachable) setSelected(null)
  }, [selected, shown, inside, walk, setSelected])


  // Which hinges exist comes from the kit, not from this file - see
  // logic/openings.ts. Which of them are on the coop depends on the
  // configuration: the large door and the driven pop hole each bring their
  // own leaf and take the standard one away.
  const hinges = useMemo(() => readHinges(manifest), [manifest])
  const leaves = useMemo(() => openable(shown, hinges), [shown, hinges])
  // A leaf left open by an option that has since been swapped away must not
  // keep its place in the list, or "all open" could never be reached.
  const swung = useMemo(() => open.filter((p) => leaves.includes(p)), [open, leaves])

  // The leaf this component works, if it has one AND that leaf is on the
  // coop in this configuration. Never advertise a motion the order does not
  // include.
  const selectedLeaf = useMemo(() => {
    if (!selected) return null
    const leaf = componentOf(selected)?.opens
    return leaf && shown.includes(leaf) && hinges.byLeaf.has(leaf) ? leaf : null
  }, [selected, shown, hinges])

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-shell">
      <Scene
        parts={shown}
        lift={lift}
        highlight={highlight}
        cut={cut}
        body={manifest?.body ?? null}
        fade={fade}
        interior={inside}
        explode={inside && exploded ? 1 : 0}
        view={view}
        hinges={hinges}
        open={swung}
        onToggleOpen={toggleOpen}
        onPoint={setPointing}
        focus={focus}
        presenting={presenting}
        reframe={reframe}
        walk={walk}
        leaving={leaving}
        intro={intro}
        exit={exitKind}
        heading={heading}
        walkReset={walkReset}
        onArrived={onArrived}
        onLeft={onLeft}
        onReady={onReady}
      />

      {/*
        The curtain.

        Used when a continuous camera move would pass through something
        solid, or when the mode change has to put the roof back on. The
        camera changes behind it, so nothing is ever animated through a
        wall. Shell-coloured rather than black: a product configurator that
        blinks to black reads as a page load.

        It sits ABOVE the canvas and the markers and BELOW the interface.
        The 3D view is what changes; the header, the configuration rail and
        the price have not moved, and fading those would say that they had.
      */}
      <div
        data-testid="curtain"
        data-why={why}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15] bg-shell"
        style={{
          opacity: curtain ? 1 : 0,
          transition: `opacity ${curtain ? FADE_OUT : FADE_IN}ms ease-${curtain ? 'in' : 'out'}`,
        }}
      />

      <SceneOverlay
        show={!presenting && hotspots}
        selected={selected}
        interior={inside || walk}
        changed={changeFocus?.parts}
        onSelect={setSelected}
      />

      {!kitReady && (
        <p className="pointer-events-none absolute inset-x-0 top-1/2 text-center text-sm text-neutral-600">
          {t('loading')}
        </p>
      )}

      {/* What just changed, named. Three of the five options alter something
          you cannot see from where you are standing. */}
      {message && !presenting && (
        <p
          data-testid="change-note"
          className="pointer-events-none absolute left-1/2 top-20 z-30 -translate-x-1/2 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-medium text-white shadow-lg md:left-[calc(50%-11rem)]"
        >
          {message}
        </p>
      )}

      {presenting && (
        <button
          type="button"
          data-testid="presentation-exit"
          onClick={() => setPresenting(false)}
          className="absolute right-4 top-4 z-40 rounded border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink shadow transition hover:bg-shell"
        >
          {t('presentationExit')}
        </button>
      )}

      <div
        className={`absolute inset-x-0 top-0 z-30 transition-opacity duration-300 ${
          presenting ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <Header />
      </div>

      {/* One panel, two shapes - a bottom sheet on a phone, the right rail
          from md up. Rendered ONCE: a second copy behind a breakpoint would
          put every control, and every test hook, in the DOM twice. */}
      <div
        // `options-panel` has been the harnesses' "the app is ready" hook
        // since Phase 00, so it stays - but on the OUTER panel, which is on
        // screen at every viewport. On the inner scroller it would be hidden
        // whenever the phone sheet is collapsed, and every harness that waits
        // for it to be visible would hang.
        data-testid="options-panel"
        className={`absolute z-30 flex flex-col border-line bg-surface transition-[transform,opacity] duration-300
          inset-x-0 bottom-0 max-h-[72dvh] border-t
          md:inset-x-auto md:bottom-0 md:right-0 md:top-16 md:max-h-none md:w-[22rem] md:border-l md:border-t-0 ${
            presenting ? 'pointer-events-none translate-y-full opacity-0 md:translate-y-0' : ''
          }`}
      >
        {/* The handle: a real button, because a bare drag target is invisible
            to a keyboard and to a screen reader. */}
        <button
          type="button"
          data-testid="sheet-toggle"
          aria-expanded={sheetOpen}
          aria-controls="options-panel"
          onClick={() => setSheetOpen(!sheetOpen)}
          className="flex w-full items-center justify-center gap-2 border-b border-line py-2 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-soft md:hidden"
        >
          <span aria-hidden="true" className="h-1 w-8 rounded-full bg-line" />
          <span>{sheetOpen ? t('hideOptions') : t('configuration')}</span>
        </button>

        <div
          id="options-panel"
          // overflow-hidden matters: without it the scroller's content spills
          // past the flex box and the price rail ends up printed over the last
          // card instead of under it.
          className={`min-h-0 flex-1 overflow-hidden ${sheetOpen ? 'block' : 'hidden'} md:block`}
        >
          <OptionsPanel />
        </div>

        <PriceRail onOpenSummary={() => setSummaryOpen(true)} />
      </div>

      {/* What the customer is looking at. Bottom-left of the free area, clear
          of the viewer controls and of the panel. */}
      {selected && !presenting && (
        <div className="pointer-events-none absolute bottom-[8.5rem] left-3 z-30 md:bottom-4 md:left-5">
          <ComponentDetail
            part={selected}
            canOpen={selectedLeaf}
            isOpen={selectedLeaf ? swung.includes(selectedLeaf) : false}
            onToggleOpen={toggleOpen}
            onClose={() => setSelected(null)}
          />
        </div>
      )}

      {/* The interior toolbar: the way out, and the illustrative view. */}
      {inside && !presenting && (
        <div className="pointer-events-auto absolute left-3 top-20 z-30 w-[min(15rem,calc(100vw-1.5rem))] border border-line bg-surface p-2.5 md:left-5 md:top-24">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
            {t('interiorTitle')}
          </p>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              data-testid="explode"
              checked={exploded}
              onChange={(e) => setExploded(e.target.checked)}
              className="size-3.5 accent-[color:var(--color-ink)]"
            />
            {t('explode')}
          </label>
          {exploded && (
            <p data-testid="explode-note" className="mt-1.5 text-[11px] leading-snug text-request">
              {t('explodeNote')}
            </p>
          )}
          {/* The cutaway shows the layout from outside; this is the way
              to stand in it. Offered here because this is where a customer
              is already looking at the inside. */}
          <button
            type="button"
            data-testid="walk-enter"
            onClick={() => goTo('walk')}
            className="mt-2.5 w-full bg-ink px-3 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
          >
            {t('walkEnter')}
          </button>
          <button
            type="button"
            data-testid="interior-exit"
            onClick={() => goTo('exterior')}
            className="mt-1.5 w-full border border-line px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-shell"
          >
            {t('interiorExit')}
          </button>
        </div>
      )}

      {/* The interior tour: where you are, what there is to look at, and
          the way out. Persistent, because a customer who cannot find the
          exit is stuck inside a chicken coop. */}
      {walk && !presenting && (
        <div
          data-testid="walk-panel"
          className="pointer-events-auto absolute left-3 top-20 z-30 w-[min(16rem,calc(100vw-1.5rem))] border border-line bg-surface/95 p-2.5 md:left-5 md:top-24"
        >
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
            {t('walkTitle')}
          </p>
          {/* The measurement, said out loud. Both numbers come from
              blender/viewpoints.py; neither was chosen. */}
          <p data-testid="walk-where" className="mb-2 text-[11px] leading-snug text-ink-soft">
            {t('walkWhere')
              .replace('{eye}', WALK.eye.toLocaleString(locale, { minimumFractionDigits: 2 }))
              .replace('{head}', WALK.headroom.toLocaleString(locale, { maximumFractionDigits: 2 }))}
          </p>
          <p className="mb-1.5 text-[11px] font-medium text-ink">{t('walkLook')}</p>
          <div className="flex flex-wrap gap-1">
            {LOOKS.map((l: Look) => (
              <button
                key={l.key}
                type="button"
                data-testid="walk-look"
                data-value={l.key}
                onClick={() => lookAt(l)}
                className="border border-line px-2 py-1 text-[11px] text-ink transition hover:bg-shell"
              >
                {t(l.key as StringKey)}
              </button>
            ))}
          </div>
          <button
            type="button"
            data-testid="walk-reset"
            onClick={() => setWalkReset((n) => n + 1)}
            className="mt-2 w-full border border-line px-2 py-1 text-[11px] text-ink transition hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {t('walkResetView')}
          </button>
          {!shown.includes('light') && (
            <p data-testid="walk-no-lamp" className="mt-2 text-[11px] leading-snug text-request">
              {t('walkNoLamp')}
            </p>
          )}
          <p className="mt-2 text-[11px] leading-snug text-ink-soft">{t('walkHint')}</p>
          <button
            type="button"
            data-testid="walk-exit"
            onClick={() => goTo(cameFrom.current)}
            className="mt-2.5 w-full border border-line px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-shell"
          >
            {t('walkExit')}
          </button>
        </div>
      )}

      {/* Centred on the free area, not on the window: the rail takes 22rem
          on a desktop and the sheet takes the foot of a phone. */}
      <div
        className={`pointer-events-none absolute bottom-[8.5rem] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-300 md:bottom-4 md:left-[calc(50%-11rem)] ${
          presenting || sheetOpen ? 'pointer-events-none opacity-0 md:opacity-100' : 'opacity-100'
        }`}
      >
        {presenterOpen && (
          <Presenter openable={leaves} onReview={() => setSummaryOpen(true)} />
        )}
        <OpenControls openable={leaves} hinges={hinges} />
        <ViewButtons mode={mode} busy={busy} onMode={goTo} />
      </div>

      {summaryOpen && <Summary onClose={() => setSummaryOpen(false)} />}
    </main>
  )
}
