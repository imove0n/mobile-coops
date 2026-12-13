/**
 * The components a customer can point at, and what is true about each.
 *
 * Every entry is a part that really exists in the kit - checked against
 * coop_kit.json's `parts` - and every description is sourced from the
 * research, not written to sound good. Where the research and the model
 * disagree the description says less rather than more: the spec calls the
 * perch ladder three steps and the model has five rungs, so the text names
 * the ladder and no number.
 *
 * NOT here, and the reason matters: the **bell drinker**. The spec lists
 * "100 l water tank + bell drinker, hoses and mounts" as one line, so
 * parts.py builds them as one part. It cannot have a hotspot of its own
 * without inventing a component; it is named in the tank's description
 * instead.
 */
import type { OptionId, RunningId } from '../logic/types'

/**
 * Which face of a part the marker sits on.
 *
 * The centre of a bounding box is the wrong place for anything modelled
 * twice: the two wheels share one box whose centre is under the floor, both
 * windows share one whose centre is inside the coop, and a marker there is
 * correctly judged to be behind a wall and hidden. Naming the face puts the
 * marker on the surface a customer is actually looking at, using the part's
 * own measured bounds rather than a number typed in here.
 *
 * Kit space, which is glTF's: +Y up, +Z the door wall, +X the drawbar wall.
 */
export type Face = 'centre' | 'x-' | 'x+' | 'y+' | 'z-' | 'z+'

export interface Component {
  /** Part name in the kit. The hotspot sits on this. */
  part: string
  /** Where on the part the marker sits. Default: the centre of its bounds. */
  face?: Face
  /** i18n keys. */
  name: string
  description: string
  /** The leaf this component opens, where the manifest has one. */
  opens?: string
  /** Where it comes from, for the "is this included?" line. */
  option?: OptionId
  running?: RunningId
  /** A pack token from product.json: these arrive with Pro and Elite. */
  pack?: 'power' | 'light'
  /** Inside the closed box: only reachable in the interior view. */
  interior?: boolean
  /**
   * Bolted to the outside of the shell, and not visible from within it.
   *
   * The interior view ghosts the walls so the fittings can be seen through
   * them - which also lets every marker on the far side of the coop show
   * through, and the running gear underneath it. Standing inside a coop you
   * cannot see its wheels, so in that view these are not shown at all.
   *
   * The openings are not on this list and should not be: a pop hole is a
   * hole, and it is a hole from both sides. Neither are the windows.
   */
  outside?: boolean
}

export const COMPONENTS: Component[] = [
  // ---------------------------------------------------------- openings --
  { part: 'door', face: 'z+', name: 'compDoor', description: 'compDoorD', opens: 'door_leaf' },
  {
    part: 'door_large',
    face: 'z+',
    name: 'compDoorLarge',
    description: 'compDoorLargeD',
    opens: 'door_large_leaf',
    option: 'largeDoor',
  },
  {
    part: 'egg_hatch',
    face: 'z+',
    name: 'compEggHatch',
    description: 'compEggHatchD',
    opens: 'egg_hatch_leaf',
  },
  { part: 'pop_hole', face: 'z-', name: 'compPopHole', description: 'compPopHoleD', opens: 'pop_hole_leaf' },
  {
    part: 'pop_hole_auto',
    face: 'x+',
    name: 'compPopHoleAuto',
    description: 'compPopHoleAutoD',
    opens: 'pop_hole_auto_leaf',
    option: 'autoPopHole',
  },

  // ---------------------------------------------------------- exterior --
  { part: 'windows', face: 'x-', name: 'compWindows', description: 'compWindowsD' },
  { part: 'wheels', face: 'z+', name: 'compWheels', description: 'compWheelsD', running: 'wheels', outside: true },
  { part: 'drawbar', face: 'x+', name: 'compDrawbar', description: 'compDrawbarD', running: 'wheels', outside: true },
  { part: 'skids', face: 'z+', name: 'compSkids', description: 'compSkidsD', outside: true },
  { part: 'skirt', face: 'z+', name: 'compSkirt', description: 'compSkirtD', option: 'skirt', outside: true },
  { part: 'solar', face: 'y+', name: 'compSolar', description: 'compSolarD', option: 'solar', outside: true },
  { part: 'light', face: 'z+', name: 'compLight', description: 'compLightD', pack: 'light', outside: true },
  { part: 'power', face: 'x+', name: 'compPower', description: 'compPowerD', pack: 'power', outside: true },

  // ---------------------------------------------------------- interior --
  {
    part: 'nest',
    name: 'compNest',
    description: 'compNestD',
    opens: 'nest_lid',
    interior: true,
  },
  { part: 'kotrost', name: 'compKotrost', description: 'compKotrostD', interior: true },
  { part: 'perches', name: 'compPerches', description: 'compPerchesD', interior: true },
  { part: 'feeder', name: 'compFeeder', description: 'compFeederD', interior: true },
  { part: 'water_tank', name: 'compTank', description: 'compTankD', interior: true },
  { part: 'nest_lever', name: 'compNestLever', description: 'compNestLeverD', interior: true },
  {
    part: 'nest_slider',
    name: 'compNestSlider',
    description: 'compNestSliderD',
    option: 'nestSlider',
    interior: true,
  },
]

export const componentOf = (part: string): Component | undefined =>
  COMPONENTS.find((c) => c.part === part)
