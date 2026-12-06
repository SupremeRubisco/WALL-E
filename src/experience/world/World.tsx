import { lazy, Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import type { PointerEvent, RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { MathUtils, PerspectiveCamera as ThreeCamera, Vector3 } from 'three'
import gsap from 'gsap'
import type { ChapterId } from '../chapters'
import { Detector, Encounter } from './Axiom'
import { Fields, Ruins } from './Earth'
import type { Point } from './geometry'

const PostEffects = lazy(() => import('./PostEffects'))

type Shot = { eye: Point; target: Point; fov: number }
const shots: Record<ChapterId, [Shot, Shot]> = {
  ruins: [
    { eye: [3.0, 2.0, 5.6], target: [0, .95, 0], fov: 39 },
    { eye: [1.5, 1.63, 3.65], target: [0, 1.06, -.14], fov: 39 },
  ],
  care: [
    { eye: [1.3, 3.17, 7.3], target: [0, 1.68, 0], fov: 44 },
    { eye: [.3, 2.67, 4.85], target: [0, 1.64, 0], fov: 43 },
  ],
  axiom: [
    { eye: [1.2, 2.75, 8.85], target: [0, 2.15, 0], fov: 43 },
    { eye: [.12, 2.18, 3.78], target: [0, 1.66, -1.25], fov: 47 },
  ],
  return: [
    { eye: [1.6, 1.96, 4.5], target: [.13, 1.15, -.31], fov: 43 },
    { eye: [2.5, 2.78, 11.65], target: [.22, 2.6, -.4], fov: 43 },
  ],
}

type Look = { yaw: number; height: number }

function Camera({ chapter, complete, motion, look }: {
  chapter: ChapterId
  complete: boolean
  motion: boolean
  look: RefObject<Look>
}) {
  const camera = useRef<ThreeCamera>(null)
  const invalidate = useThree((state) => state.invalidate)
  const size = useThree((state) => state.size)
  const shot = shots[chapter][Number(complete)]
  const values = useRef({ x: 0, y: 0, z: 0, lookX: 0, lookY: 0, lookZ: 0, fov: 43 })
  const previousChapter = useRef<ChapterId | null>(null)
  const cursor = useMemo(() => new Vector3(), [])
  const orbit = useMemo(() => new Vector3(), [])

  useLayoutEffect(() => {
    const [x, y, z] = shot.eye
    const [lookX, lookY, lookZ] = shot.target
    const next = { x, y, z, lookX, lookY, lookZ, fov: shot.fov }
    const model = values.current
    const newShot = previousChapter.current !== chapter
    previousChapter.current = chapter
    if (motion && newShot) {
      Object.assign(model, next, { x: x + .33, y: y + .24, z: z + 1.65 })
    } else if (!motion) {
      Object.assign(model, next)
    }
    invalidate()
    if (motion) {
      const timeline = gsap.to(model, {
        ...next, duration: newShot ? 1.55 : chapter === 'return' ? 2.7 : 1.65, ease: 'power3.inOut', onUpdate: invalidate,
      })
      return () => { timeline.kill() }
    }
  }, [chapter, shot, motion, invalidate])

  useFrame(({ pointer }, delta) => {
    if (!camera.current) return
    const model = values.current
    const narrow = window.innerWidth <= 760
    const aspect = size.width / size.height
    const shift = narrow ? -.013 : -MathUtils.lerp(.13, .218, MathUtils.smoothstep(aspect, .8, 1.6))
    const dollyBack = narrow ? .8 : Math.max(0, 1.28 - aspect) * 2.1
    const drift = motion && !narrow ? 1 : 0
    cursor.x = MathUtils.damp(cursor.x, pointer.x * .28 * drift, 3.1, delta)
    cursor.y = MathUtils.damp(cursor.y, pointer.y * .16 * drift, 3.1, delta)
    const yaw = look.current.yaw
    const dx = model.x - model.lookX
    const dz = model.z - model.lookZ
    orbit.set(dx * Math.cos(yaw) + dz * Math.sin(yaw), look.current.height, dz * Math.cos(yaw) - dx * Math.sin(yaw))
    camera.current.position.set(
      model.lookX + orbit.x + cursor.x * drift,
      model.y + orbit.y + cursor.y * drift,
      model.lookZ + orbit.z + dollyBack,
    )
    camera.current.fov = model.fov
    camera.current.setViewOffset(size.width, size.height, size.width * shift, 0, size.width, size.height)
    camera.current.lookAt(model.lookX, model.lookY, model.lookZ)
  })

  return <PerspectiveCamera ref={camera} makeDefault near={.08} far={195} />
}

function Reveal({ onReady }: { onReady: (ready: boolean) => void }) {
  const revealed = useRef(false)
  useFrame(() => {
    if (revealed.current) return
    revealed.current = true
    onReady(true)
  })
  return null
}

function Scene({ chapter, complete, motion }: { chapter: ChapterId; complete: boolean; motion: boolean }) {
  switch (chapter) {
    case 'ruins': return <Ruins complete={complete} motion={motion} />
    case 'care': return <Encounter complete={complete} motion={motion} />
    case 'axiom': return <Detector complete={complete} motion={motion} />
    case 'return': return <Fields complete={complete} motion={motion} />
  }
}

export default function World({ chapter, complete, motion, visible, onReady }: {
  chapter: ChapterId
  complete: boolean
  motion: boolean
  visible: boolean
  onReady: (ready: boolean) => void
}) {
  const cinematic = useMemo(() => window.matchMedia('(min-width: 761px) and (pointer: fine)').matches, [])
  const maxDpr = cinematic && window.innerWidth * window.innerHeight <= 3_200_000 ? 1.5 : 1.15
  const look = useRef<Look>({ yaw: 0, height: 0 })
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const redraw = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    look.current = { yaw: 0, height: 0 }
  }, [chapter])

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current || event.button !== 0) return
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    const view = look.current
    view.yaw = MathUtils.clamp(view.yaw - (event.clientX - start.x) * .0028, -.48, .48)
    if (event.pointerType !== 'touch') {
      view.height = MathUtils.clamp(view.height + (event.clientY - start.y) * .009, -.48, .95)
    }
    start.x = event.clientX
    start.y = event.clientY
    redraw.current?.()
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null
  }

  return (
    <div className="scene-drag" onPointerDown={startDrag} onPointerMove={moveDrag}
      onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
      <Canvas
        dpr={[1, maxDpr]}
        frameloop={motion && visible ? 'always' : 'demand'}
        gl={{ antialias: !cinematic, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl, invalidate }) => {
          redraw.current = invalidate
          gl.domElement.addEventListener('webglcontextlost', () => onReady(false))
          gl.domElement.addEventListener('webglcontextrestored', () => onReady(true))
        }}
        fallback={null}
      >
        <Camera chapter={chapter} complete={complete} motion={motion} look={look} />
        <Scene chapter={chapter} complete={complete} motion={motion} />
        {cinematic && (
          <Suspense fallback={null}>
            <PostEffects />
          </Suspense>
        )}
        <Reveal onReady={onReady} />
      </Canvas>
    </div>
  )
}
