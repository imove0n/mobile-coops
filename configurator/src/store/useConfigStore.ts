/**
 * The configuration, and the view state around it.
 *
 * Small enough that it is all one store. The only rule with any teeth is
 * `setPack`: moving DOWN from Elite must not silently drop the options the
 * Elite pack was supplying, because the customer still sees them ticked.
 * They are carried over as paid extras instead.
 */
import { create } from 'zustand'
import { optionsIncludedIn } from '../logic/catalogue'
import { DEFAULT_CONFIG, type Config, type OptionId, type PackId, type RunningId } from '../logic/types'

export type ViewPreset = 'iso' | 'front' | 'side' | 'top' | 'inside'

interface State {
  config: Config
  view: ViewPreset
  /** Which option the pointer is over, so the scene can highlight its part. */
  hovered: OptionId | null

  setPack: (pack: PackId) => void
  setRunning: (running: RunningId) => void
  toggleOption: (id: OptionId) => void
  setConfig: (config: Config) => void
  setView: (view: ViewPreset) => void
  setHovered: (id: OptionId | null) => void
  reset: () => void
}

export const useConfigStore = create<State>((set) => ({
  config: DEFAULT_CONFIG,
  view: 'iso',
  hovered: null,

  setPack: (pack) =>
    set((s) => {
      // Anything the OLD pack was giving away and the new one is not stays
      // on the coop as an explicit extra, rather than vanishing when the
      // customer only meant to change pack.
      const wasFree = optionsIncludedIn(s.config.pack)
      const nowFree = optionsIncludedIn(pack)
      const carried = wasFree.filter((id) => !nowFree.includes(id))
      const options = [...new Set([...s.config.options, ...carried])].filter(
        (id) => !nowFree.includes(id),
      )
      return { config: { ...s.config, pack, options } }
    }),

  setRunning: (running) => set((s) => ({ config: { ...s.config, running } })),

  toggleOption: (id) =>
    set((s) => {
      // An option the pack already includes is not the customer's to untick;
      // the checkbox is disabled, but guard here too so a shared link or a
      // keyboard path cannot get the config into a state the UI cannot show.
      if (optionsIncludedIn(s.config.pack).includes(id)) return s
      const has = s.config.options.includes(id)
      return {
        config: {
          ...s.config,
          options: has
            ? s.config.options.filter((o) => o !== id)
            : [...s.config.options, id],
        },
      }
    }),

  setConfig: (config) => set({ config }),
  setView: (view) => set({ view }),
  setHovered: (hovered) => set({ hovered }),
  reset: () => set({ config: DEFAULT_CONFIG }),
}))
