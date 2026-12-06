import { useLayoutEffect, useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedMesh, Object3D, PlaneGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { useProgress } from './useProgress'
import { Particles, Sky } from './Atmosphere'
import { Boot, Seedling } from './Specimen'
import { cylinderBetween, groundHeight, randomFrom, weathered } from './geometry'
import type { Point } from './geometry'

type Placement = { position: Point; scale: Point; rotation: Point; color: Color }

function placeInstances(mesh: InstancedMesh, placements: Placement[]) {
  const transform = new Object3D()
  placements.forEach(({ position, scale, rotation, color }, index) => {
    transform.position.set(...position)
    transform.scale.set(...scale)
    transform.rotation.set(...rotation)
    transform.updateMatrix()
    mesh.setMatrixAt(index, transform.matrix)
    mesh.setColorAt(index, color)
  })
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.computeBoundingSphere()
}

function Terrain({ green }: { green: boolean }) {
  const { geometry, material } = useMemo(() => {
    const geometry = new PlaneGeometry(160, 170, 86, 89)
    geometry.rotateX(-Math.PI / 2)
    geometry.translate(0, 0, -42)
    const positions = geometry.attributes.position
    const variation = new Color()
    const low = new Color(green ? '#393a24' : '#39281b')
    const high = new Color(green ? '#74784b' : '#6d4f35')
    const colors = []
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const z = positions.getZ(i)
      positions.setY(i, groundHeight(x, z) + Math.max(0, (-z - 19) * 0.046) * (0.6 + Math.sin(x * 0.1 + z * 0.038)))
      const blend = 0.42 + Math.sin(x * 0.8 + z * 0.15) * 0.23 + Math.cos(x * 0.3 - z * 0.3) * 0.24
      variation.copy(low).lerp(high, blend)
      colors.push(variation.r, variation.g, variation.b)
    }
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3))
    geometry.computeVertexNormals()
    const material = weathered('#ffffff', 27, 1.24)
    material.vertexColors = true
    return { geometry, material }
  }, [green])
  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])
  return <mesh geometry={geometry} material={material} />
}

function Rubble() {
  const towers = useRef<InstancedMesh>(null)
  const stones = useRef<InstancedMesh>(null)
  const { blocks, grit, material } = useMemo(() => {
    const random = randomFrom(501)
    const blocks: Placement[] = []
    for (let i = 0; i < 57; i++) {
      const sign = i % 3 === 0 ? 1 : -1
      const x = sign * (4.5 + random() * 35)
      const z = -5 - random() * 99
      const width = 1.2 + random() * 3.1
      const levels = 1 + Math.floor(random() * (z < -12 ? 11 : 6))
      for (let level = 0; level < levels; level++) {
        const taper = 1 - level / levels * 0.28
        blocks.push({
          position: [x + (random() - 0.5) * .7, level * 1.16 + .58, z + (random() - 0.5) * .85],
          rotation: [(random() - 0.5) * .16, random() * 0.42, (random() - 0.5) * .17],
          scale: [width * (.7 + random() * .27) * taper, .86 + random() * .54, width * (.65 + random() * .38)],
          color: new Color().setHSL(.065 + random() * .047, .21 + random() * .24, .18 + random() * .23),
        })
      }
    }
    const grit: Placement[] = []
    for (let i = 0; i < 490; i++) {
      const x = (random() - .5) * 35
      const z = (random() - .68) * 42
      const size = .065 + random() ** 4 * .78
      if (Math.hypot(x, z) < 1.4 || (z > 1 && Math.abs(x) < 5 && size > .33)) continue
      grit.push({
        position: [x, groundHeight(x, z) + size * .15, z],
        rotation: [random() * 4, random() * 6.3, random() * 4],
        scale: [size * 1.35, size * .63, size],
        color: new Color().setHSL(.062 + random() * .042, .23 + random() * .22, .14 + random() * .24),
      })
    }
    return { blocks, grit, material: weathered('#ada291', 26, 1.8) }
  }, [])
  useLayoutEffect(() => {
    placeInstances(towers.current!, blocks)
    placeInstances(stones.current!, grit)
  }, [blocks, grit])
  useEffect(() => () => material.dispose(), [material])

  return (
    <>
      <instancedMesh ref={towers} args={[undefined, material, blocks.length]}>
        <boxGeometry />
      </instancedMesh>
      <instancedMesh ref={stones} args={[undefined, material, grit.length]}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
    </>
  )
}

