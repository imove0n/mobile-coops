/**
 * What the customer is looking at: name, what it is, where it comes from,
 * and - where the manifest has a hinge - the action that works it.
 *
 * Every description is sourced from the research (scene/components.ts says
 * from where). The availability line is derived from the catalogue, never
 * written by hand, so a component cannot claim to be included in a pack that
 * does not include it.
 */
import { optionById, packById } from '../logic/catalogue'
import { formatEuro } from '../logic/pricing'
import { componentOf } from '../scene/components'
import { useConfigStore } from '../store/useConfigStore'
import { useLocale, useT, type StringKey } from '../i18n'

export function ComponentDetail({
  part,
  canOpen,
  isOpen,
  onToggleOpen,
  onClose,
}: {
  part: string
  /** The leaf this component works, when it has one on the coop. */
  canOpen: string | null
  isOpen: boolean
  onToggleOpen: (leaf: string) => void
  onClose: () => void
}) {
  const t = useT()
  const locale = useLocale()
  const config = useConfigStore((s) => s.config)
  const c = componentOf(part)
  if (!c) return null

  // Where it comes from. Derived, so it cannot drift from what was ordered.
  let availability = t('availStandard')
  let price: string | null = null
  if (c.option) {
    const opt = optionById(c.option)
    const pack = packById(config.pack)
    const included = opt.includedIn?.includes(config.pack)
    availability = included
      ? t('availIncluded', { pack: pack.name[locale] })
      : t('availOption')
    price = opt.price === null ? t('onRequest') : formatEuro(opt.price, locale)
  } else if (c.running) {
    availability = t('availRunning')
  } else if (c.pack) {
    availability = t('availIncluded', { pack: packById(config.pack).name[locale] })
  }

  return (
    <aside
      data-testid="component-detail"
      data-value={part}
      className="pointer-events-auto w-[min(22rem,calc(100vw-1.5rem))] border border-line bg-surface p-3 shadow-lg"
    >
      <div className="mb-1 flex items-start justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">{t(c.name as StringKey)}</h2>
        <button
          type="button"
          data-testid="component-close"
          onClick={onClose}
          aria-label={t('componentClose')}
          className="-mr-1 -mt-1 rounded px-2 py-1 text-xs text-ink-soft transition hover:bg-shell"
        >
          ✕
        </button>
      </div>

      <p className="text-xs leading-snug text-ink-soft">{t(c.description as StringKey)}</p>

      <p className="mt-2 flex items-baseline justify-between gap-2 text-[11px]">
        <span className="uppercase tracking-[0.08em] text-ink-soft/70">{availability}</span>
        {price && <span className="font-medium text-request">{price}</span>}
      </p>

      {canOpen && (
        <button
          type="button"
          data-testid="component-open"
          onClick={() => onToggleOpen(canOpen)}
          className="mt-2.5 w-full bg-ink px-3 py-2 text-xs font-semibold text-white transition hover:bg-ink-soft"
        >
          {isOpen ? t('componentCloseOne') : t('componentOpenOne')}
        </button>
      )}
    </aside>
  )
}
