/**
 * Turning a configuration into the set of glTF parts to show.
 *
 * Every part is modelled in place in Blender, so there is no assembly here:
 * the answer is a set of names and one vertical offset. That offset exists
 * because the wheels lower to lift the runners clear of the ground, so
 * choosing them raises the whole coop - the figure comes out of the kit
 * manifest rather than being repeated here.
 */
import { optionById, optionsIncludedIn, packById, runningById } from './catalogue'
import type { Config, OptionId, PackId } from './types'

/** What is on the coop before any choice is made. Mirrors parts.BASE. */
export const BASE_PARTS = [
  'shell',
  'roof',
  // Each opening is TWO parts: a surround bolted to the wall and a leaf that
  // swings on it. Split in Blender so the configurator can open them - see
  // logic/openings.ts. A surround with no leaf is a hole, so the pair is
  // always added and removed together.
  'door',
  'door_leaf',
  'egg_hatch',
  'egg_hatch_leaf',
  'windows',
  'pop_hole',
  'pop_hole_leaf',
  // The driven door is an EXTRA, on the other wall, not a swap for the
  // flap: the flap is on every coop. So the only thing the option takes
  // away is the panel blanking the hole the driven door goes in.
  'auto_blank',
  'chassis',
  'skids',
  // The fittings. All four are labelled on the product's own CAD cutaway,
  // so they are standard equipment, not options.
  'nest',
  'nest_lid',
  'nest_lever',
  'kotrost',
  'perches',
  'feeder',
  'water_tank',
] as const

/** Parts a pack brings that are not options in their own right. */
const PACK_PART_TOKENS: Record<string, string[]> = {
  power: ['power'],
  light: ['light'],
}

/**
 * Every option in force: what the customer ticked, plus what the pack
 * already includes. A pack-included option is not an extra charge, but it
 * still has to appear on the coop.
 */
export function effectiveOptions(config: Config): OptionId[] {
  const fromPack = optionsIncludedIn(config.pack)
  return [...new Set([...fromPack, ...config.options])]
}

/** True when the pack covers it, so the summary shows it at no extra cost. */
export const isIncluded = (id: OptionId, pack: PackId): boolean =>
  optionsIncludedIn(pack).includes(id)

/**
 * The interior view, which is how anybody ever sees the fittings: the coop
 * is a closed box and the nest, the droppings grid, the perch ladder and
 * the tank are all inside it.
 *
 * It does what the product's own CAD cutaway does - takes the roof off and
 * looks down in - rather than exploding the model or cutting a hole in a
 * wall. The solar panel goes with the roof it is bolted to.
 *
 * The walls stay in the scene. They used to stay and turn to glass; since
 * Phase 03 the renderer instead CUTS AWAY whichever of them is between the
 * camera and the inside, and leaves the rest solid - see scene/cut.ts for
 * why, and qa/cutaway/before/ for what the glass looked like. Either way
 * the names below are the same set: the parts the interior view is allowed
 * to treat as the box rather than as its contents. Deleting them here
 * would leave the fittings floating in mid-air and would take the openings
 * out of the picture with them.
 */
/**
 * Taken off in the interior view. Exported so the renderer can FADE them
 * rather than drop them between one frame and the next; `cutaway()` itself is
 * unchanged, and still returns the set without them.
 */
export const CUTAWAY_HIDE = ['roof', 'solar']
/**
 * The box, as opposed to its contents.
 *
 * Exported so the renderer can attach the cutaway's clipping planes to
 * these parts ONCE, when the kit loads, instead of when the view opens.
 * three.js keys a shader on how many clipping planes its material has, so
 * attaching them on entry would rebuild every one of these materials in
 * the first frame of the transition.
 */
export const CUTAWAY_CUT = [
  'shell',
  'door',
  'door_leaf',
  'door_large',
  'door_large_leaf',
  'egg_hatch',
  'egg_hatch_leaf',
  'windows',
  'pop_hole',
  'pop_hole_leaf',
  'pop_hole_auto',
  'pop_hole_auto_leaf',
  'auto_blank',
  'skirt',
]

export interface Cutaway {
  parts: string[]
  /**
   * The box: walls, linings, floor, the openings through them and the
   * skirt. Shown, and the only parts the cut may take away. Never contains
   * a part that is not in `parts`.
   */
  cut: string[]
}

export function cutaway(parts: readonly string[], on: boolean): Cutaway {
  if (!on) return { parts: [...parts], cut: [] }
  const kept = parts.filter((p) => !CUTAWAY_HIDE.includes(p))
  return { parts: kept, cut: kept.filter((p) => CUTAWAY_CUT.includes(p)) }
}

export interface Resolved {
  parts: string[]
  /** Metres to raise the coop, so wheels meet the ground and skids clear it. */
  lift: number
}

export function resolveParts(config: Config, manifestLift: number): Resolved {
  const parts = new Set<string>(BASE_PARTS)

  for (const token of packById(config.pack).includes) {
    for (const p of PACK_PART_TOKENS[token] ?? []) parts.add(p)
  }

  for (const id of effectiveOptions(config)) {
    const opt = optionById(id)
    // Replacements first: a variant part stands IN PLACE of the standard
    // one, and adding both would leave two doors in one hole.
    for (const gone of opt.replaces ?? []) parts.delete(gone)
    for (const p of opt.parts) parts.add(p)
  }

  const running = runningById(config.running)
  for (const p of running.parts) parts.add(p)

  return {
    parts: [...parts].sort(),
    lift: running.lifts ? manifestLift : 0,
  }
}
