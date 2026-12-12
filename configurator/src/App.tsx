/**
 * The whole configurator.
 *
 * It opens straight onto the coop - there is no start screen to get past.
 * The configuration lives in the URL so it can be sent to a colleague, and
 * in localStorage so a refresh does not lose it. A shared link wins over the
 * saved copy: otherwise sending somebody a link would show them whatever
 * they last built instead of what was sent.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { optionById, packById, runningById } from './logic/catalogue'
import { hinges as readHinges, openable } from './logic/openings'
import { cutaway, resolveParts } from './logic/resolve'
import { configFromLocation, encodeConfig, loadLocal, saveLocal } from './logic/share'
import type { Config } from './logic/types'
import { Scene, type Focus } from './scene/Scene'
import { useManifest } from './scene/useKit'
import { useConfigStore } from './store/useConfigStore'
import { useLocale, useT } from './i18n'
import { OpenControls } from './ui/OpenControls'
import { SceneOverlay } from './ui/SceneOverlay'
import { OptionsPanel } from './ui/OptionsPanel'
import { Summary } from './ui/Summary'
import { TopBar } from './ui/TopBar'
import { ViewButtons } from './ui/ViewButtons'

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
  const [focus, setFocus] = useState<Focus | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const before = previous.current
    previous.current = config
    if (before === config) return

    // The parts themselves, so a pack that brings a part along is treated
    // exactly like an option that does. The lift is irrelevant here.
    const was = new Set(resolveParts(before, 0).parts)
    const now = new Set(resolveParts(config, 0).parts)
    const changed = [
      ...[...now].filter((p) => !was.has(p)),
      ...[...was].filter((p) => !now.has(p)),
    ]

    const added = config.options.filter((o) => !before.options.includes(o))
    const removed = before.options.filter((o) => !config.options.includes(o))
    let text: string | null = null
    if (added.length) text = t('optionAdded', { name: optionById(added[0]).name[locale] })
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
  const reframe = useConfigStore((s) => s.reframe)
  const setPresenting = useConfigStore((s) => s.setPresenting)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const { focus, message } = useChangeFeedback(config)

  usePersistence()

  // Escape is the way out of anything that has taken over the screen.
  useEffect(() => {
    if (!presenting) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setPresenting(false)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [presenting, setPresenting])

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
  // the roof off and glasses the walls without changing what was ordered,
  // so it is applied after resolveParts rather than inside it.
  const { parts: shown, ghost } = useMemo(
    () => cutaway(parts, view === 'inside'),
    [parts, view],
  )

  // Highlight only what the hovered option actually adds, and only if it
  // is already on the coop - otherwise hovering an unticked option would
  // light up nothing and look broken.
  const highlight = useMemo(() => {
    if (!hovered) return []
    return optionById(hovered).parts.filter((p) => shown.includes(p))
  }, [hovered, shown])

  // Which hinges exist comes from the kit, not from this file - see
  // logic/openings.ts. Which of them are on the coop depends on the
  // configuration: the large door and the driven pop hole each bring their
  // own leaf and take the standard one away.
  const hinges = useMemo(() => readHinges(manifest), [manifest])
  const leaves = useMemo(() => openable(shown, hinges), [shown, hinges])
  // A leaf left open by an option that has since been swapped away must not
  // keep its place in the list, or "all open" could never be reached.
  const swung = useMemo(() => open.filter((p) => leaves.includes(p)), [open, leaves])

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-neutral-200">
      <Scene
        parts={shown}
        lift={lift}
        highlight={highlight}
        ghost={ghost}
        view={view}
        hinges={hinges}
        open={swung}
        onToggleOpen={toggleOpen}
        onPoint={setPointing}
        focus={focus}
        presenting={presenting}
        reframe={reframe}
      />

      <SceneOverlay
        showHotspots={!presenting && leaves.length > 0}
        showLabels={view === 'inside'}
        open={swung}
        onToggleOpen={toggleOpen}
      />

      {!manifest && (
        <p className="pointer-events-none absolute inset-x-0 top-1/2 text-center text-sm text-neutral-600">
          {t('loading')}
        </p>
      )}

      {/* What just changed, named. Three of the five options alter something
          you cannot see from where you are standing. */}
      {message && !presenting && (
        <p
          data-testid="change-note"
          className="pointer-events-none absolute left-1/2 top-20 z-20 -translate-x-1/2 rounded-full bg-neutral-900/80 px-3 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur md:left-[calc(50%-9.75rem)]"
        >
          {message}
        </p>
      )}

      {presenting && (
        <button
          type="button"
          data-testid="presentation-exit"
          onClick={() => setPresenting(false)}
          className="absolute right-4 top-4 z-30 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-lg backdrop-blur transition hover:bg-white"
        >
          {t('presentationExit')}
        </button>
      )}

      <div
        className={`pointer-events-none absolute inset-x-0 top-0 flex items-start gap-2 p-3 transition-opacity duration-300 ${
          presenting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <TopBar onOpenSummary={() => setSummaryOpen(true)} />
      </div>

      {/* One panel, two shapes: bottom sheet on a phone, right rail from md. */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 transition-opacity duration-300 md:inset-x-auto md:right-0 md:top-0 md:p-3 md:pt-20 ${
          presenting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <OptionsPanel />
      </div>

      {/* Centred on the scene, not the window: the right rail takes 19.5rem
          on a desktop, and centring on the window hides these behind it. */}
      <div
        className={`pointer-events-none absolute bottom-[47dvh] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-300 md:bottom-4 md:left-[calc(50%-9.75rem)] ${
          presenting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <OpenControls openable={leaves} hinges={hinges} />
        <ViewButtons />
      </div>

      {summaryOpen && <Summary onClose={() => setSummaryOpen(false)} />}
    </main>
  )
}
