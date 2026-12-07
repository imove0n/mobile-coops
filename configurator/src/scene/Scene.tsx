/**
 * The canvas: ground, light, camera, and the coop.
 *
 * Lighting is hand-built rather than drei's <Environment preset>, which
 * fetches an HDRI from a CDN. This has to work on a corporate network and
 * offline in a demo, so a sun, a fill and a soft contact shadow it is.
 *
 * AXES. Blender is Z-up and the kit is exported with +Y up, so Blender's
 * -Y (the door wall) becomes three.js +Z. That is why "front" looks down
 * -Z onto the doors, and "side" looks along -X at the drawbar wall.
 */
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { PMREMGenerator, Vector3 } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Coop } from './Coop'
import { useKit } from './useKit'
import type { Hinges } from '../logic/openings'
import type { ViewPreset } from '../store/useConfigStore'

/** Where the camera sits for each preset, in metres. */
const EYE: Record<ViewPreset, [number, number, number]> = {
  // Far enough out that the deployed drawbar, which reaches 1.42 m past
  // the body, does not run off the edge or under the options rail.
  iso: [5.6, 3.4, 5.9],
  front: [0, 1.9, 7.2],
  side: [8.4, 1.9, 0],
  top: [0.01, 9.0, 0.01],
  // High and close, looking down into an open box - the angle the product's
  // own CAD cutaway is drawn from.
  inside: [3.2, 4.4, 3.4],
}

/**
  * What the camera looks at.
  *
  * Not the origin. With the drawbar folded out the coop is no longer the
  * whole object: it reaches 1.42 m past the runners on one side only, so
  * aiming at the body puts the hitch off the edge of the screen and under
  * the options rail. Aim at the middle of what is actually there.
  */
function aimAt(targetX: number) {
  return new Vector3(targetX, 1.1, 0)
}

function CameraRig({
  view,
  targetX,
  controls,
}: {
  view: ViewPreset
  targetX: number
  controls: React.RefObject<OrbitControlsImpl | null>
}) {
  const { camera } = useThree()
  useEffect(() => {
    const target = aimAt(targetX)
    const [x, y, z] = EYE[view]
    camera.position.set(x + targetX, y, z)
    camera.lookAt(target)
    const c = controls.current
    if (c) {
      c.target.copy(target)
      c.update()
    }
  }, [view, targetX, camera, controls])
  return null
}

/**
 * Something for the metal to reflect.
 *
 * The galvanised parts are metalness 0.9, and a metal with nothing around it
 * renders black - the feeder's hopper came out looking like cast iron. This
 * is still not drei's <Environment preset>, which fetches an HDRI from a
 * CDN: RoomEnvironment is generated in code and ships inside three, so it
 * works offline and behind a corporate proxy like the rest of this scene.
 */
function Reflections() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl)
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = target.texture
    // Low on purpose. The sun and the fill below still do the lighting;
    // this is here to be reflected, not to light the coop a second time.
    scene.environmentIntensity = 0.35
    return () => {
      scene.environment = null
      target.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

function Ground() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#5b6b3f" roughness={0.95} />
      </mesh>
      <ContactShadows
        position={[0, 0.004, 0]}
        scale={9}
        blur={2.2}
        opacity={0.5}
        far={3}
        resolution={1024}
      />
    </>
  )
}

/**
 * Nothing renders until the kit has loaded, and Suspense needs something
 * to suspend on. useKit does the suspending; this just gives it a home.
 */
function Loaded(props: CoopProps) {
  useKit()
  return <Coop {...props} />
}

type CoopProps = {
  parts: readonly string[]
  lift: number
  highlight: readonly string[]
  ghost: readonly string[]
  hinges: Hinges
  open: readonly string[]
  onToggleOpen: (leaf: string) => void
  onPoint: (part: string | null) => void
}

type Props = CoopProps & { view: ViewPreset }

/** Half the drawbar's reach: the deployed hitch pulls the centre this way. */
const DRAWBAR_SHIFT = 0.7

export function Scene({ view, ...coop }: Props) {
  const controls = useRef<OrbitControlsImpl | null>(null)
  const targetX = coop.parts.includes('drawbar') ? DRAWBAR_SHIFT : 0

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: EYE.iso, fov: 38, near: 0.1, far: 200 }}
      gl={{ antialias: true }}
      data-testid="scene"
    >
      <color attach="background" args={['#aeb9c4']} />
      <fog attach="fog" args={['#aeb9c4', 24, 70]} />

      {/* The body is a dark olive, so a shaded wall goes to near-black on
          the fill a pale product would need. Hence the strong hemisphere. */}
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#cfdcea', '#5a6a42', 1.5]} />
      <directionalLight
        position={[5.5, 8, 4]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      {/* A cool fill from the opposite side, so the shaded wall is not black. */}
      <directionalLight position={[-6, 3.5, -5]} intensity={0.9} color="#9fb6cc" />

      <Reflections />
      <Ground />

      <Suspense fallback={null}>
        <Loaded {...coop} />
      </Suspense>

      <CameraRig view={view} targetX={targetX} controls={controls} />
      <OrbitControls
        ref={controls}
        target={aimAt(targetX)}
        enablePan={false}
        minDistance={2.4}
        maxDistance={16}
        // Stop short of the horizon: below it you see the underside of the
        // ground plane, which looks like the model has fallen through.
        maxPolarAngle={Math.PI / 2 - 0.04}
        minPolarAngle={0.12}
      />
    </Canvas>
  )
}
