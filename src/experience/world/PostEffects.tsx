import { Bloom, EffectComposer } from '@react-three/postprocessing'

export default function PostEffects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.38} luminanceThreshold={0.68} luminanceSmoothing={0.36} mipmapBlur />
    </EffectComposer>
  )
}
