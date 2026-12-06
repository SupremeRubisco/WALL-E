import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, DoubleSide, Group } from 'three'
import { leafGeometry, tube, weathered } from './geometry'
import type { Point } from './geometry'

function loft(rings: Point[][]) {
  const positions = rings.flat(1).flat(1)
  const indices = []
  const sides = rings[0].length
  for (let row = 0; row < rings.length - 1; row++) {
    for (let i = 0; i < sides; i++) {
      const a = row * sides + i
      const b = row * sides + (i + 1) % sides
      indices.push(a, b, a + sides, b, b + sides, a + sides)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

const upperProfile = [
  // z, half width, rise of the toe box
  [1.19, 0.025, 0.15], [1.11, 0.31, 0.27], [0.90, 0.41, 0.32], [0.56, 0.42, 0.40],
  [0.2, 0.37, 0.51], [-0.15, 0.32, 0.68], [-0.55, 0.34, 0.62], [-0.79, 0.29, 0.49], [-0.86, 0.02, 0.23],
]

function bootBody() {
  return loft(upperProfile.map(([z, width, rise]) =>
    Array.from({ length: 18 }, (_, side) => {
      const a = side * Math.PI / 9
      return [Math.cos(a) * width, 0.12 + Math.max(-0.04, Math.sin(a) * rise) + 0.012 * Math.sin(z * 12 + a * 6), z]
    }),
  ))
}

function bootRim() {
  const rings: Array<[number, number, number, number]> = [
    [0.16, 0.32, 0.39, -0.40], [0.43, 0.34, 0.37, -0.48],
    [0.77, 0.35, 0.38, -0.55], [0.86, 0.365, 0.39, -0.55],
    [0.85, 0.30, 0.32, -0.55], [0.72, 0.285, 0.31, -0.54],
  ]
  return loft(rings.map(([y, xRadius, zRadius, z]) =>
    Array.from({ length: 24 }, (_, i) => {
      const angle = i / 24 * Math.PI * 2
      return [Math.sin(angle) * xRadius, y + Math.sin(angle * 3.0) * 0.035 + Math.cos(angle) * 0.055,
        z + Math.cos(angle) * zRadius]
    }),
  ))
}

function sole() {
  return loft([0.02, 0.055, 0.14, 0.17].map((height, ring) =>
    [...upperProfile.map(([z, width]) => [width + .045, z]), ...upperProfile.slice().reverse().map(([z, width]) => [-width - .045, z])]
      .map(([x, z]) => [x * (ring === 0 || ring === 3 ? 0.96 : 1), height + 0.018 * Math.sin(2 * z), z]),
  ))
}

export function Boot() {
  const boot = useMemo(() => {
    const laces = Array.from({ length: 5 }, (_, row) => {
      const height = 0.9 - row * 0.106
      const z = -0.24 + row * 0.175
      return {
        height, z,
        curve: tube([[-0.205, height, z], [-0.06, height + 0.058, z + 0.063],
          [0.093, height + 0.018, z + 0.094], [0.205, height - 0.073, z + 0.122]], .018),
      }
    })
    const looseLace = tube([[0.2, 0.83, -0.17], [0.34, 0.64, 0.15], [0.33, 0.3, 0.24],
      [0.54, 0.09, 0.44], [0.64, 0.08, 0.65], [0.53, 0.06, 0.72]], 0.018)
    const welt = tube([[-.3, .158, -.68], [-.43, .185, .37], [-.38, .185, .87], [0, .18, 1.2],
      [.38, .185, .87], [.43, .185, .37], [.31, .165, -.71]], .023, 28)
    const leather = weathered('#4d3020', 16, 1.5)
    const rubber = weathered('#272019', 25, 1.5)
    leather.side = DoubleSide
    rubber.side = DoubleSide
    return { body: bootBody(), rim: bootRim(), sole: sole(), laces, looseLace, welt, leather, rubber }
  }, [])
  useEffect(() => () => {
    for (const resource of [boot.body, boot.rim, boot.sole, boot.welt, boot.looseLace, boot.leather, boot.rubber, ...boot.laces.map((lace) => lace.curve)]) resource.dispose()
  }, [boot])

  return (
    <group rotation={[0, -0.42, 0.025]}>
      <mesh geometry={boot.body} material={boot.leather} />
      <mesh geometry={boot.rim} material={boot.leather} />
      <mesh geometry={boot.sole} material={boot.rubber} />
      <mesh position={[0, 0.749, -0.55]} scale={[0.32, 0.11, 0.34]}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial color="#2c1d12" roughness={1} />
      </mesh>
      <mesh geometry={boot.welt} material={boot.rubber} />
      <mesh geometry={boot.looseLace}>
        <meshStandardMaterial color="#806c4d" roughness={0.96} />
      </mesh>
      {boot.laces.map(({ height, z, curve }) => (
        <group key={z}>
          <mesh geometry={curve}><meshStandardMaterial color="#a2926b" roughness={0.96} /></mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * .205, height - (side === 1 ? .063 : 0), z + (side === 1 ? .116 : 0)]} rotation={[-.65, side * .45, 0]}>
              <torusGeometry args={[.033, .009, 5, 12]} />
              <meshStandardMaterial color="#8c6c41" metalness={.57} roughness={.61} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

export function Seedling({ motion, scale = 1, base = [0.14, 0.77, -0.50] }: { motion: boolean; scale?: number; base?: Point }) {
  const stem = useRef<Group>(null)
  const plant = useMemo(() => ({
    stem: tube([[0, 0, 0], [.025, .25, 0], [-.035, .49, .035], [.035, .8, .02], [.055, .96, -.014]], .018),
    leaf: leafGeometry(),
  }), [])
  useEffect(() => () => {
    plant.stem.dispose()
    plant.leaf.dispose()
  }, [plant])
  useFrame((state) => {
    if (!stem.current) return
    const wind = motion ? Math.sin(state.clock.elapsedTime * 1.22) * 0.075 : 0
    stem.current.rotation.z = wind
    stem.current.rotation.x = wind * 0.5
  })

  return (
    <group ref={stem} position={base} scale={scale}>
      <mesh geometry={plant.stem}><meshStandardMaterial color="#9ca34b" roughness={.66} /></mesh>
      <mesh geometry={plant.leaf} position={[.015, .81, -.015]} rotation={[.62, -.24, .58]} scale={[.75, 1, .73]}>
        <meshStandardMaterial vertexColors side={DoubleSide} roughness={.65} emissive="#466815" emissiveIntensity={.26} />
      </mesh>
      <mesh geometry={plant.leaf} position={[-.012, .71, .018]} rotation={[.68, -2.76, 2.68]} scale={[.68, .83, .67]}>
        <meshStandardMaterial vertexColors side={DoubleSide} roughness={.65} emissive="#4e781b" emissiveIntensity={.25} />
      </mesh>
      <mesh geometry={plant.leaf} position={[.04, .94, -.01]} rotation={[.4, .78, 1.12]} scale={[.36, .56, .49]}>
        <meshStandardMaterial vertexColors side={DoubleSide} roughness={.7} emissive="#4d7322" emissiveIntensity={.22} />
      </mesh>
    </group>
  )
}
