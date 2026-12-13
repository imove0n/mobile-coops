/**
 * The three ways of looking, and the angles within them.
 *
 * Top row: Außenansicht / Schnittansicht / Innenrundgang. A mode changes
 * what the coop IS on screen - solid, cut open, or around you - so the three
 * sit together as one control rather than being scattered between a list of
 * camera presets and an icon.
 *
 * Bottom row: the camera presets, which are angles on the coop from outside.
 * The first four are the ErnteMAXX planner's, so somebody who has seen one
 * planner already knows where to look. They are hidden in the other two
 * modes, where they would mean leaving: the cutaway is a single framed view
 * and the tour has no angles, it has headings.
 */
import { useEffect, useState } from 'react'
import { useConfigStore, type ViewPreset } from '../store/useConfigStore'
import type { ViewMode } from '../App'
import { useT, type StringKey } from '../i18n'

/** Fullscreen, where the browser allows it. */
function useFullscreen() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const read = () => setOn(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', read)
    read()
    return () => document.removeEventListener('fullscreenchange', read)
  }, [])
  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen?.().catch(() => {})
  }
  // iOS Safari has no Element.requestFullscreen; hide the control rather than
  // offer a button that does nothing.
  const supported =
    typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
  return { on, toggle, supported }
}

/** Everything in this bar takes keyboard focus and shows that it has it. */
const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function IconButton({
  testid,
  label,
  pressed,
  onClick,
  children,
}: {
  testid: string
  label: string
  pressed?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      data-testid={testid}
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      className={`shrink-0 rounded px-2.5 py-1.5 text-ink-soft transition hover:bg-shell ${FOCUS}`}
    >
      <Icon>{children}</Icon>
    </button>
  )
}

const VIEWS: { id: ViewPreset; key: StringKey }[] = [
  { id: 'iso', key: 'viewIso' },
  { id: 'front', key: 'viewFront' },
  { id: 'side', key: 'viewSide' },
  { id: 'top', key: 'viewTop' },
]

const MODES: { id: ViewMode; value: string; key: StringKey; icon: React.ReactNode }[] = [
  {
    id: 'exterior',
    value: 'exterior',
    key: 'modeExterior',
    // The coop, closed.
    icon: (
      <>
        <path d="M2.5 13.5V5.2l5.5-2.7 5.5 2.7v8.3z" />
        <path d="M6.2 13.5V8.6h3.6v4.9" />
      </>
    ),
  },
  {
    id: 'cutaway',
    value: 'inside',
    key: 'modeCutaway',
    // The same coop with the roof lifted off, which is what this mode does.
    icon: (
      <>
        <path d="M2.5 13.5V7h11v6.5z" />
        <path d="M2 4.2 8 1.6l6 2.6" strokeDasharray="2.2 1.8" />
        <path d="M6 13.5v-3h4v3" />
      </>
    ),
  },
  {
    id: 'walk',
    value: 'walk',
    key: 'modeWalk',
    // A doorway with somebody standing in it.
    icon: (
      <>
        <path d="M4 2.5h6v11H4z" />
        <circle cx="7" cy="5.6" r="1.1" />
        <path d="M7 7v3M5.6 13.5 7 10l1.4 3.5M5.4 8.2h3.2" />
      </>
    ),
  },
]

interface Props {
  mode: ViewMode
  /** True while a transition is running; the modes stop answering. */
  busy: boolean
  onMode: (mode: ViewMode) => void
}

