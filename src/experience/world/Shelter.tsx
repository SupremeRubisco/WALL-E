import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { AdditiveBlending, DoubleSide } from 'three'
import { Seedling } from './Specimen'
import { weathered } from './geometry'

function ShelterHalf({ side, aperture }: { side: -1 | 1; aperture: number }) {
  const start = side === -1 ? -Math.PI / 2 : Math.PI / 2
  return (
    <group position={[side * aperture * 1.48, .6 + aperture * .28, 0]} rotation={[0, 0, side * -aperture * .29]}>
      <mesh>
        <sphereGeometry args={[1.63, 32, 18, start, Math.PI, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#9ccecb" transparent opacity={.115 - aperture * .043} depthWrite={false}
          metalness={.24} roughness={.27} side={DoubleSide} />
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

export function Shelter({ aperture, motion }: { aperture: number; motion: boolean }) {
  const steel = useMemo(() => weathered('#303f40', 14, 1.1, .65), [])
  useEffect(() => () => steel.dispose(), [steel])
  return (
    <>
      <color attach="background" args={['#0c1518']} />
      <fog attach="fog" args={['#101b1e', 9, 30]} />
      <hemisphereLight args={['#99cad5', '#242923', 1.74]} />
      <directionalLight position={[3.5, 6, -4]} color="#b3e5ea" intensity={2.6} />
      <directionalLight position={[-5, 4, 3]} color="#84b8b2" intensity={2.12} />
      <pointLight position={[0, 3.2, 2.4]} color="#f8dd9c" intensity={aperture ** 1.3 * 125} distance={12} />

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

      <RoundedBox args={[3.9, .22, 3.9]} radius={.095} smoothness={3} material={steel} position={[0, .01, 0]} rotation={[0, Math.PI / 4, 0]} />
      <mesh position={[0, .36, 0]} material={steel}><cylinderGeometry args={[1.64, 1.85, .48, 64]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .61, 0]}>
        <ringGeometry args={[1.45, 1.482, 96]} />
        <meshBasicMaterial color={aperture > .5 ? '#e2e59e' : '#5e8079'} />
      </mesh>
      <mesh position={[0, .61, 0]}><cylinderGeometry args={[.51, .61, .19, 26]} />
        <meshStandardMaterial color="#403427" roughness={.86} />
      </mesh>
      <ShelterHalf side={-1} aperture={aperture} />
      <ShelterHalf side={1} aperture={aperture} />
      <Seedling motion={motion} base={[0, .72, 0]} scale={.85 + aperture * .29} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .613, 0]}>
        <ringGeometry args={[.77, 1.16, 48]} />
        <meshBasicMaterial color="#e5ca84" transparent opacity={aperture * .10} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
    </>
  )
}
