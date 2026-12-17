/**
 * How each surface answers the light.
 *
 * The kit already carries base colour, roughness and metalness - Phase 03 set
 * those in Blender, where they belong, because glTF ships them and because the
 * .blend is the source of truth for what the product is made of. What glTF
 * does NOT carry is how a surface should respond to the environment around it,
 * and that is this file.
 *
 * Keyed by MATERIAL name, not part name: Blender's material names survive the
 * export, so `galvanised_mesh` is addressable wherever it is used, and a part
 * that is made of three materials gets three different answers. Anything not
 * listed keeps what the kit gave it.
 *
 * Nothing here changes a base colour. If a colour is wrong it is wrong in
 * materials.py, with the photograph beside it.
 */
import { DoubleSide, FrontSide, Mesh, MeshStandardMaterial, type Object3D, type Side } from 'three'

export interface Profile {
  /**
   * How strongly the surface mirrors the environment. The single most useful
   * number here: metalness and roughness only decide the SHAPE of a
   * reflection, and a metal with nothing to reflect renders as a dark smear
   * whatever its values say.
   */
  env?: number
  /** Only where the kit cannot express it: see `glazing`. */
  transparent?: boolean
  opacity?: number
  /** Glass has two faces worth drawing. */
  side?: Side
  /** Nudges, in the rare case the browser needs a different answer to Cycles. */
  roughness?: number
  /**
   * A multiplier on the base colour, for the rarer case still: a surface
   * whose DIRECT lighting lands differently here than in Cycles.
   *
   * Phase 06 measured one. Against the approved Blender render, where the
   * roof reads half the lit wall's value, the browser had it at 1.58 times -
   * three times too bright, on the largest surface in a three-quarter view.
   * It is not reflection and it is not ambient: switching the environment
   * off entirely moved it 13%, and the hemisphere light not at all. It is a
   * directional light with no falloff on an upward-facing surface.
   *
   * This compensates the RENDERER, not the product. The kit's albedo is
   * untouched, so the Blender renders, the exported GLB and the sampled
   * values all stay true; only what three draws is nudged, which is exactly
   * what this table was built for.
   */
  tint?: number
}

