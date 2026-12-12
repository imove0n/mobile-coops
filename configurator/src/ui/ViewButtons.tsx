/**
 * Camera presets. The first four are the ErnteMAXX planner's, so somebody
 * who has seen one planner already knows where to look. "Innen" is this
 * product's own: a coop is a closed box, and the nest, the droppings grid,
 * the perch ladder and the water tank are all inside it, so without this
 * nobody ever sees the half of the product they are mostly buying.
 */
import { useConfigStore, type ViewPreset } from '../store/useConfigStore'
import { useT, type StringKey } from '../i18n'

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

  return (
    <div
      data-testid="view-presets"
      className="pointer-events-auto flex items-center gap-0.5 rounded-xl bg-white/95 p-1 shadow-lg backdrop-blur"
    >
      {VIEWS.map((v) => (
        <button
          key={v.id}
          type="button"
          data-value={v.id}
          aria-pressed={view === v.id}
          onClick={() => setView(v.id)}
          className={`rounded-lg px-3 py-1.5 text-xs transition ${
            view === v.id ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          {t(v.key)}
        </button>
      ))}

      <span className="mx-0.5 h-4 w-px bg-neutral-200" aria-hidden="true" />

      {/* A way of looking, not a configuration: the interface steps back and
          the coop turns. For a tablet on a stand, or a screen share. */}
      <button
        type="button"
        data-testid="presentation"
        onClick={() => setPresenting(true)}
        title={t('presentation')}
        aria-label={t('presentation')}
        className="rounded-lg px-2.5 py-1.5 text-xs text-neutral-600 transition hover:bg-neutral-100"
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M2 8a6 6 0 0 1 10.2-4.3M14 8a6 6 0 0 1-10.2 4.3" strokeLinecap="round" />
          <path d="M12.6 1.6v2.4h-2.4M3.4 14.4V12h2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}
