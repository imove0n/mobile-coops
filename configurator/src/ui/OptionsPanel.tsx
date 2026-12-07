/**
 * The choices: pack, running gear, options.
 *
 * On a phone this is a bottom sheet; from md up it is the right rail. One
 * component, two shapes - rendering it twice behind breakpoints would put
 * every control in the DOM twice, which breaks both labels and tests.
 */
import { OPTIONS, PACKS, RUNNING, optionsIncludedIn } from '../logic/catalogue'
import { formatEuro } from '../logic/pricing'
import type { OptionId } from '../logic/types'
import { useConfigStore } from '../store/useConfigStore'
import { useLocale, useT } from '../i18n'

function Price({ value, rrp }: { value: number | null; rrp?: number | null }) {
  const t = useT()
  const locale = useLocale()
  if (value === null) {
    return <span className="text-amber-700">{t('onRequest')}</span>
  }
  if (value === 0) return null
  return (
    <span className="tabular-nums">
      {rrp ? (
        <span className="mr-1 text-neutral-400 line-through">{formatEuro(rrp, locale)}</span>
      ) : null}
      {formatEuro(value, locale)}
    </span>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-neutral-200 px-4 py-3 last:border-b-0">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function OptionsPanel() {
  const t = useT()
  const locale = useLocale()
  const config = useConfigStore((s) => s.config)
  const setPack = useConfigStore((s) => s.setPack)
  const setRunning = useConfigStore((s) => s.setRunning)
  const toggleOption = useConfigStore((s) => s.toggleOption)
  const setHovered = useConfigStore((s) => s.setHovered)

  const includedHere = optionsIncludedIn(config.pack)

  return (
    <div
      data-testid="options-panel"
      className="pointer-events-auto max-h-[45dvh] w-full overflow-y-auto rounded-t-xl bg-white/95 shadow-xl backdrop-blur md:max-h-[calc(100dvh-7rem)] md:w-78 md:rounded-xl"
    >
      <Section title={t('pack')}>
        <div className="flex flex-col gap-1.5" data-testid="pack-choice">
          {PACKS.map((p) => {
            const on = config.pack === p.id
            return (
              <button
                key={p.id}
                type="button"
                data-value={p.id}
                aria-pressed={on}
                onClick={() => setPack(p.id)}
                className={`flex items-baseline justify-between rounded-lg border px-3 py-2 text-left text-sm transition ${
                  on
                    ? 'border-emerald-700 bg-emerald-50 font-medium text-emerald-900'
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <span>{p.name[locale]}</span>
                <Price value={p.price} rrp={p.rrp} />
              </button>
            )
          })}
        </div>
      </Section>

      <Section title={t('running')}>
        <div className="grid grid-cols-2 gap-1.5" data-testid="running-choice">
          {RUNNING.map((r) => {
            const on = config.running === r.id
            return (
              <button
                key={r.id}
                type="button"
                data-value={r.id}
                aria-pressed={on}
                onClick={() => setRunning(r.id)}
                className={`rounded-lg border px-3 py-2 text-sm transition ${
                  on
                    ? 'border-emerald-700 bg-emerald-50 font-medium text-emerald-900'
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <span className="block">{r.name[locale]}</span>
                <span className="block text-xs text-neutral-500">
                  <Price value={r.price} />
                </span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title={t('options')}>
        <ul className="flex flex-col gap-1" data-testid="option-list">
          {OPTIONS.map((o) => {
            const included = includedHere.includes(o.id)
            const checked = included || config.options.includes(o.id as OptionId)
            return (
              <li key={o.id}>
                <label
                  data-value={o.id}
                  onPointerEnter={() => setHovered(o.id)}
                  onPointerLeave={() => setHovered(null)}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-2 transition hover:bg-neutral-100 ${
                    included ? 'cursor-default opacity-80' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={included}
                    onChange={() => toggleOption(o.id as OptionId)}
                    className="mt-0.5 size-4 accent-emerald-700"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium">{o.name[locale]}</span>
                      <span className="shrink-0 text-xs">
                        {included ? (
                          <span className="text-emerald-700">{t('included')}</span>
                        ) : (
                          <Price value={o.price} />
                        )}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-neutral-500">
                      {o.blurb[locale]}
                    </span>
                    {!o.visible && (
                      <span className="mt-1 inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] text-neutral-500">
                        {t('interior')}
                      </span>
                    )}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </Section>
    </div>
  )
}
