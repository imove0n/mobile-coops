/**
 * The product header.
 *
 * A machine that costs 7,500 euro should say what it is at the top of the
 * page. Before this it was a 14 px line in a floating translucent bar - the
 * Phase 01 audit's UX-13 - and the first thing a customer read was a row of
 * grey buttons.
 *
 * Solid white on a hairline border, not frosted glass: the blueprint rules
 * out glassmorphism, and a translucent bar over a moving 3D scene is also
 * simply hard to read.
 */
import { useState } from 'react'
import { MODEL } from '../logic/catalogue'
import { encodeConfig, shareUrl } from '../logic/share'
import { useConfigStore } from '../store/useConfigStore'
import { useLocale, useLocaleStore, useT } from '../i18n'

export function Header() {
  const t = useT()
  const locale = useLocale()
  const setLocale = useLocaleStore((s) => s.setLocale)
  const config = useConfigStore((s) => s.config)
  const reset = useConfigStore((s) => s.reset)
  const [copied, setCopied] = useState(false)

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
    <header className="flex h-14 w-full items-center gap-3 border-b border-line bg-surface px-3 md:h-16 md:px-5">
      <div className="mr-auto min-w-0">
        <h1 className="truncate text-sm font-semibold tracking-tight text-ink md:text-base">
          {MODEL.name}
        </h1>
        <p className="truncate text-[11px] text-ink-soft md:text-xs">
          {t('subtitle', { n: MODEL.hens.freeRange })} · {MODEL.area.toLocaleString(locale)} m²
        </p>
      </div>

      <div
        className="flex overflow-hidden rounded border border-line text-[11px]"
        data-testid="locale"
      >
        {(['de', 'en'] as const).map((l) => (
          <button
            key={l}
            type="button"
            data-value={l}
            aria-pressed={locale === l}
            onClick={() => setLocale(l)}
            className={`px-2 py-1 uppercase transition ${
              locale === l ? 'bg-ink text-white' : 'text-ink-soft hover:bg-shell'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={copy}
          data-testid="share"
          className="rounded border border-line px-2.5 py-1.5 text-xs text-ink transition hover:bg-shell"
        >
          {copied ? t('copied') : t('share')}
        </button>
        {/* What was copied, in the readable form the encoding was chosen for:
            a salesperson pasting this into an email can see what it says. */}
        {copied && (
          <p
            data-testid="share-contains"
            className="absolute right-0 top-full z-40 mt-1 whitespace-nowrap border border-line bg-surface px-2 py-1 text-[11px] text-ink-soft shadow-sm"
          >
            {t('shareContains', { code: encodeConfig(config) })}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={reset}
        data-testid="reset"
        className="hidden rounded border border-line px-2.5 py-1.5 text-xs text-ink transition hover:bg-shell sm:block"
      >
        {t('reset')}
      </button>
    </header>
  )
}
