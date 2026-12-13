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
  /**
   * Leaves currently swung open, by part name.
   *
   * Deliberately NOT in `config`: whether the door happens to be open is a
   * way of LOOKING at the coop, like the camera preset. In the config it
   * would ride along in the shared link and the saved copy, so sending a
   * colleague a quote would also send them an open door.
   */
  open: string[]
  /** The part under the pointer in the 3D view, for the caption. */
  pointing: string | null
  /**
   * Presentation mode: the interface steps back and the coop turns slowly.
   *
   * View state, like `view` and `open`, and for the same reason: it is a way
   * of LOOKING at the coop. In `config` it would ride along in the shared
   * link, so sending a colleague a quote would also send them a slideshow.
   */
  presenting: boolean
  /**
   * Bumped to re-frame the camera where it stands.
   *
   * A counter rather than a boolean: "reset the view" has to work the second
   * time somebody presses it, and a flag that is already true says nothing.
   */
  reframe: number
  /**
   * The phone sheet. View state, and it has to be shared rather than local
   * because the CAMERA needs it: the coop is framed into whatever the sheet
   * is not covering, and that changes when the sheet opens.
   */
  sheetOpen: boolean
  /**
   * The component the customer is looking at, by part name.
   *
   * View state: it highlights, it moves the camera and it opens a panel, but
   * it changes nothing that was ordered and never reaches the share link.
   */
  selected: string | null
  /**
   * The exploded view: an illustrative way of LOOKING, nothing more.
   *
   * Presentation transforms only. Every part keeps its modelled position;
   * the offset is applied to a wrapper and zeroed again on the way out, so
   * the configuration, the manifest and the kit are all untouched.
   */
  exploded: boolean
  /** The presenter's panel. Discreet, and off unless asked for. */
  presenterOpen: boolean
  /**
   * Whether the component markers are offered at all.
   *
   * View state, like `view` and `open`: it changes nothing that was ordered
   * and never reaches the share link. On by default, because a customer who
   * does not know the markers exist cannot turn them on - but one marker in
   * the way of the product is one too many, so it has to be possible to put
   * them away, and the preference survives a change of view.
   */
  hotspots: boolean
  /**
   * The first-person interior: the customer standing inside the coop.
   *
   * A third way of LOOKING, beside the exterior presets and the cutaway,
   * and view state for the same reason as the rest: it changes nothing that
   * was ordered and never reaches the share link. Separate from `view`
   * because it does not frame the coop, it replaces the camera.
   */
  walk: boolean

  setPack: (pack: PackId) => void
  setRunning: (running: RunningId) => void
  toggleOption: (id: OptionId) => void
  setConfig: (config: Config) => void
  setView: (view: ViewPreset) => void
  setHovered: (id: OptionId | null) => void
  toggleOpen: (leaf: string) => void
  setOpen: (leaves: readonly string[]) => void
  setPointing: (part: string | null) => void
  setPresenting: (presenting: boolean) => void
  resetView: () => void
  setSheetOpen: (open: boolean) => void
  setSelected: (part: string | null) => void
  setExploded: (exploded: boolean) => void
  setPresenterOpen: (open: boolean) => void
  setHotspots: (on: boolean) => void
  setWalk: (on: boolean) => void
  reset: () => void
}

export const useConfigStore = create<State>((set) => ({
  config: DEFAULT_CONFIG,
  view: 'iso',
  hovered: null,
  open: [],
  pointing: null,
  presenting: false,
  reframe: 0,
  sheetOpen: false,
  selected: null,
  exploded: false,
  presenterOpen: false,
  hotspots: true,
  walk: false,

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

  toggleOpen: (leaf) =>
    set((s) => ({
      open: s.open.includes(leaf) ? s.open.filter((p) => p !== leaf) : [...s.open, leaf],
    })),
  setOpen: (leaves) => set({ open: [...leaves] }),
  setPointing: (pointing) => set({ pointing }),
  setPresenting: (presenting) => set({ presenting }),
  resetView: () => set((s) => ({ reframe: s.reframe + 1 })),
  setSheetOpen: (sheetOpen) => set({ sheetOpen }),
  setSelected: (selected) => set({ selected }),
  setExploded: (exploded) => set({ exploded }),
  setPresenterOpen: (presenterOpen) => set({ presenterOpen }),
  setHotspots: (hotspots) => set({ hotspots }),
  // Leaving the coop puts the exploded view away with it: it is a way of
  // looking at the fittings from outside and means nothing from within.
  setWalk: (walk) => set({ walk, exploded: false }),

  // Leaves swing shut too: a Reset that left the door hanging open would
  // not look like a reset.
  reset: () =>
    set((s) => ({
      config: DEFAULT_CONFIG,
      open: [],
      presenting: false,
      selected: null,
      // The coop comes back together, but the presenter's own panel stays
      // open: resetting the DEMO should not put the presenter's controls
      // away mid-demonstration.
      exploded: false,
      // The markers come back, for the same reason the door shuts: whoever
      // resets the demo should get the application as a customer first
      // meets it, not as the last person left it.
      hotspots: true,
  walk: false,
      reframe: s.reframe + 1,
    })),
}))
