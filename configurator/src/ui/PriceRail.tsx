/**
 * The running total, always visible, and the way into the summary.
 *
 * The honest-pricing machinery was the best thing in the app and it was
 * hiding in a small green button in a corner. It says the same three things
 * it always said - the floor, how many lines are unpriced, and which ones -
 * but now where a customer is looking.
 *
 * quote() and headline() are untouched: this is presentation.
 */
import { formatEuro, headline, quote } from '../logic/pricing'
import { useConfigStore } from '../store/useConfigStore'
import { useLocale, useT } from '../i18n'

export function PriceRail({ onOpenSummary }: { onOpenSummary: () => void }) {
  const t = useT()
  const locale = useLocale()
  const config = useConfigStore((s) => s.config)
  const q = quote(config)
  const head = headline(q)

  return (
    <div className="flex w-full items-center gap-3 border-t border-line bg-surface px-3 py-2.5 md:px-5">
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-[0.08em] text-ink-soft/70">
          {t('subtotal')}
        </p>
        <p className="truncate text-base font-semibold tabular-nums text-ink">
          {head.kind === 'request' ? (
            <span className="text-request">{t('onRequest')}</span>
          ) : (
            <>
              {head.kind === 'from' && (
                <span className="mr-1 text-xs font-normal text-ink-soft">{t('from')}</span>
              )}
              {formatEuro(head.value, locale)}
            </>
          )}
        </p>
        {q.incomplete && (
          <p className="truncate text-[11px] text-request" data-testid="rail-on-request">
            {t('plusOnRequest', { n: q.onRequest.length })}
          </p>
        )}
      </div>

      <button
        type="button"
        data-testid="open-summary"
        onClick={onOpenSummary}
        className="shrink-0 bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-ink-soft"
      >
        {t('summary')}
      </button>
    </div>
  )
}
