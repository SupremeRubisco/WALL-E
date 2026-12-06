import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MathUtils, PerspectiveCamera } from 'three'
import type { PassageId } from '../chapters'
import { Fields, Ruins } from './Earth'
import { Roots } from './Roots'
import { Shelter } from './Shelter'
import { ramp, travel } from './travel'
import type { ExperimentValue, Playback } from './travel'
import type { Point } from './geometry'

const PostEffects = lazy(() => import('./PostEffects'))
const desktopFraming = '(min-width: 801px) and (min-aspect-ratio: 4/5)'
const bloomDisplay = desktopFraming + ' and (pointer: fine)'

type Shot = { eye: Point; target: Point }
type CameraPath = {
  start: Shot
  end: Shot
  framing: number
  lens: number
  still: number
  land: number
  lift: number
  mobileBack: number
  mobileShift: number
}

const paths: Record<PassageId, CameraPath> = {
  surface: {
    start: { eye: [3.5, 2.67, 8.6], target: [0, 1.14, -.5] },
    end: { eye: [.8, 1.40, 3.64], target: [.13, 1.12, -.33] },
    framing: .23, lens: 41, still: .46, land: .92, lift: .33,
    mobileBack: 2.1, mobileShift: .16,
  },
  roots: {
    start: { eye: [1.10, .75, 6.35], target: [0, -.13, 0] },
    end: { eye: [.24, -2.09, 5.52], target: [0, -1.36, 0] },
    framing: -.22, lens: 41, still: .53, land: .57, lift: -.36,
    mobileBack: 4.4, mobileShift: .13,
  },
  shelter: {
    start: { eye: [5.10, 2.45, 6.92], target: [0, 1.17, 0] },
    end: { eye: [2.13, 2.83, 6.22], target: [0, 1.17, 0] },
    framing: .18, lens: 45, still: .58, land: .59, lift: .18,
    mobileBack: 8.5, mobileShift: .24,
  },
  field: {
    start: { eye: [2.1, 1.68, 4.9], target: [.13, 1.12, -.28] },
    end: { eye: [4.57, 3.96, 14.7], target: [.18, 3.24, -.3] },
    framing: -.225, lens: 45, still: 1, land: 1, lift: .58,
    mobileBack: 6.2, mobileShift: .21,
  },
}

function Camera({ passage, playback }: { passage: PassageId; playback: Playback }) {
  const last = useRef({ passage: '', progress: -1, width: 0, height: 0 })
  const path = paths[passage]

  useFrame(({ camera, size }) => {
    const { width, height } = size
    if (!(camera instanceof PerspectiveCamera) || !width || !height) return
    const t = ramp(0, path.land, travel(playback, path.still))
    const previous = last.current
    const reframe = previous.width !== width || previous.height !== height || previous.passage !== passage
    if (!reframe && previous.progress === t) return

    const { start, end } = path
    const aspect = width / height
    const narrow = width <= 800 || aspect <= .8
    const cutaway = passage === 'roots' || passage === 'shelter'
    const mobileBack = narrow ? Math.max(0, 1.14 - aspect) * path.mobileBack : 0
    if (reframe) {
      const side = narrow ? 0 : path.framing * MathUtils.smoothstep(aspect, .44, 1.55)
      const verticalShift = narrow ? path.mobileShift : -.025
      camera.fov = path.lens + (narrow && cutaway ? 9 : 0)
      camera.setViewOffset(width, height, -side * width, verticalShift * height, width, height)
    }

    let x = MathUtils.lerp(start.eye[0], end.eye[0], t)
    let z = MathUtils.lerp(start.eye[2], end.eye[2], t)
    if (passage === 'shelter') {
      const angle = MathUtils.lerp(Math.atan2(start.eye[0], start.eye[2]), Math.atan2(end.eye[0], end.eye[2]), t)
      const radius = MathUtils.lerp(Math.hypot(start.eye[0], start.eye[2]), Math.hypot(end.eye[0], end.eye[2]), t)
      x = Math.sin(angle) * radius
      z = Math.cos(angle) * radius
    }
    const y = MathUtils.lerp(start.eye[1], end.eye[1], t) + path.lift * 4 * t * (1 - t)
    camera.position.set(x, y, z + mobileBack)
    camera.lookAt(
      MathUtils.lerp(start.target[0], end.target[0], t),
      MathUtils.lerp(start.target[1], end.target[1], t),
      MathUtils.lerp(start.target[2], end.target[2], t),
    )
    last.current = { passage, progress: t, width, height }
  }, -1)

  return null
}

