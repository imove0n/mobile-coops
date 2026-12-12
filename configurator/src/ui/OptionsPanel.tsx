/**
 * The three decisions, as cards.
 *
 * One panel, two shapes: a bottom sheet on a phone, the right rail from md up
 * - rendering it twice behind breakpoints would put every control in the DOM
 * twice, which breaks both labels and tests.
 *
 * The order is the order of the decision: the pack is the 7,500 euro choice
 * and comes first, at full weight; the accessories are last. The Phase 01
 * audit found all three as identical lists, so the nest slider looked like
 * the same kind of decision as the pack.
 */
import { OPTIONS, PACKS, RUNNING, optionsIncludedIn } from '../logic/catalogue'
import { formatEuro } from '../logic/pricing'
import type { OptionId } from '../logic/types'
import { useConfigStore } from '../store/useConfigStore'
import { useLocale, useT, type StringKey } from '../i18n'
import { Card } from './Card'

/** Card art, rendered from our own model. See blender/render_cards.py. */
const CARD = {
  starter: '/cards/pack-starter.webp',
  pro: '/cards/pack-pro.webp',
  elite: '/cards/pack-elite.webp',
  skids: '/cards/running-skids.webp',
  wheels: '/cards/running-wheels.webp',
  skirt: '/cards/opt-skirt.webp',
  autoPopHole: '/cards/opt-autoPopHole.webp',
  largeDoor: '/cards/opt-largeDoor.webp',
  solar: '/cards/opt-solar.webp',
  nestSlider: '/cards/opt-nestSlider.webp',
} as const

/** Pack tokens that are not options in their own right. */
const FEATURE: Record<string, StringKey> = {
  baseFittings: 'packBase',
  power: 'featPower',
  light: 'featLight',
}

function Price({ value, rrp }: { value: number | null; rrp?: number | null }) {
  const t = useT()
  const locale = useLocale()
  if (value === null) return <span className="text-request">{t('onRequest')}</span>
  if (value === 0) return null
  return (
    <span className="tabular-nums">
      {rrp ? (
        <span className="mr-1 font-normal text-ink-soft/50 line-through">
          {formatEuro(rrp, locale)}
        </span>
      ) : null}
      <span className="font-semibold">{formatEuro(value, locale)}</span>
    </span>
  )
}

function Section({
  step,
  title,
  children,
  testid,
}: {
  step: number
  title: string
  children: React.ReactNode
  testid?: string
}) {
  return (
    <section className="border-b border-line px-4 py-4 last:border-b-0">
      <h2 className="mb-2.5 flex items-baseline gap-2">
        <span className="text-[11px] font-semibold tabular-nums text-ink-soft/60">
          {step}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
          {title}
        </span>
      </h2>
      <div className="flex flex-col gap-1.5" data-testid={testid}>
        {children}
      </div>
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
      data-testid="options-list"
      className="scroll-contain h-full w-full overflow-y-auto bg-surface"
    >
      <Section step={1} title={t('pack')} testid="pack-choice">
        {PACKS.map((p, i) => {
          // What this pack adds over the one BELOW it, not over bare metal.
          // Listing Elite's full contents repeated everything in Pro and ran
          // to three lines, which tells a customer nothing about the choice
          // in front of them. The packs are a ladder; show the rung.
          const previous = new Set(i > 0 ? PACKS[i - 1].includes : [])
          const extras = p.includes
            .filter((f) => f !== 'baseFittings' && !previous.has(f))
            .map((f) =>
              FEATURE[f]
                ? t(FEATURE[f])
                : (OPTIONS.find((o) => o.id === f)?.name[locale] ?? f),
            )
          return (
            <Card
              key={p.id}
              value={p.id}
              name={p.name[locale]}
              image={CARD[p.id]}
              selected={config.pack === p.id}
              price={<Price value={p.price} rrp={p.rrp} />}
              note={extras.length ? t('packAdds', { list: extras.join(' · ') }) : t('packBase')}
              onSelect={() => setPack(p.id)}
            />
          )
        })}
      </Section>

      <Section step={2} title={t('running')} testid="running-choice">
        {RUNNING.map((r) => (
          <Card
            key={r.id}
            value={r.id}
            name={r.name[locale]}
            image={CARD[r.id]}
            selected={config.running === r.id}
            price={<Price value={r.price} />}
            note={
              r.id === 'skids' ? (
                <>
                  <span className="font-medium text-ink">{t('standard')}</span>
                  {' · '}
                  {t('runSkidsNote')}
                </>
              ) : (
                t('runWheelsNote')
              )
            }
            onSelect={() => setRunning(r.id)}
          />
        ))}
      </Section>

      <Section step={3} title={t('options')} testid="option-list">
        {OPTIONS.map((o) => {
          const included = includedHere.includes(o.id)
          const checked = included || config.options.includes(o.id as OptionId)
          return (
            <div
              key={o.id}
              data-value={o.id}
              className="relative"
              onPointerEnter={() => setHovered(o.id)}
              onPointerLeave={() => setHovered(null)}
            >
              {/* The real control, lying over the card and filling it. It is
                  the accessible checkbox AND the hook the harnesses have
                  driven since Phase 00 - a card-shaped button on top of it
                  would make both of those unclickable. */}
              <input
                type="checkbox"
                aria-label={o.name[locale]}
                checked={checked}
                disabled={included}
                onChange={() => toggleOption(o.id as OptionId)}
                className="absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-default"
              />
              <Card
                as="div"
                role="checkbox"
                name={o.name[locale]}
                blurb={o.blurb[locale]}
                image={CARD[o.id as keyof typeof CARD]}
                selected={checked}
                included={included}
                disabled={included}
                price={
                  included ? (
                    <span className="text-ink-soft">{t('included')}</span>
                  ) : (
                    <Price value={o.price} />
                  )
                }
                note={!o.visible ? t('interior') : undefined}
              />
            </div>
          )
        })}
      </Section>
    </div>
  )
}
