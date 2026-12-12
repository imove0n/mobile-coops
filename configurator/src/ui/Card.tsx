/**
 * One selection card: pack, running gear or accessory.
 *
 * The Phase 01 audit found three equally-weighted lists in one white rail -
 * the 7,500 euro pack decision looked exactly like the nest slider. A card
 * carries the thing's own picture, its name, one line about it, and its price
 * state, so the weight of each decision is visible before it is read.
 *
 * The picture is an ORIGINAL render from blender/render_cards.py. Huehnerbaron's
 * photographs are theirs and are not shipped; rendering our own also means the
 * card always shows the geometry the viewer is about to draw.
 */
import type { ReactNode } from 'react'

interface Props {
  /**
   * Stable hook for the screenshot harness.
   *
   * Omitted for accessories: there the WRAPPER carries `data-value`, because
   * the harnesses have addressed `[data-value="skirt"] input` since Phase 00
   * and that selector needs the hook to be an ancestor of the checkbox. Two
   * elements with the same `data-value` in one subtree is an ambiguity that
   * costs an afternoon to debug.
   */
  value?: string
  name: string
  blurb?: string
  /** Rendered card image, from /cards. */
  image?: string
  selected: boolean
  /** Covered by the chosen pack: shown, ticked, and not chargeable. */
  included?: boolean
  disabled?: boolean
  /** Price, or the on-request state. */
  price: ReactNode
  /** Small note under the name - "Standard", "im Paket enthalten". */
  note?: ReactNode
  onSelect?: () => void
  onHover?: (on: boolean) => void
  /** Checkbox semantics for accessories, radio for packs and running gear. */
  role?: 'radio' | 'checkbox'
  /**
   * `div` makes the card purely visual, for the accessories: there a real
   * checkbox lies over it and takes the interaction. That checkbox has been
   * the harnesses' hook since Phase 00 and must stay clickable, which it
   * cannot be if a button is sitting on top of it.
   */
  as?: 'button' | 'div'
}

export function Card({
  value,
  name,
  blurb,
  image,
  selected,
  included = false,
  disabled = false,
  price,
  note,
  onSelect,
  onHover,
  role = 'radio',
  as = 'button',
}: Props) {
  const on = selected || included
  const Tag = as
  const interactive = as === 'button'
  return (
    <Tag
      {...(interactive
        ? {
            type: 'button' as const,
            role,
            'aria-checked': on,
            'aria-disabled': disabled || undefined,
            disabled,
            onClick: onSelect,
          }
        : { 'aria-hidden': true })}
      data-value={value}
      onPointerEnter={() => onHover?.(true)}
      onPointerLeave={() => onHover?.(false)}
      className={`group relative flex w-full gap-3 border p-2 text-left transition ${
        on ? 'border-ink bg-shell' : 'border-line bg-surface hover:border-ink-soft'
      } ${disabled ? 'cursor-default opacity-75' : 'cursor-pointer'}`}
    >
      {/* The selected marker: the one place brand red is used. */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-[3px] transition ${
          on ? 'bg-brand' : 'bg-transparent'
        }`}
      />

      {image && (
        <img
          src={image}
          alt=""
          loading="lazy"
          width={640}
          height={480}
          className="h-16 w-[5.5rem] shrink-0 object-cover"
        />
      )}

      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          {/* Two lines, not an ellipsis: German compounds are long -
              "Raubtierschutz-Boden" truncated to "Raubtierschutz-Bo..." -
              and the default language must not be the one that loses words. */}
          <span className="text-sm font-semibold leading-tight text-ink">{name}</span>
          <span className="shrink-0 text-xs tabular-nums">{price}</span>
        </span>
        {note && <span className="mt-0.5 block text-[11px] text-ink-soft">{note}</span>}
        {blurb && (
          <span className="mt-1 block text-xs leading-snug text-ink-soft/80">{blurb}</span>
        )}
      </span>
    </Tag>
  )
}