export const PROFILES: Record<string, Profile> = {
  // Painted steel: a satin coat reflects the sky, but softly.
  coop_green: { env: 0.55 },
  // UNCHANGED, and that is a finding rather than an omission. The roof
  // reads too pale at grazing angles against the approved Blender render -
  // 1.58 of the lit wall where Blender has 0.50 - and Phase 06 could not
  // move it: env 0.5 -> 0.22 -> 0.0 changed the measured value by nothing,
  // and a tint that scaled the albedo by 5 moved it 11%. Whatever is
  // lighting it is not this material's reflection, its ambient or its base
  // colour. Shipping a nudge that measures as a no-op would be worse than
  // leaving it, so it is left and written up open in
  // qa/photorealism/FINAL_VISUAL_AUDIT.md.
  roof_green: { env: 0.5 },
  handle_green: { env: 0.8 },

  // Galvanising. These four are why the environment had to be rebuilt: they
  // are metal, and metal is ONLY its reflection.
  galvanised: { env: 1.15 },
  galvanised_sheet: { env: 1.2 },
  galvanised_mesh: { env: 0.9 },
  galvanised_rim: { env: 1.25 },

  // Matte interior surfaces. A white lining that mirrors the sky looks like
  // enamel, and the panels are not enamel.
  panel_white: { env: 0.35 },
  // The ceiling: the same white as the linings, addressable on its
  // own so the cutaway can take the lid off. See scene/cut.ts.
  ceiling_white: { env: 0.35 },
  siebdruck: { env: 0.4 },
  kotrost: { env: 0.3 },
  perch_pine: { env: 0.25 },
  nest_turf: { env: 0.15 },
  nest_curtain: { env: 0.3 },
  // The perch ladder's stringers: white PAINTED steel, so glossier than the
  // matte wall lining but nowhere near galvanising.
  steel_white: { env: 0.6 },
  // The nest's coated ply lid and front.
  nest_board: { env: 0.35 },
  // The drinker's adjuster and the ceiling valve.
  fitting_yellow: { env: 0.5 },

  // Mouldings.
  tyre: { env: 0.25 },
  door_abs: { env: 0.5 },
  drinker_red: { env: 0.55 },
  water_tank: { env: 0.5 },
  cee_blue: { env: 0.6 },
  lamp_white: { env: 0.9 },
  lamp_seam: { env: 0.6 },
  pir_lens: { env: 0.8 },
  // The interior batten's diffuser: a lit-looking plastic tube, so it takes
  // very little from the environment and reads by its own value.
  lamp_diffuser: { env: 0.25 },
  // The window's sliding half is clear corrugated polycarbonate, not the
  // white steel panel this kit used to put there - 15-Q-Fenster.jpg. It is
  // shipped opaque and bright, which is how it reads from outside; real
  // transmission belongs with the glass, in PR-015.
  // Measured. Against the approved Blender render the sash sits at 0.30 of
  // the lit wall; the browser had it at 1.51 - five times too bright, a
  // flat white rectangle where Blender shows corrugation. env 1.0 -> 0.30,
  // roughness pinned at 0.24, and the tint below brings it to 0.33.
  // The sliding sash: CLEAR corrugated polycarbonate, shipped OPAQUE, with
  // its colour multiplied by 0.15 so its exterior reflection lands on the
  // photograph. From inside the first-person tour that makes it a dark
  // rectangle, which is G-010 and is a real defect.
  //
  // ALPHA IS NOT THE FIX, and Phase 02 measured why rather than assuming.
  // Made transparent, the sash went from 0.33 of the lit wall to 1.65 -
  // five times too bright - and lowering the opacity from 0.55 to 0.14
  // barely moved it, 1.65 to 1.67. What is behind the sash from a
  // three-quarter view is not the dark interior: it is the SKY, seen
  // straight through the window on the far wall. Alpha hands you that sky.
  //
  // The real sheet is translucent, not clear - it scatters, so it transmits
  // light without transmitting an image, and that is why the photograph
  // shows it dark from outside and it is bright from within. three.js can
  // do that with MeshPhysicalMaterial.transmission, which costs a render
  // target per frame for one 0.4 x 0.44 m pane. That is a performance
  // decision, not a modelling one, so it is written up and left for
  // approval rather than slipped in. See G-010.
  window_poly: { env: 0.30, roughness: 0.24, tint: 0.15 },
  // The lock case and key barrel. The only warm metal on the coop, so it
  // wants a touch more environment than the galvanising around it.
  lock_brass: { env: 1.3 },

  // Glass. The kit ships this opaque on purpose - see MATERIAL_ENHANCEMENT
  // M-01 - because until this release the interior view's ghosting forced
  // `transparent = false` on every material it touched, which would have
  // turned working glass solid after one visit to the interior. Coop.tsx now
  // restores a material to what it was rather than to a guess, so the glass
  // can be glass here, where the renderer can see what it costs.
  //
  // Alpha, not transmission: transmission in three.js means a second render
  // pass of the whole scene, and this is a 0.8 m pane seen against a dark
  // interior. It would cost a frame rate to be marginally more correct.
  glazing: { env: 1.4, transparent: true, opacity: 0.28, side: DoubleSide, roughness: 0.04 },

  // The PV module is glass over cells: the glossiest thing on the coop.
  pv_panel: { env: 1.3 },
  shadow: { env: 0.1 },
}

/** What a material looked like before anything touched it. */
export interface BaseState {
  transparent: boolean
  opacity: number
  depthWrite: boolean
  side: Side
  envMapIntensity: number
}

/**
 * Apply the profiles to one cloned part, and remember what each material was.
 *
 * The remembering is the important half. The interior view turns walls to
 * glass and back, and "back" has to mean *what it was*, not a hard-coded
 * opaque default - otherwise every genuinely transparent material in the kit
 * is destroyed the first time somebody looks inside.
 */
export function dressPart(node: Object3D): void {
  node.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of mats) {
      if (!(m instanceof MeshStandardMaterial)) continue
      const p = PROFILES[m.name]
      if (p) {
        if (p.env !== undefined) m.envMapIntensity = p.env
        if (p.roughness !== undefined) m.roughness = p.roughness
        if (p.tint !== undefined) m.color.multiplyScalar(p.tint)
        if (p.transparent) {
          m.transparent = true
          m.opacity = p.opacity ?? 1
          // Glass that writes depth hides whatever is behind it, which for a
          // window is the entire point of the window.
          m.depthWrite = false
        }
        if (p.side !== undefined) m.side = p.side
        m.needsUpdate = true
      }
      const base: BaseState = {
        transparent: m.transparent,
        opacity: m.opacity,
        depthWrite: m.depthWrite,
        side: m.side,
        envMapIntensity: m.envMapIntensity,
      }
      m.userData.base = base
    }
  })
}

/** The state a material should return to when the interior view is left. */
export function baseStateOf(m: MeshStandardMaterial): BaseState {
  return (m.userData.base as BaseState | undefined) ?? {
    transparent: false,
    opacity: 1,
    depthWrite: true,
    side: FrontSide,
    envMapIntensity: 1,
  }
}