function RenderLifecycle({ onPresent, redraw, index, active, motion }: {
  onPresent: (index: number | null) => void
  redraw: RefObject<(() => void) | null>
  index: number
  active: boolean
  motion: boolean
}) {
  const invalidate = useThree((state) => state.invalidate)
  const canvas = useThree((state) => state.gl.domElement)
  const draw = useRef({ index: -1, lost: false })

  useFrame(() => {
    if (draw.current.lost || draw.current.index === index) return
    draw.current.index = index
    onPresent(index)
  })

  useLayoutEffect(() => {
    invalidate()
  }, [invalidate, index, active, motion])

  useLayoutEffect(() => {
    redraw.current = invalidate
    const lose = () => {
      draw.current.lost = true
      onPresent(null)
    }
    const restore = () => {
      draw.current = { index: -1, lost: false }
      invalidate()
    }
    canvas.addEventListener('webglcontextlost', lose)
    canvas.addEventListener('webglcontextrestored', restore)
    return () => {
      redraw.current = null
      canvas.removeEventListener('webglcontextlost', lose)
      canvas.removeEventListener('webglcontextrestored', restore)
    }
  }, [invalidate, redraw, canvas, onPresent])

  return null
}

function displayQuality() {
  const cinematic = window.matchMedia(bloomDisplay).matches
  const maxDpr = cinematic && window.innerWidth * window.innerHeight <= 3_200_000 ? 1.4 : 1.15
  return { cinematic, maxDpr }
}

const canvasCamera = { near: .075, far: 195 }
const canvasGL = { alpha: false, antialias: true } as const
const bloomGL = { alpha: false, antialias: false } as const

export default function World({ passage, position, index, redraw, motion, active, water, aperture, onPresent }: Playback & {
  passage: PassageId
  redraw: RefObject<(() => void) | null>
  active: boolean
  water: RefObject<ExperimentValue>
  aperture: RefObject<ExperimentValue>
  onPresent: (index: number | null) => void
}) {
  const [{ cinematic, maxDpr }, setQuality] = useState(displayQuality)
  useEffect(() => {
    const display = window.matchMedia(bloomDisplay)
    const update = () => {
      const next = displayQuality()
      setQuality((current) => current.cinematic === next.cinematic && current.maxDpr === next.maxDpr ? current : next)
    }
    window.addEventListener('resize', update, { passive: true })
    display.addEventListener('change', update)
    return () => {
      window.removeEventListener('resize', update)
      display.removeEventListener('change', update)
    }
  }, [])

  const playback = { position, index, motion }
  return (
    <Canvas dpr={[1, maxDpr]} frameloop="demand" camera={canvasCamera} gl={cinematic ? bloomGL : canvasGL} fallback={null}>
      <Camera passage={passage} playback={playback} />
      {passage === 'surface' && <Ruins playback={playback} />}
      {passage === 'roots' && <Roots water={water} motion={motion} active={active} />}
      {passage === 'shelter' && <Shelter aperture={aperture} />}
      {passage === 'field' && <Fields playback={playback} />}
      {cinematic && <Suspense fallback={null}><PostEffects /></Suspense>}
      <RenderLifecycle index={index} active={active} motion={motion} onPresent={onPresent} redraw={redraw} />
    </Canvas>
  )
}