export function EarthLight({ green }: { green: boolean }) {
  return (
    <>
      <Sky green={green} />
      <fogExp2 attach="fog" args={[green ? '#a69564' : '#886045', green ? .022 : .032]} />
      <hemisphereLight args={[green ? '#e9e5bd' : '#ecc495', green ? '#4a482b' : '#462b1e', green ? 1.7 : 1.45]} />
      <directionalLight position={[5, 7, -8]} color="#ffd291" intensity={green ? 3.1 : 3.7} />
      <directionalLight position={[-4, 5, 7]} color={green ? '#c4d9cf' : '#d4bc93'} intensity={1.4} />
    </>
  )
}

const fragments: Array<{ position: Point; scale: Point; lift: number; travel: Point }> = [
  { position: [-.52, .22, .71], scale: [.68, .28, .49], lift: .24, travel: [-1.55, -.10, .70] },
  { position: [.53, .23, .53], scale: [.44, .24, .60], lift: .37, travel: [1.36, -.08, .53] },
  { position: [.36, .53, .49], scale: [.63, .23, .38], lift: .43, travel: [1.80, -.11, .29] },
  { position: [-.25, .5, .72], scale: [.68, .18, .50], lift: .39, travel: [-1.21, -.10, 1.27] },
]

function LooseScrap({ complete, motion }: { complete: boolean; motion: boolean }) {
  const scraps = useRef<Group>(null)
  const material = useMemo(() => weathered('#5b4c39', 35, 1.68), [])
  useEffect(() => () => material.dispose(), [material])
  useProgress(complete, motion, .92, (progress) => {
    scraps.current?.children.forEach((object, index) => {
      const { position, lift, travel } = fragments[index]
      const t = Math.min(1, Math.max(0, progress * 1.22 - index * .073))
      const floor = groundHeight(position[0] + travel[0], position[2] + travel[2]) + .12
      object.position.set(position[0] + travel[0] * t, position[1] * (1 - t) + floor * t + 4 * lift * t * (1 - t), position[2] + travel[2] * t)
      object.rotation.set(.2 + t * (index % 2 ? 2.8 : -2.1), index * .69 + t * 1.4, t * 1.5)
    })
  })

  return (
    <group ref={scraps}>
      {fragments.map((fragment, index) => (
        <mesh key={index} scale={fragment.scale} material={material}><dodecahedronGeometry /></mesh>
      ))}
    </group>
  )
}

