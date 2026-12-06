import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, DoubleSide, Group, MeshBasicMaterial, MeshPhysicalMaterial, PointLight } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Seedling } from './Specimen'
import { weathered } from './geometry'
import { ramp } from './travel'
import type { ExperimentValue } from './travel'

const ringClosed = new Color('#5e8079')
const ringOpen = new Color('#e2e59e')

function ShelterHalf({ side, shell, glass }: { side: -1 | 1; shell: RefObject<Group | null>; glass: MeshPhysicalMaterial }) {
  const start = side === -1 ? -Math.PI / 2 : Math.PI / 2
  return (
    <group ref={shell} position-y={.6}>
      <mesh material={glass}>
        <sphereGeometry args={[1.63, 32, 18, start, Math.PI, 0, Math.PI / 2]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, side === -1 ? Math.PI / 2 : -Math.PI / 2]}>
        <torusGeometry args={[1.64, .052, 9, 56, Math.PI]} />
        <meshStandardMaterial color="#83a69b" metalness={.50} roughness={.33} />
      </mesh>
      {[0, 1, 2].map((rib) => (
        <mesh key={rib} rotation={[0, (side === -1 ? Math.PI : 0) + (rib - 1) * Math.PI / 3, 0]}>
          <torusGeometry args={[1.635, rib === 1 ? .037 : .023, 7, 33, Math.PI / 2]} />
          <meshStandardMaterial color="#728884" metalness={.65} roughness={.34} />
        </mesh>
      ))}
    </group>
  )
}

export function Shelter({ aperture }: { aperture: RefObject<ExperimentValue> }) {
  const steel = useMemo(() => weathered('#303f40', 14, 1.1, .65), [])
  const base = useMemo(() => new RoundedBoxGeometry(3.9, .22, 3.9, 2, .095), [])
  const glass = useMemo(() => new MeshPhysicalMaterial({
    color: '#9ccecb', transparent: true, depthWrite: false, metalness: .24, roughness: .27, side: DoubleSide,
  }), [])
  const left = useRef<Group>(null)
  const right = useRef<Group>(null)
  const plant = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  const ring = useRef<MeshBasicMaterial>(null)
  const pool = useRef<MeshBasicMaterial>(null)
  const last = useRef(-1)
  useEffect(() => () => { steel.dispose(); glass.dispose(); base.dispose() }, [steel, glass, base])

  useFrame(() => {
    const opening = aperture.current.value
    if (opening === last.current || !left.current || !right.current || !plant.current || !light.current || !ring.current || !pool.current) return
    last.current = opening
    const lift = .6 + .28 * Math.sin(opening * Math.PI / 2)
    left.current.position.set(-opening * 1.48, lift, 0)
    right.current.position.set(opening * 1.48, lift, 0)
    left.current.rotation.z = opening * .29
    right.current.rotation.z = -opening * .29
    glass.opacity = .115 - opening * .043

    // Light reaches through the gap before the leaves have room to spread.
    const daylight = ramp(.035, .88, opening)
    const spread = ramp(.24, 1, opening)
    light.current.intensity = daylight * 72
    ring.current.color.copy(ringClosed).lerp(ringOpen, daylight)
    pool.current.opacity = daylight * .10
    plant.current.scale.set(.85 + spread * .36, .85 + spread * .23, .85 + spread * .36)
  })

  return (
    <>
      <color attach="background" args={['#0c1518']} />
      <fog attach="fog" args={['#101b1e', 9, 30]} />
      <hemisphereLight args={['#99cad5', '#242923', 1.74]} />
      <directionalLight position={[3.5, 6, -4]} color="#b3e5ea" intensity={2.6} />
      <directionalLight position={[-5, 4, 3]} color="#84b8b2" intensity={2.12} />
      <pointLight ref={light} position={[0, 3.2, 2.4]} color="#f8dd9c" intensity={0} distance={12} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.12, -7]} material={steel}>
        <planeGeometry args={[55, 55]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .0, 0]}>
        <ringGeometry args={[2.25, 2.27, 96]} />
        <meshBasicMaterial color="#475c56" />
      </mesh>
      <mesh position={[0, 5.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.3, .026, 8, 80]} />
        <meshBasicMaterial color="#8eada2" />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6].map((pillar) => {
        const angle = -Math.PI * pillar / 6
        return (
          <group key={pillar} position={[Math.cos(angle) * 7.6, 0, Math.sin(angle) * 7.6]} rotation={[0, -angle, 0]}>
            <mesh position={[0, 3.6, 0]} material={steel}><boxGeometry args={[.57, 7.4, 1.35]} /></mesh>
            <mesh position={[-.297, 3.6, .419]}><boxGeometry args={[.021, 6.9, .038]} /><meshBasicMaterial color="#567b77" /></mesh>
          </group>
        )
      })}

      <mesh geometry={base} material={steel} position={[0, .01, 0]} rotation={[0, Math.PI / 4, 0]} />
      <mesh position={[0, .36, 0]} material={steel}><cylinderGeometry args={[1.64, 1.85, .48, 64]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .61, 0]}>
        <ringGeometry args={[1.45, 1.482, 96]} />
        <meshBasicMaterial ref={ring} color={ringClosed} />
      </mesh>
      <mesh position={[0, .61, 0]}><cylinderGeometry args={[.51, .61, .19, 26]} />
        <meshStandardMaterial color="#403427" roughness={.86} />
      </mesh>
      <ShelterHalf side={-1} shell={left} glass={glass} />
      <ShelterHalf side={1} shell={right} glass={glass} />
      <group ref={plant} position-y={.72}><Seedling base={[0, 0, 0]} /></group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .613, 0]}>
        <ringGeometry args={[.77, 1.16, 48]} />
        <meshBasicMaterial ref={pool} color="#e5ca84" transparent opacity={0} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
    </>
  )
}
