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

  return (
    <div
      data-testid="view-presets"
      className="pointer-events-auto flex gap-0.5 rounded-xl bg-white/95 p-1 shadow-lg backdrop-blur"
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
    </div>
  )
}