export function ViewButtons({ mode, busy, onMode }: Props) {
  const t = useT()
  const view = useConfigStore((s) => s.view)
  const setView = useConfigStore((s) => s.setView)
  const setPresenting = useConfigStore((s) => s.setPresenting)
  const resetView = useConfigStore((s) => s.resetView)
  const presenterOpen = useConfigStore((s) => s.presenterOpen)
  const setPresenterOpen = useConfigStore((s) => s.setPresenterOpen)
  const hotspots = useConfigStore((s) => s.hotspots)
  const setHotspots = useConfigStore((s) => s.setHotspots)
  const fullscreen = useFullscreen()

  // The bar has grown to two rows and eleven controls, and eleven did not
  // fit on a 390 px phone: "3D" was cut off one end and the presentation
  // button the other, and the page grew sideways around it. Each row
  // scrolls instead of spilling, so nothing is unreachable.
  const row =
    'flex max-w-[calc(100vw-1.5rem)] items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:max-w-none md:overflow-visible'

  return (
    <div
      data-testid="view-presets"
      className="pointer-events-auto flex flex-col items-stretch gap-1 rounded border border-line bg-surface p-1 shadow-sm"
    >
      <div className={row} role="group" aria-label={t('modeExterior')} data-testid="view-modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            data-testid={`mode-${m.id}`}
            data-value={m.value}
            aria-pressed={mode === m.id}
            disabled={busy}
            onClick={() => onMode(m.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded px-2.5 py-1.5 text-xs transition disabled:opacity-60 ${FOCUS} ${
              mode === m.id ? 'bg-ink text-white' : 'text-ink-soft hover:bg-shell'
            }`}
          >
            <Icon>{m.icon}</Icon>
            {t(m.key)}
          </button>
        ))}
      </div>

      <div className={row}>
        {/* Angles, and only where an angle means anything.
            They belong to both modes that look at the coop from outside -
            picking one from the cutaway closes the coop and goes to that
            view, which is what it has always done. Inside they are gone:
            there is no angle on a room you are standing in, there are
            headings, and those are in the tour's own panel. */}
        {mode !== 'walk' &&
          VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              data-value={v.id}
              aria-pressed={view === v.id}
              onClick={() => setView(v.id)}
              className={`shrink-0 rounded px-3 py-1.5 text-xs transition ${FOCUS} ${
                view === v.id ? 'bg-ink text-white' : 'text-ink-soft hover:bg-shell'
              }`}
            >
              {t(v.key)}
            </button>
          ))}

        {mode !== 'walk' && (
          <span className="mx-0.5 h-4 w-px shrink-0 bg-line" aria-hidden="true" />
        )}

        {/* Re-frame where we stand. Distinct from the Reset in the header,
            which puts the CONFIGURATION back; this only moves the camera.
            Inside, the tour panel has its own. */}
        {mode !== 'walk' && (
          <IconButton testid="reset-view" label={t('viewReset')} onClick={resetView}>
            <path d="M13.5 8a5.5 5.5 0 1 1-1.8-4.1" />
            <path d="M13.8 1.8v2.6h-2.6" />
          </IconButton>
        )}

        {fullscreen.supported && (
          <IconButton
            testid="fullscreen"
            label={t(fullscreen.on ? 'fullscreenExit' : 'fullscreen')}
            pressed={fullscreen.on}
            onClick={fullscreen.toggle}
          >
            {fullscreen.on ? (
              <path d="M6 2.5V6H2.5M10 13.5V10h3.5M6 13.5V10H2.5M10 2.5V6h3.5" />
            ) : (
              <path d="M2.5 6V2.5H6M13.5 10v3.5H10M2.5 10v3.5H6M13.5 6V2.5H10" />
            )}
          </IconButton>
        )}

        {/* The markers, on or off. One marker in the way of the product is
            one too many, and the product is what is being sold - so putting
            them away has to be a control and not a trick. The icon is the
            marker itself, which is the only honest way to say what it does. */}
        <IconButton
          testid="hotspot-toggle"
          label={t(hotspots ? 'hotspotsHide' : 'hotspotsShow')}
          pressed={hotspots}
          onClick={() => setHotspots(!hotspots)}
        >
          <circle cx="8" cy="8" r="5.5" />
          {hotspots ? <path d="M8 5.6v4.8M5.6 8h4.8" /> : <path d="M3.5 12.5l9-9" />}
        </IconButton>

        {/* The presenter's panel: discreet, and only there when asked for. */}
        <IconButton
          testid="presenter-toggle"
          label={t('presenterOpen')}
          pressed={presenterOpen}
          onClick={() => setPresenterOpen(!presenterOpen)}
        >
          <rect x="2" y="3" width="12" height="8" rx="1" />
          <path d="M6.5 13.5h3M8 11v2.5" />
        </IconButton>

        {/* A way of looking, not a configuration: the interface steps back
            and the coop turns. For a tablet on a stand, or a screen share. */}
        <IconButton
          testid="presentation"
          label={t('presentation')}
          onClick={() => setPresenting(true)}
        >
          <path d="M2 8a6 6 0 0 1 10.2-4.3M14 8a6 6 0 0 1-10.2 4.3" />
          <path d="M12.6 1.6v2.4h-2.4M3.4 14.4V12h2.4" />
        </IconButton>
      </div>
    </div>
  )
}
