import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, ShaderMaterial } from 'three'
import { randomFrom } from './geometry'

const worldVertex = `
  varying vec3 vRay;
  void main() {
    vRay = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const skyFragment = `
  varying vec3 vRay;
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 sunlight;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), u.x), u.y);
  }

  void main() {
    vec3 ray = normalize(vRay);
    vec3 sun = normalize(vec3(.24, .19, -1.));
    float height = max(ray.y, 0.);
    float flare = max(dot(ray, sun), 0.);
    vec3 color = mix(horizon, zenith, smoothstep(0., .57, height));
    color += sunlight * (pow(flare, 9.) * .32 + pow(flare, 42.) * .62 + pow(flare, 900.) * 4.);
    vec2 cloud = vec2(atan(ray.x, -ray.z) * 6., height * 22.);
    float cloudCover = noise(cloud) * .58 + noise(cloud * 2.4) * .26 + noise(cloud * 6.7) * .16;
    color *= 1. - smoothstep(.36, .75, cloudCover) * smoothstep(.01, .18, height) * .62;
    gl_FragColor = vec4(color, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function Sky({ green }: { green: boolean }) {
  const palette = useMemo(() => ({
    zenith: { value: new Color(green ? '#486571' : '#362119') },
    horizon: { value: new Color(green ? '#b1a16f' : '#96603a') },
    sunlight: { value: new Color(green ? '#ffd597' : '#ffad59') },
  }), [green])
  return (
    <mesh frustumCulled={false}>
      <sphereGeometry args={[145, 28, 16]} />
      <shaderMaterial side={BackSide} depthWrite={false} uniforms={palette} vertexShader={worldVertex} fragmentShader={skyFragment} />
    </mesh>
  )
}

const dustVertex = `
  attribute float seed;
  uniform float time;
  uniform float falling;
  varying float vSeed;
  void main() {
    vec3 drift = position;
    drift.x += sin(time * .38 + seed * 29.) * .7;
    drift.z += sin(time * .21 + seed * 13.) * .9;
    drift.y = mix(drift.y + sin(time * .66 + seed * 24.) * .32, mod(drift.y - time * 3.2, 6.), falling);
    vec4 point = modelViewMatrix * vec4(drift, 1.);
    vSeed = seed;
    gl_PointSize = clamp((8. + seed * 11.) / max(-point.z, 1.), 1., 5.);
    gl_Position = projectionMatrix * point;
  }
`

const dustFragment = `
  uniform vec3 color;
  uniform float intensity;
  varying float vSeed;
  void main() {
    float radius = length((gl_PointCoord - .5) * 2.);
    float opacity = pow(max(1. - radius, 0.), 1.8) * (.22 + vSeed * .64);
    gl_FragColor = vec4(color, opacity * intensity);
  }
`

export function Particles({ motion, water = false }: { motion: boolean; water?: boolean }) {
  const shader = useRef<ShaderMaterial>(null)
  const geometry = useMemo(() => {
    const random = randomFrom(water ? 172 : 12)
    const positions = []
    const seeds = []
    for (let i = 0; i < (water ? 88 : 215); i++) {
      const spread = water ? 3 : 38
      positions.push((random() - 0.5) * spread, random() * 6, (random() - 0.7) * spread)
      seeds.push(random())
    }
    const buffer = new BufferGeometry()
    buffer.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
    buffer.setAttribute('seed', new BufferAttribute(new Float32Array(seeds), 1))
    return buffer
  }, [water])
  const uniforms = useMemo(() => ({
    time: { value: 0 },
    falling: { value: water ? 1 : 0 },
    intensity: { value: 1 },
    color: { value: new Color(water ? '#b5d6d1' : '#ffbd83') },
  }), [water])

  useFrame((_, delta) => {
    if (!shader.current || !motion) return
    const values = shader.current.uniforms
    values.time.value += Math.min(delta, 0.05)
    if (water) values.intensity.value = Math.max(0, 1 - values.time.value / 2.3)
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial ref={shader} uniforms={uniforms} transparent depthWrite={false} blending={AdditiveBlending}
        vertexShader={dustVertex} fragmentShader={dustFragment} />
    </points>
  )
}
