import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { MathUtils, PerspectiveCamera as ThreeCamera } from 'three'
import type { PassageId } from '../chapters'
import { Fields, Ruins } from './Earth'
import { Roots } from './Roots'
import { Shelter } from './Shelter'
import { travel } from './travel'
import type { Playback } from './travel'
import type { Point } from './geometry'

const PostEffects = lazy(() => import('./PostEffects'))
type Shot = { eye: Point; target: Point }
type CameraPath = { start: Shot; end: Shot; framing: number; lens: number; still: number }

const paths: Record<PassageId, CameraPath> = {
  surface: {
    start: { eye: [3.5, 2.67, 8.6], target: [0, 1.14, -.5] },
    end: { eye: [.8, 1.40, 3.64], target: [.13, 1.12, -.33] },
    framing: .23, lens: 41, still: .53,
  },
  roots: {
    start: { eye: [1.10, .75, 6.35], target: [0, -.13, 0] },
    end: { eye: [.24, -2.09, 5.52], target: [0, -1.36, 0] },
    framing: -.22, lens: 41, still: .76,
  },
  shelter: {
    start: { eye: [5.10, 2.45, 6.92], target: [0, 1.17, 0] },
    end: { eye: [1.8, 2.71, 5.08], target: [0, 1.17, 0] },
    framing: .22, lens: 44, still: .54,
  },
  field: {
    start: { eye: [2.1, 1.68, 4.9], target: [.13, 1.12, -.28] },
    end: { eye: [4.63, 3.96, 13.5], target: [.18, 2.92, -.3] },
    framing: -.225, lens: 45, still: 1,
  },
}

function Camera({ passage, playback }: { passage: PassageId; playback: Playback }) {
  const camera = useRef<ThreeCamera>(null)
  const path = paths[passage]

  useFrame(({ size }) => {
    if (!camera.current) return
    const t = travel(playback, path.still)
    const { start, end } = path
    const interp = (from: Point, to: Point, index: number) => MathUtils.lerp(from[index], to[index], t)
    const aspect = size.width / Math.max(1, size.height)
    const narrow = size.width <= 800 || aspect < .8
    const side = narrow ? 0 : path.framing * MathUtils.smoothstep(aspect, .44, 1.55)
    const cutaway = passage === 'roots' || passage === 'shelter'
    const mobileBack = narrow ? Math.max(0, 1.14 - aspect) * (cutaway ? 4.4 : 2.1) : 0
    const verticalShift = narrow ? cutaway ? .13 : .16 : -.025
    camera.current.position.set(interp(start.eye, end.eye, 0), interp(start.eye, end.eye, 1), interp(start.eye, end.eye, 2) + mobileBack)
    camera.current.fov = path.lens + (narrow && cutaway ? 9 : 0)
    camera.current.setViewOffset(size.width, size.height, -side * size.width, verticalShift * size.height, size.width, size.height)
    camera.current.lookAt(interp(start.target, end.target, 0), interp(start.target, end.target, 1), interp(start.target, end.target, 2))
  }, -1)

  return <PerspectiveCamera ref={camera} makeDefault near={.075} far={195} />
}

function RenderLifecycle({ onReady, redraw, passage, water, aperture }: {
  onReady: (ready: boolean) => void
  redraw: RefObject<(() => void) | null>
  passage: PassageId
  water: number
  aperture: number
}) {
  const invalidate = useThree((state) => state.invalidate)
  const canvas = useThree((state) => state.gl.domElement)
  const ready = useRef(false)

  useFrame(() => {
    if (ready.current) return
    ready.current = true
    onReady(true)
  })

  useLayoutEffect(() => { invalidate() }, [invalidate, passage, water, aperture])

  useEffect(() => {
    redraw.current = invalidate
    const lose = () => onReady(false)
    const restore = () => { ready.current = false; invalidate() }
    canvas.addEventListener('webglcontextlost', lose)
    canvas.addEventListener('webglcontextrestored', restore)
    return () => {
      redraw.current = null
      canvas.removeEventListener('webglcontextlost', lose)
      canvas.removeEventListener('webglcontextrestored', restore)
    }
  }, [invalidate, redraw, canvas, onReady])

  return null
}

export default function World({ passage, scrollProgress, redraw, motion, active, water, aperture, onReady }: Playback & {
  passage: PassageId
  redraw: RefObject<(() => void) | null>
  active: boolean
  water: number
  aperture: number
  onReady: (ready: boolean) => void
}) {
  const cinematic = window.matchMedia('(min-width: 801px) and (pointer: fine)').matches
  const maxDpr = cinematic && window.innerWidth * window.innerHeight <= 3_200_000 ? 1.5 : 1.15
  const playback = { scrollProgress, motion }
  return (
    <Canvas
      dpr={[1, maxDpr]}
      frameloop={motion && active ? 'always' : 'demand'}
      gl={{ antialias: !cinematic, alpha: false, powerPreference: 'high-performance' }}
      fallback={null}
    >
      <Camera passage={passage} playback={playback} />
      {passage === 'surface' && <Ruins motion={motion} />}
      {passage === 'roots' && <Roots water={water} motion={motion} />}
      {passage === 'shelter' && <Shelter aperture={aperture} motion={motion} />}
      {passage === 'field' && <Fields playback={playback} />}
      {cinematic && <Suspense fallback={null}><PostEffects /></Suspense>}
      <RenderLifecycle passage={passage} water={water} aperture={aperture} onReady={onReady} redraw={redraw} />
    </Canvas>
  )
}
