/**
 * Title, language, share, and the way into the summary.
 */
import { useState } from 'react'
import { MODEL } from '../logic/catalogue'
import { formatEuro, headline, quote } from '../logic/pricing'
import { shareUrl } from '../logic/share'
import { useConfigStore } from '../store/useConfigStore'
import { useLocale, useLocaleStore, useT } from '../i18n'

export function TopBar({ onOpenSummary }: { onOpenSummary: () => void }) {
  const t = useT()
  const locale = useLocale()
  const setLocale = useLocaleStore((s) => s.setLocale)
  const config = useConfigStore((s) => s.config)
  const reset = useConfigStore((s) => s.reset)
  const [copied, setCopied] = useState(false)
  const q = quote(config)
  const head = headline(q)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(config))
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard needs a secure context and permission; the URL already
      // carries the configuration, so there is still a link to copy by hand.
    }
  }

  return (
    <div className="pointer-events-auto flex w-full flex-wrap items-center gap-2 rounded-xl bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
      <div className="mr-auto min-w-0">
        <h1 className="truncate text-sm font-semibold">{MODEL.name}</h1>
        <p className="truncate text-xs text-neutral-500">
          {t('subtitle', { n: MODEL.hens.freeRange })}
        </p>
      </div>

      <div className="flex rounded-lg border border-neutral-200 p-0.5 text-xs" data-testid="locale">
        {(['de', 'en'] as const).map((l) => (
          <button
            key={l}
            type="button"
            data-value={l}
            aria-pressed={locale === l}
            onClick={() => setLocale(l)}
            className={`rounded-md px-2 py-1 uppercase transition ${
              locale === l ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-100'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={copy}
        data-testid="share"
        className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs hover:bg-neutral-100"
      >
        {copied ? t('copied') : t('share')}
      </button>

      <button
        type="button"
        onClick={reset}
        data-testid="reset"
        className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs hover:bg-neutral-100"
      >
        {t('reset')}
      </button>

      <button
        type="button"
        onClick={onOpenSummary}
        data-testid="open-summary"
        className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
      >
        {head.kind === 'request'
          ? t('onRequest')
          : `${head.kind === 'from' ? `${t('from')} ` : ''}${formatEuro(head.value, locale)}`}
      </button>
    </div>
  )
}
