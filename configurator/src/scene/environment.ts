/**
 * The sky the metal reflects, generated in code.
 *
 * Phase 03 found this the hard way in Blender: a uniform world gives a metal
 * NOTHING to reflect, so roughness stops changing anything and galvanising
 * renders as painted aluminium whatever its values say. The first before/after
 * render pair came out nearly identical for exactly that reason. The fix there
 * was a ground-horizon-sky gradient, and this is the same fix for the browser.
 *
 * Generated on a canvas rather than fetched: drei's <Environment preset> pulls
 * an HDRI off a CDN, and this has to work offline, in a barn, and behind a
 * corporate proxy. A 2D gradient costs about 64 KB of GPU memory and no
 * network at all.
 *
 * Sampled from the product photographs (see DESIGN_BLUEPRINT.md 2.2): overcast
 * sky #cdc5c8 at the zenith, a brighter haze at the horizon, pasture below.
 */
import { CanvasTexture, EquirectangularReflectionMapping, SRGBColorSpace } from 'three'

export interface SkyStops {
  zenith: string
  horizonTop: string
  horizonBottom: string
  ground: string
}

export const OVERCAST: SkyStops = {
  zenith: '#7d8da4',
  horizonTop: '#c9cfd6',
  horizonBottom: '#9fa48f',
  ground: '#4a5338',
}

/**
 * An equirectangular gradient: latitude only, which is all a sky needs and
 * all a reflection will show on a surface this size.
 *
 * Narrow and tall on purpose. The texture is stretched around the whole
 * horizon, so horizontal resolution buys nothing - every column is identical -
 * while vertical resolution is what keeps the horizon line from banding.
 */
export function skyTexture(stops: SkyStops = OVERCAST): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 8
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height)
    g.addColorStop(0.0, stops.zenith)
    // The horizon sits at half height in an equirectangular map, and the band
    // either side of it is what a curved galvanised surface actually catches.
    g.addColorStop(0.46, stops.horizonTop)
    g.addColorStop(0.52, stops.horizonBottom)
    g.addColorStop(1.0, stops.ground)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  const tex = new CanvasTexture(canvas)
  tex.mapping = EquirectangularReflectionMapping
  tex.colorSpace = SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** A soft vertical wash for the page behind the coop. Not the environment. */
export function backdropTexture(stops: SkyStops = OVERCAST): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 8
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height)
    g.addColorStop(0.0, stops.zenith)
    g.addColorStop(0.75, stops.horizonTop)
    g.addColorStop(1.0, stops.horizonTop)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
