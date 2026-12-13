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

/* ------------------------------------------------------------- studio -- */

/**
 * The studio environment, matching blender/studio.py.
 *
 * Phase 04 built a cyclorama and three lights in Blender and calibrated the
 * result against the manufacturer's own studio photograph. This is the same
 * room, as an equirectangular map a browser can reflect.
 *
 * TWO JOBS, and they are different. The latitude gradient is the AMBIENT
 * half: bright above, neutral at the horizon, darker below, which is what a
 * lit ceiling over an unlit floor actually looks like and what stops every
 * galvanised surface mirroring one flat value. The blobs are the SPECULAR
 * half: a studio's signature is a big soft rectangle reflected in metal, and
 * without one the zinc has a gradient to catch but no shape.
 *
 * Wider than the overcast sky, and for a reason. That texture is 8 px across
 * because a latitude gradient has nothing to say horizontally. A softbox
 * does, so this one is 256.
 *
 * DARKER than the Blender world, and that is not an inconsistency. In three
 * a prefiltered environment map supplies the diffuse ambient as well as the
 * specular, so a map bright enough to look like a studio floods the shaded
 * wall and flattens the product: the first version measured a lit:shade
 * contrast of 1.54 where the photograph has 3.85. The fix is the one a real
 * studio uses - dark walls, bright softboxes - so the gradient is low and
 * the blobs stay white.
 */
export const STUDIO: SkyStops = {
  zenith: '#8e8e92',
  horizonTop: '#808084',
  horizonBottom: '#6c6c70',
  ground: '#404044',
}

/** Where the key and the fill sit, as (u, v) on the equirect, and how big. */
const KEY = { u: 0.63, v: 0.26, rx: 0.14, ry: 0.13, rgb: '#ffffff' }
const FILL = { u: 0.13, v: 0.36, rx: 0.22, ry: 0.18, rgb: '#e9ecf2' }

export function studioTexture(stops: SkyStops = STUDIO): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height)
    g.addColorStop(0.0, stops.zenith)
    g.addColorStop(0.42, stops.horizonTop)
    g.addColorStop(0.52, stops.horizonBottom)
    g.addColorStop(1.0, stops.ground)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    for (const b of [KEY, FILL]) {
      const cx = b.u * canvas.width
      const cy = b.v * canvas.height
      const r = Math.max(b.rx * canvas.width, b.ry * canvas.height)
      const rad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
      rad.addColorStop(0.0, b.rgb)
      rad.addColorStop(0.55, b.rgb + '88')
      rad.addColorStop(1.0, b.rgb + '00')
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(1, (b.ry * canvas.height) / (b.rx * canvas.width))
      ctx.translate(-cx, -cy)
      ctx.fillStyle = rad
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
      ctx.restore()
    }
  }
  const tex = new CanvasTexture(canvas)
  tex.mapping = EquirectangularReflectionMapping
  tex.colorSpace = SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * The sweep behind the product: darker above, lighter where the coop stands.
 *
 * It is a vignette, not a sky. A cyclorama is lit from the front, so it
 * falls off towards the top of frame, and that fall-off is most of what
 * makes a product read as photographed rather than cut out.
 */
export function studioBackdrop(): CanvasTexture {
  const canvas = document.createElement('canvas')
  // SQUARE, not 8 x 256. three draws a plain-texture background with COVER
  // behaviour, so a tall thin gradient is scaled to the viewport's width and
  // almost all of it ends up off-screen - which put a hard dark stripe along
  // the top of the canvas and a flat wash everywhere else. A square texture
  // crops evenly and shows the middle 70% of the gradient on any viewport.
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height)
    // Darker than it looks, because scene.background goes THROUGH the tone
    // mapper: at exposure 1.75 an AgX curve lifts these a long way. The
    // first set measured 0.51 on screen where the Blender sweep measures
    // 0.05 in its vignette, which is why the browser read as a product cut
    // out onto white rather than photographed against a wall.
    g.addColorStop(0.0, '#2c2d30')
    g.addColorStop(0.55, '#6a6b6f')
    g.addColorStop(1.0, '#86878a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
