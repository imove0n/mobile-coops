/**
 * The one control that says the coop opens.
 *
 * Clicking the door is the real interaction, but nothing on screen tells
 * you that you can, and a customer will not go hunting for it on a green
 * box. So: a button that swings everything at once, and a caption that
 * names whatever the pointer is over.
 *
 * The caption doubles as the discovery hint. With nothing under the pointer
 * it reads "the door, the hatches and the nest lid can be clicked"; the
 * moment one is, it reads that part's name instead.
 */
import { useConfigStore } from '../store/useConfigStore'
import { useT, type StringKey } from '../i18n'
import type { Hinges } from '../logic/openings'

interface Props {
  /** Leaves that are on the coop in this configuration. */
  openable: readonly string[]
  hinges: Hinges
}

export function OpenControls({ openable, hinges }: Props) {
  const t = useT()
  const open = useConfigStore((s) => s.open)
  const setOpen = useConfigStore((s) => s.setOpen)
  const pointing = useConfigStore((s) => s.pointing)

  if (!openable.length) return null

  // "All open" means every leaf that is actually on the coop. Counting the
  // whole open list instead would never reach all-open, because it can hold
  // a leaf that an option has since swapped away.
  const allOpen = openable.every((p) => open.includes(p))
  const label = pointing ? hinges.byLeaf.get(pointing)?.label : null

  return (
    <div className="pointer-events-none flex flex-col items-center gap-1.5">
      <p
        data-testid="open-caption"
        className="rounded-full bg-neutral-900/70 px-2.5 py-1 text-[11px] text-white backdrop-blur"
      >
        {label ? t(label as StringKey) : t('openHint')}
      </p>
      <button
        type="button"
        data-testid="open-all"
        aria-pressed={allOpen}
        onClick={() => setOpen(allOpen ? [] : openable)}
        className="pointer-events-auto rounded-xl bg-white/95 px-3 py-1.5 text-xs text-neutral-700 shadow-lg backdrop-blur transition hover:bg-white"
      >
        {allOpen ? t('closeAll') : t('openAll')}
      </button>
    </div>
  )
}