function ContactShadow({ wide = false }: { wide?: boolean }) {
  return (
    <mesh position={[0, -.019, .03]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={wide ? [3.8, 3.4] : [2.3, 2.75]} />
      <shaderMaterial transparent depthWrite={false}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          void main() {
            float falloff = max(1. - length((vUv - .5) * 2.), 0.);
            gl_FragColor = vec4(.027, .018, .009, pow(falloff, 1.3) * .82);
          }
        `} />
    </mesh>
  )
}

export function Ruins({ complete, motion }: { complete: boolean; motion: boolean }) {
  return (
    <>
      <EarthLight green={false} />
      <Terrain green={false} />
      <Rubble />
      <Particles motion={motion} />
      <ContactShadow />
      <Boot />
      <Seedling motion={motion} />
      <LooseScrap complete={complete} motion={motion} />
    </>
  )
}

function bladeGeometry() {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([
    -.5, -.5, 0, .5, -.5, 0, -.24, .1, .12, .4, .1, .13, .24, .5, .33,
  ]), 3))
  geometry.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4])
  geometry.computeVertexNormals()
  return geometry
}

function Grass() {
  const mesh = useRef<InstancedMesh>(null)
  const placements = useMemo(() => {
    const random = randomFrom(28)
    const plants: Placement[] = []
    for (let i = 0; i < 5300; i++) {
      const x = (random() - .5) * 57
      const z = -6 + (random() - .5) * 32
      if (Math.hypot(x, z) < 1.22 || (z < -6 && Math.cos(x * 1.1 - z * 0.45) < -.28)) continue
      const height = .13 + (1 - Math.min(1, Math.abs(z) / 47)) * (random() ** 2 * .55)
      plants.push({
        position: [x, groundHeight(x, z) + height * .37, z],
        rotation: [random() * .45, random() * Math.PI * 2, (random() - .5) * .55],
        scale: [.03 + random() * .035, height, 1],
        color: new Color().setHSL(.115 + random() * .11, .31 + random() * .23, .2 + random() * .28),
      })
    }
    return plants
  }, [])
  const blade = useMemo(bladeGeometry, [])
  useLayoutEffect(() => placeInstances(mesh.current!, placements), [placements])
  useEffect(() => () => blade.dispose(), [blade])
  return (
    <instancedMesh ref={mesh} args={[blade, undefined, placements.length]}>
      <meshStandardMaterial side={DoubleSide} roughness={1} />
    </instancedMesh>
  )
}

function crownLeaf() {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([
    -.9, 0, 0, -.36, -.08, -.48, .28, .02, -.44, .91, .21, -.02,
    .32, .08, .41, -.32, -.11, .43, 0, .24, 0,
  ]), 3))
  geometry.setIndex([0, 6, 1, 1, 6, 2, 2, 6, 3, 3, 6, 4, 4, 6, 5, 5, 6, 0])
  geometry.computeVertexNormals()
  return geometry
}

function Tree() {
  const leaves = useRef<InstancedMesh>(null)
  const { branches, crown, bark, leaf } = useMemo(() => {
    const pick = randomFrom(2101)
    const parts = []
    const crown: Placement[] = []
    const roots: Point = [0, 0, 0]
    const crotch: Point = [.28, 2.45, -.13]
    parts.push(cylinderBetween(roots, [.04, 1.2, .08], .31, .20))
    parts.push(cylinderBetween([.04, 1.2, .08], crotch, .20, .116))
    parts.push(cylinderBetween(crotch, [.10, 4.15, -.24], .12, .026))
    for (let arm = 0; arm < 10; arm++) {
      const azimuth = arm * 2.399
      const reach = 1.16 + pick() * 1.59
      const start: Point = arm < 4 ? [.13, 1.64 + pick() * .61, .04] : [...crotch]
      const fork: Point = [Math.cos(azimuth) * reach * .62, start[1] + .81 + pick() * .43, Math.sin(azimuth) * reach * .62]
      const tip: Point = [Math.cos(azimuth + .18) * reach, fork[1] + .65 + pick() * .84, Math.sin(azimuth + .18) * reach]
      parts.push(cylinderBetween(start, fork, .078 + pick() * .048, .055))
      parts.push(cylinderBetween(fork, tip, .053, .018))
      for (let stem = 0; stem < 4; stem++) {
        const end: Point = [tip[0] + (pick() - .5) * 1.96, tip[1] + pick() * .85, tip[2] + (pick() - .5) * 1.76]
        parts.push(cylinderBetween(fork, end, .027, .007))
        for (let leaf = 0; leaf < 54; leaf++) {
          const spread = 0.5 + pick() * .65
          const point: Point = [end[0] + (pick() - .5) * spread * 1.6, end[1] + (pick() - .5) * spread, end[2] + (pick() - .5) * spread * 1.7]
          const size = .127 + pick() * .265
          crown.push({
            position: point, scale: [size, size * .91, size * 1.08], rotation: [pick() * 3.7, pick() * 6.28, pick() * 3],
            color: new Color().setHSL(.12 + pick() * .125, .32 + pick() * .34, .18 + pick() * .32),
          })
        }
      }
    }
    for (let root = 0; root < 7; root++) {
      const angle = root * Math.PI * 2 / 7
      const tip: Point = [Math.cos(angle) * .87, -.06, Math.sin(angle) * .78]
      parts.push(cylinderBetween([0, .18, 0], tip, .16, .021))
    }
    const branches = mergeGeometries(parts)
    for (const part of parts) part.dispose()
    return { branches, crown, bark: weathered('#483423', 24, 1.6), leaf: crownLeaf() }
  }, [])
  useLayoutEffect(() => placeInstances(leaves.current!, crown), [crown])
  useEffect(() => () => { branches.dispose(); bark.dispose(); leaf.dispose() }, [branches, bark, leaf])
  return (
    <>
      <mesh geometry={branches} material={bark} />
      <instancedMesh ref={leaves} args={[leaf, undefined, crown.length]}>
        <meshStandardMaterial side={DoubleSide} roughness={.88} />
      </instancedMesh>
    </>
  )
}

export function Fields({ complete, motion }: { complete: boolean; motion: boolean }) {
  const growth = useRef<Group>(null)
  const seed = useRef<Group>(null)
  useProgress(complete, motion, 2.65, (size) => {
    const tree = growth.current
    const plant = seed.current
    if (!tree || !plant) return
    tree.scale.set(size, size * 1.14, size)
    tree.visible = size > .01
    plant.scale.setScalar(Math.max(0, 1 - size * 2.65))
    plant.visible = size < .37
  }, .22)

  useFrame((state) => {
    if (growth.current) growth.current.rotation.z = motion ? Math.sin(state.clock.elapsedTime * .75) * .007 : 0
  })
  return (
    <>
      <EarthLight green />
      <Terrain green />
      <Grass />
      <ContactShadow wide={complete} />
      <Boot />
      <group ref={seed}><Seedling motion={motion} /></group>
      <group ref={growth} position={[.14, .015, -.5]}><Tree /></group>
      {complete && motion && <Particles motion water />}
    </>
  )
}
