import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry,
  MeshStandardMaterial, Quaternion, TubeGeometry, Vector3,
} from 'three'

export type Point = [number, number, number]

export function randomFrom(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function tube(points: Point[], radius: number, segments = 16) {
  return new TubeGeometry(new CatmullRomCurve3(points.map((point) => new Vector3(...point))), segments, radius, 5, false)
}

export function taperedTube(points: Point[], base: number, tip: number, segments: number) {
  const path = new CatmullRomCurve3(points.map((point) => new Vector3(...point)))
  const sides = 6
  const geometry = new TubeGeometry(path, segments, 1, sides, false)
  const positions = geometry.attributes.position
  const centers = new Float32Array(positions.count * 3)
  for (let ring = 0; ring <= segments; ring++) {
    const t = ring / segments
    const center = path.getPointAt(t)
    const radius = base + (tip - base) * t
    for (let side = 0; side <= sides; side++) {
      const vertex = ring * (sides + 1) + side
      positions.setXYZ(vertex,
        center.x + (positions.getX(vertex) - center.x) * radius,
        center.y + (positions.getY(vertex) - center.y) * radius,
        center.z + (positions.getZ(vertex) - center.z) * radius,
      )
      center.toArray(centers, vertex * 3)
    }
  }
  return { geometry, centers }
}

export function cylinderBetween(start: Point, end: Point, radius: number, tipRadius: number) {
  const from = new Vector3(...start)
  const to = new Vector3(...end)
  const axis = to.clone().sub(from)
  const geometry = new CylinderGeometry(tipRadius, radius, axis.length(), 7)
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis.normalize())
  geometry.applyQuaternion(rotation)
  const center = from.lerp(to, 0.5)
  geometry.translate(center.x, center.y, center.z)
  return geometry
}

export function leafGeometry(length = 1, width = 0.36, bend = 0.26) {
  const positions = []
  const uvs = []
  const indices = []
  const colors = []
  for (let row = 0; row <= 10; row++) {
    const t = row / 10
    const profile = Math.max(0.005, Math.sin(Math.PI * t) ** 0.85 * (1.25 - 0.5 * t))
    for (let column = 0; column <= 4; column++) {
      const cross = (column / 4) * 2 - 1
      const jag = 1 + Math.sin(row * 5.3) * Math.abs(cross) * 0.055
      positions.push(t * length, (bend * (Math.sin(t * 2.25) - 0.67 * t) + 0.11 * cross * cross * profile) * length, cross * width * profile * jag)
      uvs.push(t, cross * 0.5 + 0.5)
      const color = new Color().setHSL(0.218 + t * 0.045, 0.5, 0.38 + t * 0.19 + (column === 2 ? 0.11 : -Math.abs(cross) * 0.065))
      colors.push(color.r, color.g, color.b)
      if (row < 10 && column < 4) {
        const a = row * 5 + column
        indices.push(a, a + 1, a + 5, a + 1, a + 6, a + 5)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function weathered(color: string, scale: number, strength: number, metalness = 0) {
  const material = new MeshStandardMaterial({ color, metalness, roughness: 0.85 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.patinaScale = { value: scale }
    shader.uniforms.patinaStrength = { value: strength }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPatina;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPatina = position;
        #ifdef USE_INSTANCING
          vPatina += instanceMatrix[3].xyz * 0.81;
        #endif`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vPatina;
        uniform float patinaScale;
        uniform float patinaStrength;
        float patinaHash(vec3 p) {
          p = fract(p * .3183099 + vec3(.11, .71, .49));
          p += dot(p, p.yzx + 19.19);
          return fract((p.x + p.y) * p.z);
        }
        float patinaNoise(vec3 p) {
          vec3 i = floor(p), f = fract(p);
          f = f * f * (3. - 2. * f);
          return mix(
            mix(mix(patinaHash(i), patinaHash(i + vec3(1,0,0)), f.x),
                mix(patinaHash(i + vec3(0,1,0)), patinaHash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(patinaHash(i + vec3(0,0,1)), patinaHash(i + vec3(1,0,1)), f.x),
                mix(patinaHash(i + vec3(0,1,1)), patinaHash(i + vec3(1,1,1)), f.x), f.y), f.z
          );
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 grain = vPatina * patinaScale * .38;
        float wear = patinaNoise(grain) - .5;
        float fine = patinaNoise(grain * 7.) - .5;
        float detail = 1. - smoothstep(.2, .95, length(fwidth(grain * 7.)));
        diffuseColor.rgb *= 1. + (wear * .54 + fine * .26 * detail) * patinaStrength;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .077, .028), patinaStrength * .21 * smoothstep(.13, .47, wear));`)
  }
  return material
}

export function groundHeight(x: number, z: number) {
  const roughness = Math.min(1, Math.hypot(x, z) * 0.18)
  return (Math.sin(x * 0.54 + z * 0.2) * 0.7 + Math.sin(z * 0.68 - x * 0.19) * 0.6
    + Math.sin(z * 1.2 + x * 1.16) * 0.16) * roughness - 0.08
}
