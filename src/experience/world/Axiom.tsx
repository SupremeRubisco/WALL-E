import { useMemo, useRef, useEffect } from 'react'
import { Cylinder, RoundedBox } from '@react-three/drei'
import { DoubleSide, ExtrudeGeometry, Group, Shape } from 'three'
import { Seedling } from './Specimen'
import { weathered } from './geometry'
import { useProgress } from './useProgress'

const tau = Math.PI * 2

function Tunnel({ maintenance = false }: { maintenance?: boolean }) {
  const steel = useMemo(() => weathered(maintenance ? '#233338' : '#242e34', 19, .8, .52), [maintenance])
  useEffect(() => () => steel.dispose(), [steel])
  return (
    <>
      <color attach="background" args={[maintenance ? '#0b1b1a' : '#0e171f']} />
      <fog attach="fog" args={[maintenance ? '#0b2121' : '#101923', 7, 36]} />
      <hemisphereLight args={[maintenance ? '#a8d8d0' : '#a6c2da', '#1c2526', 1.55]} />
      <mesh position={[0, -.21, -10]} material={steel}>
        <boxGeometry args={[17, .36, 55]} />
      </mesh>
      <mesh position={[0, 6.27, -10]} material={steel}>
        <boxGeometry args={[17, .38, 55]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 6.35, 3, -10]} material={steel}><boxGeometry args={[.6, 7, 55]} /></mesh>
          {[2, -2, -6, -10, -14, -18, -22, -26, -30].map((z) => (
            <group key={z} position={[side * 5.8, 3.0, z]}>
              <mesh material={steel} rotation={[0, 0, side * -.11]}><boxGeometry args={[.50, 6.1, .35]} /></mesh>
              <mesh position={[-side * .20, 2.02, 0]} rotation={[0, 0, side * -.24]} material={steel}><boxGeometry args={[1.8, .48, .45]} /></mesh>
              <mesh position={[-side * .32, -1.8, .183]}><boxGeometry args={[.055, .64, .04]} />
                <meshBasicMaterial color={maintenance ? '#679a8c' : '#c57759'} toneMapped={false} />
              </mesh>
            </group>
          ))}
          <mesh position={[side * 4.5, -.023, -14]}>
            <boxGeometry args={[.062, .026, 41]} />
            <meshBasicMaterial color={maintenance ? '#2d615c' : '#567e8b'} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {[0, -5, -10, -15, -20, -25].map((z) => (
        <mesh key={z} position={[0, 6.05, z]}>
          <boxGeometry args={[3.2, .07, .25]} />
          <meshBasicMaterial color={maintenance ? '#8ab9ad' : '#9cbbd0'} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

function Gripper({ side }: { side: 1 | -1 }) {
  const isWalle = side === -1
  const metal = useMemo(() => weathered(isWalle ? '#a26227' : '#c4d0c8', 23, isWalle ? 1.4 : .27, isWalle ? .42 : .24), [isWalle])
  useEffect(() => () => metal.dispose(), [metal])
  return (
    <group scale={[side === 1 ? -1 : 1, 1, 1]}>
      <RoundedBox args={[1.8, .72, .65]} radius={isWalle ? .069 : .24} smoothness={3} position={[-1.1, 0, 0]} material={metal} />
      <Cylinder args={[.25, .25, .58, 14]} rotation={[Math.PI / 2, 0, 0]} material={metal} />
      <mesh position={[.005, .002, .326]}><circleGeometry args={[.133, 14]} /><meshStandardMaterial color={isWalle ? '#514332' : '#325259'} /></mesh>
      {[-1, 1].map((jaw) => (
        <group key={jaw} position={[.16, jaw * .15, 0]} rotation={[0, 0, jaw * .34]}>
          <RoundedBox args={[.59, .16, .3]} radius={.055} smoothness={2} position={[.21, 0, 0]} material={metal} />
          <RoundedBox args={[.41, .16, .3]} radius={.055} smoothness={2} position={[.61, -.06 * jaw, 0]} rotation={[0, 0, -jaw * .51]} material={metal} />
        </group>
      ))}
      {isWalle && [-1, 1].map((bolt) => (
        <mesh key={bolt} position={[-1.47, bolt * .23, .342]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[.069, .069, .07, 6]} />
          <meshStandardMaterial color="#58482f" metalness={.74} roughness={.73} />
        </mesh>
      ))}
    </group>
  )
}

export function Encounter({ complete, motion }: { complete: boolean; motion: boolean }) {
  const a = useRef<Group>(null)
  const b = useRef<Group>(null)
  useProgress(complete, motion, 1.38, (t) => {
    if (!a.current || !b.current) return
    a.current.position.x = -2.27 + t * 1.46
    a.current.rotation.z = .47 - t * .26
    b.current.position.x = 2.15 - t * 1.40
    b.current.rotation.z = .34 - t * .16
  })
  return (
    <>
      <Tunnel maintenance />
      <directionalLight position={[1, 6, 3]} color="#8cd6d2" intensity={2.4} />
      <pointLight position={[-3.5, 4.4, -1.8]} color="#ffc580" intensity={62} distance={16} />
      <pointLight position={[3.7, 2, -1]} color="#71d2bb" intensity={33} distance={12} />
      <group ref={a} position={[-2.27, 1.85, 0]}><Gripper side={-1} /></group>
      <group ref={b} position={[2.15, 2.06, -.1]}><Gripper side={1} /></group>
      <group position={[0, -.06, .04]}>
        <Cylinder args={[1.1, 1.36, .28, 32]} material-color="#1e3537" material-metalness={.60} material-roughness={.52} />
        <mesh position={[0, .15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[.98, .997, 64]} /><meshBasicMaterial color={complete ? '#bdf3b2' : '#529488'} side={DoubleSide} />
        </mesh>
      </group>
      <Seedling motion={motion} base={[0, .12, 0]} scale={.72} />
    </>
  )
}

function detectorBlade() {
  const blade = new Shape()
  blade.moveTo(1.94, 0)
  blade.absarc(0, 0, 1.94, 0, .92, false)
  blade.quadraticCurveTo(.88, 1.48, -.05, .25)
  blade.quadraticCurveTo(-.09, -.07, .11, -.14)
  blade.quadraticCurveTo(1.21, -.22, 1.94, 0)
  return new ExtrudeGeometry(blade, { depth: .075, bevelEnabled: true, bevelThickness: .021, bevelSize: .017, bevelSegments: 1, curveSegments: 9 })
}

export function Detector({ complete, motion }: { complete: boolean; motion: boolean }) {
  const iris = useRef<Group>(null)
  const blade = useMemo(detectorBlade, [])
  const material = useMemo(() => weathered('#404948', 22, .90, .72), [])
  useEffect(() => () => { blade.dispose(); material.dispose() }, [blade, material])
  useProgress(complete, motion, 1.45, (t) => {
    iris.current?.children.forEach((child, i) => {
      child.position.x = Math.cos(i * tau / 8) * (t * 1.47)
      child.position.y = Math.sin(i * tau / 8) * (t * 1.47)
      child.rotation.z = i * tau / 8 - t * .28
    })
  })

  return (
    <>
      <Tunnel />
      <directionalLight position={[1, 7, 4]} color="#a1c4de" intensity={2.3} />
      <pointLight position={[-2.3, 3.2, 2.1]} color={complete ? '#d6f9aa' : '#f18564'} intensity={34} distance={13} />
      <pointLight position={[0, 2.6, -2.15]} color="#b7fc7d" intensity={88} distance={12} />
      <group position={[0, 2.11, 0]}>
        <mesh><torusGeometry args={[2.14, .255, 11, 72]} /><meshStandardMaterial color="#545c61" metalness={.76} roughness={.48} /></mesh>
        <mesh position={[0, 0, .2]}><torusGeometry args={[2.04, .059, 9, 64]} /><meshStandardMaterial color="#171d20" metalness={.52} roughness={.42} /></mesh>
        <mesh position={[0, 0, -.16]}><torusGeometry args={[1.95, .027, 6, 64]} /><meshBasicMaterial color={complete ? '#d3ff88' : '#bc503e'} toneMapped={false} /></mesh>
        <group ref={iris} position={[0, 0, -.12]}>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} geometry={blade} material={material} position={[0, 0, i * .014]} rotation={[0, 0, i * tau / 8]} />
          ))}
        </group>
        {Array.from({ length: 16 }, (_, i) => {
          const theta = i * tau / 16
          return (
            <mesh key={i} position={[Math.cos(theta) * 2.165, Math.sin(theta) * 2.165, .242]} rotation={[0, 0, theta]}>
              <boxGeometry args={[.082, .19, .04]} />
              {i % 4 === 0
                ? <meshBasicMaterial color={complete ? '#d3ff88' : '#d97b60'} toneMapped={false} />
                : <meshStandardMaterial color="#252c2d" metalness={.75} roughness={.55} />}
            </mesh>
          )
        })}
      </group>
      <Cylinder position={[0, .21, -1.25]} args={[.85, 1.04, .42, 32]} material-color="#2a3529" material-metalness={.63} material-roughness={.57} />
      <Seedling motion={motion} base={[0, .43, -1.25]} scale={1.14} />
    </>
  )
}
