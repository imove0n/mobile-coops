/**
 * The configurations a presenter can land on, reproducibly.
 *
 * Every one is a REAL configuration: the pack ids, running gear and option
 * ids are the catalogue's own, and each is checked by presets.test.ts to
 * round-trip through the share encoding and to resolve to a legal part set.
 * Nothing here is a combination invented for a demo.
 *
 * The view a preset opens on is part of it - a preset that shows the interior
 * has to actually be in the interior - but it is a way of LOOKING, so it is
 * applied to the view state and never to the configuration.
 */
import type { Config } from './types'
import type { ViewPreset } from '../store/useConfigStore'

export interface Preset {
  id: string
  /** i18n key for the presenter's label. */
  name: string
  config: Config
  view: ViewPreset
  /** Open every leaf on arrival, for the mechanical demonstration. */
  open?: boolean
}

export const PRESETS: Preset[] = [
  {
    id: 'baseline',
    name: 'presetBaseline',
    // What ships as standard: the cheapest pack, on its runners.
    config: { pack: 'starter', running: 'skids', options: [] },
    view: 'iso',
  },
  {
    id: 'wheels',
    name: 'presetWheels',
    // The brief's default, and what "mobile" means to a buyer.
    config: { pack: 'pro', running: 'wheels', options: [] },
    view: 'iso',
  },
  {
    id: 'equipped',
    name: 'presetEquipped',
    // Elite already brings the driven pop hole and the photovoltaics, so
    // listing them here would be wrong: a pack-included option is not the
    // customer's to tick. Only the three it does NOT cover are named.
    config: {
      pack: 'elite',
      running: 'wheels',
      options: ['skirt', 'largeDoor', 'nestSlider'],
    },
    view: 'iso',
  },
  {
    id: 'interior',
    name: 'presetInterior',
    config: { pack: 'pro', running: 'wheels', options: ['nestSlider'] },
    view: 'inside',
  },
]

export const presetById = (id: string): Preset | undefined =>
  PRESETS.find((p) => p.id === id)
