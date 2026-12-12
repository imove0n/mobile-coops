/**
 * What has been chosen, what it costs, and what is still unpriced.
 *
 * The unpriced part is the point. Hühnerbaron publishes a pack price and
 * nothing else, so a total here would be a guess dressed as a figure. The
 * subtotal is shown as a FLOOR, with every "auf Anfrage" line named, so
 * nobody reads it as the price of the thing they just configured.
 */
import { BASE_FITTINGS, MODEL, PACKS, PRICES_CAPTURED_ON, optionById } from '../logic/catalogue'
import { notesFor } from '../logic/notes'
import { formatEuro, headline, quote } from '../logic/pricing'
import { useConfigStore } from '../store/useConfigStore'
import { useLocale, useT } from '../i18n'

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1 text-sm">
      <dt className="text-neutral-500">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{value}</dd>
    </div>
  )
}

export function Summary({ onClose }: { onClose: () => void }) {
  const t = useT()
  const locale = useLocale()
  const config = useConfigStore((s) => s.config)
  const q = quote(config)
  const head = headline(q)

  const hens = `${MODEL.hens.freeRange} / ${MODEL.hens.organic}`
  // The second published figure, shown beside the first rather than instead
  // of it. product.json has carried both since Phase 00 and until now nothing
  // read them - which meant the interface quietly picked a side on a number
  // the manufacturer states two ways.
  const hensAlt = MODEL.hensConflict
    ? `${MODEL.hensAlt.freeRange} / ${MODEL.hensAlt.organic}`
    : null

  const notes = notesFor(config, {
    hens: MODEL.hens,
    hensAlt: MODEL.hensAlt,
    hensConflict: MODEL.hensConflict,
    packs: PACKS.map((p) => ({ id: p.id, price: p.price })),
  })

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('summary')}
        data-testid="summary"
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl md:rounded-2xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold">{t('summary')}</h2>
          <button
            type="button"
            onClick={onClose}
            data-testid="summary-close"
            className="rounded-lg px-3 py-1 text-sm text-neutral-500 hover:bg-neutral-100"
          >
            {t('close')}
          </button>
        </div>

        <ul className="mb-4">
          {q.lines.map((l) => (
            <li
              key={`${l.kind}:${l.id}`}
              className="flex items-baseline justify-between gap-4 border-b border-neutral-100 py-2 text-sm last:border-b-0"
            >
              <span>
                {l.name[locale]}
                {l.included && (
                  <span className="ml-2 text-xs text-emerald-700">{t('included')}</span>
                )}
                {!l.confirmed && (
                  <span className="ml-2 text-xs text-amber-700">({t('notConfirmed')})</span>
                )}
              </span>
              <span className="shrink-0 tabular-nums">
                {l.price === null ? (
                  <span className="text-amber-700">{t('onRequest')}</span>
                ) : l.price === 0 ? (
                  '—'
                ) : (
                  <>
                    {l.rrp && (
                      <span className="mr-1.5 text-neutral-400 line-through">
                        {formatEuro(l.rrp, locale)}
                      </span>
                    )}
                    {formatEuro(l.price, locale)}
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>

        <div className="rounded-xl bg-neutral-50 p-3">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-neutral-600">{t('subtotal')}</span>
            <span className="text-xl font-semibold tabular-nums" data-testid="subtotal">
              {head.kind === 'request' ? (
                <span className="text-base font-medium text-amber-700">{t('onRequest')}</span>
              ) : (
                <>
                  {head.kind === 'from' && (
                    <span className="mr-1 text-sm font-normal text-neutral-500">{t('from')}</span>
                  )}
                  {formatEuro(head.value, locale)}
                </>
              )}
            </span>
          </div>
          {q.incomplete && (
            <p className="mt-1 text-xs text-amber-700" data-testid="on-request-note">
              {t('plusOnRequest', { n: q.onRequest.length })}:{' '}
              {q.onRequest.map((l) => l.name[locale]).join(', ')}
            </p>
          )}
        </div>

        <h3 className="mb-1 mt-5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          {t('specs')}
        </h3>
        <dl className="divide-y divide-neutral-100">
          <Row
            label={t('hens')}
            value={
              hensAlt ? (
                <>
                  {hens}
                  <span className="ml-1.5 font-normal text-request">
                    {t('hensAlsoAlt', { b: hensAlt })}
                  </span>
                </>
              ) : (
                hens
              )
            }
          />
          <Row label={t('area')} value={`${MODEL.area.toLocaleString(locale)} m²`} />
          <Row
            label={t('bodySize')}
            value={`${MODEL.body.x} × ${MODEL.body.y} × ${MODEL.body.h} m`}
          />
          <Row label={t('footprint')} value={`${MODEL.footprint.x} × ${MODEL.footprint.y} m`} />
          <Row
            label={t('clearHeight')}
            value={`${MODEL.clear.front} / ${MODEL.clear.back} m`}
          />
          <Row label={t('weight')} value={`ca. ${MODEL.weightKg} kg`} />
          <Row label={t('panel')} value={`${MODEL.panelMm} mm`} />
          <Row label={t('floorSpec')} value={MODEL.floor} />
        </dl>

        <h3 className="mb-1 mt-5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          {t('fittings')}
        </h3>
        <ul className="list-inside list-disc text-sm text-neutral-600">
          {BASE_FITTINGS[locale].map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>

        {notes.length > 0 && (
          <>
            <h3 className="mb-1 mt-5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('notesTitle')}
            </h3>
            <ul data-testid="config-notes" className="flex flex-col gap-1.5">
              {notes.map((n) => (
                <li
                  key={n.id}
                  data-value={n.id}
                  className="border-l-2 border-request/40 pl-2 text-xs leading-snug text-neutral-600"
                >
                  {t(
                    n.text as Parameters<typeof t>[0],
                    n.id === 'price'
                      ? {
                          lo: formatEuro(Number(n.vars?.lo), locale),
                          hi: formatEuro(Number(n.vars?.hi), locale),
                        }
                      : n.id.startsWith('requires:')
                        ? { name: optionById(n.id.slice(9) as never).name[locale] }
                        : n.vars,
                  )}
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-5 text-xs leading-relaxed text-neutral-500">
          {t('priceCaveat', { date: PRICES_CAPTURED_ON })}
        </p>
      </div>
    </div>
  )
}
