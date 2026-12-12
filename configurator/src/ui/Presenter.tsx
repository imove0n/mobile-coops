/**
 * The presenter's panel: a repeatable demonstration, one button at a time.
 *
 * Deliberately discreet - a small toggle, and a panel that only appears when
 * asked for. It is a way of DRIVING the configurator, not a second one: every
 * button here calls the same store actions a customer's clicks would, so a
 * preset lands on a configuration that is reachable in the ordinary way and
 * carries the ordinary share link.
 *
 * None of it is a sales integration. The review it opens is the same review,
 * and the request it can show is the same simulated one.
 */
import { PRESETS } from '../logic/presets'
import { useConfigStore } from '../store/useConfigStore'
import { useT, type StringKey } from '../i18n'

export function Presenter({
  onReview,
  openable,
}: {
  onReview: () => void
  /** Leaves on the coop right now, for the mechanical demonstration. */
  openable: readonly string[]
}) {
  const t = useT()
  const open = useConfigStore((s) => s.open)
  const setConfig = useConfigStore((s) => s.setConfig)
  const setView = useConfigStore((s) => s.setView)
  const setOpen = useConfigStore((s) => s.setOpen)
  const setSelected = useConfigStore((s) => s.setSelected)
  const setExploded = useConfigStore((s) => s.setExploded)
  const reset = useConfigStore((s) => s.reset)

  const load = (id: string) => {
    const preset = PRESETS.find((p) => p.id === id)
    if (!preset) return
    // Order matters: clear what the last demonstration left behind, then set
    // the configuration, then the way of looking at it.
    setSelected(null)
    setExploded(false)
    setOpen([])
    setConfig(preset.config)
    setView(preset.view)
  }

  const allOpen = openable.length > 0 && openable.every((p) => open.includes(p))

  const Btn = ({
    testid,
    label,
    onClick,
  }: {
    testid: string
    label: string
    onClick: () => void
  }) => (
    <button
      type="button"
      data-testid={testid}
      onClick={onClick}
      className="border border-line px-2 py-1.5 text-[11px] font-medium text-ink transition hover:bg-shell"
    >
      {label}
    </button>
  )

  return (
    <aside
      data-testid="presenter"
      aria-label={t('presenter')}
      className="pointer-events-auto w-[min(17rem,calc(100vw-1.5rem))] border border-line bg-surface p-2.5 shadow-lg"
    >
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
        {t('presets')}
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        {PRESETS.map((p) => (
          <Btn
            key={p.id}
            testid={`preset-${p.id}`}
            label={t(p.name as StringKey)}
            onClick={() => load(p.id)}
          />
        ))}
      </div>

      <p className="mb-2 mt-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
        {t('presenter')}
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        <Btn testid="demo-exterior" label={t('demoExterior')} onClick={() => setView('iso')} />
        <Btn testid="demo-interior" label={t('demoInterior')} onClick={() => setView('inside')} />
        <Btn
          testid="demo-animate"
          label={t('demoAnimate')}
          onClick={() => setOpen(allOpen ? [] : openable)}
        />
        <Btn testid="demo-review" label={t('demoReview')} onClick={onReview} />
        <Btn
          testid="demo-reset"
          label={t('demoReset')}
          onClick={() => {
            setSelected(null)
            setExploded(false)
            reset()
            setView('iso')
          }}
        />
      </div>
    </aside>
  )
}
