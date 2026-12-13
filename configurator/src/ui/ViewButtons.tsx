/**
 * Camera presets. The first four are the ErnteMAXX planner's, so somebody
 * who has seen one planner already knows where to look. "Innen" is this
 * product's own: a coop is a closed box, and the nest, the droppings grid,
 * the perch ladder and the water tank are all inside it, so without this
 * nobody ever sees the half of the product they are mostly buying.
 */
import { useEffect, useState } from 'react'
import { useConfigStore, type ViewPreset } from '../store/useConfigStore'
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
      className="shrink-0 rounded px-2.5 py-1.5 text-ink-soft transition hover:bg-shell"
    >
      <svg
        viewBox="0 0 16 16"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </button>
  )
}

const VIEWS: { id: ViewPreset; key: StringKey }[] = [
  { id: 'iso', key: 'viewIso' },
  { id: 'front', key: 'viewFront' },
  { id: 'side', key: 'viewSide' },
  { id: 'top', key: 'viewTop' },
  { id: 'inside', key: 'viewInside' },
]

export function ViewButtons() {
  const t = useT()
  const view = useConfigStore((s) => s.view)
  const setView = useConfigStore((s) => s.setView)
  const setPresenting = useConfigStore((s) => s.setPresenting)
  const resetView = useConfigStore((s) => s.resetView)
  const presenterOpen = useConfigStore((s) => s.presenterOpen)
  const setPresenterOpen = useConfigStore((s) => s.setPresenterOpen)
  const walk = useConfigStore((s) => s.walk)
  const setWalk = useConfigStore((s) => s.setWalk)
  const hotspots = useConfigStore((s) => s.hotspots)
  const setHotspots = useConfigStore((s) => s.setHotspots)
  const fullscreen = useFullscreen()

  return (
    <div
      data-testid="view-presets"
      // The bar has nine controls in it now, and nine did not fit on a 390 px
      // phone: "3D" was cut off one end and the presentation button the
      // other, and the page grew sideways around it. It scrolls instead of
      // spilling, so nothing is unreachable and nothing moves the layout.
      className="pointer-events-auto flex max-w-[calc(100vw-1.5rem)] items-center gap-0.5 overflow-x-auto rounded border border-line bg-surface p-1 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:max-w-none md:overflow-visible"
    >
      {VIEWS.map((v) => (
        <button
          key={v.id}
          type="button"
          data-value={v.id}
          aria-pressed={view === v.id && !walk}
          // Asking for a camera preset is asking to be outside looking at
          // the coop, so it is also the way out of the interior tour.
          onClick={() => {
            setWalk(false)
            setView(v.id)
          }}
          className={`shrink-0 rounded px-3 py-1.5 text-xs transition ${
            view === v.id && !walk ? 'bg-ink text-white' : 'text-ink-soft hover:bg-shell'
          }`}
        >
          {t(v.key)}
        </button>
      ))}

      {/* The third way of looking: not a camera preset, so it sits past the
          divider with the other modes rather than among them. A doorway
          with somebody in it. */}
      <IconButton
        testid="walk-toggle"
        label={t(walk ? 'walkExit' : 'walkEnter')}
        pressed={walk}
        onClick={() => setWalk(!walk)}
      >
        <path d="M4 2.5h6v11H4z" />
        <circle cx="7" cy="5.6" r="1.1" />
        <path d="M7 7v3M5.6 13.5 7 10l1.4 3.5M5.4 8.2h3.2" />
      </IconButton>

      <span className="mx-0.5 h-4 w-px shrink-0 bg-line" aria-hidden="true" />

      {/* Re-frame where we stand. Distinct from the Reset in the header,
          which puts the CONFIGURATION back; this only moves the camera. */}
      <IconButton testid="reset-view" label={t('viewReset')} onClick={resetView}>
        <path d="M13.5 8a5.5 5.5 0 1 1-1.8-4.1" />
        <path d="M13.8 1.8v2.6h-2.6" />
      </IconButton>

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

      {/* The markers, on or off. One marker in the way of the product is one
          too many, and the product is what is being sold - so putting them
          away has to be a control and not a trick. The icon is the marker
          itself, which is the only honest way to say what the button does. */}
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

      {/* A way of looking, not a configuration: the interface steps back and
          the coop turns. For a tablet on a stand, or a screen share. */}
      <IconButton
        testid="presentation"
        label={t('presentation')}
        onClick={() => setPresenting(true)}
      >
        <path d="M2 8a6 6 0 0 1 10.2-4.3M14 8a6 6 0 0 1-10.2 4.3" />
        <path d="M12.6 1.6v2.4h-2.4M3.4 14.4V12h2.4" />
      </IconButton>
    </div>
  )
}
