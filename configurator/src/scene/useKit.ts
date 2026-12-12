/**
 * Loading the coop kit.
 *
 * One GLB holds all 31 parts (125 KB with Draco), because the configurator
 * always wants the whole set - it shows and hides them rather than fetching
 * on demand, so thirty-one requests would buy nothing. There are no textures
 * to share either: every surface is flat PBR, which is also why the file is
 * this small. See blender/export.py.
 *
 * Draco is self-hosted in /public/draco rather than pulled off a CDN: the
 * decoder is ~200 KB and this has to work on a corporate network and offline
 * in a demo.
 */
import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo, useState } from 'react'
import { Mesh, type Object3D } from 'three'
import { dressPart } from './materials'

export const KIT_URL = '/models/coop_kit.glb'
export const MANIFEST_URL = '/models/coop_kit.json'
export const DRACO_PATH = '/draco/'

export interface Manifest {
  model: string
  parts: string[]
  base: string[]
  /** How far the coop rises when it stands on its wheels, in metres. */
  lift: number
  /** Every hinge, straight off the geometry. See logic/openings.ts. */
  openings?: import('../logic/openings').Opening[]
  body: { x: number; y: number }
  footprint: { x: number; y: number }
  clear: { front: number; back: number }
  drawbarReach: number
}

/**
 * Blender appends `.001` to a datablock when a name collides, and a rebuild
 * can leave that on an exported node. Parts are addressed by their real
 * names, so strip it rather than have a rebuild silently break lookups.
 */
const normalise = (name: string) => name.replace(/\.\d{3}$/, '')

export interface Kit {
  nodes: Map<string, Object3D>
  missing: (names: readonly string[]) => string[]
}

export function useKit(): Kit {
  const { scene } = useGLTF(KIT_URL, DRACO_PATH)

  return useMemo(() => {
    const nodes = new Map<string, Object3D>()
    for (const child of scene.children) {
      const name = normalise(child.name)
      if (!name) continue

      // Cloned, for two reasons. Rendering a node with <primitive> reparents
      // it, and useGLTF caches the scene across mounts, so showing and
      // hiding parts would mutate the cached original. And the clone gets
      // its OWN materials: Blender hands the same green to the shell, the
      // door and the hatch, so tinting one to highlight it would light up
      // every green surface on the coop.
      const copy = child.clone(true)
      copy.name = name
      copy.traverse((o) => {
        o.castShadow = true
        o.receiveShadow = true
        if (!(o instanceof Mesh)) return
        o.material = Array.isArray(o.material)
          ? o.material.map((m) => m.clone())
          : o.material.clone()
      })
      // How each surface answers the environment, and a record of what every
      // material was before anything touched it. The interior view needs that
      // record: "put it back" has to mean what it was, not an opaque guess.
      dressPart(copy)
      nodes.set(name, copy)
    }
    return { nodes, missing: (names) => names.filter((n) => !nodes.has(n)) }
  }, [scene])
}

/**
 * The manifest Blender wrote alongside the kit.
 *
 * The lift and the dimensions come from the same build that produced the
 * geometry, so changing a number in parts.py cannot leave the app quoting
 * the old one. Until it arrives the lift is 0, which shows the coop sitting
 * on its skids - the wrong answer for a moment, but never a broken one.
 */
export function useManifest(): Manifest | null {
  const [manifest, setManifest] = useState<Manifest | null>(null)
  useEffect(() => {
    let live = true
    fetch(MANIFEST_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => live && setManifest(m))
      .catch(() => live && setManifest(null))
    return () => {
      live = false
    }
  }, [])
  return manifest
}

useGLTF.preload(KIT_URL, DRACO_PATH)
