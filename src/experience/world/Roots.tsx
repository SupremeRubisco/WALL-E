import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Seedling } from './Specimen'
import { cylinderBetween, randomFrom } from './geometry'
import type { Point } from './geometry'

const sectionVertex = `
  varying vec2 section;
  void main() {
    section = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const soilFragment = `
  varying vec2 section;
  uniform float moisture;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(123.17, 313.81))) * 7612.314);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i + vec2(1.,0.)), u.x), mix(hash(i + vec2(0.,1.)), hash(i + 1.), u.x), u.y);
  }

  void main() {
    float x = section.x;
    float y = section.y;
    float rough = noise(section * 4.5);
    float depth = y + .13 * sin(x * .83) + .045 * sin(x * 9.) + .14 * rough;
    float strata = .55 + .23 * sin(depth * 7.) + .14 * sin(depth * 22. + x * .32);
    float surface = smoothstep(-.17, .03, depth);
    float wet = exp(-abs(x * .42) - abs(y + 1.7) * .72) * moisture;
    vec3 mineral = mix(vec3(.036,.021,.014), vec3(.115,.067,.034), strata);
    float fine = noise(section * 100.) * (.9 - smoothstep(.8,2.,length(fwidth(section * 100.))));
    mineral *= .60 + rough * .31 + fine * .39;
    mineral = mix(mineral, mineral * vec3(.56,.72,.79), wet);
    mineral += vec3(.07,.046,.018) * exp(-abs(depth)*13.);
    vec3 color = mix(mineral, vec3(.034,.042,.028) * (.9 + .2 * rough), surface);
    gl_FragColor = vec4(color, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const waterVertex = `
  attribute float phase;
  uniform float clock;
  uniform float moisture;
  varying float strength;
  void main() {
    float age = fract(phase + clock * (.15 + phase * .12));
    vec3 p = position;
    p.y -= age * (1.8 + phase * 2.3);
    p.x += sin(age * 6. + phase * 10.) * .22;
    vec4 point = modelViewMatrix * vec4(p, 1.);
    strength = smoothstep(phase, phase + .24, moisture) * sin(age * 3.14);
    gl_PointSize = clamp(19. / -point.z, 2., 5.);
    gl_Position = projectionMatrix * point;
  }
`

const waterFragment = `
  varying float strength;
  void main() {
    float d = length(gl_PointCoord - .5) * 2.;
    gl_FragColor = vec4(.53, .77, .79, max(1. - d, 0.) * strength * .88);
  }
`

function makeRoots() {
  const random = randomFrom(315)
  const segments: BufferGeometry[] = []
  const diameter = [.055, .026, .013, .006]
  const colors = ['#e0bd82', '#d5a76f', '#b58360', '#9d6f51'].map((value) => new Color(value))
  let groups: { start: Point; angle: number; length: number }[] = [
    { start: [0, .039, 0], angle: -.25, length: 1.35 },
    { start: [0, .039, 0], angle: 1.02, length: .71 },
    { start: [0, .039, 0], angle: -.98, length: 1.12 },
  ]

  for (let layer = 0; layer < diameter.length; layer++) {
    const forks: typeof groups = []
    for (const { start, angle, length } of groups) {
      let last = start
      for (let segment = 1; segment <= 5; segment++) {
        const step = segment / 5
        const bend = Math.sin(step * 4.4) * (random() - .4) * .24
        const end: Point = [
          start[0] + Math.sin(angle + bend) * step * length,
          start[1] - Math.cos(angle * .84 + bend) * step * length,
          start[2] + (random() - .48) * .084,
        ]
        const base = diameter[layer] * (1 - (step - .2) * .44)
        const tube = cylinderBetween(last, end, base, base * .90)
        const color = colors[layer]
        const channels = new Float32Array(tube.attributes.position.count * 3)
        for (let i = 0; i < channels.length; i += 3) color.toArray(channels, i)
        tube.setAttribute('color', new BufferAttribute(channels, 3))
        segments.push(tube)
        last = end
        if (segment === 3 || segment === 5) {
          const turn = segment === 3 ? angle + (.37 + random() * .29) * (random() < .5 ? -1 : 1) : angle * .69 + (random() - .5) * .49
          forks.push({ start: end, angle: turn, length: length * (.55 + random() * .31) })
        }
      }
    }
    groups = forks
  }

  const geometry = mergeGeometries(segments)
  segments.forEach((segment) => segment.dispose())
  return geometry
}

function Water({ water, motion }: { water: number; motion: boolean }) {
  const shader = useRef<ShaderMaterial>(null)
  const geometry = useMemo(() => {
    const random = randomFrom(173)
    const positions = []
    const phases = []
    for (let i = 0; i < 112; i++) {
      positions.push((random() - .5) * 4.1, random() * .78 - .16, (random() - .52) * 1.2)
      phases.push(random())
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
    geometry.setAttribute('phase', new BufferAttribute(new Float32Array(phases), 1))
    return geometry
  }, [])
  const uniforms = useMemo(() => ({ moisture: { value: water }, clock: { value: 0 } }), [water])
  useFrame((state) => {
    if (shader.current && motion) shader.current.uniforms.clock.value = state.clock.elapsedTime
  })
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial ref={shader} uniforms={uniforms} vertexShader={waterVertex} fragmentShader={waterFragment} transparent depthWrite={false} blending={AdditiveBlending} />
    </points>
  )
}

export function Roots({ water, motion }: { water: number; motion: boolean }) {
  const geometry = useMemo(makeRoots, [])
  const bottom = useMemo(() => ({ moisture: { value: water } }), [water])

  useEffect(() => {
    const total = geometry.index?.count ?? 0
    const step = Math.floor(total * (.21 + water * .79) / 3) * 3
    geometry.setDrawRange(0, step)
  }, [geometry, water])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <>
      <color attach="background" args={['#221a13']} />
      <hemisphereLight args={['#f3ddab', '#5c4b36', 2.7]} />
      <directionalLight position={[-1, 3, 4]} color="#f8d6a8" intensity={2.4} />
      <pointLight position={[1.3, -2.3, 1.56]} color="#98b6b0" intensity={water * 6} />
      <mesh position={[0, 0, -1.15]}>
        <planeGeometry args={[36, 26]} />
        <shaderMaterial uniforms={bottom} vertexShader={sectionVertex} fragmentShader={soilFragment} />
      </mesh>
      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors roughness={.76} />
      </mesh>
      <mesh position={[0, -.024, -.1]} scale={[.67, .105, .31]}>
        <dodecahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#55422e" roughness={1} />
      </mesh>
      <Seedling motion={motion} base={[0, .02, 0]} scale={.88} />
      <Water water={water} motion={motion} />
    </>
  )
}
